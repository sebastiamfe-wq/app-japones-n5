/*
 * avance.js — Reglas del camino: qué está abierto, qué está dominado y qué
 * lección toca después.
 *
 * - Las lecciones de un módulo se abren en orden: cada una al terminar la
 *   anterior.
 * - Un módulo se abre cuando el anterior está DOMINADO. Para Hiragana y
 *   Katakana eso significa terminar sus lecciones y además dominar el 90 %
 *   de sus caracteres (acertarlos en días distintos, ver srs.js). Así la
 *   base queda firme antes de seguir.
 * - El administrador puede abrir a mano un módulo o una lección
 *   (state.unlocks, ver js/admin.js) sin marcarlos como dominados.
 *
 * Mientras un módulo espera a que se dominen sus caracteres, el Camino
 * muestra cómo va y cuándo se puede abrir el siguiente (openEstimate), y
 * ofrece repasar esos caracteres (ver practicar.js, #/repaso/abrir/<id>).
 */
(function (App) {
  'use strict';

  function moduleById(id) {
    return App.data.modules.filter(function (m) { return m.id === id; })[0] || null;
  }

  function lessonDone(id) { return App.progress.lesson(id).done; }

  // Todos los kana que enseñan las lecciones de un módulo
  function moduleKana(module) {
    var out = [];
    (module.lessons || []).forEach(function (lid) {
      var l = App.data.lessons[lid];
      if (l && l.items) l.items.forEach(function (k) { if (out.indexOf(k) === -1) out.push(k); });
    });
    return out;
  }

  function masteryCount(module) {
    var items = moduleKana(module);
    var cards = App.progress.state.cards;
    var mastered = items.filter(function (k) { return App.srs.isMastered(cards[App.kana.cardId(k)]); }).length;
    return { mastered: mastered, total: items.length };
  }

  function lessonsDoneCount(module) {
    return (module.lessons || []).filter(lessonDone).length;
  }

  // Modo de prueba (?dev=1): todo abierto, sin tocar el progreso real
  function devOpen() { return !!(App.dev && App.dev.unlockAll()); }

  // Abierto a mano por el administrador (formato 5)
  function manualModule(id) {
    var u = App.progress.state.unlocks;
    return !!(u && u.modules.indexOf(id) !== -1);
  }
  function manualLesson(id) {
    var u = App.progress.state.unlocks;
    return !!(u && u.lessons.indexOf(id) !== -1);
  }

  function isModuleMastered(module) {
    if (!module || module.soon || module.mastery === 'never') return false;
    var allLessons = lessonsDoneCount(module) === module.lessons.length;
    if (module.mastery === 'lessons') return allLessons;
    var count = masteryCount(module);
    return allLessons && count.total > 0 && count.mastered / count.total >= module.mastery.ratio;
  }

  function isModuleOpen(module) {
    if (!module || module.soon) return false;
    if (!module.requires || devOpen() || manualModule(module.id)) return true;
    return isModuleMastered(moduleById(module.requires));
  }

  /** Estado de un módulo: 'proximamente' | 'cerrado' | 'abierto' | 'dominado' */
  function moduleStatus(module) {
    if (module.soon) return 'proximamente';
    if (!isModuleOpen(module)) return 'cerrado';
    return isModuleMastered(module) ? 'dominado' : 'abierto';
  }

  function isLessonOpen(lessonId) {
    var lesson = App.data.lessons[lessonId];
    if (!lesson) return false;
    var module = moduleById(lesson.module);
    if (manualLesson(lessonId)) return true;
    if (!isModuleOpen(module)) return false;
    var index = module.lessons.indexOf(lessonId);
    return devOpen() || index === 0 || lessonDone(module.lessons[index - 1]) || lessonDone(lessonId);
  }

  // La siguiente lección sin terminar que ya está abierta
  function nextLesson() {
    var modules = App.data.modules;
    for (var i = 0; i < modules.length; i++) {
      var m = modules[i];
      if (m.soon || !isModuleOpen(m)) continue;
      for (var j = 0; j < m.lessons.length; j++) {
        if (!lessonDone(m.lessons[j]) && isLessonOpen(m.lessons[j])) return m.lessons[j];
      }
    }
    return null;
  }

  // El primer módulo que espera a que se dominen sus caracteres
  function waitingModule() {
    var modules = App.data.modules;
    for (var i = 0; i < modules.length; i++) {
      var m = modules[i];
      if (m.soon || !isModuleOpen(m) || m.kind === 'situaciones') continue;
      if (lessonsDoneCount(m) === m.lessons.length && !isModuleMastered(m)) return m;
    }
    return null;
  }

  function kanaLessonDone(module, k) {
    return module.lessons.some(function (lid) { var l = App.data.lessons[lid]; return l && l.items && l.items.indexOf(k) !== -1 && lessonDone(lid); });
  }

  /** Los módulos que se abren cuando este queda dominado. */
  function modulesAfter(module) {
    return App.data.modules.filter(function (m) { return m.requires === module.id && !m.soon; });
  }

  /**
   * Para un módulo que espera a que se dominen sus caracteres: cuántos van y,
   * si ella repasa lo que vaya tocando (y lo acierta), desde qué día podría
   * abrirse el siguiente. Se calcula simulando el repaso de cada tarjeta con
   * las mismas reglas de srs.js (sin cambiar nada).
   * Devuelve { mastered, total, needed, settling, dueNow, date } (date = 'AAAA-MM-DD';
   * hoy si ya alcanza), o null si el módulo no es de caracteres.
   */
  function openEstimate(module) {
    if (!module || !module.mastery || !module.mastery.script) return null;
    var today = App.dates.today();
    var cards = App.progress.state.cards;
    var items = moduleKana(module);
    var needed = Math.ceil(items.length * module.mastery.ratio);
    var dates = [];
    var settling = 0, dueNow = 0;
    items.forEach(function (k) {
      var c = cards[App.kana.cardId(k)];
      if (App.srs.isMastered(c)) { dates.push(today); return; }
      if (c && c.correctDays.length >= 2) settling += 1;
      if (c && c.due <= today) dueNow += 1;
      // Sin tarjeta: si su lección ya está hecha, no vuelve sola al repaso
      // (pasa si el administrador la marcó como «nuevo»): no se cuenta
      if (!c && kanaLessonDone(module, k)) { dates.push('9999-12-31'); return; }
      // Sin tarjeta todavía: entraría hoy (al hacer su lección)
      var sim = c ? JSON.parse(JSON.stringify(c)) : App.srs.newCard(today);
      for (var guard = 0; guard < 20 && !App.srs.isMastered(sim); guard++) {
        var day = sim.due > today ? sim.due : today;
        // Un acierto el mismo día que otro no cuenta como día nuevo: se espera al día siguiente
        if (sim.correctDays.indexOf(day) !== -1 && sim.stage >= App.srs.MASTERY_STAGE) day = App.dates.addDays(day, 1);
        sim = App.srs.review(sim, true, day);
      }
      dates.push(sim.masteredAt || '9999-12-31');
    });
    dates.sort();
    var mastered = masteryCount(module).mastered;
    return {
      mastered: mastered, total: items.length, needed: needed, settling: settling, dueNow: dueNow,
      date: needed > 0 ? dates[needed - 1] : today
    };
  }

  /**
   * ¿Ya sabe leer este "token"? Lo usan las prácticas de lectura para
   * elegir palabras. Un kana se sabe si ya está en el repaso; っ, ッ y ー
   * se saben al terminar la lección que los explica.
   */
  function isTokenKnown(token) {
    if (App.dev && App.dev.allKnown()) return true;
    if (App.progress.state.cards[App.kana.cardId(token)]) return true;
    var symbolLessons = Object.keys(App.data.lessons).filter(function (id) {
      var l = App.data.lessons[id];
      return l.unlocksSymbols && l.unlocksSymbols.indexOf(token) !== -1;
    });
    return symbolLessons.some(lessonDone);
  }

  // Lista de kana que ya están en el repaso, por sistema
  function learnedKana(script) {
    return Object.keys(App.progress.state.cards)
      .map(App.kana.kanaFromCardId)
      .filter(function (k) { var item = k && App.kana.get(k); return item && (!script || item.script === script); });
  }

  function scriptMasteryRatio(script) {
    var items = App.kana.list({ script: script });
    var cards = App.progress.state.cards;
    var mastered = items.filter(function (i) { return App.srs.isMastered(cards[App.kana.cardId(i.kana)]); }).length;
    return items.length ? mastered / items.length : 0;
  }

  App.path = {
    moduleById: moduleById,
    moduleKana: moduleKana,
    masteryCount: masteryCount,
    lessonsDoneCount: lessonsDoneCount,
    isModuleMastered: isModuleMastered,
    isModuleOpen: isModuleOpen,
    moduleStatus: moduleStatus,
    isLessonOpen: isLessonOpen,
    manualModule: manualModule,
    manualLesson: manualLesson,
    modulesAfter: modulesAfter,
    openEstimate: openEstimate,
    lessonDone: lessonDone,
    nextLesson: nextLesson,
    waitingModule: waitingModule,
    isTokenKnown: isTokenKnown,
    learnedKana: learnedKana,
    scriptMasteryRatio: scriptMasteryRatio
  };
})(window.App = window.App || {});
