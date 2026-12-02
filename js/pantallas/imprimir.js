/*
 * imprimir.js — Hojas de práctica para imprimir (#/imprimir).
 *
 * Cada carácter ocupa una o dos filas de casillas con guías en cruz:
 *   1ª casilla: el modelo con el orden de trazos numerado
 *   luego:      varias en gris claro para calcar
 *   resto:      vacías, para escribir de memoria
 * Se imprime con window.print(); desde ahí también se puede "Guardar como PDF".
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  var CELLS = 10;
  var selected = [];          // se recuerda mientras la app esté abierta
  var options = { rows: 1, gray: 4 };

  function groupsFor(script) {
    var groups = [];
    App.data.modules.forEach(function (m) {
      (m.lessons || []).forEach(function (lid) {
        var l = App.data.lessons[lid];
        if (l.kind === 'kana' && l.script === script) {
          var singles = l.items.filter(function (k) { return Array.from(k).length === 1; });
          if (singles.length) groups.push({ title: l.title, items: singles });
        }
      });
    });
    return groups;
  }

  function sheetRow(ch, grayCount) {
    var row = h('div', { class: 'hoja-fila' });
    for (var i = 0; i < CELLS; i++) {
      var mode = i === 0 ? 'fijo' : (i <= grayCount ? 'gris' : 'vacio');
      row.appendChild(h('div', { class: 'hoja-celda' }, App.strokes.glyph(ch, { mode: mode, numbers: i === 0, label: i === 0 ? 'Modelo de ' + ch : '' })));
    }
    return row;
  }

  function buildSheet() {
    var sheet = h('div', { class: 'hoja', id: 'hoja-imprimible' });
    var scripts = [];
    selected.forEach(function (k) { var s = App.kana.get(k).script; if (scripts.indexOf(s) === -1) scripts.push(s); });
    sheet.appendChild(h('div', { class: 'hoja-cabecera' },
      h('p', null, h('strong', { lang: 'ja' }, window.APP_CONFIG.name), ' · Hoja de práctica · ', scripts.join(' y ')),
      h('p', null, 'Fecha: ______________')));
    selected.forEach(function (ch) {
      sheet.appendChild(sheetRow(ch, options.gray));
      if (options.rows === 2) sheet.appendChild(sheetRow(ch, Math.min(2, options.gray)));
    });
    sheet.appendChild(h('p', { class: 'hoja-pie' }, 'Orden de trazos: KanjiVG (kanjivg.tagaini.net), © Ulrich Apel, licencia CC BY-SA 3.0.'));
    return sheet;
  }

  function render(container, params, query) {
    // Desde «Practicar esta lección»: #/imprimir?leccion=<id> llega con sus caracteres elegidos
    var fromLesson = query && query.leccion && App.data.lessons[query.leccion];
    if (fromLesson) {
      selected = App.practice.lessonKana(fromLesson).filter(function (k) { return Array.from(k).length === 1; });
    }
    var page = h('div', { class: 'pantalla imprimir' },
      fromLesson ? App.ui.backLink('#/leccion/' + query.leccion + '/practicar', 'Practicar esta lección') : App.ui.backLink('#/mas', 'Más'),
      h('h1', { tabindex: '-1' }, 'Hojas para imprimir'),
      h('p', { class: 'subtitulo' }, 'Elige los caracteres. Cada uno trae su modelo con el orden de trazos, casillas grises para calcar y casillas vacías.'));

    var preview = h('div', { class: 'vista-hoja', 'aria-live': 'polite' });
    var printBtn = h('button', { type: 'button', class: 'boton primario' }, App.ui.icon('imprimir', 18), 'Imprimir o guardar como PDF');
    var count = h('p', { class: 'pista' });

    function refresh() {
      App.ui.clear(preview);
      count.textContent = selected.length ? selected.length + ' caracteres elegidos' : 'Todavía no elegiste caracteres.';
      printBtn.disabled = !selected.length;
      if (selected.length) preview.appendChild(buildSheet());
    }

    function toggle(ch, on) {
      var i = selected.indexOf(ch);
      if (on && i === -1) selected.push(ch);
      if (!on && i !== -1) selected.splice(i, 1);
    }

    ['hiragana', 'katakana'].forEach(function (script) {
      var details = h('details', { class: 'selector-kana', open: script === 'hiragana' ? true : null },
        h('summary', null, script === 'hiragana' ? 'Hiragana' : 'Katakana'));
      groupsFor(script).forEach(function (g) {
        var boxes = [];
        var all = h('button', { type: 'button', class: 'boton chico' }, 'Toda la fila');
        var chips = h('div', { class: 'chips' });
        g.items.forEach(function (ch) {
          var id = 'imp-' + ch.codePointAt(0).toString(16);
          var input = h('input', { type: 'checkbox', id: id, checked: selected.indexOf(ch) !== -1 ? true : null });
          input.addEventListener('change', function () { toggle(ch, input.checked); refresh(); });
          boxes.push([input, ch]);
          chips.appendChild(h('span', { class: 'chip' }, input, h('label', { for: id, lang: 'ja' }, ch)));
        });
        all.addEventListener('click', function () {
          var anyOff = boxes.some(function (b) { return !b[0].checked; });
          boxes.forEach(function (b) { b[0].checked = anyOff; toggle(b[1], anyOff); });
          refresh();
        });
        details.appendChild(h('fieldset', { class: 'grupo-chips' }, h('legend', null, g.title), all, chips));
      });
      page.appendChild(details);
    });

    var rowsSelect = h('select', { id: 'filas-por' },
      h('option', { value: 1, selected: options.rows === 1 ? true : null }, 'Una fila por carácter'),
      h('option', { value: 2, selected: options.rows === 2 ? true : null }, 'Dos filas por carácter'));
    rowsSelect.addEventListener('change', function () { options.rows = +rowsSelect.value; refresh(); });
    var graySelect = h('select', { id: 'grises' });
    [2, 3, 4, 5, 6].forEach(function (n) { graySelect.appendChild(h('option', { value: n, selected: n === options.gray ? true : null }, n + ' para calcar')); });
    graySelect.addEventListener('change', function () { options.gray = +graySelect.value; refresh(); });
    page.appendChild(h('div', { class: 'opciones-hoja' },
      h('div', { class: 'campo' }, h('label', { for: 'filas-por' }, 'Filas'), rowsSelect),
      h('div', { class: 'campo' }, h('label', { for: 'grises' }, 'Casillas grises'), graySelect)));

    printBtn.addEventListener('click', function () { App.screens.common.printOnly('imprimiendo-hoja'); });
    page.appendChild(count);
    page.appendChild(h('div', { class: 'acciones' }, printBtn));
    page.appendChild(h('p', { class: 'pista' }, 'Para guardar un PDF: en la ventana de impresión elige «Guardar como PDF» como impresora. Las combinaciones (きゃ…) se practican con sus dos caracteres por separado.'));
    page.appendChild(preview);
    App.ui.clear(container).appendChild(page);
    refresh();
  }

  App.screens.imprimir = render;
})(window.App = window.App || {});
