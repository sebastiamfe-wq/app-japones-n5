/*
 * dojo.js — Reglas del Dōjō (道場, práctica libre): qué temas están
 * abiertos, cómo se guardan las estadísticas y qué temas conviene reforzar.
 *
 * ¿POR QUÉ EL DŌJŌ NO TOCA EL CAMINO?
 * Practicar aquí NUNCA cambia lo dominado, ni el calendario del repaso
 * espaciado, ni lo desbloqueado. Se decidió así porque:
 *   1. El repaso espaciado (srs.js) funciona porque mide si ella recuerda
 *      algo DESPUÉS de unos días. Si cada ejercicio del Dōjō contara, un
 *      rato de práctica intensa movería las fechas y los «dominados» sin
 *      que la memoria a largo plazo se haya puesto a prueba.
 *   2. Así el Dōjō es un lugar sin consecuencias: puede equivocarse todo lo
 *      que quiera (o practicar un tema por pura curiosidad) sin miedo a
 *      «bajar» nada. Eso es justo lo que pidió: practicar libremente.
 *   3. Es más fácil de entender: el camino avanza con las lecciones y el
 *      repaso; el Dōjō solo suma estadísticas propias y sellos.
 * Por eso aquí solo se escribe en progress.state.dojo (y en el contador de
 * respuestas del día, que sirve para contar días de estudio). Nunca se
 * llama a recordAnswer(), introduceCards() ni completeLesson(). Hay una
 * prueba (pruebas.js) que lo comprueba.
 */
(function (App) {
  'use strict';

  var AMOUNTS = [10, 20, 0]; // 0 = libre
  var REINFORCE_MIN = 12;      // respuestas recientes necesarias para sugerir reforzar
  var REINFORCE_RATIO = 0.65;  // por debajo de este porcentaje se sugiere (con cariño)

  function topics() { return App.data.dojoTopics || []; }
  function topicById(id) { return topics().filter(function (t) { return t.id === id; })[0] || null; }

  function unlockLessons(topic) {
    var u = topic.unlock || {};
    return u.lesson ? [u.lesson] : (u.lessons || []);
  }

  function isOpen(topic) {
    if (App.dev && App.dev.unlockAll()) return true;
    var u = topic.unlock || {};
    var lessonsOk = unlockLessons(topic).every(App.path.lessonDone);
    var moduleOk = !u.module || App.path.isModuleMastered(App.path.moduleById(u.module));
    return lessonsOk && moduleOk;
  }

  // «Se abre cuando termines «Combinaciones (2)» (Hiragana).»
  function lockedText(topic) {
    if (topic.lockedText) return topic.lockedText;
    var u = topic.unlock || {};
    var pending = unlockLessons(topic).filter(function (l) { return !App.path.lessonDone(l); });
    if (pending.length) {
      var lesson = App.data.lessons[pending[0]];
      var module = lesson ? App.path.moduleById(lesson.module) : null;
      return 'Se abre cuando termines «' + (lesson ? lesson.title : pending[0]) + '»' + (module ? ' (' + module.title + ')' : '') + '.';
    }
    if (u.module) {
      var m = App.path.moduleById(u.module);
      return 'Se abre cuando domines ' + (m ? m.title : u.module) + '.';
    }
    return 'Se abre más adelante en el camino.';
  }

  /**
   * Ejercicios que ella puede hacer hoy en ese tema: con los caracteres que
   * ya aprendió y, en los temas de la Fase 2, solo con palabras que ya está
   * aprendiendo (están en su repaso).
   */
  function exercisesFor(topic) {
    return App.engine.build(topic, App.path.isTokenKnown, App.n5 ? App.n5.isKnown : null);
  }

  // ------------------------------------------------------------------
  // Estadísticas (solo suman; nada se resta)
  // ------------------------------------------------------------------
  function topicStats(id) {
    var d = App.progress.state.dojo;
    return d.topics[id] || null;
  }

  /**
   * Anota una respuesta del Dōjō. SOLO toca state.dojo y el contador de
   * respuestas del día (ver el comentario del inicio).
   */
  function record(topicId, correct) {
    var s = App.progress.state;
    var d = s.dojo;
    var today = App.dates.today();
    var t = d.topics[topicId] || (d.topics[topicId] = { ans: 0, ok: 0, first: today, last: today, days: {} });
    t.ans += 1;
    if (correct) t.ok += 1;
    t.last = today;
    var day = t.days[today] || (t.days[today] = [0, 0]);
    day[0] += 1;
    if (correct) day[1] += 1;
    d.answered += 1;
    if (correct) d.correct += 1;
    App.progress.recordActivity(correct); // cuenta como estudio del día (y guarda)
  }

  function finishSession() {
    App.progress.state.dojo.sessions += 1;
    App.progress.save();
  }

  function setAmount(n) {
    if (AMOUNTS.indexOf(n) === -1) return;
    App.progress.state.dojo.amount = n;
    App.progress.save();
  }

  function pct(ok, ans) { return ans ? Math.round(ok / ans * 100) : null; }

  /**
   * Historial de aciertos por día de práctica (los últimos n días en que
   * practicó ese tema): [{ date, ans, ok, pct }]
   */
  function history(id, n) {
    var t = topicStats(id);
    if (!t) return [];
    return Object.keys(t.days).sort().slice(-(n || 8)).map(function (k) {
      return { date: k, ans: t.days[k][0], ok: t.days[k][1], pct: pct(t.days[k][1], t.days[k][0]) };
    });
  }

  /** Aciertos recientes: los últimos días hasta juntar al menos `min` respuestas. */
  function recent(id, min) {
    var t = topicStats(id);
    if (!t) return { ans: 0, ok: 0, pct: null };
    var keys = Object.keys(t.days).sort().reverse();
    var ans = 0, ok = 0;
    for (var i = 0; i < keys.length && ans < (min || 20); i++) { ans += t.days[keys[i]][0]; ok += t.days[keys[i]][1]; }
    return { ans: ans, ok: ok, pct: pct(ok, ans) };
  }

  /**
   * Cómo ha cambiado: compara el primer día de práctica con lo reciente.
   * Devuelve null si todavía no hay suficiente para comparar.
   */
  function trend(id) {
    var h = history(id, 1000);
    if (h.length < 2) return null;
    var first = h[0];
    var last = recent(id, 10);
    return { from: first.pct, to: last.pct, up: last.pct > first.pct };
  }

  /** Temas abiertos en los que le está costando (para sugerir, nunca obligar). */
  function toReinforce() {
    return topics().filter(function (t) {
      if (!isOpen(t)) return false;
      var r = recent(t.id, REINFORCE_MIN);
      return r.ans >= REINFORCE_MIN && r.ok / r.ans < REINFORCE_RATIO;
    });
  }

  function practicedTopics() {
    var d = App.progress.state.dojo;
    return Object.keys(d.topics).filter(function (id) { return d.topics[id].ans > 0; }).length;
  }

  App.dojo = {
    AMOUNTS: AMOUNTS,
    topics: topics,
    topicById: topicById,
    isOpen: isOpen,
    lockedText: lockedText,
    exercisesFor: exercisesFor,
    topicStats: topicStats,
    record: record,
    finishSession: finishSession,
    setAmount: setAmount,
    history: history,
    recent: recent,
    trend: trend,
    toReinforce: toReinforce,
    practicedTopics: practicedTopics,
    pct: pct
  };
})(window.App = window.App || {});
