/*
 * dojo.js (pantalla) — El Dōjō (道場), práctica libre.
 *
 *   #/dojo                         lista de temas
 *   #/dojo/<tema>                  ficha del tema, estadísticas y «Entrenar»
 *   #/dojo/<tema>/entrenar?n=10    sesión (n = 10, 20 o libre)
 *
 * Las reglas (qué está abierto, qué se guarda) están en js/dojo.js; los
 * temas, en js/datos/dojo-temas.js; los ejercicios, en js/motor*.js.
 * Recordatorio: practicar aquí no cambia el camino ni el repaso.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  // '2026-12-02' → '2 dic'
  function shortDate(key) {
    var p = App.dates.pretty(key).split(' de ');
    return p[0] + ' ' + p[1].slice(0, 3);
  }

  function amountLabel(n) { return n === 0 ? 'Libre' : String(n); }

  // Línea corta de aciertos de un tema (o null si no lo ha practicado)
  function statsLine(topic) {
    var t = App.dojo.topicStats(topic.id);
    if (!t || !t.ans) return 'Aún no lo has practicado.';
    return t.ans + (t.ans === 1 ? ' ejercicio entrenado' : ' ejercicios entrenados');
  }

  // ------------------------------------------------------------------
  // Lista de temas
  // ------------------------------------------------------------------
  function list(container) {
    var d = App.progress.state.dojo;
    var page = h('div', { class: 'pantalla dojo' },
      h('header', null,
        h('h1', { tabindex: '-1' }, 'Dōjō ', h('span', { lang: 'ja' }, '(道場)')),
        h('p', { class: 'sobretitulo' }, 'práctica libre')),
      h('p', { class: 'subtitulo' }, 'En japonés, un dōjō es el lugar donde se entrena. Aquí practicas el tema que quieras, cuando quieras.'),
      h('p', { class: 'pista' }, 'Lo que hagas aquí no cambia tu camino ni tu repaso (solo suma como día de estudio). Los temas se van abriendo a medida que avanzas en el camino.'));

    var reinforce = App.dojo.toReinforce();
    if (reinforce.length) {
      page.appendChild(h('section', { class: 'tarjeta sugerencia' },
        h('h2', null, 'Temas para reforzar'),
        h('p', null, 'Una sugerencia, por si te apetece: a estos temas les vendría bien otra vuelta. Un rato más aquí y se nota.'),
        h('ul', { class: 'lista-simple' }, reinforce.map(function (t) {
          return h('li', null, h('a', { href: '#/dojo/' + t.id }, t.title));
        }))));
    }

    var ul = h('ul', { class: 'lista-modos temas-dojo' });
    App.dojo.topics().forEach(function (t) {
      if (App.dojo.isOpen(t)) {
        ul.appendChild(h('li', null, h('a', { href: '#/dojo/' + t.id, class: 'modo tema-dojo' },
          h('span', { class: 'tema-jp', lang: 'ja', 'aria-hidden': 'true' }, (t.jp || '').split('・').map(function (p) { return h('span', { class: 'tema-jp-linea' }, p); })),
          h('span', { class: 'tema-texto' },
            h('strong', null, t.title),
            h('span', null, t.summary),
            h('span', { class: 'tema-cifra' }, statsLine(t))))));
      } else {
        ul.appendChild(h('li', null, h('div', { class: 'modo tema-dojo cerrado' },
          h('span', { class: 'tema-jp', 'aria-hidden': 'true' }, App.ui.icon('candado', 22)),
          h('span', { class: 'tema-texto' },
            h('strong', null, t.title),
            h('span', null, App.dojo.lockedText(t))))));
      }
    });
    page.appendChild(ul);
    if (d.answered) {
      page.appendChild(h('p', { class: 'pista centro' }, 'Llevas ' + d.answered + (d.answered === 1 ? ' ejercicio' : ' ejercicios') + ' en el dōjō. Todo suma.'));
    }
    App.ui.clear(container).appendChild(page);
  }

  // ------------------------------------------------------------------
  // Ficha del tema ("Para tu cuaderno", imprimible)
  // ------------------------------------------------------------------
  function sheetBlock(topic) {
    var sh = topic.sheet;
    var printBtn = h('button', { type: 'button', class: 'boton chico no-imprimir' }, App.ui.icon('imprimir', 18), 'Imprimir esta ficha');
    printBtn.addEventListener('click', function () { App.screens.common.printOnly('imprimiendo-cuaderno'); });
    return h('section', { class: 'cuaderno ficha-dojo', 'aria-labelledby': 'ficha-titulo' },
      h('h2', { id: 'ficha-titulo' }, App.ui.icon('cuaderno', 20), 'Para tu cuaderno'),
      h('p', { class: 'cuaderno-sub' }, 'Dōjō · ' + topic.title),
      h('h3', null, 'Lo clave'),
      h('ul', { class: 'cuaderno-lista' }, sh.rules.map(function (r) { return h('li', null, h('span', null, App.ui.rich(r))); })),
      h('h3', null, 'Ejemplos'),
      h('ul', { class: 'cuaderno-lista' }, sh.examples.map(function (e) {
        // Fase 2: el ejemplo puede ser una frase en bloques (con furigana)
        return h('li', null, e.s ? h('span', { class: 'cuaderno-kana ficha-ejemplo' }, App.n5view.jp(e.s)) : h('span', { class: 'cuaderno-kana ficha-ejemplo', lang: 'ja' }, e.jp), h('span', null, e.text));
      })),
      h('h3', null, 'Errores comunes'),
      h('ul', { class: 'cuaderno-lista' }, sh.mistakes.map(function (m) { return h('li', null, h('span', null, App.ui.rich(m))); })),
      h('p', { class: 'pista no-imprimir' }, 'Cópiala a mano con calma: escribir ayuda a recordar.'),
      printBtn);
  }

  // Barritas con el porcentaje de cada día de práctica (los últimos 8)
  function historyBlock(topic) {
    var hist = App.dojo.history(topic.id, 8);
    if (!hist.length) return null;
    var box = h('section', { class: 'tarjeta historial-dojo' }, h('h2', null, 'Tus aciertos en este tema'));
    var r = App.dojo.recent(topic.id, 20);
    box.appendChild(h('p', { class: 'meta-texto' }, r.pct + ' % en lo más reciente'));
    var chart = h('ol', { class: 'barritas', 'aria-label': 'Porcentaje de aciertos por día de práctica' });
    hist.forEach(function (d) {
      chart.appendChild(h('li', { title: App.dates.pretty(d.date) + ': ' + d.pct + ' % (' + d.ok + ' de ' + d.ans + ')' },
        h('span', { class: 'barrita' }, h('span', { style: 'height:' + Math.max(4, d.pct) + '%' })),
        h('span', { class: 'barrita-cifra' }, d.pct + ' %'),
        h('span', { class: 'barrita-fecha' }, shortDate(d.date))));
    });
    box.appendChild(chart);
    var tr = App.dojo.trend(topic.id);
    if (tr && tr.up) {
      // Solo se comenta cuando mejoró: nunca una comparación hacia abajo
      if (tr.up) box.appendChild(h('p', { class: 'pista' }, 'Tu primer día: ' + tr.from + ' %. Lo más reciente: ' + tr.to + ' %. ¡Se nota el entrenamiento!'));
    }
    return box;
  }

  function topicPage(container, topic) {
    var page = h('div', { class: 'pantalla dojo-tema' },
      App.ui.backLink('#/dojo', 'Dōjō'),
      h('h1', { tabindex: '-1' }, topic.title),
      h('p', { class: 'subtitulo' }, topic.summary));

    if (!App.dojo.isOpen(topic)) {
      page.appendChild(h('p', { class: 'nota-suave' }, App.dojo.lockedText(topic)));
      page.appendChild(h('a', { href: '#/camino', class: 'boton' }, 'Ver el camino'));
      App.ui.clear(container).appendChild(page);
      return;
    }

    var available = App.dojo.exercisesFor(topic).length;
    var start = h('section', { class: 'tarjeta empezar-dojo' }, h('h2', null, 'Entrenar'));
    if (!available) {
      var phase2 = (topic.use || []).some(function (u) { return u.gen === 'oraciones'; });
      start.appendChild(h('p', null, phase2
        ? 'Los ejercicios de este tema solo usan palabras que ya estás aprendiendo, y todavía no hay suficientes. Aprende algunas en Vocabulario (o termina la lección de gramática) y vuelve.'
        : 'Todavía no hay ejercicios con los caracteres que llevas aprendidos. ¡Sigue el camino y vuelve pronto!'));
      if (phase2) start.appendChild(h('a', { href: '#/vocabulario', class: 'boton' }, 'Ir a Vocabulario'));
    } else {
      var amount = App.progress.state.dojo.amount;
      var seg = h('div', { class: 'segmentos', role: 'radiogroup', 'aria-label': 'Cuántos ejercicios' });
      App.dojo.AMOUNTS.forEach(function (n) {
        var b = h('button', { type: 'button', role: 'radio', 'aria-checked': n === amount ? 'true' : 'false' }, amountLabel(n));
        b.addEventListener('click', function () {
          amount = n;
          seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        });
        seg.appendChild(b);
      });
      var go = h('button', { type: 'button', class: 'boton primario' }, 'Empezar', App.ui.icon('flecha', 18));
      go.addEventListener('click', function () {
        App.dojo.setAmount(amount);
        location.hash = '#/dojo/' + topic.id + '/entrenar?n=' + (amount === 0 ? 'libre' : amount);
      });
      start.appendChild(h('p', null, '¿Cuántos ejercicios quieres hacer?'));
      start.appendChild(seg);
      start.appendChild(h('p', { class: 'pista' }, 'Sin reloj: ve a tu ritmo. En «Libre» sigues hasta que decidas parar.'));
      start.appendChild(h('div', { class: 'acciones' }, go));
    }
    page.appendChild(start);
    var hist = historyBlock(topic);
    if (hist) page.appendChild(hist);
    page.appendChild(sheetBlock(topic));
    App.ui.clear(container).appendChild(page);
  }

  // ------------------------------------------------------------------
  // Sesión de entrenamiento
  // ------------------------------------------------------------------
  function train(container, topic, query) {
    if (!App.dojo.isOpen(topic)) { location.replace('#/dojo/' + topic.id); return; }
    var free = query.n === 'libre';
    var n = query.n === '20' ? 20 : 10;
    var pool = App.dojo.exercisesFor(topic);
    if (!pool.length) { location.replace('#/dojo/' + topic.id); return; }
    var seen = {};
    function batch(count) {
      var list = App.engine.pick(pool, count, seen);
      list.forEach(function (ex) { seen[ex.key] = true; });
      // Si ya salieron todos, se empieza otra vuelta
      if (Object.keys(seen).length >= pool.length) seen = {};
      return list;
    }
    App.engine.play(container, {
      title: topic.title,
      exercises: batch(free ? 10 : n),
      more: free ? function () { return batch(10); } : null,
      record: function (ex, ok) { App.dojo.record(topic.id, ok); },
      onEnd: function (r) {
        if (r.answered) {
          App.dojo.finishSession();
          App.achievements.check();
        }
      },
      onAgain: function () { train(container, topic, query); },
      exitHash: '#/dojo/' + topic.id,
      exitText: 'Volver al tema'
    });
  }

  function render(container, params, query) {
    if (!params[0]) { list(container); return; }
    var topic = App.dojo.topicById(params[0]);
    if (!topic) { location.replace('#/dojo'); return; }
    if (params[1] === 'entrenar') train(container, topic, query || {});
    else topicPage(container, topic);
  }

  App.screens.dojo = render;
})(window.App = window.App || {});
