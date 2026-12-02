/*
 * generar-trazos.js — Convierte los SVG de KanjiVG en un archivo de datos JS.
 *
 * ¿Por qué? Porque la app tiene que funcionar abriendo index.html con doble
 * clic, y en ese modo el navegador NO deja leer archivos con fetch. Así que
 * copiamos los trazos de los SVG a js/datos/trazos.js, que se carga con un
 * <script> normal.
 *
 * Uso (desde la carpeta del proyecto):
 *     node herramientas/generar-trazos.js
 *
 * Lee los kana que usa la app (js/datos/kana-*.js), busca cada carácter en
 * assets/kanjivg/ y escribe js/datos/trazos.js. Si añades caracteres nuevos
 * (por ejemplo kanji en la Fase 2), descarga sus SVG a assets/kanjivg/ y
 * vuelve a ejecutar este script.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..');
var svgDir = path.join(root, 'assets', 'kanjivg');

// Cargamos los archivos de datos como lo haría el navegador
var context = { window: {} };
context.window = context;
vm.createContext(context);
['js/datos/kana-hiragana.js', 'js/datos/kana-katakana.js'].forEach(function (file) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
});

// Todos los caracteres sueltos que aparecen (きゃ → き y ゃ), más 道 para el logo
var chars = {};
context.App.data.hiragana.concat(context.App.data.katakana).forEach(function (item) {
  Array.from(item.kana).forEach(function (ch) { chars[ch] = true; });
});
chars['ー'] = true;
chars['っ'] = true; // la tsu pequeña (lección de consonante doble)
chars['ッ'] = true;
chars['道'] = true;

function fileFor(ch) {
  var hex = ch.codePointAt(0).toString(16);
  while (hex.length < 5) hex = '0' + hex;
  return path.join(svgDir, hex + '.svg');
}

var data = {};
var missing = [];
Object.keys(chars).sort().forEach(function (ch) {
  var file = fileFor(ch);
  if (!fs.existsSync(file)) { missing.push(ch); return; }
  var svg = fs.readFileSync(file, 'utf8');
  // Los trazos son los <path d="..."> en orden (s1, s2, s3...)
  var strokes = [];
  var pathRe = /<path[^>]*\sid="kvg:[0-9a-f]+-s(\d+)"[^>]*\sd="([^"]+)"/g;
  var m;
  while ((m = pathRe.exec(svg))) strokes[+m[1] - 1] = m[2];
  // Los números: <text transform="matrix(1 0 0 1 X Y)">N</text>
  var numbers = [];
  var textRe = /<text transform="matrix\(1 0 0 1 ([\d.]+) ([\d.]+)\)">(\d+)<\/text>/g;
  while ((m = textRe.exec(svg))) numbers[+m[3] - 1] = [+m[1], +m[2]];
  data[ch] = { s: strokes, n: numbers };
});

var header = '/*\n' +
  ' * trazos.js — Orden de trazos de los kana. ARCHIVO GENERADO, no lo edites a mano:\n' +
  ' * se crea con "node herramientas/generar-trazos.js".\n' +
  ' *\n' +
  ' * Datos de KanjiVG (https://kanjivg.tagaini.net), © Ulrich Apel y colaboradores,\n' +
  ' * con licencia Creative Commons Atribución-CompartirIgual 3.0 (CC BY-SA 3.0).\n' +
  ' * Los archivos SVG originales están en assets/kanjivg/.\n' +
  ' *\n' +
  ' * Formato: { "あ": { s: [trazo1, trazo2...], n: [[x,y] del número de cada trazo] } }\n' +
  ' * Las coordenadas están en una cuadrícula de 109 × 109.\n' +
  ' */\n';
var body = '(function (App) {\n  App.data = App.data || {};\n  App.data.strokes = ' +
  JSON.stringify(data, null, 0).replace(/\],"/g, '],\n"').replace(/},"/g, '},\n    "') +
  ';\n})(window.App = window.App || {});\n';
fs.writeFileSync(path.join(root, 'js', 'datos', 'trazos.js'), header + body);

console.log('Caracteres con trazos: ' + Object.keys(data).length);
if (missing.length) console.log('FALTAN (descárgalos de KanjiVG): ' + missing.join(' '));

// Lista de SVG que sobran (no los usa la app)
var used = Object.keys(data).map(function (ch) { return path.basename(fileFor(ch)); });
var extra = fs.readdirSync(svgDir).filter(function (f) { return /\.svg$/.test(f) && used.indexOf(f) === -1; });
if (extra.length) console.log('SVG que no se usan: ' + extra.join(' '));
