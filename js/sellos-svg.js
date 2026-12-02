/*
 * sellos-svg.js — Dibuja los sellos de la libreta en SVG.
 *
 * Tres estilos:
 *  - hanko:    sello redondo de tinta bermellón, como los sellos personales.
 *  - cuadrado: sello cuadrado bermellón, con el texto en columnas verticales
 *              que se leen de derecha a izquierda (como los sellos reales).
 *  - estacion: inspirado en los sellos de estación de tren: un dibujo, el
 *              nombre de la app arriba y el texto abajo, en otros colores.
 *
 * El "efecto tinta" (bordes un poco irregulares) es un filtro SVG:
 * feTurbulence crea un ruido aleatorio y feDisplacementMap mueve un poquito
 * los bordes según ese ruido.
 */
(function (App) {
  'use strict';
  var svg = function () { return App.ui.svg.apply(null, arguments); };
  var counter = 0;

  function inkFilter(id) {
    return svg('defs', null,
      svg('filter', { id: id, x: '-5%', y: '-5%', width: '110%', height: '110%' },
        svg('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9', numOctaves: '2', seed: String(3 + (counter % 7)), result: 'ruido' }),
        svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'ruido', scale: '2.2' })));
  }

  // Texto en columnas verticales, de derecha a izquierda
  function verticalText(text, cx, cy, boxSize) {
    var chars = Array.from(text);
    if (chars.length === 1) {
      return [svg('text', { x: cx, y: cy, 'font-size': boxSize * 0.62, class: 'sello-letra', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, chars[0])];
    }
    var perColumn = chars.length <= 3 ? chars.length : Math.ceil(chars.length / 2);
    var columns = Math.ceil(chars.length / perColumn);
    var size = Math.min(boxSize / perColumn, boxSize / columns) * 0.86;
    var nodes = [];
    chars.forEach(function (ch, i) {
      var col = Math.floor(i / perColumn);
      var row = i % perColumn;
      var x = cx + ((columns - 1) / 2 - col) * size * 1.05;
      var y = cy + (row - (perColumn - 1) / 2) * size * 1.02;
      nodes.push(svg('text', { x: x.toFixed(1), y: y.toFixed(1), 'font-size': size.toFixed(1), class: 'sello-letra', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, ch));
    });
    return nodes;
  }

  // ----- Dibujos para los sellos de estación (centrados en 60,52) -----
  var MOTIFS = {
    montana: function () {
      return [svg('path', { d: 'M26 74 L52 36 L62 48 L70 40 L94 74 Z', class: 'relleno-suave' }),
        svg('path', { d: 'M26 74 L52 36 L62 48 L70 40 L94 74', class: 'linea' }),
        svg('path', { d: 'M45 46 L52 36 L58 44 L54 47 L50 44 Z', class: 'linea-fina' }),
        svg('circle', { cx: 84, cy: 34, r: 6, class: 'linea' })];
    },
    torii: function () {
      return [svg('path', { d: 'M28 34 Q60 28 92 34', class: 'linea gruesa' }),
        svg('path', { d: 'M34 44 H86', class: 'linea' }),
        svg('path', { d: 'M42 34 V76 M78 34 V76', class: 'linea gruesa' }),
        svg('path', { d: 'M60 34 V44', class: 'linea' }),
        svg('path', { d: 'M24 78 H96', class: 'linea-fina' })];
    },
    ola: function () {
      var nodes = [];
      [[36, 72], [60, 72], [84, 72], [48, 58], [72, 58], [60, 44]].forEach(function (p) {
        [14, 9, 4].forEach(function (r) {
          nodes.push(svg('path', { d: 'M' + (p[0] - r) + ' ' + p[1] + ' A' + r + ' ' + r + ' 0 0 1 ' + (p[0] + r) + ' ' + p[1], class: 'linea-fina' }));
        });
      });
      return nodes;
    },
    sakura: function () {
      var nodes = [];
      for (var i = 0; i < 5; i++) {
        nodes.push(svg('ellipse', { cx: 60, cy: 40, rx: 9, ry: 14, class: 'linea relleno-suave', transform: 'rotate(' + (i * 72) + ' 60 54)' }));
      }
      nodes.push(svg('circle', { cx: 60, cy: 54, r: 4, class: 'linea' }));
      return nodes;
    },
    farol: function () {
      return [svg('path', { d: 'M50 30 H70 M50 78 H70', class: 'linea gruesa' }),
        svg('ellipse', { cx: 60, cy: 54, rx: 20, ry: 23, class: 'linea relleno-suave' }),
        svg('path', { d: 'M42 44 H78 M40 54 H80 M42 64 H78', class: 'linea-fina' }),
        svg('path', { d: 'M60 22 V30', class: 'linea' })];
    },
    sol: function () {
      var nodes = [svg('circle', { cx: 60, cy: 52, r: 13, class: 'linea relleno-suave' })];
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6;
        nodes.push(svg('path', { d: 'M' + (60 + Math.cos(a) * 18).toFixed(1) + ' ' + (52 + Math.sin(a) * 18).toFixed(1) +
          ' L' + (60 + Math.cos(a) * 25).toFixed(1) + ' ' + (52 + Math.sin(a) * 25).toFixed(1), class: 'linea' }));
      }
      return nodes;
    },
    camino: function () {
      return [svg('path', { d: 'M30 78 L56 42 M90 78 L64 42', class: 'linea' }),
        svg('path', { d: 'M60 74 V66 M60 60 V54 M60 50 V46', class: 'linea-fina' }),
        svg('path', { d: 'M36 42 L50 30 L58 38 L68 28 L84 42', class: 'linea-fina' }),
        svg('path', { d: 'M28 42 H92', class: 'linea-fina' })];
    },
    pincel: function () {
      return [svg('path', { d: 'M78 26 L52 62', class: 'linea gruesa' }),
        svg('path', { d: 'M52 62 Q44 70 40 80 Q50 76 56 66 Z', class: 'linea relleno' }),
        svg('path', { d: 'M30 82 Q50 74 70 80 T96 76', class: 'linea-fina' })];
    },
    libro: function () {
      return [svg('path', { d: 'M60 36 Q46 30 30 34 V74 Q46 70 60 76 Q74 70 90 74 V34 Q74 30 60 36 Z', class: 'linea relleno-suave' }),
        svg('path', { d: 'M60 36 V76', class: 'linea' }),
        svg('path', { d: 'M38 44 Q46 42 52 45 M38 52 Q46 50 52 53 M68 45 Q74 42 82 44 M68 53 Q74 50 82 52', class: 'linea-fina' })];
    },
    tetera: function () {
      return [svg('path', { d: 'M40 50 Q40 76 60 76 Q80 76 80 50 Z', class: 'linea relleno-suave' }),
        svg('path', { d: 'M40 50 H80', class: 'linea' }),
        svg('path', { d: 'M80 56 Q92 54 90 44', class: 'linea' }),
        svg('path', { d: 'M40 56 L28 46', class: 'linea' }),
        svg('path', { d: 'M54 50 Q60 40 66 50', class: 'linea' }),
        svg('path', { d: 'M48 34 Q52 28 48 22 M60 34 Q64 28 60 22', class: 'linea-fina' })];
    }
  };

  /**
   * Crea el SVG de un sello.
   * @param {object} stamp  definición (de datos/sellos.js)
   * @param {boolean} earned si ya lo ganó (si no, se dibuja apagado)
   */
  function render(stamp, earned) {
    counter += 1;
    var filterId = 'tinta-' + counter;
    var color = stamp.style === 'estacion' ? (stamp.color || 'indigo') : 'rojo';
    var root = svg('svg', { viewBox: '0 0 120 120', class: 'sello tinta-' + color + (earned ? '' : ' pendiente'),
      role: 'img', 'aria-label': 'Sello: ' + stamp.title + (earned ? '' : ' (todavía no)') });
    root.appendChild(inkFilter(filterId));
    var g = svg('g', { filter: 'url(#' + filterId + ')', transform: 'rotate(' + (stamp.style === 'estacion' ? -4 : 3) + ' 60 60)' });

    if (stamp.style === 'hanko') {
      g.appendChild(svg('circle', { cx: 60, cy: 60, r: 52, class: 'borde gruesa' }));
      g.appendChild(svg('circle', { cx: 60, cy: 60, r: 45, class: 'borde fina' }));
      verticalText(stamp.text, 60, 60, 70).forEach(function (n) { g.appendChild(n); });
    } else if (stamp.style === 'cuadrado') {
      g.appendChild(svg('rect', { x: 10, y: 10, width: 100, height: 100, rx: 10, class: 'borde gruesa' }));
      g.appendChild(svg('rect', { x: 17, y: 17, width: 86, height: 86, rx: 6, class: 'borde fina' }));
      verticalText(stamp.text, 60, 60, 74).forEach(function (n) { g.appendChild(n); });
    } else {
      // Sello de estación: octágono suave, dibujo, nombre arriba y texto abajo
      g.appendChild(svg('path', { d: 'M38 6 H82 L114 38 V82 L82 114 H38 L6 82 V38 Z', class: 'borde gruesa' }));
      g.appendChild(svg('text', { x: 60, y: 22, 'font-size': 9, class: 'sello-letra', 'text-anchor': 'middle', 'dominant-baseline': 'central' },
        (window.APP_CONFIG && window.APP_CONFIG.name) || ''));
      var motif = svg('g', { transform: 'translate(0 2) scale(1)' });
      (MOTIFS[stamp.motif] || MOTIFS.sol)().forEach(function (n) { motif.appendChild(n); });
      g.appendChild(motif);
      g.appendChild(svg('path', { d: 'M18 86 H102', class: 'borde fina' }));
      var len = Array.from(stamp.text).length;
      g.appendChild(svg('text', { x: 60, y: 99, 'font-size': len > 4 ? 11 : 14, class: 'sello-letra', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, stamp.text));
    }
    root.appendChild(g);
    return root;
  }

  App.stampArt = { render: render };
})(window.App = window.App || {});
