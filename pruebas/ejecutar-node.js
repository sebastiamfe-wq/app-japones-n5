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
  'js/config.js', 'js/fechas.js', 'js/romaji.js', 'js/srs.js',
  'js/datos/kana-hiragana.js', 'js/datos/kana-katakana.js', 'js/datos/trazos.js',
  'js/datos/palabras.js', 'js/datos/camino.js',
  'js/datos/lecciones-escritura.js', 'js/datos/lecciones-hiragana.js',
  'js/datos/lecciones-katakana.js', 'js/datos/lecciones-pronunciacion.js',
  'js/datos/sellos.js', 'js/datos/dojo-temas.js',
  'js/kana.js', 'js/progreso.js', 'js/avance.js', 'js/motor.js', 'js/dojo.js',
  'pruebas/progreso-v1-ejemplo.js',
  'pruebas/pruebas.js'
];

var context = {};
context.window = context;
context.self = context;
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
  sw.replace(/^\s*'([^']+)',?$/gm, function (_, ref) {
    if (ref !== './' && !fs.existsSync(path.join(root, ref))) notFound.push(ref);
  });
  results.push(missing.length || notFound.length
    ? { name: 'sw.js: lista de archivos completa', ok: false, error: 'faltan en sw.js: ' + missing.join(', ') + ' · no existen: ' + notFound.join(', ') }
    : { name: 'sw.js: lista de archivos completa', ok: true });
  // Y la lista de scripts de este archivo debe coincidir con index.html
  var scripts = [];
  html.replace(/<script src="([^"]+)"/g, function (_, ref) { scripts.push(ref); });
  var notTested = scripts.filter(function (sc) { return files.indexOf(sc) === -1 && !/pantallas|ui\.js|voz|trazos-vista|sellos-svg|logros|ejercicios|motor-vista|app\.js/.test(sc); });
  results.push(notTested.length
    ? { name: 'pruebas: cargan los mismos datos que la app', ok: false, error: 'no se cargan: ' + notTested.join(', ') }
    : { name: 'pruebas: cargan los mismos datos que la app', ok: true });
})();
// El progreso de ejemplo existe en .json (para abrirlo o importarlo a mano)
// y en .js (para las pruebas del navegador): los dos deben ser idénticos.
(function () {
  var json = JSON.parse(fs.readFileSync(path.join(root, 'pruebas/progreso-v1-ejemplo.json'), 'utf8'));
  var same = JSON.stringify(json) === JSON.stringify(context.App.testFixtures.progressV1);
  results.push({ name: 'pruebas: el progreso de ejemplo .json y .js coinciden', ok: same, error: 'progreso-v1-ejemplo.json y .js son distintos' });
})();
var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) {
  console.log((r.ok ? '  ✓ ' : '  ✗ ') + r.name + (r.ok ? '' : '\n      → ' + r.error));
});
console.log('\n' + (results.length - failed.length) + ' de ' + results.length + ' pruebas pasaron.');
process.exit(failed.length ? 1 : 0);
