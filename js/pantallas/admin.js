/*
 * admin.js (pantalla) — Modo administrador (#/admin). La lógica está en
 * js/admin.js (léelo: explica por qué esto es un candado contra accidentes y
 * no seguridad real).
 *
 * Entrada escondida: en Más, tocar 5 veces el número de versión. Sin sesión
 * activa, esta pantalla solo pide la clave: ninguna función se ve ni se puede
 * usar sin ella.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };
  var A = function () { return App.admin; };

  function minutes(ms) { var m = Math.ceil(ms / 60000); return m + (m === 1 ? ' minuto' : ' minutos'); }

  // ------------------------------------------------------------------
  // Pedir la clave
  // ------------------------------------------------------------------
  function loginScreen(container) {
    var page = h('div', { class: 'pantalla admin' },
      App.ui.backLink('#/mas', 'Más'),
      h('h1', { tabindex: '-1' }, 'Modo administrador'));
    var body = h('div', null, h('p', null, 'Comprobando…'));
    page.appendChild(body);
    App.ui.clear(container).appendChild(page);

    A().availability().then(function (status) {
      if (!container.contains(page)) return;
      App.ui.clear(body);
      if (status === 'sin-crypto') {
        body.appendChild(h('p', null, 'El modo administrador necesita abrir la app desde la web (https) o desde localhost. Abierta así (por ejemplo con doble clic, en algunos navegadores), el navegador no ofrece el cálculo que comprueba la clave.'));
        body.appendChild(h('p', { class: 'pista' }, 'En el computador: python3 -m http.server 8000 en la carpeta de la app y abre http://localhost:8000.'));
        return;
      }
      if (status === 'sin-config') {
        body.appendChild(h('p', null, 'El modo administrador no está disponible en esta copia de la app: todavía no se creó la clave (ver la GUIA, «Modo administrador»).'));
        return;
      }
      var input = h('input', { type: 'password', id: 'clave-admin', class: 'respuesta', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      var btn = h('button', { type: 'submit', class: 'boton primario' }, 'Entrar');
      var msg = h('p', { class: 'pista', 'aria-live': 'polite' });
      var form = h('form', { class: 'form-respuesta' },
        h('label', { for: 'clave-admin', class: 'etiqueta' }, 'Clave de administrador'),
        h('div', { class: 'fila-respuesta' }, input, btn), msg);
      body.appendChild(h('p', null, 'Esto es para quien mantiene la app. Si llegaste aquí sin querer, vuelve a «Más».'));
      body.appendChild(form);
      function lockState() {
        var wait = A().lockedFor();
        input.disabled = btn.disabled = wait > 0;
        if (wait > 0) msg.textContent = 'Hubo varios intentos fallidos. Espera ' + minutes(wait) + ' y vuelve a intentarlo.';
        return wait;
      }
      lockState();
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (lockState() > 0 || !input.value) return;
        btn.disabled = input.disabled = true;
        msg.textContent = 'Comprobando…';
        A().login(input.value).then(function (r) {
          input.value = '';
          if (r.ok) { render(container); return; }
          btn.disabled = input.disabled = false;
          if (r.reason === 'incorrecta') msg.textContent = 'Clave incorrecta. ' + (r.left === 1 ? 'Queda 1 intento' : 'Quedan ' + r.left + ' intentos') + ' antes de tener que esperar.';
          else if (r.reason === 'espera') lockState();
          else msg.textContent = 'No se pudo comprobar la clave.';
          if (!input.disabled) input.focus();
        });
      });
      input.focus();
    });
  }

  // ------------------------------------------------------------------
  // Con sesión activa
  // ------------------------------------------------------------------
  function done(container, r, okText) {
    if (!r.ok) { App.ui.toast(r.error); return; }
    App.ui.toast(okText + ' (se guardó una copia antes).');
    render(container);
  }

  function pointSelect(id) {
    var sel = h('select', { id: id });
    var groups = {};
    A().pathPoints().forEach(function (p) {
      var m = App.path.moduleById(p.module);
      if (!groups[p.module]) { groups[p.module] = h('optgroup', { label: m.title }); sel.appendChild(groups[p.module]); }
      groups[p.module].appendChild(h('option', { value: p.type + ':' + p.id }, p.title));
    });
    return sel;
  }

  function previewContent(p) {
    var mod = function (id) { var m = App.path.moduleById(id); return m ? m.title : id; };
    var stampTitle = function (id) { var st = App.data.stamps.filter(function (x) { return x.id === id; })[0]; return st ? st.title : id; };
    return h('ul', { class: 'resumen-admin' },
      h('li', null, p.lessonIds.length + ' lecciones en total; ' + p.newLessons.length + ' pasan a terminadas.'),
      h('li', null, p.cards.length + ' tarjetas pasan a dominadas (' + p.kana + ' caracteres' + (p.words ? ', ' + p.words + ' palabras' : '') + (p.grammar ? ', ' + p.grammar + ' de gramática' : '') + ')' +
        (p.already ? '; ' + p.already + ' ya lo estaban y no se tocan.' : '.')),
      p.cards.length ? h('li', null, 'Sus repasos se reparten del ' + App.dates.pretty(p.firstReview) + ' al ' + App.dates.pretty(p.lastReview) + ', como mucho ' + p.maxPerDay + ' por día.') : null,
      p.masteredModules.length ? h('li', null, 'Quedan dominados: ' + p.masteredModules.map(mod).join(', ') + '.') : null,
      p.opened.length ? h('li', null, 'Se abren: ' + p.opened.map(mod).join(', ') + '.') : null,
      h('li', null, p.stamps.length ? 'Sellos que se ganan: ' + p.stamps.map(stampTitle).join(', ') + '.' : 'No se gana ningún sello nuevo.'),
      h('li', null, 'Lo que ya tenía (días, minutos, Dōjō, palabras elegidas…) no cambia.'));
  }

  function completeSection(container) {
    var sel = pointSelect('punto-camino');
    var btn = h('button', { type: 'button', class: 'boton primario' }, 'Ver qué va a cambiar');
    btn.addEventListener('click', function () {
      var parts = sel.value.split(':');
      var target = { type: parts[0], id: parts.slice(1).join(':') };
      var p = A().previewComplete(target);
      if (!p.ok) { App.ui.toast(p.error); return; }
      App.ui.confirmDialog({
        title: 'Completar hasta «' + sel.options[sel.selectedIndex].text + '»',
        text: 'Todo lo anterior (incluido este punto) queda completado y dominado. Antes se guarda una copia.',
        content: previewContent(p),
        yes: 'Sí, completar', no: 'Cancelar'
      }).then(function (yes) {
        if (yes) done(container, A().completeUntil(target), 'Listo: camino completado hasta ese punto');
      });
    });
    return h('section', { class: 'tarjeta' },
      h('h2', null, '1. Completar hasta aquí'),
      h('p', null, 'Elige un punto del Camino (una lección, una fila de kana o un módulo entero). Todo lo anterior, incluido ese punto, queda terminado y dominado. Los repasos de lo dominado se reparten en las próximas semanas, poco a poco.'),
      h('div', { class: 'campo' }, h('label', { for: 'punto-camino' }, 'Hasta'), sel), btn);
  }

  function unlockSection(container) {
    var s = App.progress.state;
    var modSel = h('select', { id: 'abrir-modulo' });
    App.data.modules.forEach(function (m) { if (!m.soon) modSel.appendChild(h('option', { value: m.id }, m.title + ' (' + App.path.moduleStatus(m) + ')')); });
    var lesSel = h('select', { id: 'abrir-leccion' });
    App.data.modules.forEach(function (m) {
      if (m.soon || !m.lessons.length) return;
      var g = h('optgroup', { label: m.title });
      m.lessons.forEach(function (lid) { g.appendChild(h('option', { value: lid }, App.data.lessons[lid].title)); });
      lesSel.appendChild(g);
    });
    function act(kind, open) {
      var sel = kind === 'modulo' ? modSel : lesSel;
      var name = sel.options[sel.selectedIndex].text;
      App.ui.confirmDialog({
        title: (open ? 'Abrir ' : 'Quitar la apertura de ') + (kind === 'modulo' ? 'el módulo' : 'la lección') + ' «' + name + '»',
        text: open ? 'Se podrá ver y usar aunque no esté dominado lo anterior. No se marca nada como dominado.' + (kind === 'leccion' ? ' Si su módulo está cerrado, también se abre.' : '')
          : 'Vuelve a seguir la regla normal del camino. No se borra nada de lo que haya hecho.',
        yes: open ? 'Sí, abrir' : 'Sí, quitar', no: 'Cancelar'
      }).then(function (yes) {
        if (!yes) return;
        var r = kind === 'modulo' ? A().setModuleUnlocked(sel.value, open) : A().setLessonUnlocked(sel.value, open);
        done(container, r, open ? 'Abierto' : 'Apertura quitada');
      });
    }
    function buttons(kind) {
      var openBtn = h('button', { type: 'button', class: 'boton' }, 'Abrir');
      var closeBtn = h('button', { type: 'button', class: 'boton discreto' }, 'Quitar apertura');
      openBtn.addEventListener('click', function () { act(kind, true); });
      closeBtn.addEventListener('click', function () { act(kind, false); });
      return h('div', { class: 'acciones izquierda' }, openBtn, closeBtn);
    }
    var current = s.unlocks.modules.map(function (id) { var m = App.path.moduleById(id); return m ? m.title : id; })
      .concat(s.unlocks.lessons.map(function (id) { var l = App.data.lessons[id]; return l ? l.title : id; }));
    return h('section', { class: 'tarjeta' },
      h('h2', null, '2. Abrir sin marcar como dominado'),
      h('p', null, 'Para que pueda ver un módulo o una lección aunque siga repasando lo anterior.'),
      h('div', { class: 'campo' }, h('label', { for: 'abrir-modulo' }, 'Módulo'), modSel), buttons('modulo'),
      h('div', { class: 'campo' }, h('label', { for: 'abrir-leccion' }, 'Lección'), lesSel), buttons('leccion'),
      h('p', { class: 'pista' }, current.length ? 'Abiertos a mano ahora: ' + current.join(', ') + '.' : 'Ahora no hay nada abierto a mano.'));
  }

  function itemSection(container) {
    var kind = h('select', { id: 'ajuste-tipo' },
      h('option', { value: 'kana' }, 'Un carácter (kana)'), h('option', { value: 'vocab' }, 'Una palabra'), h('option', { value: 'lesson' }, 'Una lección'));
    var textInput = h('input', { type: 'text', id: 'ajuste-texto', autocomplete: 'off', lang: 'ja', list: 'lista-palabras-admin' });
    var datalist = h('datalist', { id: 'lista-palabras-admin' });
    App.n5.allWords().forEach(function (w) { datalist.appendChild(h('option', { value: w.id }, w.jp + ' (' + w.kana + ') · ' + w.es[0])); });
    var lessonSel = h('select', { id: 'ajuste-leccion' });
    App.data.modules.forEach(function (m) {
      if (m.soon || !m.lessons.length) return;
      var g = h('optgroup', { label: m.title });
      m.lessons.forEach(function (lid) { g.appendChild(h('option', { value: lid }, App.data.lessons[lid].title)); });
      lessonSel.appendChild(g);
    });
    var textLabel = h('label', { for: 'ajuste-texto' }, 'Carácter');
    var textField = h('div', { class: 'campo' }, textLabel, textInput, datalist);
    var lessonField = h('div', { class: 'campo', hidden: true }, h('label', { for: 'ajuste-leccion' }, 'Lección'), lessonSel);
    kind.addEventListener('change', function () {
      lessonField.hidden = kind.value !== 'lesson';
      textField.hidden = kind.value === 'lesson';
      textLabel.textContent = kind.value === 'kana' ? 'Carácter (por ejemplo あ, ア o きゃ)' : 'Palabra (escribe y elige de la lista, o su kana)';
      textInput.setAttribute('list', kind.value === 'vocab' ? 'lista-palabras-admin' : '');
    });
    var status = h('fieldset', { class: 'grupo-radio' }, h('legend', null, 'Nuevo estado'));
    [['nuevo', 'Nuevo (fuera del repaso / lección sin empezar)'], ['aprendiendo', 'Aprendiendo (en el repaso, sin dominar / lección empezada)'], ['dominado', 'Dominado (lección: terminada y sus tarjetas dominadas)']].forEach(function (o, i) {
      status.appendChild(h('div', { class: 'radio' }, h('input', { type: 'radio', name: 'ajuste-estado', id: 'ajuste-estado-' + i, value: o[0], checked: i === 1 ? true : null }),
        h('label', { for: 'ajuste-estado-' + i }, o[1])));
    });
    var btn = h('button', { type: 'button', class: 'boton primario' }, 'Aplicar');
    btn.addEventListener('click', function () {
      var k = kind.value;
      var id = k === 'lesson' ? lessonSel.value : textInput.value.trim();
      if (k === 'vocab' && !App.n5.word(id)) {
        var found = App.n5.allWords().filter(function (w) { return w.jp === id || w.kana === id; });
        if (found.length === 1) id = found[0].id;
      }
      var st = status.querySelector('input:checked').value;
      App.ui.confirmDialog({ title: '¿Cambiar a «' + st + '»?', text: 'Elemento: ' + id + '. Antes se guarda una copia.', yes: 'Sí, cambiar', no: 'Cancelar' })
        .then(function (yes) { if (yes) done(container, A().setItemStatus(k, id, st), 'Cambiado'); });
    });
    return h('section', { class: 'tarjeta' },
      h('h2', null, '3. Ajustar un elemento suelto'),
      h('div', { class: 'campo' }, h('label', { for: 'ajuste-tipo' }, 'Qué'), kind), textField, lessonField, status, btn);
  }

  function resetSection() {
    var btn = h('button', { type: 'button', class: 'boton discreto' }, 'Reiniciar todo el progreso');
    btn.addEventListener('click', function () {
      var exportBtn = h('a', { href: '#/progreso', class: 'boton' }, 'Exportar primero');
      exportBtn.addEventListener('click', function () { var d = document.querySelector('dialog[open]'); if (d) { d.close(); d.remove(); } });
      App.ui.confirmDialog({
        title: '¿Reiniciar todo el progreso de este dispositivo?',
        text: 'Se guarda antes una copia (la verás en «Copias de seguridad» y se puede restaurar). Aun así, lo más seguro es exportarlo también a un archivo.',
        content: h('div', { class: 'acciones izquierda' }, exportBtn),
        yes: 'Sí, reiniciar', no: 'Cancelar'
      }).then(function (yes) {
        if (!yes) return;
        var r = A().resetProgress();
        if (!r.ok) { App.ui.toast(r.error); return; }
        location.hash = '#/bienvenida';
        location.reload();
      });
    });
    return h('section', { class: 'tarjeta' },
      h('h2', null, '4. Reiniciar el progreso'),
      h('p', null, 'Solo se puede desde aquí. Antes de reiniciar se guarda siempre una copia.'), btn);
  }

  function logSection() {
    var entries = A().readLog().slice().reverse().slice(0, 100);
    return h('section', { class: 'tarjeta' },
      h('h2', null, 'Registro'),
      entries.length ? h('ul', { class: 'registro-admin' }, entries.map(function (e) {
        var d = new Date(e.at);
        var when = isNaN(d.getTime()) ? e.at : App.dates.pretty(App.dates.toKey(d)) + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        return h('li', null, h('strong', null, when), ' · ', e.what);
      })) : h('p', null, 'Todavía no hay acciones.'));
  }

  function render(container) {
    if (!A().isActive()) { loginScreen(container); return; }
    var page = h('div', { class: 'pantalla admin' },
      App.ui.backLink('#/mas', 'Más'),
      h('h1', { tabindex: '-1' }, 'Modo administrador'),
      h('p', { class: 'pista' }, 'La sesión termina al cerrar la app o en ' + minutes(A().remaining()) + '. Antes de cada cambio se guarda una copia del progreso.'),
      h('p', { class: 'nota-suave' }, 'Recuerda: esto es un candado contra accidentes, no seguridad real. Quien sepa usar las herramientas del navegador puede saltárselo.'));
    page.appendChild(completeSection(container));
    page.appendChild(unlockSection(container));
    page.appendChild(itemSection(container));
    page.appendChild(h('section', { class: 'tarjeta' },
      h('h2', null, '5. Copias, exportar e importar'),
      h('div', { class: 'acciones izquierda' },
        h('a', { href: '#/copias', class: 'boton' }, 'Copias de seguridad'),
        h('a', { href: '#/progreso', class: 'boton' }, 'Exportar o importar'))));
    page.appendChild(resetSection());
    page.appendChild(logSection());
    App.ui.clear(container).appendChild(page);
  }

  App.screens.admin = render;
})(window.App = window.App || {});
