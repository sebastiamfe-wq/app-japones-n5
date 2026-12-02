/*
 * ui.js — Herramientas para construir la interfaz.
 *
 * REGLA DE SEGURIDAD: nunca usamos innerHTML con texto. Todo texto entra con
 * textContent o como nodo de texto, así que aunque un texto traiga
 * "<script>", se muestra tal cual y no se ejecuta.
 *
 * La función principal es h() (de "hyperscript"): crea un elemento HTML.
 *   h('p', { class: 'nota' }, 'Hola')          → <p class="nota">Hola</p>
 *   h('button', { onclick: fn }, 'Siguiente')  → botón con su acción
 */
(function (App) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function append(parent, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(parent, c); }); return; }
    if (typeof child === 'string' || typeof child === 'number') {
      parent.appendChild(document.createTextNode(String(child)));
      return;
    }
    parent.appendChild(child);
  }

  function setAttrs(el, attrs) {
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === null || value === undefined || value === false) return;
      if (key.indexOf('on') === 0 && typeof value === 'function') {
        el.addEventListener(key.slice(2), value);
      } else if (key === 'text') {
        el.textContent = value;
      } else if (key === 'dataset') {
        Object.keys(value).forEach(function (k) { el.dataset[k] = value[k]; });
      } else if (value === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(value));
      }
    });
  }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    setAttrs(el, attrs);
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }

  function svg(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (attrs[key] !== null && attrs[key] !== undefined) el.setAttribute(key, String(attrs[key]));
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) el.appendChild(x); });
      else if (typeof c === 'string') el.appendChild(document.createTextNode(c));
      else el.appendChild(c);
    }
    return el;
  }

  // Texto con **negrita**: se parte el texto y se crean nodos (sin innerHTML)
  function rich(text) {
    var frag = document.createDocumentFragment();
    String(text).split(/(\*\*[^*]+\*\*)/).forEach(function (piece) {
      if (/^\*\*[^*]+\*\*$/.test(piece)) frag.appendChild(h('strong', null, piece.slice(2, -2)));
      else if (piece) frag.appendChild(document.createTextNode(piece));
    });
    return frag;
  }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  // ------------------------------------------------------------------
  // Íconos (dibujados con trazos simples, 24×24)
  // ------------------------------------------------------------------
  var ICONS = {
    sonido: ['M4 9v6h4l5 4V5L8 9H4z', 'M16 9a4 4 0 0 1 0 6', 'M18.5 6.5a7.5 7.5 0 0 1 0 11'],
    camino: ['M4 20c4-2 4-6 8-8s4-6 8-8', 'M4 20h3', 'M17 4h3v3'],
    libreta: ['M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z', 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z'],
    mas: ['M4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z', 'M10.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z', 'M16.8 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z'],
    imprimir: ['M7 8V3h10v5', 'M7 17H4v-7h16v7h-3', 'M7 14h10v7H7z'],
    instalar: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
    check: ['M5 12l5 5L20 7'],
    flecha: ['M5 12h14', 'M13 6l6 6-6 6'],
    atras: ['M19 12H5', 'M11 6l-6 6 6 6'],
    candado: ['M7 11V8a5 5 0 0 1 10 0v3', 'M5 11h14v10H5z'],
    repetir: ['M4 12a8 8 0 0 1 14-5', 'M18 3v4h-4', 'M20 12a8 8 0 0 1-14 5', 'M6 21v-4h4'],
    pasos: ['M5 5v14', 'M9 12l10-7v14z'],
    ojo: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z'],
    cuaderno: ['M6 3h12v18H6z', 'M9 7h6', 'M9 11h6', 'M9 15h4'],
    // Micrófono (shadowing) y «detener»
    micro: ['M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z', 'M5.5 11a6.5 6.5 0 0 0 13 0', 'M12 17.5V21', 'M9 21h6'],
    parar: ['M7 7h10v10H7z'],
    // Un torii (la puerta de los santuarios), para el Dōjō
    dojo: ['M3 5.5c4 1.2 14 1.2 18 0', 'M5 9.5h14', 'M7 6.5V21', 'M17 6.5V21', 'M12 6.8v2.7']
  };

  function icon(name, size) {
    var paths = ICONS[name] || [];
    var el = svg('svg', { viewBox: '0 0 24 24', width: size || 22, height: size || 22, 'aria-hidden': 'true',
      fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'icono' });
    paths.forEach(function (d) { el.appendChild(svg('path', { d: d })); });
    return el;
  }

  // ------------------------------------------------------------------
  // Avisos breves ("toast") que se leen también con lector de pantalla
  // ------------------------------------------------------------------
  var toastTimer = null;
  function toast(message) {
    var box = document.getElementById('aviso');
    if (!box) return;
    box.textContent = message;
    box.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove('visible'); }, 3500);
  }

  // ------------------------------------------------------------------
  // Botón de audio
  // ------------------------------------------------------------------
  function speakButton(text, label, options) {
    options = options || {};
    var btn = h('button', { type: 'button', class: 'boton-audio' + (options.big ? ' grande' : ''), 'aria-label': label || 'Escuchar' },
      icon('sonido', options.big ? 28 : 20));
    btn.addEventListener('click', function () {
      var ok = App.voice.speak(text);
      if (!ok) {
        toast('Este dispositivo no tiene voz japonesa. Mira «Ayuda → Audio» para instalarla.');
      }
    });
    return btn;
  }

  // ------------------------------------------------------------------
  // Romaji según los ajustes: siempre, tocar para ver o nunca
  // ------------------------------------------------------------------
  function romaji(text, script) {
    var mode = App.progress.state.settings.romaji[script || 'hiragana'] || 'siempre';
    if (mode === 'nunca') return null;
    if (mode === 'siempre') return h('span', { class: 'romaji', lang: 'ja-Latn' }, text);
    var btn = h('button', { type: 'button', class: 'romaji-oculto', 'aria-label': 'Mostrar romaji' }, 'ver romaji');
    btn.addEventListener('click', function () {
      var span = h('span', { class: 'romaji', lang: 'ja-Latn' }, text);
      btn.replaceWith(span);
    });
    return btn;
  }

  // Texto japonés con lang="ja" (así el navegador usa una fuente japonesa)
  function jp(text, cls) { return h('span', { lang: 'ja', class: cls || null }, text); }

  // ------------------------------------------------------------------
  // Diálogo de confirmación accesible (usa <dialog> si existe)
  // ------------------------------------------------------------------
  function confirmDialog(options) {
    return new Promise(function (resolve) {
      var dialog = document.createElement('dialog');
      if (typeof dialog.showModal !== 'function') {
        resolve(window.confirm(options.title + '\n\n' + (options.text || '')));
        return;
      }
      dialog.className = 'dialogo';
      var yes = h('button', { type: 'button', class: 'boton primario' }, options.yes || 'Sí');
      var no = h('button', { type: 'button', class: 'boton' }, options.no || 'Cancelar');
      append(dialog, [
        h('h2', null, options.title),
        options.text ? h('p', null, options.text) : null,
        options.content || null,
        h('div', { class: 'acciones' }, no, yes)
      ]);
      function close(result) { dialog.close(); dialog.remove(); resolve(result); }
      yes.addEventListener('click', function () { close(true); });
      no.addEventListener('click', function () { close(false); });
      dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(false); });
      document.body.appendChild(dialog);
      dialog.showModal();
      no.focus();
    });
  }

  // ------------------------------------------------------------------
  // Pequeñas piezas que se repiten
  // ------------------------------------------------------------------
  function progressBar(value, max, label) {
    var pct = max ? Math.min(100, Math.round(value / max * 100)) : 0;
    return h('div', { class: 'barra', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-label': label || 'Progreso' },
      h('span', { style: 'width:' + pct + '%' }));
  }

  function backLink(hash, text) {
    return h('a', { href: hash, class: 'volver' }, icon('atras', 18), text || 'Volver');
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  App.ui = {
    h: h, svg: svg, rich: rich, clear: clear, icon: icon, toast: toast,
    speakButton: speakButton, romaji: romaji, jp: jp, confirmDialog: confirmDialog,
    progressBar: progressBar, backLink: backLink, pick: pick
  };
})(window.App = window.App || {});
