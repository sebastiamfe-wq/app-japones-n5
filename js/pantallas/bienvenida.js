/*
 * bienvenida.js — Bienvenida y configuración inicial (#/bienvenida) y la
 * prueba inicial opcional de hiragana (#/prueba-inicial).
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  function welcome(container) {
    var s = App.progress.state;
    var step = 0;

    function draw() {
      var page = h('div', { class: 'pantalla bienvenida' });
      var dots = h('p', { class: 'sobretitulo' }, 'Paso ' + (step + 1) + ' de 4');
      if (step === 0) {
        page.appendChild(h('div', { class: 'logo-grande', 'aria-hidden': 'true' }, App.strokes.glyph('道', { mode: 'fijo', numbers: false, guides: false })));
        page.appendChild(h('h1', { tabindex: '-1', lang: 'ja', class: 'titulo-app' }, window.APP_CONFIG.name));
        page.appendChild(h('p', { class: 'subtitulo centro' }, window.APP_CONFIG.nameReading + ' · ' + window.APP_CONFIG.nameMeaning));
        page.appendChild(h('ul', { class: 'puntos' },
          h('li', null, h('strong', null, 'Un camino paso a paso. '), 'Lecciones cortas, en orden. Cuando quieras practicar, vuelves a la lección que elijas y tocas «Practicar».'),
          h('li', null, h('strong', null, 'Repaso en el momento justo. '), 'Lo que aprendes vuelve justo antes de olvidarse. Un carácter queda dominado cuando lo aciertas en días distintos.'),
          h('li', null, h('strong', null, 'Tu cuaderno es parte del método. '), 'Escribirás a mano, con el orden de trazos y hojas para imprimir.'),
          h('li', null, h('strong', null, 'Sin presión. '), 'No hay rachas que se rompan. Cada paso suma y ganas sellos para tu libreta.')));
        page.appendChild(h('div', { class: 'acciones' }, h('button', { type: 'button', class: 'boton primario', onclick: function () { step = 1; draw(); } }, 'Empezar', App.ui.icon('flecha', 18))));
      } else if (step === 1) {
        page.appendChild(dots);
        page.appendChild(h('h1', { tabindex: '-1' }, '¿Quieres una meta diaria?'));
        page.appendChild(h('p', { class: 'subtitulo' }, 'Es solo una preferencia: su avance se ve en la Libreta y, si un día no llegas, no pasa nada. Puedes cambiarla o quitarla cuando quieras en Ajustes.'));
        var fs = h('fieldset', { class: 'grupo-radio grande' }, h('legend', { class: 'sr-only' }, 'Meta diaria'));
        [30, 45, 60, 90, 120, 0].forEach(function (m) {
          var id = 'min-' + m;
          var on = s.settings.dailyGoalOn;
          var input = h('input', { type: 'radio', name: 'minutos', id: id, value: m,
            checked: (m === 0 ? !on : on && m === s.settings.dailyMinutes) ? true : null });
          input.addEventListener('change', function () {
            s.settings.dailyGoalOn = m > 0;
            if (m > 0) s.settings.dailyMinutes = m;
            App.progress.save();
          });
          fs.appendChild(h('div', { class: 'radio' }, input, h('label', { for: id },
            m === 0 ? 'Sin meta diaria por ahora' : m + ' minutos al día' + (m === 90 ? ' (recomendado para ti)' : ''))));
        });
        page.appendChild(fs);
        page.appendChild(h('div', { class: 'acciones' },
          h('button', { type: 'button', class: 'boton', onclick: function () { step = 0; draw(); } }, 'Atrás'),
          h('button', { type: 'button', class: 'boton primario', onclick: function () { step = 2; draw(); } }, 'Siguiente', App.ui.icon('flecha', 18))));
      } else if (step === 2) {
        page.appendChild(dots);
        page.appendChild(h('h1', { tabindex: '-1' }, 'Tu primera meta semanal'));
        page.appendChild(h('p', { class: 'subtitulo' }, 'Algo pequeño y alcanzable. Cada lunes empieza una semana nueva y podrás ajustarla.'));
        page.appendChild(App.screens.goalForm(function () { step = 3; draw(); }));
        page.appendChild(h('div', { class: 'acciones' },
          h('button', { type: 'button', class: 'boton', onclick: function () { step = 1; draw(); } }, 'Atrás'),
          h('button', { type: 'button', class: 'boton discreto', onclick: function () { step = 3; draw(); } }, 'Elegirla después')));
      } else {
        page.appendChild(dots);
        page.appendChild(h('h1', { tabindex: '-1' }, '¿Ya conoces algo de hiragana?'));
        page.appendChild(h('p', null, 'Si quieres, haz una prueba rápida: te muestro cada carácter y escribes cómo se lee. Lo que sepas se marca como aprendido, y aun así volverá en el repaso para confirmarlo.'));
        page.appendChild(h('p', { class: 'pista' }, 'También puedes hacerla más tarde desde «Más».'));
        page.appendChild(h('div', { class: 'acciones columna' },
          h('button', { type: 'button', class: 'boton primario', onclick: function () { finish('#/prueba-inicial'); } }, 'Hacer la prueba'),
          h('button', { type: 'button', class: 'boton', onclick: function () { finish('#/camino'); } }, 'Empezar desde cero')));
        // Una sola vez aquí (y siempre en «Más»): instalarla como app de verdad
        page.appendChild(App.install.button('Instalar la app en este dispositivo'));
      }
      App.ui.clear(container).appendChild(page);
      var title = page.querySelector('h1');
      if (title) title.focus();
    }

    function finish(target) {
      s.settings.onboarded = true;
      App.progress.save();
      location.hash = target;
    }
    draw();
  }

  // ------------------------------------------------------------------
  // Prueba inicial de hiragana
  // ------------------------------------------------------------------
  function placement(container) {
    var items = App.kana.list({ script: 'hiragana', group: 'basico' });
    var known = [];
    var index = 0;

    function intro() {
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
        h('h1', { tabindex: '-1' }, 'Prueba inicial de hiragana'),
        h('p', null, 'Verás los ' + items.length + ' caracteres básicos, uno por uno. Escribe cómo se lee (por ejemplo «ka»). Si no lo sabes, toca «No lo sé»: es completamente normal.'),
        h('p', { class: 'pista' }, 'Puedes terminar cuando quieras; se guarda lo que hayas respondido.'),
        h('div', { class: 'acciones' },
          h('a', { href: '#/camino', class: 'boton' }, 'Ahora no'),
          h('button', { type: 'button', class: 'boton primario', onclick: ask }, 'Empezar'))));
      container.querySelector('h1').focus();
    }

    function ask() {
      if (index >= items.length) { results(); return; }
      var item = items[index];
      var input = h('input', { type: 'text', id: 'resp-prueba', class: 'respuesta', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      var form = h('form', { class: 'form-respuesta' },
        h('label', { for: 'resp-prueba', class: 'etiqueta' }, 'Escribe el romaji'),
        h('div', { class: 'fila-respuesta' }, input, h('button', { type: 'submit', class: 'boton primario' }, 'Siguiente')));
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!input.value.trim()) { input.focus(); return; }
        if (App.kana.acceptsRomaji(item, input.value)) known.push(item.kana);
        index += 1;
        ask();
      });
      var dontKnow = h('button', { type: 'button', class: 'boton' }, 'No lo sé');
      dontKnow.addEventListener('click', function () { index += 1; ask(); });
      var stop = h('button', { type: 'button', class: 'boton discreto' }, 'Terminar aquí');
      stop.addEventListener('click', results);
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla sesion' },
        h('div', { class: 'sesion-cabecera' },
          h('h1', null, 'Prueba inicial'),
          h('p', { class: 'sesion-contador' }, (index + 1) + ' de ' + items.length),
          App.ui.progressBar(index, items.length, 'Avance de la prueba')),
        h('div', { class: 'ejercicio' },
          h('div', { class: 'kana-grande', lang: 'ja' }, item.kana),
          form,
          h('div', { class: 'acciones' }, stop, dontKnow))));
      input.focus();
    }

    function results() {
      App.progress.markKnown(known.map(App.kana.cardId));
      // Las filas que ya conoce completas se marcan como lecciones terminadas
      var rowsDone = [];
      App.data.modules.filter(function (m) { return m.id === 'hiragana'; })[0].lessons.forEach(function (lid) {
        var l = App.data.lessons[lid];
        if (l.kind === 'kana' && l.items.every(function (k) { return known.indexOf(k) !== -1; })) {
          App.progress.completeLesson(lid);
          rowsDone.push(l.title);
        }
      });
      var s = App.progress.state;
      s.placement = { done: true, date: App.dates.today() };
      App.progress.save();
      App.achievements.check({ silent: true });

      var page = h('div', { class: 'pantalla' },
        h('h1', { tabindex: '-1' }, known.length ? '¡Ya traes una buena base!' : 'Empezamos desde el principio'),
        h('p', null, known.length
          ? 'Reconociste ' + known.length + ' de ' + items.length + ' caracteres. Quedaron marcados como aprendidos y volverán en tu repaso de mañana para confirmarlo.'
          : 'No pasa nada: para eso está el camino. Vamos fila por fila.'),
        known.length ? h('p', { class: 'lista-kana', lang: 'ja' }, known.join(' ')) : null,
        rowsDone.length ? h('p', { class: 'pista' }, 'Filas que ya puedes saltarte (igual puedes abrirlas): ' + rowsDone.join(', ') + '.') : null,
        h('p', { class: 'pista' }, 'Igual empieza por la lección corta sobre la escritura japonesa: es la base de todo lo demás.'),
        h('div', { class: 'acciones' }, h('a', { href: '#/camino', class: 'boton primario' }, 'Ir al camino')));
      App.ui.clear(container).appendChild(page);
      page.querySelector('h1').focus();
    }

    intro();
  }

  App.screens.bienvenida = welcome;
  App.screens.pruebaInicial = placement;
})(window.App = window.App || {});
