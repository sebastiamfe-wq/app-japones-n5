/*
 * sw.js — Service worker: hace que la app funcione SIN INTERNET.
 *
 * Un service worker es un script que el navegador instala aparte y que se
 * pone "en medio" entre la app y la red. Al instalarse, guarda una copia de
 * todos los archivos de la app (la "caché"). Después, cada vez que la app
 * pide un archivo, lo entrega desde esa copia, haya internet o no.
 *
 * ACTUALIZACIONES:
 * - El nombre de la caché lleva la versión de js/config.js. Cuando subes la
 *   versión y publicas, el navegador nota que config.js cambió, instala este
 *   service worker de nuevo y descarga todo a una caché nueva.
 * - La versión nueva queda "esperando". La app muestra el aviso "Hay una
 *   versión nueva" y, al tocarlo, le manda el mensaje ACTUALIZAR: entonces
 *   la versión nueva toma el control, se borra la caché vieja y la página se
 *   recarga. El progreso NO se toca (vive en localStorage, no en la caché).
 *
 * IMPORTANTE: si añades un archivo nuevo a la app (por ejemplo un .js en
 * js/datos/), añádelo también a la lista ASSETS de abajo. La prueba
 * "node pruebas/ejecutar-node.js" avisa si falta alguno.
 */
importScripts('js/config.js');

var CACHE = 'nihongo-no-michi-' + self.APP_CONFIG.version;

var ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'css/base.css',
  'css/componentes.css',
  'css/pantallas.css',
  'css/imprimir.css',
  'fonts/NotoSansJP-app.woff2',
  'fonts/NotoSansJP-app-bold.woff2',
  'assets/iconos/icono.svg',
  'assets/iconos/icono-180.png',
  'assets/iconos/icono-192.png',
  'assets/iconos/icono-512.png',
  'assets/iconos/icono-maskable-192.png',
  'assets/iconos/icono-maskable-512.png',
  'js/config.js',
  'js/dev.js',
  'js/fechas.js',
  'js/romaji.js',
  'js/srs.js',
  'js/datos/kana-hiragana.js',
  'js/datos/kana-katakana.js',
  'js/datos/trazos.js',
  'js/datos/palabras.js',
  'js/datos/camino.js',
  'js/datos/lecciones-escritura.js',
  'js/datos/lecciones-hiragana.js',
  'js/datos/lecciones-katakana.js',
  'js/datos/lecciones-pronunciacion.js',
  'js/datos/sellos.js',
  'js/datos/dojo-temas.js',
  'js/datos/n5-situaciones.js',
  'js/datos/n5-palabras.js',
  'js/datos/n5-gramatica.js',
  'js/datos/n5-dialogos.js',
  'js/datos/dojo-temas-n5.js',
  'js/kana.js',
  'js/n5.js',
  'js/progreso.js',
  'js/avance.js',
  'js/copias.js',
  'js/ui.js',
  'js/voz.js',
  'js/trazos-vista.js',
  'js/sellos-svg.js',
  'js/logros.js',
  'js/ejercicios.js',
  'js/motor.js',
  'js/motor-vista.js',
  'js/n5-ejercicios.js',
  'js/grabar.js',
  'js/n5-vista.js',
  'js/dojo.js',
  'js/dialogos.js',
  'js/admin.js',
  'js/pantallas/comunes.js',
  'js/pantallas/bienvenida.js',
  'js/pantallas/camino.js',
  'js/pantallas/leccion.js',
  'js/pantallas/practicar.js',
  'js/pantallas/dojo.js',
  'js/pantallas/vocabulario.js',
  'js/pantallas/dialogo.js',
  'js/pantallas/libreta.js',
  'js/pantallas/ajustes.js',
  'js/pantallas/copias.js',
  'js/pantallas/admin.js',
  'js/pantallas/imprimir.js',
  'js/pantallas/ayuda.js',
  'js/app.js'
];

// Archivos que pueden NO existir: js/admin-config.js solo está si se creó la
// clave del modo administrador (herramientas/crear-clave-admin.js). Se guardan
// si están, pero si faltan la instalación no falla (no van en ASSETS porque
// cache.addAll() falla entera si falta uno solo).
var OPTIONAL = [
  'js/admin-config.js'
];

// Instalación: descargar todo a la caché nueva.
// cache: 'reload' evita que el navegador use copias viejas de su propia caché HTTP.
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS.map(function (url) { return new Request(url, { cache: 'reload' }); })).then(function () {
        return Promise.all(OPTIONAL.map(function (url) {
          return fetch(new Request(url, { cache: 'reload' })).then(function (response) {
            if (response && response.ok) return cache.put(url, response);
          }).catch(function () { /* no existe: no pasa nada */ });
        }));
      });
    })
  );
});

// Activación: borrar las cachés de versiones anteriores
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE && key.indexOf('nihongo-no-michi-') === 0) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// La app pide actualizar cuando la persona toca el aviso
self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'ACTUALIZAR') self.skipWaiting();
});

// Peticiones: primero la caché; si no está, la red (y se guarda una copia)
self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  var path = new URL(request.url).pathname;
  if (request.mode === 'navigate' && (/\/$/.test(path) || /\/index\.html$/.test(path))) {
    // Abrir la app (con o sin #ruta) siempre entrega index.html
    event.respondWith(
      caches.match('index.html').then(function (cached) { return cached || fetch(request); })
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      });
    })
  );
});
