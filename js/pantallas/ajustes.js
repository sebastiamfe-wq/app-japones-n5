/*
 * ajustes.js — Pantalla "Más" (#/mas): ajustes, y la pantalla para pasar el
 * progreso entre dispositivos (#/progreso).
 *
 * Desde la 1.4.0 aquí NO se puede borrar el progreso (solo en el modo
 * administrador, que guarda antes una copia). La entrada al modo
 * administrador está escondida: tocar 5 veces el número de versión.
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

  function settingsScreen(container, params, query) {
    var s = App.progress.state;
    var st = s.settings;
    function saved(msg) { App.progress.save(); applyAppearance(); App.ui.toast(msg || 'Guardado.'); }

    var page = h('div', { class: 'pantalla ajustes' },
      h('h1', { tabindex: '-1' }, 'Más'),
      h('nav', { class: 'lista-enlaces', 'aria-label': 'Otras secciones' },
        h('a', { href: '#/progreso' }, 'Pasar el progreso a otro dispositivo'),
        h('a', { href: '#/copias' }, 'Copias de seguridad'),
        h('a', { href: '#/imprimir' }, 'Hojas para imprimir'),
        !s.placement.done ? h('a', { href: '#/prueba-inicial' }, 'Prueba inicial de hiragana') : null,
        h('a', { href: '#/ayuda/instalar' }, 'Cómo instalar la app'),
        h('a', { href: '#/ayuda' }, 'Ayuda'),
        h('a', { href: '#/creditos' }, 'Créditos y licencias')));
    // Instalar la app (solo aparece si el navegador lo permite y aún no está instalada)
    page.appendChild(App.install.button());

    page.appendChild(h('h2', null, 'Ajustes'));

    // Mi meta diaria (0 = sin meta)
    var MINUTES = [15, 30, 45, 60, 90, 120, 150];
    var timeSelect = h('select', { id: 'meta-diaria' },
      h('option', { value: 0, selected: st.dailyGoalOn ? null : true }, 'Sin meta diaria'));
    MINUTES.forEach(function (m) {
      timeSelect.appendChild(h('option', { value: m, selected: st.dailyGoalOn && m === st.dailyMinutes ? true : null }, m + ' minutos al día'));
    });
    if (MINUTES.indexOf(st.dailyMinutes) === -1) {
      timeSelect.appendChild(h('option', { value: st.dailyMinutes, selected: st.dailyGoalOn ? true : null }, st.dailyMinutes + ' minutos al día'));
    }
    timeSelect.addEventListener('change', function () {
      var v = +timeSelect.value;
      st.dailyGoalOn = v > 0;
      if (v > 0) st.dailyMinutes = v;
      saved(v > 0 ? 'Tu meta diaria: ' + v + ' minutos. Su avance se ve en la Libreta.' : 'Listo: sin meta diaria.');
    });
    page.appendChild(h('div', { class: 'campo' }, h('label', { for: 'meta-diaria' }, 'Mi meta diaria'), timeSelect,
      h('p', { class: 'pista' }, 'Solo se ve en la Libreta. Si un día no llegas, no pasa nada: cualquier rato cuenta.')));

    // Palabras nuevas por día (0 = sin meta). Su avance solo se ve en la Libreta.
    var WORDS = [3, 5, 10, 15, 20];
    var wordsSelect = h('select', { id: 'palabras-dia' },
      h('option', { value: 0, selected: st.newWordsGoal ? null : true }, 'Sin meta'));
    WORDS.forEach(function (n) {
      wordsSelect.appendChild(h('option', { value: n, selected: st.newWordsGoal === n ? true : null }, n + ' palabras al día'));
    });
    if (st.newWordsGoal && WORDS.indexOf(st.newWordsGoal) === -1) {
      wordsSelect.appendChild(h('option', { value: st.newWordsGoal, selected: true }, st.newWordsGoal + ' palabras al día'));
    }
    wordsSelect.addEventListener('change', function () {
      st.newWordsGoal = +wordsSelect.value;
      saved(st.newWordsGoal ? 'Tu ritmo: ' + st.newWordsGoal + ' palabras nuevas al día. Su avance se ve en la Libreta.' : 'Listo: sin meta de palabras nuevas.');
    });
    page.appendChild(h('div', { class: 'campo' }, h('label', { for: 'palabras-dia' }, 'Palabras nuevas por día'), wordsSelect,
      h('p', { class: 'pista' }, 'Solo se ve en la Libreta. Tú eliges las palabras en Vocabulario; un día con menos (o con ninguna) también está bien.')));

    // Tarjeta de repaso del Camino
    var reviewBox = h('input', { type: 'checkbox', id: 'tarjeta-repaso', checked: st.reviewCard ? true : null });
    reviewBox.addEventListener('change', function () {
      st.reviewCard = reviewBox.checked;
      saved(st.reviewCard ? 'La tarjeta de repaso vuelve a aparecer en el Camino.' : 'Listo. Lo que practiques en cada lección sigue contando para el repaso.');
    });
    page.appendChild(h('div', { class: 'campo casilla' },
      h('div', { class: 'radio' }, reviewBox, h('label', { for: 'tarjeta-repaso' }, 'Mostrar en el Camino cuándo hay cosas para repasar')),
      h('p', { class: 'pista' }, 'Es una tarjeta pequeña que solo aparece cuando hay repasos. El repaso ayuda mucho a no olvidar.')));

    // Furigana (lectura encima de los kanji)
    page.appendChild(radioGroup('furigana', 'Lectura encima de los kanji (furigana)',
      [['siempre', 'Siempre'], ['no-domina', 'Solo en las palabras que todavía no domino'], ['nunca', 'Nunca']], st.furigana,
      function (v) { st.furigana = v; saved(); }));
    page.appendChild(h('p', { class: 'pista' }, 'Los kanji se muestran desde ya, con su lectura encima. No hace falta estudiarlos: eso llegará más adelante.'));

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

    page.appendChild(versionLine());
    if (App.dev && App.dev.on) page.appendChild(devPanel());
    if (App.progress.saveBlocked === 'version-nueva') {
      page.appendChild(h('p', { class: 'nota-suave' }, 'Tu progreso viene de una versión más nueva de la app. Para no estropearlo, esta versión no guarda cambios: cierra y vuelve a abrir la app para actualizarla.'));
    } else if (App.progress.saveBlocked === 'sin-copia') {
      page.appendChild(h('p', { class: 'nota-suave' }, 'El almacenamiento de este navegador está lleno y no se pudo hacer una copia de seguridad de tu progreso, así que por ahora la app no guarda cambios para no arriesgarlo. Exporta tu progreso desde «Pasar el progreso» y pide ayuda.'));
    } else if (!App.progress.storageWorks) {
      page.appendChild(h('p', { class: 'nota-suave' }, 'Ojo: este navegador no está dejando guardar el progreso (¿modo incógnito?). Lo que hagas ahora se perderá al cerrar.'));
    }
    App.ui.clear(container).appendChild(page);
    // Desde la Libreta: «Cambiar o quitar la meta diaria» lleva directo al campo
    if (query && query.ver === 'meta-diaria') {
      timeSelect.scrollIntoView({ block: 'center' });
      timeSelect.focus({ preventScroll: true });
    }
    if (query && query.ver === 'palabras-dia') {
      wordsSelect.scrollIntoView({ block: 'center' });
      wordsSelect.focus({ preventScroll: true });
    }
  }

  /**
   * El número de versión. Tocarlo 5 veces seguidas (con menos de 1,5 s entre
   * toques) lleva al modo administrador, que pide la clave (#/admin).
   */
  function versionLine() {
    var taps = 0, last = 0;
    var line = h('p', { class: 'version' }, window.APP_CONFIG.name + ' · versión ' + window.APP_CONFIG.version);
    line.addEventListener('click', function () {
      var t = Date.now();
      taps = t - last < 1500 ? taps + 1 : 1;
      last = t;
      if (taps >= 5) { taps = 0; location.hash = '#/admin'; }
    });
    return line;
  }

  // Modo de prueba (?dev=1): solo para quien mantiene la app
  function devPanel() {
    var known = h('input', { type: 'checkbox', id: 'dev-sabe', checked: App.dev.allKnown() ? true : null });
    known.addEventListener('change', function () { App.dev.setAllKnown(known.checked); App.ui.toast('Listo.'); });
    var reset = h('button', { type: 'button', class: 'boton' }, 'Borrar el perfil de prueba');
    reset.addEventListener('click', function () {
      App.progress.resetAll();
      App.progress.state.settings.onboarded = true;
      App.progress.save();
      App.ui.toast('Perfil de prueba borrado.');
    });
    var exit = location.pathname + location.hash.replace(/\?.*$/, '');
    return h('section', { class: 'tarjeta modo-prueba' },
      h('h2', null, 'Modo de prueba'),
      h('p', null, 'Estás usando un perfil aparte (' + App.progress.storageKey + '). El progreso real no se lee ni se toca. Todo está abierto.'),
      h('div', { class: 'radio' }, known, h('label', { for: 'dev-sabe' }, 'Simular que ya sabe todo (para ver todos los ejercicios del Dōjō y los diálogos)')),
      h('div', { class: 'acciones izquierda' }, reset, h('a', { href: exit, class: 'boton' }, 'Salir del modo de prueba')));
  }

  // ------------------------------------------------------------------
  // Exportar e importar
  // ------------------------------------------------------------------
  function summaryTable(current, incoming, incomingTitle) {
    function row(label, a, b) { return h('tr', null, h('th', { scope: 'row' }, label), h('td', null, String(a)), h('td', null, String(b))); }
    return h('table', { class: 'comparacion' },
      h('thead', null, h('tr', null, h('th', null, ''), h('th', { scope: 'col' }, 'En este dispositivo'), h('th', { scope: 'col' }, incomingTitle || 'En el archivo'))),
      h('tbody', null,
        row('Días de estudio', current.daysStudied, incoming.daysStudied),
        row('Caracteres dominados', current.mastered, incoming.mastered),
        row('Caracteres aprendidos', current.learned, incoming.learned),
        row('Lecciones terminadas', current.lessons, incoming.lessons),
        row('Palabras aprendiendo', current.words, incoming.words),
        row('Palabras dominadas', current.wordsMastered, incoming.wordsMastered),
        row('Diálogos hechos', current.dialogs, incoming.dialogs),
        row('Grabaciones de shadowing', current.shadow, incoming.shadow),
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
        App.progress.markExported();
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
          if (!App.progress.replaceState(parsed.state)) {
            result.appendChild(h('p', { class: 'nota-suave' }, 'No se pudo guardar en este navegador (puede que el almacenamiento esté lleno). No se cambió nada: tu progreso sigue como estaba.'));
            return;
          }
          if (App.admin) App.admin.note('Importó un progreso desde un archivo');
          App.ui.toast('¡Progreso importado!');
          location.hash = '#/camino';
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
  App.screens.summaryTable = summaryTable;
})(window.App = window.App || {});
