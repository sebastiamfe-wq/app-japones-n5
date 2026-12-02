/*
 * grabar.js — Shadowing: escuchar una frase, grabarse repitiéndola y
 * comparar (primero su grabación, luego el audio original).
 *
 * PRIVACIDAD (importante):
 *   - La grabación se queda SOLO en la memoria de esta pantalla (un Blob).
 *     No se sube a ningún lado (la app no tiene servidor), no se guarda en
 *     localStorage ni en ningún archivo, y se borra al salir de la pantalla
 *     (cambio de ruta), al grabar otra vez o al cerrar la app.
 *   - El micrófono se apaga en cuanto termina cada grabación (se detienen
 *     las pistas del stream), así el aviso de «micrófono en uso» se quita.
 *   - Antes de que el navegador pida el permiso, una pantalla breve explica
 *     para qué se usa y que no se sube a ningún lado.
 *   - Si no hay permiso, ni micrófono, ni https/localhost, todo lo demás
 *     sigue funcionando y el panel explica cómo activarlo.
 * Lo único que se guarda es un número: cuántas grabaciones hizo (para el
 * sello «Primer shadowing»).
 */
(function (App) {
  'use strict';
  var h = function () { return App.ui.h.apply(null, arguments); };

  var MAX_SECONDS = 12;
  var explained = false;        // la explicación ya se mostró en esta visita
  var active = [];              // paneles abiertos (para limpiarlos al salir)

  function secure() { return typeof window.isSecureContext === 'boolean' ? window.isSecureContext : location.protocol === 'https:'; }
  function supported() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }

  /** Por qué no se puede grabar aquí (o null si se puede intentar). */
  function problem() {
    if (!secure()) return 'inseguro';
    if (!supported()) return 'sin-soporte';
    return null;
  }

  var MESSAGES = {
    inseguro: 'Aquí no se puede grabar: el micrófono solo funciona cuando la app se abre desde internet (https) o, en el computador, desde localhost. Abierta con doble clic no se puede. Todo lo demás funciona igual.',
    'sin-soporte': 'Este navegador no permite grabar audio. Con Chrome actualizado sí se puede. Todo lo demás funciona igual.',
    denegado: 'El micrófono no tiene permiso. Para activarlo: toca el candado (o el ícono de ajustes) junto a la dirección → Permisos → Micrófono → Permitir, y vuelve a tocar «Grabar». Con la app instalada en Android: Ajustes del celular → Aplicaciones → Chrome → Permisos → Micrófono → Permitir.',
    'sin-microfono': 'No se encontró un micrófono en este dispositivo. Si tienes audífonos con micrófono, conéctalos y vuelve a intentarlo.',
    error: 'No se pudo usar el micrófono. Cierra otras apps que lo estén usando y vuelve a intentarlo.'
  };

  // ¿El permiso ya está concedido? (si el navegador lo sabe decir)
  function permissionState() {
    try {
      if (navigator.permissions && navigator.permissions.query) {
        return navigator.permissions.query({ name: 'microphone' }).then(function (r) { return r.state; }, function () { return 'prompt'; });
      }
    } catch (e) { /* nada */ }
    return Promise.resolve('prompt');
  }

  /** La pantalla breve que explica el micrófono, antes de pedir el permiso. */
  function explainFirst() {
    if (explained) return Promise.resolve(true);
    return permissionState().then(function (state) {
      if (state === 'granted') { explained = true; return true; }
      return App.ui.confirmDialog({
        title: 'Grabarte para practicar',
        content: h('div', { class: 'explica-micro' },
          h('p', null, 'Para el shadowing, la app te graba unos segundos mientras repites la frase, y después te deja escuchar tu voz junto al audio original.'),
          h('ul', null,
            h('li', null, 'La grabación ', h('strong', null, 'no se sube a ningún lado'), ' y no se guarda: vive solo en esta pantalla y se borra al salir.'),
            h('li', null, 'El micrófono solo se usa mientras grabas.'),
            h('li', null, 'Ahora el navegador te va a pedir permiso. Si dices que no, todo lo demás de la app funciona igual.'))),
        yes: 'Entendido, grabar', no: 'Ahora no'
      }).then(function (yes) { if (yes) explained = true; return yes; });
    });
  }

  function errorKind(err) {
    var name = err && err.name;
    if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') return 'denegado';
    if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'DevicesNotFoundError') return 'sin-microfono';
    return 'error';
  }

  function pickType() {
    var types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    for (var i = 0; i < types.length; i++) {
      try { if (window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) return types[i]; } catch (e) { /* nada */ }
    }
    return '';
  }

  /**
   * Crea el botón «Shadowing» y su panel (escondido hasta tocarlo).
   * @param {string} text  lo que dice la voz original
   * @returns {{ button: HTMLElement, panel: HTMLElement }}
   */
  function attach(text) {
    var button = h('button', { type: 'button', class: 'boton-shadow', 'aria-expanded': 'false' },
      App.ui.icon('micro', 18), h('span', null, 'Shadowing'));
    var panel = h('div', { class: 'panel-shadow', hidden: true });
    // starting: esperando el permiso (para no abrir dos micrófonos con dos toques)
    // disposed: el panel se cerró o ya no está en la pantalla
    var state = { stream: null, recorder: null, url: null, timer: null, audio: null, starting: false, disposed: false, later: null };
    var status = h('p', { class: 'shadow-estado', 'aria-live': 'polite' });
    var listenBtn = h('button', { type: 'button', class: 'boton chico' }, App.ui.icon('sonido', 18), '1. Escuchar');
    var recBtn = h('button', { type: 'button', class: 'boton chico primario' }, App.ui.icon('micro', 18), '2. Grabar');
    var compareBtn = h('button', { type: 'button', class: 'boton chico', disabled: true }, App.ui.icon('repetir', 18), '3. Comparar');
    var mineBtn = h('button', { type: 'button', class: 'boton chico discreto', disabled: true }, 'Solo mi voz');

    panel.appendChild(h('p', { class: 'pista' }, 'Escucha la frase, grábate repitiéndola con el mismo ritmo y compara. Puedes repetirlo las veces que quieras.'));
    panel.appendChild(h('div', { class: 'acciones izquierda' }, listenBtn, recBtn, compareBtn, mineBtn));
    panel.appendChild(status);

    var why = problem();
    if (why) {
      recBtn.disabled = true;
      status.textContent = MESSAGES[why];
    }

    function say(msg) { status.textContent = msg; }

    listenBtn.addEventListener('click', function () {
      if (!App.voice.speak(text)) say('Este dispositivo no tiene voz japonesa: puedes grabarte igual leyendo la frase.');
    });

    function stopStream() {
      if (state.stream) state.stream.getTracks().forEach(function (t) { t.stop(); });
      state.stream = null;
    }
    function forget() {
      if (state.audio) { try { state.audio.pause(); } catch (e) { /* nada */ } state.audio = null; }
      if (state.url) { URL.revokeObjectURL(state.url); state.url = null; }
      compareBtn.disabled = true; mineBtn.disabled = true;
    }
    function cleanup() {
      clearTimeout(state.timer);
      clearTimeout(state.later);
      if (state.recorder && state.recorder.state === 'recording') {
        state.recorder.onstop = null;
        try { state.recorder.stop(); } catch (e) { /* nada */ }
        // El botón vuelve a «Grabar» (por ejemplo, al volver a la app)
        recBtn.textContent = '';
        recBtn.appendChild(App.ui.icon('micro', 18));
        recBtn.appendChild(document.createTextNode('2. Grabar'));
        recBtn.classList.remove('grabando');
        say('La grabación se detuvo y se borró. Cuando quieras, vuelve a tocar «Grabar».');
      }
      state.recorder = null;
      stopStream();
      forget();
    }

    function finishRecording(chunks, type) {
      clearTimeout(state.timer);
      stopStream();
      state.recorder = null;
      recBtn.textContent = '';
      recBtn.appendChild(App.ui.icon('micro', 18));
      recBtn.appendChild(document.createTextNode('2. Grabar otra vez'));
      recBtn.classList.remove('grabando');
      if (!chunks.length) { say('No se grabó nada. Vuelve a intentarlo.'); return; }
      forget();
      state.url = URL.createObjectURL(new Blob(chunks, { type: type || 'audio/webm' }));
      compareBtn.disabled = false; mineBtn.disabled = false;
      say('Listo. Toca «Comparar» para oír tu voz y luego el original.');
      App.progress.state.counters.shadow += 1;
      App.progress.save();
      App.achievements.check();
      compareBtn.focus();
    }

    recBtn.addEventListener('click', function () {
      if (state.recorder && state.recorder.state === 'recording') { state.recorder.stop(); return; }
      if (state.starting) return;
      if (problem()) { say(MESSAGES[problem()]); return; }
      state.starting = true;
      state.disposed = false;
      explainFirst().then(function (ok) {
        if (!ok) { state.starting = false; say('Sin problema. Cuando quieras grabarte, vuelve a tocar «Grabar».'); return; }
        return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          state.starting = false;
          // Si mientras tanto se cerró el panel o se cambió de pantalla: se apaga y no se graba
          if (state.disposed || !button.isConnected || state.recorder) {
            stream.getTracks().forEach(function (t) { t.stop(); });
            return;
          }
          App.voice.stop();
          state.stream = stream;
          var type = pickType();
          var rec = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
          var chunks = [];
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = function () { finishRecording(chunks, rec.mimeType || type); };
          state.recorder = rec;
          rec.start();
          recBtn.textContent = '';
          recBtn.appendChild(App.ui.icon('parar', 18));
          recBtn.appendChild(document.createTextNode('Detener'));
          recBtn.classList.add('grabando');
          say('Grabando… di la frase y toca «Detener». (Se detiene sola a los ' + MAX_SECONDS + ' segundos.)');
          state.timer = setTimeout(function () { if (rec.state === 'recording') rec.stop(); }, MAX_SECONDS * 1000);
        });
      }).catch(function (err) {
        state.starting = false;
        stopStream();
        say(MESSAGES[errorKind(err)]);
      });
    });

    function playMine(then) {
      if (!state.url) return;
      App.voice.stop();
      if (state.audio) { try { state.audio.pause(); } catch (e) { /* nada */ } }
      state.audio = new Audio(state.url);
      state.audio.onended = function () { if (then) then(); };
      var p = state.audio.play();
      if (p && p.catch) p.catch(function () { say('No se pudo reproducir la grabación en este navegador.'); });
    }
    compareBtn.addEventListener('click', function () {
      say('Primero tu voz…');
      playMine(function () {
        say('…y ahora el original.');
        state.later = setTimeout(function () {
          if (!App.voice.speak(text)) say('Este dispositivo no tiene voz japonesa para el original.');
        }, 400);
      });
    });
    mineBtn.addEventListener('click', function () { say('Tu voz.'); playMine(null); });

    button.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) { cleanup(); state.disposed = true; }
    });

    var dispose = function () { cleanup(); state.disposed = true; };
    dispose.button = button;
    active.push(dispose);
    return { button: button, panel: panel };
  }

  // Al cambiar de pantalla, al ocultar la app (cambiar de app en el celular)
  // o al cerrarla: se detiene todo y se borran las grabaciones
  function cleanupAll() {
    active.forEach(function (fn) { try { fn(); } catch (e) { /* nada */ } });
    active = [];
  }
  // Si una pantalla se redibuja sin cambiar de ruta (aprender una palabra,
  // pasar de paso en una lección, «Mostrar traducción»…), los paneles que ya no
  // están en la página también se limpian
  function sweep() {
    active = active.filter(function (fn) {
      if (fn.button && fn.button.isConnected) return true;
      try { fn(); } catch (e) { /* nada */ }
      return false;
    });
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('hashchange', cleanupAll);
    window.addEventListener('pagehide', cleanupAll);
    // Al ocultar la app se detiene todo, pero los paneles siguen sirviendo al volver
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') active.forEach(function (fn) { try { fn(); } catch (e) { /* nada */ } });
    });
    if (typeof MutationObserver === 'function') {
      var pending = false;
      new MutationObserver(function () {
        if (pending || !active.length) return;
        pending = true;
        setTimeout(function () { pending = false; sweep(); }, 0);
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  App.shadow = { attach: attach, problem: problem, cleanupAll: cleanupAll, MESSAGES: MESSAGES };
})(window.App = window.App || {});
