/*
 * descargar-fuente.js — Descarga Noto Sans JP solo con los caracteres que usa la app.
 *
 * ¿Por qué un "subconjunto"? La fuente japonesa completa pesa varios MB
 * (tiene miles de kanji). Para la app basta con los kana, los kanji que
 * aparecen en el contenido y las letras latinas: así pesa unos pocos KB y
 * carga rápido en el celular.
 *
 * Uso (desde la carpeta del proyecto, necesita internet):
 *     node herramientas/descargar-fuente.js
 *
 * VUELVE A EJECUTARLO cuando añadas contenido con kanji nuevos (Fase 2 y
 * siguientes): si un kanji no está en el subconjunto, se verá con la fuente
 * del sistema (funciona, pero con otro estilo).
 *
 * Noto Sans JP tiene licencia SIL Open Font License 1.1 (ver fonts/OFL.txt).
 */
'use strict';
var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');

// 1. Reunimos todos los caracteres japoneses de los archivos de la app
function walk(dir, out) {
  fs.readdirSync(dir).forEach(function (name) {
    var full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, out);
    else if (/\.(js|html)$/.test(name)) out.push(full);
  });
  return out;
}
var files = walk(path.join(root, 'js'), [path.join(root, 'index.html')]);
var chars = {};
files.forEach(function (file) {
  Array.from(fs.readFileSync(file, 'utf8')).forEach(function (ch) {
    var c = ch.codePointAt(0);
    if ((c >= 0x3000 && c <= 0x30FF) || (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0xFF00 && c <= 0xFFEF)) chars[ch] = true;
  });
});
// Kana completos (por si se añaden palabras nuevas) y letras latinas básicas
for (var c = 0x3041; c <= 0x3096; c++) chars[String.fromCharCode(c)] = true;
for (c = 0x30A1; c <= 0x30FC; c++) chars[String.fromCharCode(c)] = true;
for (c = 0x20; c <= 0x7E; c++) chars[String.fromCharCode(c)] = true;
'゛゜「」『』。、・〜…'.split('').forEach(function (ch) { chars[ch] = true; });
var text = Object.keys(chars).sort().join('');
console.log('Caracteres en el subconjunto: ' + Array.from(text).length);

// 2. Pedimos a Google Fonts la fuente recortada a esos caracteres
var UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
function download(weight, outName) {
  var url = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@' + weight + '&text=' + encodeURIComponent(text);
  return fetch(url, { headers: { 'User-Agent': UA } })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then(function (css) {
      var m = css.match(/url\((https:[^)]+)\)\s*format\('woff2'\)/);
      if (!m) throw new Error('No se encontró el archivo woff2 en la respuesta');
      return fetch(m[1]);
    })
    .then(function (r) { return r.arrayBuffer(); })
    .then(function (buf) {
      fs.writeFileSync(path.join(root, 'fonts', outName), Buffer.from(buf));
      console.log('Guardado fonts/' + outName + ' (' + Math.round(buf.byteLength / 1024) + ' KB)');
    });
}

download(400, 'NotoSansJP-app.woff2')
  .then(function () { return download(700, 'NotoSansJP-app-bold.woff2'); })
  .catch(function (e) { console.error('Error: ' + e.message); process.exit(1); });
