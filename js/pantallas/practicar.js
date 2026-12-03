/*
 * practicar.js — Practicar una lección y el repaso espaciado.
 *
 *   #/leccion/<id>/practicar          las formas de practicar esa lección
 *   #/leccion/<id>/practicar/<modo>   una sesión (leccion, leer, oir, parecidos,
 *                                     palabras, dictado, papel, prueba)
 *   #/repaso                          una tanda del repaso espaciado
 *   #/repaso/modulo/<id>              práctica variada de todo un módulo
 *                                     (lo que más cuesta primero)
 *   #/repaso/abrir/<id>               (1.4.0) repasar los caracteres de un
 *                                     módulo que espera a que se dominen, para
 *                                     abrir el siguiente. Siempre disponible
 *                                     mientras haya algo que toque (ver abajo).
 *
 * Desde la app 1.2.0 esto reemplaza a las pestañas «Hoy te toca» y
 * «Practicar»: ella practica volviendo a la lección que elija, y el repaso se
 * ofrece con una tarjeta discreta arriba del Camino (reviewCard).
 *
 * Todo lo que se responde aquí SÍ cuenta para el repaso espaciado y para
 * dominar los caracteres (lo registra App.exercises.run), igual que contaba
 * la pestaña Practicar. (El Dōjō es lo único que no lo toca; ver js/dojo.js.)
 *
 * Fase 2: las lecciones de gramática se practican con el motor genérico y
 * cuentan para su tarjeta 'gram:<lección>' (al terminar, si salió bien al
 * menos 2 de cada 3). El repaso mezcla caracteres, palabras y gramática.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  var REVIEW_BATCH = 20; // tamaño de una tanda de repaso (lo que quede, vuelve otro día)
  var QUIZ_SIZE = 10;    // preguntas de la mini prueba

  var MODES = {
    leccion: { title: 'Ejercicios de la lección', desc: 'Los mismos ejercicios del final de la lección, con otro orden.' },
    papel: { title: 'Escritura a mano', desc: 'La app dice un sonido, tú lo escribes en el cuaderno y comparas con el modelo.' },
    prueba: { title: 'Mini prueba', desc: 'Unas preguntas cortitas para ver cómo vas, sin presión.' },
    leer: { title: 'Ver y escribir el romaji', desc: 'Aparece un carácter y escribes cómo se lee.' },
    oir: { title: 'Oír y elegir', desc: 'Escuchas un sonido y eliges el carácter.' },
    parecidos: { title: 'Caracteres parecidos', desc: 'Elegir entre los que se confunden.' },
    palabras: { title: 'Leer palabras', desc: 'Palabras completas que ya puedes leer.' },
    dictado: { title: 'Dictado', desc: 'Oyes una palabra y la escribes en kana.' }
  };
  // Orden en el que se muestran (después de «Ejercicios de la lección»)
  var ORDER = ['papel', 'prueba', 'palabras', 'dictado', 'leer', 'oir', 'parecidos'];

  // ------------------------------------------------------------------
  // Qué se practica en cada lección
  // ------------------------------------------------------------------
  function isLearned(k) { return !!App.progress.state.cards[App.kana.cardId(k)]; }

  /** Los kana de la lección (para leer, oír, parecidos, papel y la prueba). */
  function lessonKana(lesson) {
    if (lesson.kind === 'kana') return lesson.items.slice();
    if (lesson.kind === 'parecidos') {
      var all = App.lessonTools.confusionChars(lesson);
      var learned = all.filter(isLearned);
      return learned.length ? learned : all;
    }
    return [];
  }

  /** Filtro de palabras para la lección (solo palabras que ya puede leer). */
  function wordFilter(lesson) {
    if (lesson.kind === 'lectura') return { script: lesson.script, tags: lesson.tags };
    var kana = lessonKana(lesson);
    return kana.length ? { script: lesson.script, contains: kana } : null;
  }

  function wordExercises(lesson, type, count) {
    var filter = wordFilter(lesson);
    if (!filter) return [];
    var list = App.exercises.wordExercises(type, count, filter);
    // Lecciones de lectura con pocas palabras de su tema: se completa con otras
    if (lesson.kind === 'lectura' && list.length < count && lesson.tags) {
      var seen = list.map(function (e) { return e.word.word; });
      list = list.concat(App.exercises.wordExercises(type, count - list.length, { script: lesson.script })
        .filter(function (e) { return seen.indexOf(e.word.word) === -1; }));
    }
    return list;
  }

  function buildExercises(lesson, mode) {
    if (lesson.kind === 'gramatica') return mode === 'leccion' ? App.n5ex.lessonExercises(lesson, lesson.short || lesson.title) : [];
    var kana = lessonKana(lesson);
    if (mode === 'leccion') return App.lessonTools.practiceExercises(lesson);
    if (mode === 'leer' || mode === 'oir') return App.exercises.mix(kana, kana.length, [mode]);
    if (mode === 'parecidos') {
      var similar = kana.filter(function (k) { return App.kana.confusionsFor(k).length > 0; });
      return App.exercises.mix(similar, similar.length, ['parecidos']);
    }
    if (mode === 'palabras') return wordExercises(lesson, 'palabra', 10);
    if (mode === 'dictado') return wordExercises(lesson, 'dictado', 8);
    if (mode === 'papel') {
      return App.kana.shuffle(kana.slice()).slice(0, 10).map(function (k) { return App.exercises.kanaExercise('papel', k); });
    }
    if (mode === 'prueba') {
      var words = wordExercises(lesson, 'palabra', 2);
      var size = QUIZ_SIZE - words.length;
      var pool = App.kana.shuffle(kana.slice()).slice(0, size);
      if (kana.length && pool.length < size) {
        // Pocos caracteres en la lección: se completa con otros ya aprendidos
        App.exercises.pickForPractice(lesson.script, size * 2).forEach(function (k) {
          if (pool.length < size && pool.indexOf(k) === -1) pool.push(k);
        });
      }
      var ex = App.exercises.mix(pool, pool.length, ['leer', 'oir', 'parecidos', 'leer']);
      if (lesson.kind === 'lectura') words = wordExercises(lesson, 'palabra', QUIZ_SIZE);
      return App.kana.shuffle(ex.concat(words));
    }
    return [];
  }

  /** Modos que tienen algo que practicar en esta lección. */
  function availableModes(lesson) {
    if (lesson.kind === 'gramatica') return lesson.practice && lesson.practice.length ? ['leccion'] : [];
    var out = [];
    if (App.lessonTools.practiceExercises(lesson).length) out.push('leccion');
    ORDER.forEach(function (mode) {
      if (mode === 'leer' || mode === 'oir') { if (lesson.kind === 'kana') out.push(mode); return; }
      if (buildExercises(lesson, mode).length) out.push(mode);
    });
    return out;
  }

  // ------------------------------------------------------------------
  // Pantalla de una lección: las formas de practicarla
  // ------------------------------------------------------------------
  function practiceMenu(container, lesson, id) {
    var page = h('div', { class: 'pantalla practicar' },
      App.ui.backLink('#/camino', 'Volver al camino'),
      h('p', { class: 'sobretitulo' }, App.path.moduleById(lesson.module).title),
      h('h1', { tabindex: '-1' }, 'Practicar: ' + lesson.title));

    if (lesson.kind === 'texto') {
      // Lecciones de texto: se practican con sus preguntas de repaso
      if (lesson.quiz && lesson.quiz.length) {
        page.appendChild(h('p', { class: 'subtitulo' }, 'Las preguntas de repaso de esta lección. Sin nota: es solo para refrescar la idea.'));
        page.appendChild(App.screens.common.quiz(lesson.quiz));
      } else {
        page.appendChild(h('p', null, 'Esta lección es para leer. Puedes volver a leerla cuando quieras.'));
      }
      page.appendChild(h('div', { class: 'acciones' }, h('a', { href: '#/leccion/' + id, class: 'boton' }, 'Releer la lección')));
      App.ui.clear(container).appendChild(page);
      return;
    }

    var modes = availableModes(lesson);
    var kana = lessonKana(lesson);
    page.appendChild(h('p', { class: 'subtitulo' }, 'Elige cómo practicar. Lo que respondas aquí también cuenta para tu repaso.'));
    if (lesson.kind === 'gramatica') {
      page.appendChild(h('ul', { class: 'lista-modos' }, h('li', null, h('a', { href: '#/leccion/' + id + '/practicar/leccion', class: 'modo modo-principal' },
        h('strong', null, 'Ejercicios de la lección'), h('span', null, 'Completar, ordenar bloques, encontrar el error y elegir. Con otro orden cada vez.')))));
      var topics = (App.data.dojoTopics || []).filter(function (t) { return t.unlock && t.unlock.lesson === id; });
      if (topics.length) {
        page.appendChild(h('p', { class: 'pista' }, 'Para practicar sin que cuente en el repaso, también está el Dōjō: ',
          topics.map(function (t, i) { return [i ? ' · ' : '', h('a', { href: '#/dojo/' + t.id }, t.title)]; }), '.'));
      }
      page.appendChild(h('p', null, h('a', { href: '#/leccion/' + id, class: 'enlace' }, 'Releer la lección')));
      App.ui.clear(container).appendChild(page);
      return;
    }
    if (kana.length && lesson.kind === 'kana') {
      page.appendChild(h('div', { class: 'vista-previa', lang: 'ja', 'aria-label': 'Caracteres de esta lección' },
        kana.map(function (k) { return h('span', null, k); })));
    }
    if (!modes.length) {
      page.appendChild(h('p', null, 'Todavía no hay palabras que puedas leer con lo aprendido. Muy pronto las habrá.'));
    } else {
      var list = h('ul', { class: 'lista-modos' });
      modes.forEach(function (mode) {
        list.appendChild(h('li', null, h('a', { href: '#/leccion/' + id + '/practicar/' + mode, class: 'modo' + (mode === 'leccion' ? ' modo-principal' : '') },
          h('strong', null, MODES[mode].title),
          h('span', null, MODES[mode].desc))));
      });
      page.appendChild(list);
    }
    var printable = kana.filter(function (k) { return Array.from(k).length === 1; });
    if (printable.length) {
      page.appendChild(h('p', null, h('a', { href: '#/imprimir?leccion=' + encodeURIComponent(id), class: 'enlace' },
        App.ui.icon('imprimir', 18), 'Imprimir una hoja con estos caracteres')));
    }
    page.appendChild(h('p', null, h('a', { href: '#/leccion/' + id, class: 'enlace' }, 'Releer la lección')));
    App.ui.clear(container).appendChild(page);
  }

  // Gramática: el motor genérico; cuenta para la tarjeta 'gram:<id>'
  function grammarSession(container, lesson, id) {
    var back = '#/leccion/' + id + '/practicar';
    var exercises = App.n5ex.lessonExercises(lesson, id);
    App.progress.introduceCards(App.lessonTools.unknownWords(lesson).map(App.n5.cardId));
    App.engine.play(container, {
      title: 'Practicar: ' + (lesson.short || lesson.title),
      exercises: exercises,
      record: function (ex, ok) { App.progress.recordActivity(ok); },
      onEnd: function (r) { App.lessonTools.grammarRecord(id, r); App.achievements.check(); },
      onAgain: function () { grammarSession(container, lesson, id); },
      emptyText: 'Cuando quieras, aquí estará esta práctica.',
      exitHash: back,
      exitText: 'Listo'
    });
  }

  function practiceSession(container, lesson, id, mode) {
    var back = '#/leccion/' + id + '/practicar';
    if (lesson.kind === 'gramatica') { grammarSession(container, lesson, id); return; }
    var exercises = MODES[mode] ? buildExercises(lesson, mode) : [];
    if (!exercises.length) {
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
        App.ui.backLink(back, 'Practicar esta lección'),
        h('h1', { tabindex: '-1' }, MODES[mode] ? MODES[mode].title : 'Practicar'),
        h('p', null, mode === 'palabras' || mode === 'dictado'
          ? 'Todavía no hay palabras que puedas leer con lo aprendido. Muy pronto las habrá.'
          : 'Aquí no hay nada que practicar con esta lección.')));
      return;
    }
    // Los caracteres de la lección entran al repaso (como en la práctica de la lección)
    App.progress.introduceCards(App.lessonTools.lessonCardIds(lesson));
    App.exercises.run(container, {
      title: MODES[mode].title + ': ' + lesson.title,
      exercises: exercises,
      exitHash: back,
      retryWrong: mode !== 'papel' && mode !== 'prueba',
      finishText: 'Listo',
      onFinish: function () {
        App.progress.save();
        location.hash = back;
      }
    });
  }

  /** Se practica una lección cuando ya la hizo o la empezó (antes no se conocen sus caracteres). */
  function canPractice(id) {
    var l = App.progress.lesson(id);
    return App.path.isLessonOpen(id) && (l.done || l.step > 0);
  }

  function lessonPractice(container, id, mode) {
    var lesson = App.data.lessons[id];
    if (!App.path.isLessonOpen(id)) { location.replace('#/leccion/' + id); return; }
    if (!canPractice(id)) {
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
        App.ui.backLink('#/camino', 'Volver al camino'),
        h('h1', { tabindex: '-1' }, 'Practicar: ' + lesson.title),
        h('p', null, 'Esta lección todavía no la has visto. Cuando la empieces, aquí podrás practicarla.'),
        h('div', { class: 'acciones' }, h('a', { href: '#/leccion/' + id, class: 'boton primario' }, 'Empezar la lección'))));
      return;
    }
    if (mode) practiceSession(container, lesson, id, mode);
    else practiceMenu(container, lesson, id);
  }

  // ------------------------------------------------------------------
  // Repaso espaciado (#/repaso) y su tarjeta discreta del Camino
  // ------------------------------------------------------------------
  function dueKana() {
    return App.srs.dueIds(App.progress.state.cards, App.dates.today(), 'kana:')
      .map(App.kana.kanaFromCardId)
      .filter(function (k) { return k && App.kana.get(k); });
  }

  /** Todo lo que toca hoy: caracteres, palabras y gramática (ids de tarjetas). */
  function dueAll() { return App.n5ex.dueCards(); }

  /**
   * Tarjeta pequeña para arriba del Camino. Solo aparece si hay repasos y si
   * no la ocultó en Ajustes. Sin números en rojo ni «atrasados»: si hay
   * muchos (después de un descanso), no se muestra el total, solo una tanda.
   */
  // Si hoy ya hizo una tanda, lo que quede vuelve otro día: la tarjeta no
  // reaparece enseguida (se recuerda mientras la app esté abierta)
  var batchDoneOn = null;

  function reviewCard() {
    var s = App.progress.state;
    if (!s.settings.reviewCard) return null;
    var due = dueAll();
    var n = due.length;
    if (!n || batchDoneOn === App.dates.today()) return null;
    // «caracteres» o «palabras» si es solo eso; si hay de todo, «cosas»
    var onlyKana = due.every(function (id) { return id.indexOf('kana:') === 0; });
    var onlyWords = due.every(function (id) { return id.indexOf('vocab:') === 0; });
    var one = onlyKana ? '1 carácter listo' : onlyWords ? '1 palabra lista' : '1 cosa lista';
    var many = onlyKana ? 'caracteres listos' : onlyWords ? 'palabras listas' : 'cosas listas';
    var text = n === 1 ? 'Tienes ' + one + ' para repasar'
      : n <= REVIEW_BATCH ? 'Tienes ' + n + ' ' + many + ' para repasar'
        : 'Tienes ' + many + ' para repasar (con una tanda de ' + REVIEW_BATCH + ' es suficiente)';
    return h('div', { class: 'tarjeta-repaso' },
      h('p', null, text),
      h('a', { href: '#/repaso', class: 'boton chico' }, 'Repasar'));
  }

  /** Módulos que se pueden practicar enteros: los de kana con algo aprendido. */
  function mixModule(m) {
    return !!(m && m.mastery && m.mastery.script && App.path.isModuleOpen(m) && App.path.learnedKana(m.mastery.script).length >= 3);
  }

  function moduleExercises(m) {
    var script = m.mastery.script;
    var kana = App.exercises.pickForPractice(script, 12); // primero lo que más cuesta
    return App.kana.shuffle(App.exercises.mix(kana, kana.length, ['leer', 'oir', 'parecidos'])
      .concat(App.exercises.wordExercises('palabra', 2, { script: script }))
      .concat(App.exercises.wordExercises('dictado', 1, { script: script })));
  }

  function modulePractice(container, id) {
    var m = App.path.moduleById(id);
    if (!mixModule(m)) { location.replace('#/camino'); return; }
    App.exercises.run(container, {
      title: 'Práctica variada: ' + m.title,
      exercises: moduleExercises(m),
      exitHash: '#/camino',
      finishText: 'Volver al camino',
      onFinish: function () { App.progress.save(); location.hash = '#/camino'; }
    });
  }

  /**
   * Caracteres de un módulo que tocan hoy (los más atrasados primero).
   *
   * Esto arregla el bloqueo de la 1.3.0: el siguiente módulo se abre al
   * dominar el 90 % de los caracteres, y un carácter se domina acertándolo en
   * días distintos cuando le TOCA. Pero la tarjeta de repaso del Camino da una
   * sola tanda de 20 y se esconde, así que con 104 caracteres de hiragana
   * pasaban 6 días con «0 dominados» y Katakana se abría recién el día 13 (con
   * todo lo que toca, el día 5). Ahora el módulo que espera ofrece siempre
   * este repaso (sin insistir: es un botón, no un aviso).
   */
  function unlockReviewIds(m) {
    if (!m || !m.mastery || !m.mastery.script) return [];
    var ids = App.path.moduleKana(m).map(App.kana.cardId);
    return App.srs.dueIds(App.progress.state.cards, App.dates.today(), 'kana:').filter(function (id) { return ids.indexOf(id) !== -1; });
  }

  function unlockReview(container, id) {
    var m = App.path.moduleById(id);
    var due = unlockReviewIds(m).slice(0, REVIEW_BATCH);
    if (!m || !App.path.isModuleOpen(m)) { location.replace('#/camino'); return; }
    if (!due.length) {
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
        App.ui.backLink('#/camino', 'Volver al camino'),
        h('h1', { tabindex: '-1' }, 'Repasar ' + m.title),
        h('p', null, 'Por hoy no hay más caracteres de ' + m.title + ' para repasar. Volverán en los próximos días, justo cuando toque.')));
      return;
    }
    App.exercises.run(container, {
      title: 'Repasar ' + m.title,
      exercises: App.exercises.mix(due.map(App.kana.kanaFromCardId), due.length, ['leer', 'oir', 'parecidos']),
      exitHash: '#/camino',
      finishText: 'Volver al camino',
      onFinish: function () {
        App.progress.state.counters.reviews += 1;
        App.progress.save();
        App.achievements.check();
        location.hash = '#/camino';
      }
    });
  }

  function review(container, params) {
    if (params && params[0] === 'modulo') { modulePractice(container, params[1]); return; }
    if (params && params[0] === 'abrir') { unlockReview(container, params[1]); return; }
    var due = dueAll().slice(0, REVIEW_BATCH);
    if (!due.length) {
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
        App.ui.backLink('#/camino', 'Volver al camino'),
        h('h1', { tabindex: '-1' }, 'Repaso'),
        h('p', null, 'No hay nada para repasar ahora mismo. Tu memoria está al día.')));
      return;
    }
    App.exercises.run(container, {
      title: 'Repaso',
      exercises: App.n5ex.reviewExercises(due, App.voice.status() === 'lista'),
      exitHash: '#/camino',
      finishText: 'Volver al camino',
      onFinish: function () {
        batchDoneOn = App.dates.today();
        App.progress.state.counters.reviews += 1;
        App.progress.save();
        App.achievements.check();
        location.hash = '#/camino';
      }
    });
  }

  App.practice = { MODES: MODES, lessonKana: lessonKana, buildExercises: buildExercises, availableModes: availableModes,
    dueKana: dueKana, dueAll: dueAll, reviewCard: reviewCard, REVIEW_BATCH: REVIEW_BATCH,
    canPractice: canPractice, mixModule: mixModule, moduleExercises: moduleExercises, unlockReviewIds: unlockReviewIds };
  App.screens.lessonPractice = lessonPractice;
  App.screens.repaso = review;
})(window.App = window.App || {});
