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

  var HOME = '#/camino'; // la app abre en el Camino
  var ROUTES = {
    camino: 'camino', leccion: 'leccion', repaso: 'repaso', dojo: 'dojo', libreta: 'libreta',
    mas: 'mas', progreso: 'progreso', imprimir: 'imprimir', ayuda: 'ayuda', creditos: 'creditos',
    bienvenida: 'bienvenida', 'prueba-inicial': 'pruebaInicial',
    vocabulario: 'vocabulario', palabras: 'palabras', dialogo: 'dialogo',
    copias: 'copias', admin: 'admin'
  };
  // Pestaña de la barra de navegación que se marca en cada ruta
  var TAB_OF = { camino: 'camino', leccion: 'camino', repaso: 'camino', dojo: 'dojo',
    vocabulario: 'camino', palabras: 'camino', dialogo: 'camino',
    libreta: 'libreta', mas: 'mas', progreso: 'mas', imprimir: 'mas', ayuda: 'mas', creditos: 'mas', 'prueba-inicial': 'mas',
    copias: 'mas', admin: 'mas' };

  // Direcciones de la app 1.0–1.1 (marcadores, la app instalada con
  // «#/hoy»…): llevan a su nuevo lugar en vez de dar error.
  function oldRoute(r) {
    if (r.name === 'hoy') return HOME;
    if (r.name === 'practica') return r.params[0] === 'repaso' ? '#/repaso' : HOME;
    return null;
  }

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
    if (!ROUTES[r.name]) { location.replace(oldRoute(r) || HOME); return; }
    App.achievements.rolloverGoal(); // semana nueva: la meta pasa al historial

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
        h('a', { href: HOME, class: 'boton primario' }, 'Volver al camino')));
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
      // Si la app quedó abierta de un día para otro, también se hace la copia del día nuevo
      if (App.backups) App.backups.autoDaily();
      if (document.visibilityState === 'visible' && Date.now() - lastActivity < 120000) {
        App.progress.addMinutes(0.5);
        // ¿Llegó hoy a su meta diaria? Un mensaje breve, una sola vez ese día
        if (App.achievements.checkDailyGoal()) {
          App.ui.toast(App.achievements.dailyGoalMessage());
          App.achievements.check(); // por si trae sello nuevo
        }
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

  // ------------------------------------------------------------------
  // Instalar la app (Android y computador con Chrome o Edge).
  // Chrome avisa con el evento «beforeinstallprompt» cuando la app se puede
  // instalar como app completa (en Android, una WebAPK que sí aparece en el
  // cajón de aplicaciones). Lo guardamos y el botón «Instalar la app» (en Más
  // y en la bienvenida) lo usa. Si el navegador no tiene ese evento (Safari,
  // Firefox…) o la app ya está instalada, el botón no aparece.
  // ------------------------------------------------------------------
  var installEvent = null;
  var installedNow = false;
  var installWatchers = [];
  function notifyInstall() { installWatchers = installWatchers.filter(function (fn) { return fn() !== false; }); }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); // el botón propio reemplaza la barrita automática
    installEvent = e;
    notifyInstall();
  });
  window.addEventListener('appinstalled', function () {
    installEvent = null;
    installedNow = true;
    notifyInstall();
    App.ui.toast('¡Listo! La app quedó instalada. Búscala entre tus aplicaciones.');
  });
  function isInstalled() {
    var standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    return installedNow || standalone || window.navigator.standalone === true;
  }
  function canInstall() { return !!installEvent && !isInstalled(); }
  /** Un contenedor con el botón; se muestra solo cuando se puede instalar. */
  function installButton(text) {
    var btn = h('button', { type: 'button', class: 'boton' }, App.ui.icon('instalar', 18), text || 'Instalar la app');
    var box = h('div', { class: 'instalar', hidden: canInstall() ? null : true }, btn,
      h('p', { class: 'pista' }, 'Queda entre tus aplicaciones y funciona sin internet.'));
    btn.addEventListener('click', function () {
      if (!installEvent) return;
      var ev = installEvent;
      installEvent = null; // cada aviso de Chrome se puede usar una sola vez
      ev.prompt();
      if (ev.userChoice) ev.userChoice.then(notifyInstall, notifyInstall);
      notifyInstall();
    });
    // Se deja de vigilar el botón cuando su pantalla ya no está
    installWatchers = installWatchers.filter(function (fn) { return fn.box.isConnected; });
    var watch = function () {
      if (!box.isConnected) return false;
      box.hidden = !canInstall();
    };
    watch.box = box;
    installWatchers.push(watch);
    return box;
  }
  App.install = { canInstall: canInstall, isInstalled: isInstalled, button: installButton };

  // ------------------------------------------------------------------
  // Modo administrador (1.4.0): mientras la sesión está activa, una barra
  // arriba lo recuerda, con el botón «Salir». La sesión dura hasta cerrar la
  // app o 30 minutos (js/admin.js); aquí se revisa cada 15 segundos.
  // ------------------------------------------------------------------
  function adminBar() {
    var exit = h('button', { type: 'button', class: 'boton chico' }, 'Salir');
    var bar = h('div', { class: 'barra-admin no-imprimir', role: 'status', hidden: true },
      h('strong', null, 'Modo administrador'), ' ', exit);
    exit.addEventListener('click', function () { App.admin.logout(); });
    document.body.insertBefore(bar, document.body.firstChild);
    function update(active) {
      bar.hidden = !active;
      // Si se acaba la sesión estando en la pantalla del admin, se vuelve a pedir la clave
      if (!active && parseHash().name === 'admin') route();
    }
    App.admin.onChange(update);
    setInterval(function () { App.admin.isActive(); }, 15000);
  }

  // Modo de prueba (?dev=1): una barra arriba lo recuerda siempre
  function devBar() {
    var bar = h('div', { class: 'barra-prueba no-imprimir', role: 'note' },
      h('strong', null, 'Modo de prueba'), ' · perfil aparte: el progreso real no se toca · todo abierto · ',
      h('a', { href: '#/mas' }, 'opciones'));
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function start() {
    // En modo de prueba se usa OTRO perfil de guardado (ver js/dev.js)
    if (App.dev && App.dev.on) App.progress.useProfile(App.dev.PROFILE);
    App.progress.load();
    // Copia automática del día (la primera vez que se abre cada día; se guardan 7)
    if (App.backups) App.backups.autoDaily();
    if (App.dev && App.dev.on) {
      document.body.classList.add('modo-prueba');
      devBar();
      if (!App.progress.state.settings.onboarded) { App.progress.state.settings.onboarded = true; App.progress.save(); }
    }
    App.screens.applyAppearance();
    adminBar();
    App.voice.init();
    // Cuando cambia el estado de la voz, refrescamos el Camino para mostrar u ocultar el aviso
    var noVoice = function () { return App.voice.status() === 'sin-voz' || App.voice.status() === 'sin-soporte'; };
    var lastNoVoice = noVoice();
    App.voice.onStatus(function () {
      var now = noVoice();
      if (now === lastNoVoice) return;
      lastNoVoice = now;
      if (parseHash().name === 'camino') { var y = window.scrollY; route(); window.scrollTo(0, y); }
    });

    var brand = document.getElementById('marca-nombre');
    if (brand) brand.textContent = window.APP_CONFIG.name;

    // «Saltar al contenido» lleva el foco al contenido sin cambiar la dirección
    // (si cambiara a #principal, el enrutador lo tomaría como otra pantalla)
    var skip = document.querySelector('.saltar');
    if (skip) skip.addEventListener('click', function (e) {
      e.preventDefault();
      var main = document.getElementById('principal');
      var h1 = main.querySelector('h1');
      (h1 || main).focus();
    });
    window.addEventListener('hashchange', route);
    route();
    trackTime();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window.App = window.App || {});
