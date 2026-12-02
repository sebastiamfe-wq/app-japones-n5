/*
 * ajustes.js — Pantalla "Más" (#/mas): ajustes, y la pantalla para pasar el
 * progreso entre dispositivos (#/progreso).
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  // Grupo de opciones tipo radio, accesible con teclado
  function radioGroup(name, legend, options, value, onChange) {
    var fs = h('fieldset', { class: 'grupo-radio' }, h('legend', null, legend));
    options.forEach(function (opt, i) {
      var id = name + '-' + i;
      var input = h('input', { type: 'radio', name: name, id: id, value: opt[0], checked: opt[0] === value ? true : null });
      input.addEventListener('change', function () { if (input.checked) onChange(opt[0]); });
      fs.appendChild(h('div', { class: 'radio' }, input, h('label', { for: id }, opt[1])));
    });
    return fs;
  }

  function applyAppearance() {
    var st = App.progress.state.settings;
    document.documentElement.setAttribute('data-theme', st.theme);
    document.documentElement.setAttribute('data-letra', st.fontSize);
  }

  function settingsScreen(container) {
    var s = App.progress.state;
    var st = s.settings;
    function saved(msg) { App.progress.save(); applyAppearance(); App.ui.toast(msg || 'Guardado.'); }

    var page = h('div', { class: 'pantalla ajustes' },
      h('h1', { tabindex: '-1' }, 'Más'),
      h('nav', { class: 'lista-enlaces', 'aria-label': 'Otras secciones' },
        h('a', { href: '#/progreso' }, 'Pasar el progreso a otro dispositivo'),
        h('a', { href: '#/imprimir' }, 'Hojas para imprimir'),
        !s.placement.done ? h('a', { href: '#/prueba-inicial' }, 'Prueba inicial de hiragana') : null,
        h('a', { href: '#/ayuda' }, 'Ayuda'),
        h('a', { href: '#/creditos' }, 'Créditos y licencias')));

    page.appendChild(h('h2', null, 'Ajustes'));

    // Tiempo diario
    var timeSelect = h('select', { id: 'tiempo' });
    [15, 30, 45, 60, 90, 120, 150].forEach(function (m) {
      timeSelect.appendChild(h('option', { value: m, selected: m === st.dailyMinutes ? true : null }, m + ' minutos'));
    });
    if ([15, 30, 45, 60, 90, 120, 150].indexOf(st.dailyMinutes) === -1) {
      timeSelect.appendChild(h('option', { value: st.dailyMinutes, selected: true }, st.dailyMinutes + ' minutos'));
    }
    timeSelect.addEventListener('change', function () { st.dailyMinutes = +timeSelect.value; saved('El plan de cada día se ajusta a ' + st.dailyMinutes + ' minutos.'); });
    page.appendChild(h('div', { class: 'campo' }, h('label', { for: 'tiempo' }, 'Tiempo de estudio diario'), timeSelect,
      h('p', { class: 'pista' }, 'Es solo una guía para repartir el plan de «Hoy te toca».')));

    // Romaji
    var romajiOptions = [['siempre', 'Mostrarlo siempre'], ['tocar', 'Escondido: tocar para verlo'], ['nunca', 'No mostrarlo']];
    page.appendChild(h('p', { class: 'pista' }, 'El romaji es una ayuda temporal. Ve quitándolo cuando te sientas lista; la app te lo propondrá.'));
    page.appendChild(radioGroup('romaji-h', 'Romaji en hiragana', romajiOptions, st.romaji.hiragana, function (v) { st.romaji.hiragana = v; saved(); }));
    page.appendChild(radioGroup('romaji-k', 'Romaji en katakana', romajiOptions, st.romaji.katakana, function (v) { st.romaji.katakana = v; saved(); }));

    // Apariencia
    page.appendChild(radioGroup('letra', 'Tamaño de letra', [['normal', 'Normal'], ['grande', 'Grande'], ['muy-grande', 'Muy grande']], st.fontSize,
      function (v) { st.fontSize = v; saved(); }));
    page.appendChild(radioGroup('tema', 'Modo de color', [['auto', 'Como el dispositivo'], ['claro', 'Claro'], ['oscuro', 'Oscuro']], st.theme,
      function (v) { st.theme = v; saved(); }));

    // Voz
    var rate = h('input', { type: 'range', id: 'velocidad', min: 0.5, max: 1.2, step: 0.05, value: st.voiceRate });
    rate.addEventListener('change', function () { st.voiceRate = +rate.value; saved(); });
    var status = App.voice.status();
    page.appendChild(h('div', { class: 'campo' },
      h('label', { for: 'velocidad' }, 'Velocidad de la voz'),
      h('div', { class: 'fila-respuesta' }, rate, App.ui.speakButton('こんにちは', 'Probar la voz')),
      h('p', { class: 'pista' }, status === 'lista' ? 'Voz japonesa disponible.' :
        status === 'buscando' ? 'Buscando una voz japonesa…' : 'No se encontró una voz japonesa. ',
        status === 'sin-voz' || status === 'sin-soporte' ? h('a', { href: '#/ayuda/audio' }, 'Cómo instalarla') : null)));

    // Zona delicada
    var reset = h('button', { type: 'button', class: 'boton discreto' }, 'Borrar todo el progreso de este dispositivo');
    reset.addEventListener('click', function () {
      App.ui.confirmDialog({
        title: '¿Borrar todo el progreso?',
        text: 'Se borran lecciones, repasos, sellos y estadísticas de este dispositivo. No se puede deshacer. Si quieres guardarlo, primero expórtalo desde «Pasar el progreso a otro dispositivo».',
        yes: 'Sí, borrar todo', no: 'No, mejor no'
      }).then(function (yes) {
        if (!yes) return;
        App.progress.resetAll();
        location.hash = '#/bienvenida';
        location.reload();
      });
    });
    page.appendChild(h('div', { class: 'zona-borrar' }, reset));
    page.appendChild(h('p', { class: 'version' }, window.APP_CONFIG.name + ' · versión ' + window.APP_CONFIG.version));
    if (App.progress.saveBlocked === 'version-nueva') {
      page.appendChild(h('p', { class: 'nota-suave' }, 'Tu progreso viene de una versión más nueva de la app. Para no estropearlo, esta versión no guarda cambios: cierra y vuelve a abrir la app para actualizarla.'));
    } else if (App.progress.saveBlocked === 'sin-copia') {
      page.appendChild(h('p', { class: 'nota-suave' }, 'El almacenamiento de este navegador está lleno y no se pudo hacer una copia de seguridad de tu progreso, así que por ahora la app no guarda cambios para no arriesgarlo. Exporta tu progreso desde «Pasar el progreso» y pide ayuda.'));
    } else if (!App.progress.storageWorks) {
      page.appendChild(h('p', { class: 'nota-suave' }, 'Ojo: este navegador no está dejando guardar el progreso (¿modo incógnito?). Lo que hagas ahora se perderá al cerrar.'));
    }
    App.ui.clear(container).appendChild(page);
  }

  // ------------------------------------------------------------------
  // Exportar e importar
  // ------------------------------------------------------------------
  function summaryTable(current, incoming) {
    function row(label, a, b) { return h('tr', null, h('th', { scope: 'row' }, label), h('td', null, String(a)), h('td', null, String(b))); }
    return h('table', { class: 'comparacion' },
      h('thead', null, h('tr', null, h('th', null, ''), h('th', { scope: 'col' }, 'En este dispositivo'), h('th', { scope: 'col' }, 'En el archivo'))),
      h('tbody', null,
        row('Días de estudio', current.daysStudied, incoming.daysStudied),
        row('Caracteres dominados', current.mastered, incoming.mastered),
        row('Caracteres aprendidos', current.learned, incoming.learned),
        row('Lecciones terminadas', current.lessons, incoming.lessons),
        row('Sellos', current.stamps, incoming.stamps),
        row('Ejercicios en el Dōjō', current.dojo, incoming.dojo),
        row('Horas', current.hours, incoming.hours),
        row('Último día de estudio', current.lastDay ? App.dates.pretty(current.lastDay) : '—', incoming.lastDay ? App.dates.pretty(incoming.lastDay) : '—')));
  }

  function transferScreen(container) {
    var page = h('div', { class: 'pantalla' },
      App.ui.backLink('#/mas', 'Más'),
      h('h1', { tabindex: '-1' }, 'Pasar el progreso'),
      h('p', { class: 'subtitulo' }, 'Tu progreso se guarda en cada dispositivo por separado. Para seguir en otro, se pasa con un archivo.'));

    page.appendChild(h('ol', { class: 'pasos-ayuda' },
      h('li', null, 'En el dispositivo donde estudiaste por última vez, toca ', h('strong', null, '«Exportar progreso»'), '. Se descarga un archivo .json.'),
      h('li', null, 'Envíate ese archivo al otro dispositivo (por correo, WhatsApp, Drive, cable…).'),
      h('li', null, 'En el otro dispositivo, abre esta misma pantalla, toca ', h('strong', null, '«Importar progreso»'), ' y elige el archivo.'),
      h('li', null, 'La app te mostrará qué se va a reemplazar y te pedirá confirmación.')));
    page.appendChild(h('p', { class: 'pista' }, 'Consejo: exporta siempre desde el dispositivo que tiene lo más reciente. Importar reemplaza todo lo de este dispositivo (no se mezcla).'));

    // Exportar
    var exportBtn = h('button', { type: 'button', class: 'boton primario' }, 'Exportar progreso');
    exportBtn.addEventListener('click', function () {
      try {
        var blob = new Blob([App.progress.exportText()], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = h('a', { href: url, download: App.progress.exportFileName() });
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
        App.ui.toast('Archivo listo: ' + App.progress.exportFileName());
      } catch (e) {
        App.ui.toast('No se pudo crear el archivo en este navegador.');
      }
    });
    page.appendChild(h('section', { class: 'tarjeta' }, h('h2', null, 'Exportar'), h('p', null, 'Guarda una copia de todo tu progreso en un archivo.'), exportBtn,
      h('p', { class: 'pista' }, 'En iPhone, el archivo queda en la app «Archivos» → Descargas.')));

    // Importar
    var fileInput = h('input', { type: 'file', id: 'archivo', accept: '.json,application/json', class: 'sr-only' });
    var fileLabel = h('label', { for: 'archivo', class: 'boton' }, 'Importar progreso');
    var result = h('div', { 'aria-live': 'polite' });
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      App.ui.clear(result);
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var parsed = App.progress.parseImport(String(reader.result));
        fileInput.value = '';
        if (!parsed.ok) { result.appendChild(h('p', { class: 'nota-suave' }, parsed.error)); return; }
        var table = summaryTable(App.progress.summary(), parsed.summary);
        App.ui.confirmDialog({
          title: '¿Reemplazar el progreso de este dispositivo?',
          text: 'Esto es lo que hay ahora y lo que trae el archivo' + (parsed.exportedAt ? ' (exportado el ' + App.dates.pretty(parsed.exportedAt) + ')' : '') + '. Si confirmas, se usará lo del archivo.',
          content: table,
          yes: 'Sí, usar el archivo', no: 'Cancelar'
        }).then(function (yes) {
          if (!yes) { result.appendChild(h('p', null, 'No se cambió nada.')); return; }
          App.progress.replaceState(parsed.state);
          App.ui.toast('¡Progreso importado!');
          location.hash = '#/hoy';
          location.reload();
        });
      };
      reader.onerror = function () { result.appendChild(h('p', { class: 'nota-suave' }, 'No se pudo leer el archivo.')); };
      reader.readAsText(file);
    });
    page.appendChild(h('section', { class: 'tarjeta' }, h('h2', null, 'Importar'),
      h('p', null, 'Trae el progreso desde un archivo exportado. Antes de cambiar nada, verás una comparación.'),
      fileInput, fileLabel, result));
    App.ui.clear(container).appendChild(page);
  }

  App.screens.mas = settingsScreen;
  App.screens.progreso = transferScreen;
  App.screens.applyAppearance = applyAppearance;
})(window.App = window.App || {});
