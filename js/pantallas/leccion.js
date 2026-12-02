/*
 * leccion.js — Pantalla de una lección (#/leccion/<id>).
 *
 * Una lección es una lista de "pasos" que se recorren con Anterior y
 * Siguiente. El paso actual se guarda, así que si cierra la app a mitad,
 * al volver sigue donde iba.
 *
 * #/leccion/<id>/practicar… lleva a la práctica de la lección (practicar.js).
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };
  var C = function () { return App.screens.common; };

  function buildSteps(lesson) {
    var steps = [];
    if (lesson.kind === 'kana') {
      if ((lesson.intro && lesson.intro.length) || lesson.sections) steps.push({ type: 'intro' });
      lesson.items.forEach(function (k) { steps.push({ type: 'kana', kana: k }); });
      steps.push({ type: 'practica' });
    } else if (lesson.kind === 'texto') {
      lesson.sections.forEach(function (s) { steps.push({ type: 'seccion', section: s }); });
      if (lesson.quiz && lesson.quiz.length) steps.push({ type: 'quiz' });
    } else if (lesson.kind === 'parecidos') {
      steps.push({ type: 'intro' });
      steps.push({ type: 'grupos' });
      steps.push({ type: 'practica' });
    } else if (lesson.kind === 'lectura') {
      steps.push({ type: 'intro' });
      steps.push({ type: 'practica' });
    } else if (lesson.kind === 'gramatica') {
      // Fase 2. El paso de las palabras va siempre (así los pasos no cambian
      // de número): si ya las conoce todas, solo lo dice.
      if (App.n5ex.lessonWords(lesson).length) steps.push({ type: 'palabras' });
      steps.push({ type: 'explicacion' });
      steps.push({ type: 'ejemplos' });
      steps.push({ type: 'errores' });
      if (lesson.practice && lesson.practice.length) steps.push({ type: 'practica' });
    }
    steps.push({ type: 'cuaderno' });
    return steps;
  }

  function confusionChars(lesson) {
    var groups = lesson.script === 'hiragana' ? App.data.hiraganaConfusions : App.data.katakanaConfusions;
    var chars = [];
    groups.forEach(function (g) { g.chars.forEach(function (c) { if (chars.indexOf(c) === -1) chars.push(c); }); });
    return chars;
  }

  function practiceExercises(lesson) {
    if (lesson.kind === 'kana') {
      var list = [];
      lesson.items.forEach(function (k) {
        list.push(App.exercises.kanaExercise('leer', k));
        list.push(App.exercises.kanaExercise(App.kana.confusionsFor(k).length ? 'parecidos' : 'oir', k));
      });
      list = App.kana.shuffle(list);
      return list.slice(0, 24);
    }
    if (lesson.kind === 'parecidos') {
      return App.kana.shuffle(confusionChars(lesson).map(function (k) { return App.exercises.kanaExercise('parecidos', k); })).slice(0, 14);
    }
    if (lesson.kind === 'lectura') {
      var filter = { script: lesson.script, tags: lesson.tags };
      var ex = App.exercises.wordExercises('palabra', lesson.count || 12, filter);
      if (ex.length < (lesson.count || 12) && lesson.tags) {
        var more = App.exercises.wordExercises('palabra', (lesson.count || 12) - ex.length, { script: lesson.script });
        var seen = ex.map(function (e) { return e.word.word; });
        ex = ex.concat(more.filter(function (e) { return seen.indexOf(e.word.word) === -1; }));
      }
      return ex;
    }
    return [];
  }

  // Ids de tarjetas que enseña la lección (para el repaso espaciado)
  function lessonCardIds(lesson) {
    return (lesson.items || []).map(App.kana.cardId);
  }

  // ------------------------------------------------------------------
  // Gramática (Fase 2)
  // ------------------------------------------------------------------
  var ROLE_TEXT = { tema: 'tema', part: 'partícula', dato: 'lo que dices', fin: 'final cortés', preg: 'pregunta' };

  // La estructura de la frase, con un color por papel (sin muros de texto)
  function patternBlock(p) {
    return h('figure', { class: 'patron' },
      h('div', { class: 'patron-fila', lang: 'ja' }, p.parts.map(function (part) {
        return h('span', { class: 'patron-pieza rol-' + part[1] },
          h('span', { class: 'patron-texto' }, part[0]),
          h('span', { class: 'patron-etiqueta', lang: 'es' }, part[2] || ROLE_TEXT[part[1]] || ''));
      })),
      h('figcaption', null, '= ' + p.es));
  }

  function tableBlock(rows) {
    return h('table', { class: 'tabla-gramatica' },
      h('thead', null, h('tr', null, rows[0].map(function (c) { return h('th', { scope: 'col' }, c); }))),
      h('tbody', null, rows.slice(1).map(function (r) {
        return h('tr', null, r.map(function (c, i) { return i === 0 ? h('th', { scope: 'row' }, c) : h('td', { lang: 'ja', class: 'jp' }, c); }));
      })));
  }

  /** Las palabras de la lección que todavía no conoce. */
  function unknownWords(lesson) {
    return App.n5ex.lessonWords(lesson).filter(function (id) { return !App.n5.isKnown(id); });
  }

  /** La práctica de gramática cuenta para su tarjeta 'gram:<id>' al terminar. */
  function grammarRecord(id, r) {
    if (r.answered < 3) return;
    App.progress.introduceCards(['gram:' + id]);
    App.progress.recordAnswer('gram:' + id, r.correct / r.answered >= 2 / 3);
  }

  App.lessonTools = { practiceExercises: practiceExercises, lessonCardIds: lessonCardIds, confusionChars: confusionChars,
    unknownWords: unknownWords, grammarRecord: grammarRecord, patternBlock: patternBlock };

  function render(container, params) {
    var id = params[0];
    var lesson = App.data.lessons[id];
    if (!lesson) { location.replace('#/camino'); return; }
    if (params[1] === 'practicar' && App.path.isLessonOpen(id)) {
      App.screens.lessonPractice(container, id, params[2]);
      return;
    }
    if (!App.path.isLessonOpen(id)) {
      App.ui.clear(container);
      container.appendChild(h('div', { class: 'pantalla' },
        App.ui.backLink('#/camino', 'Volver al camino'),
        h('h1', { tabindex: '-1' }, lesson.title),
        h('p', null, 'Esta lección se abre cuando termines las anteriores. Vas por buen camino.')));
      return;
    }

    var module = App.path.moduleById(lesson.module);
    var steps = buildSteps(lesson);
    var saved = App.progress.lesson(id);
    var current = Math.min(saved.step || 0, steps.length - 1);

    function go(index) {
      // Al pasar las palabras de una lección de gramática, entran al repaso
      if (steps[current] && steps[current].type === 'palabras' && index > current) {
        App.progress.introduceCards(unknownWords(lesson).map(App.n5.cardId));
        App.achievements.check({ silent: true });
      }
      current = Math.max(0, Math.min(steps.length - 1, index));
      App.progress.setLessonStep(id, current);
      draw();
      window.scrollTo(0, 0);
      var title = container.querySelector('h1');
      if (title) title.focus();
    }

    function draw() {
      App.ui.clear(container);
      var step = steps[current];
      var page = h('div', { class: 'pantalla leccion' });
      page.appendChild(h('div', { class: 'fila-volver' },
        App.ui.backLink('#/camino', module.title),
        App.practice.canPractice(id) ? h('a', { href: '#/leccion/' + id + '/practicar', class: 'enlace chico' }, 'Practicar esta lección') : null));
      page.appendChild(h('header', { class: 'leccion-cabecera' },
        h('p', { class: 'sobretitulo' }, module.title + ' · paso ' + (current + 1) + ' de ' + steps.length),
        h('h1', { tabindex: '-1' }, lesson.title),
        App.ui.progressBar(current + 1, steps.length, 'Avance de la lección')));

      var body = h('div', { class: 'leccion-cuerpo' });
      page.appendChild(body);
      var nav = h('nav', { class: 'leccion-nav', 'aria-label': 'Pasos de la lección' });

      if (step.type === 'intro') {
        if (lesson.subtitle) body.appendChild(h('p', { class: 'subtitulo' }, lesson.subtitle));
        body.appendChild(h('div', { class: 'texto' }, (lesson.intro || []).map(function (p) { return h('p', null, App.ui.rich(p)); })));
        (lesson.sections || []).forEach(function (s) { body.appendChild(C().section(s)); });
        if (lesson.items && lesson.kind === 'kana') {
          body.appendChild(h('div', { class: 'vista-previa', lang: 'ja', 'aria-label': 'Caracteres de esta lección' },
            lesson.items.map(function (k) { return h('span', null, k); })));
        }
      } else if (step.type === 'kana') {
        body.appendChild(C().kanaCard(App.kana.get(step.kana)));
      } else if (step.type === 'seccion') {
        if (current === 0 && lesson.subtitle) body.appendChild(h('p', { class: 'subtitulo' }, lesson.subtitle));
        body.appendChild(C().section(step.section));
      } else if (step.type === 'quiz') {
        body.appendChild(h('h2', null, 'Pregunta de repaso'));
        body.appendChild(h('p', { class: 'pista' }, 'Sin nota: es solo para comprobar que la idea quedó clara.'));
        body.appendChild(C().quiz(lesson.quiz));
      } else if (step.type === 'grupos') {
        var groups = lesson.script === 'hiragana' ? App.data.hiraganaConfusions : App.data.katakanaConfusions;
        groups.forEach(function (g) {
          body.appendChild(h('section', { class: 'grupo-parecidos' },
            h('div', { class: 'grupo-glifos' }, g.chars.map(function (c) {
              var item = App.kana.get(c);
              return h('figure', null, App.strokes.glyph(c, { mode: 'fijo' }), h('figcaption', null, h('span', { lang: 'ja' }, c), ' ', item.romaji));
            })),
            h('p', null, g.explain)));
        });
      } else if (step.type === 'palabras') {
        drawWords(body);
      } else if (step.type === 'explicacion') {
        if (lesson.subtitle) body.appendChild(h('p', { class: 'subtitulo' }, lesson.subtitle));
        body.appendChild(h('div', { class: 'texto' }, (lesson.explain || []).map(function (p) { return h('p', null, App.ui.rich(p)); })));
        if (lesson.table) body.appendChild(tableBlock(lesson.table));
        if (lesson.patterns) body.appendChild(h('section', { class: 'patrones' }, h('h2', null, 'La estructura'), lesson.patterns.map(patternBlock)));
      } else if (step.type === 'ejemplos') {
        body.appendChild(h('h2', null, 'Ejemplos'));
        body.appendChild(h('p', { class: 'pista' }, 'Escucha cada frase. Con «Shadowing» puedes grabarte repitiéndola y comparar.'));
        (lesson.examples || []).forEach(function (e) {
          body.appendChild(h('div', { class: 'ejemplo-gramatica' },
            App.n5view.sentence(e.s, { es: e.es }),
            e.note ? h('p', { class: 'pista' }, e.note) : null));
        });
      } else if (step.type === 'errores') {
        body.appendChild(h('h2', null, 'Errores típicos de quien habla español'));
        body.appendChild(h('ul', { class: 'lista-errores' }, (lesson.mistakes || []).map(function (m) { return h('li', null, App.ui.rich(m)); })));
      } else if (step.type === 'practica') {
        drawPractice(body, nav);
      } else if (step.type === 'cuaderno') {
        body.appendChild(C().notebookBlock(lesson));
      }

      // Navegación
      if (current > 0) {
        nav.appendChild(h('button', { type: 'button', class: 'boton', onclick: function () { go(current - 1); } }, App.ui.icon('atras', 18), 'Anterior'));
      } else {
        nav.appendChild(h('span'));
      }
      if (step.type === 'cuaderno') {
        nav.appendChild(h('button', { type: 'button', class: 'boton primario', onclick: finish }, App.ui.icon('check', 18), 'Terminar lección'));
      } else if (step.type !== 'practica') {
        nav.appendChild(h('button', { type: 'button', class: 'boton primario', onclick: function () { go(current + 1); } }, 'Siguiente', App.ui.icon('flecha', 18)));
      }
      page.appendChild(nav);
      container.appendChild(page);
    }

    // Paso «palabras» (gramática): las que necesita la lección
    function drawWords(body) {
      var unknown = unknownWords(lesson);
      var all = App.n5ex.lessonWords(lesson);
      body.appendChild(h('h2', null, 'Antes de empezar: las palabras'));
      if (!unknown.length) {
        body.appendChild(h('p', null, 'Ya conoces todas las palabras de esta lección. ¡Bien!'));
        body.appendChild(h('details', null, h('summary', null, 'Verlas de todos modos (' + all.length + ')'),
          h('ul', { class: 'lista-palabras simple' }, all.map(function (wid) { return h('li', null, App.n5view.wordHead(App.n5.word(wid))); }))));
        return;
      }
      body.appendChild(h('p', null, unknown.length === 1 ? 'En esta lección aparece una palabra nueva para ti. Escúchala con calma:'
        : 'En esta lección aparecen ' + unknown.length + ' palabras nuevas para ti. Escúchalas con calma:'));
      body.appendChild(h('ul', { class: 'lista-palabras simple' }, unknown.map(function (wid) { return h('li', null, App.n5view.wordHead(App.n5.word(wid))); })));
      body.appendChild(h('p', { class: 'pista' }, 'Al seguir, entran a tu repaso para que no se te olviden. No hace falta memorizarlas ahora.'));
    }

    function drawGrammarPractice(body, nav) {
      var exercises = App.n5ex.lessonExercises(lesson, id);
      body.appendChild(h('h2', null, 'Práctica'));
      body.appendChild(h('p', null, 'Unos ejercicios cortos con lo que acabas de ver (' + exercises.length + '). Sin prisa.'));
      var start = h('button', { type: 'button', class: 'boton primario' }, 'Empezar práctica', App.ui.icon('flecha', 18));
      var skip = h('button', { type: 'button', class: 'boton' }, 'Prefiero practicar después');
      start.addEventListener('click', function () {
        App.progress.introduceCards(unknownWords(lesson).map(App.n5.cardId));
        var holder = h('div');
        App.ui.clear(container);
        container.appendChild(holder);
        App.engine.play(holder, {
          title: 'Práctica: ' + (lesson.short || lesson.title),
          exercises: exercises,
          record: function (ex, ok) { App.progress.recordActivity(ok); },
          onEnd: function (r) { grammarRecord(id, r); App.achievements.check({ silent: true }); },
          onDone: function () { go(current + 1); },
          emptyText: 'Cuando quieras, la práctica te espera en «Practicar esta lección».',
          exitText: 'Continuar con la lección'
        });
      });
      skip.addEventListener('click', function () { go(current + 1); });
      body.appendChild(h('div', { class: 'acciones' }, skip, start));
    }

    function drawPractice(body, nav) {
      if (lesson.kind === 'gramatica') { drawGrammarPractice(body, nav); return; }
      var exercises = practiceExercises(lesson);
      body.appendChild(h('h2', null, 'Práctica'));
      if (!exercises.length) {
        body.appendChild(h('p', null, 'Todavía no hay palabras que puedas leer con lo aprendido. ¡Sigue y vuelve luego!'));
        nav.appendChild(h('button', { type: 'button', class: 'boton primario', onclick: function () { go(current + 1); } }, 'Siguiente', App.ui.icon('flecha', 18)));
        return;
      }
      body.appendChild(h('p', null, lesson.kind === 'lectura'
        ? 'Vas a leer ' + exercises.length + ' palabras. Léelas en voz alta antes de escribir.'
        : 'Unos ejercicios cortos para fijar lo que acabas de ver (' + exercises.length + '). Sin prisa.'));
      var start = h('button', { type: 'button', class: 'boton primario' }, 'Empezar práctica', App.ui.icon('flecha', 18));
      var skip = h('button', { type: 'button', class: 'boton' }, 'Prefiero practicar después');
      start.addEventListener('click', function () {
        // Los caracteres entran al repaso desde ahora
        App.progress.introduceCards(lessonCardIds(lesson));
        var holder = h('div');
        App.ui.clear(container);
        container.appendChild(holder);
        App.exercises.run(holder, {
          title: 'Práctica: ' + lesson.title,
          exercises: exercises,
          finishText: 'Continuar con la lección',
          onFinish: function () { go(current + 1); }
        });
      });
      skip.addEventListener('click', function () { go(current + 1); });
      body.appendChild(h('div', { class: 'acciones' }, skip, start));
    }

    function finish() {
      App.progress.introduceCards(lessonCardIds(lesson));
      if (lesson.kind === 'gramatica') {
        // Sus palabras y la propia gramática entran al repaso
        App.progress.introduceCards(unknownWords(lesson).map(App.n5.cardId).concat(lesson.practice && lesson.practice.length ? ['gram:' + id] : []));
      }
      App.progress.completeLesson(id);
      App.achievements.check();
      var next = App.path.nextLesson();
      App.ui.clear(container);
      // Al final, opcionales: escritura a mano y mini prueba (si la lección tiene con qué)
      var base = '#/leccion/' + id + '/practicar/';
      var extras = ['papel', 'prueba'].filter(function (mode) {
        return App.practice.buildExercises(lesson, mode).length > 0;
      });
      var page = h('div', { class: 'pantalla centro-vertical' },
        h('h1', { tabindex: '-1' }, '¡Lección terminada!'),
        h('p', { class: 'grande' }, lesson.title),
        lesson.items ? h('p', null, 'Estos caracteres entran a tu repaso. Volverán justo cuando haga falta para que se queden contigo.') : null,
        lesson.kind === 'gramatica' ? h('p', null, 'Esta lección y sus palabras entran a tu repaso. Volverán de vez en cuando para que se queden contigo.') : null,
        lesson.kind === 'gramatica' ? dojoHint(id) : null,
        extras.length ? h('section', { class: 'tarjeta opcionales' },
          h('h2', null, 'Si te quedan ganas (opcional)'),
          h('div', { class: 'acciones' }, extras.map(function (mode) {
            return h('a', { href: base + mode, class: 'boton' }, App.practice.MODES[mode].title);
          })),
          h('p', { class: 'pista' }, 'Cuando quieras, también están en «Practicar esta lección».')) : null,
        h('div', { class: 'acciones columna' },
          next ? h('a', { href: '#/leccion/' + next, class: 'boton primario' }, 'Siguiente: ' + App.data.lessons[next].title) : null,
          h('a', { href: '#/camino', class: 'boton' + (next ? '' : ' primario') }, 'Volver al camino')));
      container.appendChild(page);
      page.querySelector('h1').focus();
    }

    draw();
  }

  // Si la lección abre un tema del Dōjō, se avisa (sin obligar)
  function dojoHint(id) {
    var t = (App.data.dojoTopics || []).filter(function (x) { return x.unlock && x.unlock.lesson === id; });
    if (!t.length) return null;
    return h('p', { class: 'pista' }, 'Se abrió en el Dōjō: ', t.map(function (x, i) {
      return [i ? ' y ' : '', h('a', { href: '#/dojo/' + x.id }, x.title)];
    }), '.');
  }

  App.screens.leccion = render;
})(window.App = window.App || {});
