/*
 * app.js — Arranque de la app: rutas, tiempo de estudio y modo sin internet.
 *
 * RUTAS: usamos el "hash" de la dirección (lo que va después de #), por
 * ejemplo index.html#/leccion/hira-a. Cambiar el hash no recarga la página
 * y funciona igual con doble clic (file://) que en un servidor.
 */
(function (App) {
  'use strict';
  var h = function () { return App.ui.h.apply(null, arguments); };

  var ROUTES = {
    hoy: 'hoy', camino: 'camino', leccion: 'leccion', practica: 'practica', dojo: 'dojo', libreta: 'libreta',
    mas: 'mas', progreso: 'progreso', imprimir: 'imprimir', ayuda: 'ayuda', creditos: 'creditos',
    bienvenida: 'bienvenida', 'prueba-inicial': 'pruebaInicial'
  };
  // Pestaña de la barra de navegación que se marca en cada ruta
  var TAB_OF = { hoy: 'hoy', camino: 'camino', leccion: 'camino', practica: 'practica', imprimir: 'practica', dojo: 'dojo',
    libreta: 'libreta', mas: 'mas', progreso: 'mas', ayuda: 'mas', creditos: 'mas', 'prueba-inicial': 'mas' };

  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var parts = raw.split('?');
    var path = parts[0].split('/').filter(Boolean).map(decodeURIComponent);
    var query = {};
    (parts[1] || '').split('&').forEach(function (pair) {
      if (!pair) return;
      var kv = pair.split('=');
      query[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
    return { name: path[0] || '', params: path.slice(1), query: query };
  }

  function route() {
    var main = document.getElementById('principal');
    var r = parseHash();
    var s = App.progress.state;
    document.body.classList.remove('imprimiendo-cuaderno', 'imprimiendo-hoja');

    if (!s.settings.onboarded && r.name !== 'bienvenida' && r.name !== 'prueba-inicial') {
      location.replace('#/bienvenida');
      return;
    }
    if (!ROUTES[r.name]) { location.replace('#/hoy'); return; }

    var screen = App.screens[ROUTES[r.name]];
    document.body.classList.toggle('sin-nav', r.name === 'bienvenida');
    try {
      screen(main, r.params, r.query);
    } catch (e) {
      // Si una pantalla falla, mostramos un mensaje en vez de dejarla en blanco
      if (window.console) console.error(e);
      App.ui.clear(main).appendChild(h('div', { class: 'pantalla' },
        h('h1', { tabindex: '-1' }, 'Algo no salió bien'),
        h('p', null, 'Esta pantalla tuvo un problema. Tu progreso está a salvo.'),
        h('a', { href: '#/hoy', class: 'boton primario' }, 'Volver a «Hoy te toca»')));
    }

    // Marcar la pestaña activa
    document.querySelectorAll('.nav-principal a').forEach(function (a) {
      if (a.getAttribute('data-tab') === TAB_OF[r.name]) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    // Título de la pestaña del navegador
    var h1 = main.querySelector('h1');
    document.title = (h1 && r.name !== 'bienvenida' ? h1.textContent + ' · ' : '') + window.APP_CONFIG.name;
    // Llevar el foco al título: ayuda a quien navega con teclado o lector de pantalla
    if (h1 && !main.contains(document.activeElement)) {
      if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------
  // Tiempo de estudio: cada 30 segundos, si la app está visible y hubo
  // actividad (toques o teclas) en los últimos 2 minutos, se suma medio
  // minuto al día de hoy. Así no cuenta si deja la app abierta y se va.
  // ------------------------------------------------------------------
  var lastActivity = Date.now();
  function trackTime() {
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, function () { lastActivity = Date.now(); }, { passive: true });
    });
    setInterval(function () {
      if (document.visibilityState === 'visible' && Date.now() - lastActivity < 120000) {
        App.progress.addMinutes(0.5);
      }
    }, 30000);
  }

  // ------------------------------------------------------------------
  // Service worker (modo sin internet). Solo funciona con un servidor
  // (http://localhost o https://). Con doble clic (file://) no se registra
  // y la app funciona igual, solo que necesita los archivos en el equipo.
  // ------------------------------------------------------------------
  function registerServiceWorker() {
    var isServed = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!('serviceWorker' in navigator) || !isServed) return;

    // Solo recargamos si ella pidió actualizar (la primera instalación
    // también cambia el "controlador", y ahí no hace falta recargar).
    var updateRequested = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!updateRequested) return;
      updateRequested = false;
      location.reload(); // la versión nueva ya tomó el control
    });

    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      function offerUpdate(worker) {
        var bar = document.getElementById('actualizar');
        bar.hidden = false;
        bar.querySelector('button').onclick = function () {
          updateRequested = true;
          worker.postMessage({ type: 'ACTUALIZAR' });
        };
      }
      // ¿Ya había una versión nueva esperando?
      if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', function () {
          // "installed" + ya hay un controlador = es una actualización (no la primera vez)
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
        });
      });
      // Buscar actualizaciones al volver a la app
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') reg.update().catch(function () {});
      });
    }).catch(function () { /* sin service worker la app funciona igual */ });
  }

  function start() {
    App.progress.load();
    App.screens.applyAppearance();
    App.voice.init();
    // Cuando cambia el estado de la voz, refrescamos "Hoy" para mostrar u ocultar el aviso
    App.voice.onStatus(function () { if (parseHash().name === 'hoy') route(); });

    var brand = document.getElementById('marca-nombre');
    if (brand) brand.textContent = window.APP_CONFIG.name;

    window.addEventListener('hashchange', route);
    route();
    trackTime();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window.App = window.App || {});
