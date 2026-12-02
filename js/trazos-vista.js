/*
 * trazos-vista.js — Dibuja el orden de trazos de un carácter (datos de KanjiVG).
 *
 * Cada trazo es un <path> de SVG. Para "animarlo" usamos un truco clásico:
 * le damos al trazo una línea discontinua (stroke-dasharray) con un guion
 * tan largo como el trazo entero, y la desplazamos (stroke-dashoffset) para
 * que al principio quede escondida. Al animar el desplazamiento hasta 0, el
 * trazo "se dibuja". Con pathLength="100" el navegador cuenta el largo de
 * cada trazo como 100, así no tenemos que medirlo. La animación está en CSS
 * (css/componentes.css, @keyframes dibujar).
 */
(function (App) {
  'use strict';
  var h = function () { return App.ui.h.apply(null, arguments); };
  var svg = function () { return App.ui.svg.apply(null, arguments); };

  var STROKE_TIME = 0.7; // segundos por trazo

  // Cuadrícula de práctica: borde + cruz punteada (como las hojas japonesas)
  function guides() {
    return svg('g', { class: 'guias', 'aria-hidden': 'true' },
      svg('rect', { x: 1, y: 1, width: 107, height: 107 }),
      svg('line', { x1: 54.5, y1: 1, x2: 54.5, y2: 108, class: 'cruz' }),
      svg('line', { x1: 1, y1: 54.5, x2: 108, y2: 54.5, class: 'cruz' }));
  }

  /**
   * Un solo carácter en SVG.
   * options: { mode: 'animado' | 'fijo' | 'gris' | 'vacio', numbers, guides }
   */
  function glyph(ch, options) {
    options = options || {};
    var data = App.data.strokes[ch];
    var mode = options.mode || 'fijo';
    var root = svg('svg', { viewBox: '0 0 109 109', class: 'trazo-svg modo-' + mode,
      role: 'img', 'aria-label': options.label || ('Orden de trazos de ' + ch) });
    if (options.guides !== false) root.appendChild(guides());
    if (!data || mode === 'vacio') return root;

    if (mode === 'animado') {
      // Silueta clara del carácter completo, para ver hacia dónde vamos
      root.appendChild(svg('g', { class: 'silueta', 'aria-hidden': 'true' },
        data.s.map(function (d) { return svg('path', { d: d }); })));
    }

    var strokes = svg('g', { class: 'trazos' });
    data.s.forEach(function (d, i) {
      strokes.appendChild(svg('path', { d: d, pathLength: 100, class: 'trazo', style: '--d:' + (i * STROKE_TIME) + 's', 'data-i': i }));
    });
    root.appendChild(strokes);

    if (options.numbers !== false && mode !== 'gris') {
      var nums = svg('g', { class: 'numeros', 'aria-hidden': 'true' });
      data.n.forEach(function (pos, i) {
        if (!pos) return;
        nums.appendChild(svg('text', { x: pos[0], y: pos[1], style: '--d:' + (i * STROKE_TIME) + 's', 'data-i': i }, String(i + 1)));
      });
      root.appendChild(nums);
    }
    return root;
  }

  function strokeCount(text) {
    return Array.from(text).reduce(function (sum, ch) {
      return sum + ((App.data.strokes[ch] && App.data.strokes[ch].s.length) || 0);
    }, 0);
  }

  /**
   * Visor completo con controles: Repetir y Paso a paso.
   * Para combinaciones (きゃ) dibuja los dos caracteres uno al lado del otro.
   */
  function viewer(text, options) {
    options = options || {};
    var chars = Array.from(text);
    var box = h('div', { class: 'visor-trazos' });
    var stage = h('div', { class: 'visor-glifos' });
    var svgs = chars.map(function (ch) {
      return glyph(ch, { mode: 'animado', label: 'Orden de trazos de ' + ch });
    });
    svgs.forEach(function (s) { stage.appendChild(s); });

    // Para encadenar la animación de varios caracteres, desplazamos los
    // tiempos del segundo carácter por la duración del primero.
    var offset = 0;
    svgs.forEach(function (s) {
      var count = 0;
      s.querySelectorAll('[data-i]').forEach(function (el) {
        var i = +el.getAttribute('data-i');
        el.style.setProperty('--d', (offset + i * STROKE_TIME) + 's');
        count = Math.max(count, i + 1);
      });
      offset += count * STROKE_TIME;
    });

    var total = strokeCount(text);
    var stepMode = false;
    var step = 0;
    var status = h('p', { class: 'visor-estado', 'aria-live': 'polite' },
      total + (total === 1 ? ' trazo' : ' trazos'));

    function allNodes(selector) {
      var list = [];
      svgs.forEach(function (s) { s.querySelectorAll(selector).forEach(function (n) { list.push(n); }); });
      return list;
    }

    function play() {
      stepMode = false;
      box.classList.remove('paso-a-paso');
      svgs.forEach(function (s) {
        s.classList.remove('reproducir');
        void s.getBoundingClientRect(); // obliga a reiniciar la animación CSS
        s.classList.add('reproducir');
      });
      status.textContent = total + (total === 1 ? ' trazo' : ' trazos');
    }

    function showStep() {
      var paths = allNodes('.trazos .trazo');
      var nums = allNodes('.numeros text');
      paths.forEach(function (p, i) { p.classList.toggle('visible', i < step); p.classList.toggle('actual', i === step - 1); });
      nums.forEach(function (n, i) { n.classList.toggle('visible', i < step); });
      status.textContent = 'Trazo ' + step + ' de ' + total;
    }

    function nextStep() {
      if (!stepMode) { stepMode = true; step = 0; box.classList.add('paso-a-paso'); svgs.forEach(function (s) { s.classList.remove('reproducir'); }); }
      step = step >= total ? 1 : step + 1;
      showStep();
    }

    var controls = h('div', { class: 'visor-controles' },
      h('button', { type: 'button', class: 'boton chico', onclick: play }, App.ui.icon('repetir', 18), 'Repetir'),
      h('button', { type: 'button', class: 'boton chico', onclick: nextStep }, App.ui.icon('pasos', 18), 'Paso a paso'));

    box.appendChild(stage);
    box.appendChild(status);
    if (options.controls !== false) box.appendChild(controls);
    // Empieza a animarse en cuanto aparece en pantalla
    setTimeout(play, 60);
    return box;
  }

  App.strokes = { glyph: glyph, viewer: viewer, strokeCount: strokeCount };
})(window.App = window.App || {});
