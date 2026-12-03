/*
 * ejecutar-node.js — Corre las pruebas en la terminal, sin navegador.
 * Uso (desde la carpeta del proyecto):   node pruebas/ejecutar-node.js
 *
 * Carga los mismos archivos que la app, en el mismo orden, dentro de un
 * "contexto" de Node que imita a la ventana del navegador (window).
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..');
var files = [
  'js/config.js', 'js/dev.js', 'js/fechas.js', 'js/romaji.js', 'js/srs.js',
  'js/datos/kana-hiragana.js', 'js/datos/kana-katakana.js', 'js/datos/trazos.js',
  'js/datos/palabras.js', 'js/datos/camino.js',
  'js/datos/lecciones-escritura.js', 'js/datos/lecciones-hiragana.js',
  'js/datos/lecciones-katakana.js', 'js/datos/lecciones-pronunciacion.js',
  'js/datos/sellos.js', 'js/datos/dojo-temas.js',
  'js/datos/n5-situaciones.js', 'js/datos/n5-palabras.js', 'js/datos/n5-gramatica.js',
  'js/datos/n5-dialogos.js', 'js/datos/dojo-temas-n5.js',
  'js/kana.js', 'js/n5.js', 'js/progreso.js', 'js/avance.js', 'js/copias.js', 'js/logros.js', 'js/ejercicios.js', 'js/motor.js',
  'js/n5-ejercicios.js', 'js/dojo.js', 'js/dialogos.js', 'js/admin.js',
  'js/pantallas/leccion.js', 'js/pantallas/practicar.js',
  'pruebas/progreso-v1-ejemplo.js', 'pruebas/progreso-v2-ejemplo.js', 'pruebas/progreso-v3-ejemplo.js',
  'pruebas/progreso-v4-ejemplo.js',
  'pruebas/jmdict-n5.js',
  'pruebas/pruebas.js'
];

var context = {};
context.window = context;
context.self = context;
// Lo que el navegador tiene y el contexto de Node no: Web Crypto (para la
// clave del modo administrador), TextEncoder y base64.
context.crypto = require('crypto').webcrypto;
context.TextEncoder = TextEncoder;
context.atob = atob;
context.btoa = btoa;
vm.createContext(context);
files.forEach(function (file) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
});

var results = context.App.tests.run();

// Prueba extra (solo en Node): todo archivo que carga index.html debe estar
// en la lista ASSETS de sw.js; si no, no funcionaría sin internet.
(function () {
  var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  var sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  var refs = [];
  html.replace(/(?:src|href)="([^"#:]+)"/g, function (_, ref) { refs.push(ref); });
  var missing = refs.filter(function (r) { return sw.indexOf("'" + r + "'") === -1; });
  var notFound = [];
  sw.match(/var ASSETS = \[([\s\S]*?)\];/)[1].replace(/^\s*'([^']+)',?$/gm, function (_, ref) {
    if (ref !== './' && !fs.existsSync(path.join(root, ref))) notFound.push(ref);
  });
  results.push(missing.length || notFound.length
    ? { name: 'sw.js: lista de archivos completa', ok: false, error: 'faltan en sw.js: ' + missing.join(', ') + ' · no existen: ' + notFound.join(', ') }
    : { name: 'sw.js: lista de archivos completa', ok: true });
  // Y la lista de scripts de este archivo debe coincidir con index.html
  var scripts = [];
  html.replace(/<script src="([^"]+)"/g, function (_, ref) { scripts.push(ref); });
  var notTested = scripts.filter(function (sc) { return files.indexOf(sc) === -1 && !/pantallas|ui\.js|voz|trazos-vista|sellos-svg|logros|ejercicios|motor-vista|n5-vista|grabar|app\.js/.test(sc); });
  results.push(notTested.length
    ? { name: 'pruebas: cargan los mismos datos que la app', ok: false, error: 'no se cargan: ' + notTested.join(', ') }
    : { name: 'pruebas: cargan los mismos datos que la app', ok: true });
})();
// El progreso de ejemplo existe en .json (para abrirlo o importarlo a mano)
// y en .js (para las pruebas del navegador): los dos deben ser idénticos.
[['v1', 'progressV1'], ['v2', 'progressV2'], ['v3', 'progressV3'], ['v4', 'progressV4']].forEach(function (pair) {
  var json = JSON.parse(fs.readFileSync(path.join(root, 'pruebas/progreso-' + pair[0] + '-ejemplo.json'), 'utf8'));
  var same = JSON.stringify(json) === JSON.stringify(context.App.testFixtures[pair[1]]);
  results.push({ name: 'pruebas: el progreso de ejemplo ' + pair[0] + ' .json y .js coinciden', ok: same, error: 'progreso-' + pair[0] + '-ejemplo.json y .js son distintos' });
});
// Enlaces internos: cada «#/algo» del código debe ser una ruta que existe
// (desde la 1.2.0 ya no existen #/hoy ni #/practica).
(function () {
  var app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  var block = app.match(/var ROUTES = \{([\s\S]*?)\};/)[1];
  var routes = {};
  block.replace(/'?([a-z\-]+)'?\s*:/g, function (_, k) { routes[k] = true; });
  var files = ['index.html'];
  (function walk(dir) {
    fs.readdirSync(path.join(root, dir)).forEach(function (f) {
      var rel = dir + '/' + f;
      if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel);
      else if (/\.js$/.test(f)) files.push(rel);
    });
  })('js');
  var broken = [];
  files.forEach(function (f) {
    var text = fs.readFileSync(path.join(root, f), 'utf8');
    text.replace(/["'](#\/([a-z\-]*))/g, function (_, link, name) {
      if (!routes[name]) broken.push(f + ': ' + link);
    });
  });
  results.push({ name: 'enlaces: todos los «#/…» llevan a una ruta que existe', ok: !broken.length, error: broken.join(' · ') });
  var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  var tabs = [];
  html.replace(/data-tab="([a-z]+)"/g, function (_, t) { tabs.push(t); });
  results.push({ name: 'navegación: Camino, Dōjō, Libreta y Más', ok: tabs.join(',') === 'camino,dojo,libreta,mas', error: 'pestañas: ' + tabs.join(',') });
  results.push({ name: 'navegación: la app abre en el Camino', ok: /var HOME = '#\/camino'/.test(app), error: 'HOME no es #/camino' });
})();

// Instalación como app completa (WebAPK en Android): requisitos de Chrome
(function () {
  var errors = [];
  var m = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  ['id', 'name', 'short_name', 'start_url', 'scope', 'display', 'theme_color', 'background_color'].forEach(function (k) {
    if (!m[k]) errors.push('falta ' + k);
  });
  if (m.display !== 'standalone') errors.push('display debe ser standalone');
  if (m.prefer_related_applications === true) errors.push('prefer_related_applications');
  // Rutas relativas: deben funcionar en la subcarpeta /app-japones-n5/ de GitHub Pages
  var base = 'https://ejemplo.github.io/app-japones-n5/manifest.json';
  var start = new URL(m.start_url, base);
  var scope = new URL(m.scope, base);
  // OJO: Chrome resuelve "id" contra el DOMINIO (no contra la carpeta). Debe
  // ser el mismo que Chrome usaba por defecto antes (start_url sin #), para
  // que una instalación anterior siga siendo la misma app.
  var id = new URL(m.id, start.origin);
  if (scope.pathname !== '/app-japones-n5/') errors.push('scope sale de la subcarpeta: ' + scope.pathname);
  if (start.pathname.indexOf(scope.pathname) !== 0) errors.push('start_url fuera de scope');
  if (start.hash) errors.push('start_url no debe llevar #ruta');
  if (id.pathname !== start.pathname) errors.push('id (' + id.pathname + ') debe ser ' + start.pathname);
  if (/^\//.test(m.start_url) || /^\//.test(m.scope)) errors.push('start_url y scope deben ser relativos');
  function pngSize(file) {
    var b = fs.readFileSync(path.join(root, file));
    if (b.toString('ascii', 1, 4) !== 'PNG') return null;
    return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20);
  }
  ['192x192', '512x512'].forEach(function (size) {
    ['any', 'maskable'].forEach(function (purpose) {
      var icon = (m.icons || []).filter(function (i) { return i.sizes === size && i.type === 'image/png' && (i.purpose || 'any').split(' ').indexOf(purpose) !== -1; })[0];
      if (!icon) { errors.push('falta ícono PNG ' + size + ' ' + purpose); return; }
      if (!fs.existsSync(path.join(root, icon.src))) { errors.push('no existe ' + icon.src); return; }
      var real = pngSize(icon.src);
      if (real !== size) errors.push(icon.src + ' mide ' + real + ', dice ' + size);
    });
  });
  var sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  if (!/addEventListener\('fetch'/.test(sw)) errors.push('sw.js sin manejador de fetch');
  (m.icons || []).forEach(function (i) { if (sw.indexOf("'" + i.src + "'") === -1) errors.push('sw.js no guarda ' + i.src); });
  var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  if (!/<link rel="manifest" href="manifest.json">/.test(html)) errors.push('index.html sin manifest');
  results.push({ name: 'instalación: manifest y service worker cumplen lo que pide Chrome', ok: !errors.length, error: errors.join(' · ') });
})();

// El script de la clave calcula lo mismo que el navegador (mismo PBKDF2)
(function () {
  var tool = require(path.join(root, 'herramientas/crear-clave-admin.js'));
  results.push({ name: 'clave admin: el script usa 600 000 iteraciones y escribe solo sal y hash', ok: tool.ITERATIONS >= 600000 &&
    !/clave|password/i.test(tool.configText('c2FsdA==', 'aGFzaA==', 1).replace(/^ \*.*$/gm, '')), error: 'revisa crear-clave-admin.js' });
})();

// Copias de seguridad: NINGÚN código borra copias que no sean automáticas.
// Se revisan todos los .js de la app: las únicas formas de borrar del almacén
// (removeItem / clear) permitidas son las de esta lista, y cada una se revisa.
(function () {
  var allowed = {
    'js/progreso.js': [/storage\(\)\.removeItem\(k\);/],                 // canUseStorage: la clave «:prueba-escritura»
    'js/copias.js': [/App\.progress\.storage\(\)\.removeItem\(k\);/]  // rotateAuto: solo copias «auto-…»
  };
  var problems = [];
  (function walk(dir) {
    fs.readdirSync(path.join(root, dir)).forEach(function (f) {
      var rel = dir + '/' + f;
      if (fs.statSync(path.join(root, rel)).isDirectory()) { walk(rel); return; }
      if (!/\.js$/.test(f)) return;
      fs.readFileSync(path.join(root, rel), 'utf8').split('\n').forEach(function (line, i) {
        if (!/removeItem\(|\.clear\(\)|localStorage\s*=/.test(line) || /^\s*(\/\/|\*)/.test(line)) return;
        var ok = (allowed[rel] || []).some(function (re) { return re.test(line); });
        if (!ok) problems.push(rel + ':' + (i + 1) + ' ' + line.trim());
      });
    });
  })('js');
  var prog = fs.readFileSync(path.join(root, 'js/progreso.js'), 'utf8');
  if (!/var k = key\(\) \+ ':prueba-escritura';\s*storage\(\)\.setItem\(k, '1'\);\s*storage\(\)\.removeItem\(k\);/.test(prog)) problems.push('progreso.js: el único removeItem debe ser el de «:prueba-escritura»');
  var cop = fs.readFileSync(path.join(root, 'js/copias.js'), 'utf8');
  var rot = cop.match(/function rotateAuto\(\) \{([\s\S]*?)\n  \}/);
  if (!rot || !/if \(k\.indexOf\(pre\) !== 0\) return;/.test(rot[1]) || !/var pre = prefix\(\) \+ AUTO;/.test(rot[1])) problems.push('copias.js: rotateAuto debe borrar solo claves «auto-»');
  results.push({ name: 'copias: ningún código borra copias que no sean automáticas (revisión de todos los archivos)', ok: !problems.length, error: problems.join(' · ') });
})();

// Modo administrador: la clave no está en el repositorio y no se entra sin ella
(function () {
  var problems = [];
  var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  if (/admin-config/.test(html)) problems.push('index.html no debe cargar admin-config.js (se carga solo al pedir la clave)');
  var cfgPath = path.join(root, 'js/admin-config.js');
  if (fs.existsSync(cfgPath)) {
    var ctx = { self: {} };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(cfgPath, 'utf8'), ctx);
    var keys = Object.keys(ctx.self.APP_ADMIN || {}).sort().join(',');
    if (keys !== 'algorithm,hash,iterations,salt') problems.push('admin-config.js solo puede tener algorithm, iterations, salt y hash (tiene: ' + keys + ')');
    if ((ctx.self.APP_ADMIN || {}).iterations < 600000) problems.push('admin-config.js: pocas iteraciones');
  }
  var screen = fs.readFileSync(path.join(root, 'js/pantallas/admin.js'), 'utf8');
  if (!/function render\(container\) \{\s*if \(!A\(\)\.isActive\(\)\) \{ loginScreen\(container\); return; \}/.test(screen)) problems.push('la pantalla #/admin debe pedir la clave si no hay sesión');
  var mas = fs.readFileSync(path.join(root, 'js/pantallas/ajustes.js'), 'utf8');
  if (/Borrar todo el progreso/.test(mas)) problems.push('Más no debe tener «Borrar todo el progreso»');
  // resetAll solo se llama desde el admin (y desde el perfil del modo de prueba)
  (function walk(dir) {
    fs.readdirSync(path.join(root, dir)).forEach(function (f) {
      var rel = dir + '/' + f;
      if (fs.statSync(path.join(root, rel)).isDirectory()) { walk(rel); return; }
      if (!/\.js$/.test(f) || rel === 'js/progreso.js') return;
      var text = fs.readFileSync(path.join(root, rel), 'utf8');
      var n = (text.match(/resetAll\(\)/g) || []).length;
      if (n && rel !== 'js/admin.js' && !(rel === 'js/pantallas/ajustes.js' && n === 1 && /function devPanel\(\) \{[\s\S]*resetAll\(\)/.test(text))) problems.push(rel + ' llama a resetAll()');
    });
  })('js');
  results.push({ name: 'admin: la clave no está en el repositorio (solo sal y hash) y no se entra ni se reinicia sin ella', ok: !problems.length, error: problems.join(' · ') });
})();

// Las pruebas que esperan (clave del administrador con Web Crypto)
context.App.tests.runAsync(require(path.join(root, 'herramientas/crear-clave-admin.js'))).then(function (more) {
  results = results.concat(more);
  var failed = results.filter(function (r) { return !r.ok; });
  results.forEach(function (r) {
    console.log((r.ok ? '  ✓ ' : '  ✗ ') + r.name + (r.ok ? '' : '\n      → ' + r.error));
  });
  console.log('\n' + (results.length - failed.length) + ' de ' + results.length + ' pruebas pasaron.');
  process.exit(failed.length ? 1 : 0);
});
