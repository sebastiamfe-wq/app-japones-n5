/*
 * practica.js — Menú de práctica (#/practica) y sesiones (#/practica/<modo>).
 *
 * Si la dirección trae "?plan=bloque", al terminar se marca ese bloque del
 * plan de hoy como hecho.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  var MODES = {
    repaso: { title: 'Repaso del día', desc: 'Los caracteres que tocan hoy, justo antes de que se olviden.' },
    mezcla: { title: 'Práctica variada', desc: 'Un poco de todo con lo que ya conoces.' },
    leer: { title: 'Ver y escribir el romaji', desc: 'Aparece un kana y escribes cómo se lee.' },
    oir: { title: 'Oír y elegir', desc: 'Escuchas un sonido y eliges el carácter.' },
    parecidos: { title: 'Caracteres parecidos', desc: 'Elegir entre los que se confunden.' },
    palabras: { title: 'Leer palabras', desc: 'Palabras completas con lo que ya sabes.' },
    dictado: { title: 'Dictado', desc: 'Oyes una palabra y la escribes en kana.' },
    papel: { title: 'Escritura en papel', desc: 'La app dice un sonido, tú lo escribes en el cuaderno y comparas.' },
    prueba: { title: 'Mini prueba', desc: 'Unas preguntas cortitas para ver tu avance, sin presión.' }
  };

  function scriptParam(query) {
    return query.s === 'hiragana' || query.s === 'katakana' ? query.s : null;
  }

  function buildExercises(mode, query) {
    var script = scriptParam(query);
    var c = App.plan.counts();
    var s = App.progress.state;
    if (mode === 'repaso') {
      var due = App.srs.dueIds(s.cards, App.dates.today(), 'kana:').map(App.kana.kanaFromCardId)
        .filter(function (k) { return App.kana.get(k) && (!script || App.kana.get(k).script === script); })
        .slice(0, c.repaso);
      return App.exercises.mix(due, due.length, ['leer', 'oir', 'parecidos']);
    }
    if (mode === 'mezcla') {
      var kana = App.exercises.pickForPractice(script, Math.round(c.practica * 0.75));
      var list = App.exercises.mix(kana, kana.length, ['leer', 'oir', 'parecidos']);
      var words = App.exercises.wordExercises('palabra', Math.ceil(c.practica * 0.15), script ? { script: script } : null)
        .concat(App.exercises.wordExercises('dictado', Math.ceil(c.practica * 0.1), script ? { script: script } : null));
      return App.kana.shuffle(list.concat(words));
    }
    if (mode === 'leer' || mode === 'oir' || mode === 'parecidos') {
      var pool = App.exercises.pickForPractice(script, 12, mode === 'parecidos' ? function (k) { return App.kana.confusionsFor(k).length > 0; } : null);
      return App.exercises.mix(pool, pool.length, [mode]);
    }
    if (mode === 'palabras') return App.exercises.wordExercises('palabra', 10, script ? { script: script } : null);
    if (mode === 'dictado') return App.exercises.wordExercises('dictado', 8, script ? { script: script } : null);
    if (mode === 'papel') {
      var paper = App.exercises.pickForPractice(script, c.escritura);
      return paper.map(function (k) { return App.exercises.kanaExercise('papel', k); });
    }
    if (mode === 'prueba') {
      var quiz = App.exercises.pickForPractice(script, c.prueba);
      var ex = App.exercises.mix(quiz, quiz.length, ['leer', 'oir', 'parecidos', 'leer']);
      var w = App.exercises.wordExercises('palabra', 2, script ? { script: script } : null);
      return App.kana.shuffle(ex.slice(0, Math.max(0, quiz.length - w.length)).concat(w));
    }
    return [];
  }

  function menu(container) {
    var learned = App.path.learnedKana();
    var page = h('div', { class: 'pantalla' },
      h('h1', { tabindex: '-1' }, 'Practicar'),
      h('p', { class: 'subtitulo' }, 'Elige cómo quieres practicar. Todo lo que hagas aquí también cuenta para tu repaso.'));
    if (!learned.length) {
      page.appendChild(h('div', { class: 'tarjeta' },
        h('p', null, 'Aquí vas a practicar los caracteres que aprendas. Empieza por tu primera lección y vuelve.'),
        h('a', { href: '#/camino', class: 'boton primario' }, 'Ir al camino')));
      App.ui.clear(container).appendChild(page);
      return;
    }
    var hasHira = App.path.learnedKana('hiragana').length > 0;
    var hasKata = App.path.learnedKana('katakana').length > 0;
    var current = 'todos';
    var filter = null;
    if (hasHira && hasKata) {
      filter = h('div', { class: 'segmentos', role: 'radiogroup', 'aria-label': 'Qué practicar' });
      [['todos', 'Todo'], ['hiragana', 'Hiragana'], ['katakana', 'Katakana']].forEach(function (opt) {
        var b = h('button', { type: 'button', role: 'radio', 'aria-checked': opt[0] === current ? 'true' : 'false' }, opt[1]);
        b.addEventListener('click', function () {
          current = opt[0];
          filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
          drawLinks();
        });
        filter.appendChild(b);
      });
      page.appendChild(filter);
    }
    page.appendChild(h('p', { class: 'pista' }, 'Conoces ' + learned.length + ' caracteres.'));
    var links = h('ul', { class: 'lista-modos' });
    page.appendChild(links);

    function drawLinks() {
      App.ui.clear(links);
      Object.keys(MODES).forEach(function (mode) {
        var suffix = current === 'todos' ? '' : '?s=' + current;
        links.appendChild(h('li', null, h('a', { href: '#/practica/' + mode + suffix, class: 'modo' },
          h('strong', null, MODES[mode].title),
          h('span', null, MODES[mode].desc))));
      });
    }
    drawLinks();
    page.appendChild(h('p', null, h('a', { href: '#/imprimir', class: 'enlace' }, App.ui.icon('imprimir', 18), 'Imprimir hojas de práctica para el cuaderno')));
    App.ui.clear(container).appendChild(page);
  }

  function render(container, params, query) {
    var mode = params[0];
    if (!mode || !MODES[mode]) { menu(container); return; }
    var exercises = buildExercises(mode, query);
    var back = query.plan ? '#/hoy' : '#/practica';
    if (!exercises.length) {
      var msg = mode === 'repaso' ? 'No hay nada pendiente de repaso ahora mismo. ¡Tu memoria está al día!' :
        (mode === 'palabras' || mode === 'dictado') ? 'Todavía no hay palabras que puedas leer con lo aprendido. Muy pronto las habrá.' :
          'Primero termina una lección para tener caracteres que practicar.';
      if (query.plan === 'repaso' && mode === 'repaso') App.plan.markDone('repaso');
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
        App.ui.backLink(back),
        h('h1', { tabindex: '-1' }, MODES[mode].title),
        h('p', null, msg)));
      return;
    }
    App.exercises.run(container, {
      title: MODES[mode].title,
      exercises: exercises,
      exitHash: back,
      retryWrong: mode !== 'papel' && mode !== 'prueba',
      finishText: query.plan ? 'Volver a «Hoy te toca»' : 'Volver a Practicar',
      onFinish: function () {
        if (mode === 'repaso') App.progress.state.counters.reviews += 1;
        if (query.plan) App.plan.markDone(query.plan);
        App.progress.save();
        App.achievements.check();
        location.hash = back;
      }
    });
  }

  App.screens.practica = render;
})(window.App = window.App || {});
