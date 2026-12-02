/*
 * generar-iconos.js — Crea el ícono SVG de la app a partir del kanji 道 de KanjiVG.
 * Uso: node herramientas/generar-iconos.js
 * Luego los PNG se sacan de ese SVG (ver GUIA.md, sección de íconos).
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var root = path.join(__dirname, '..');
var ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/datos/trazos.js'), 'utf8'), ctx);
var strokes = ctx.App.data.strokes['道'].s;

// padding: espacio alrededor (los íconos "maskable" de Android necesitan más)
function icon(padding, background) {
  var size = 512;
  var r = size / 2 - padding;
  var scale = (r * 1.25) / 109;
  var offset = size / 2 - 54.5 * scale;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">' +
    (background ? '<rect width="512" height="512" fill="#f6f1e7"/>' : '') +
    '<circle cx="256" cy="256" r="' + r + '" fill="#b5382a"/>' +
    '<circle cx="256" cy="256" r="' + (r - 22) + '" fill="none" stroke="#fbf8f2" stroke-width="5" opacity=".55"/>' +
    '<g transform="translate(' + offset.toFixed(1) + ' ' + offset.toFixed(1) + ') scale(' + scale.toFixed(3) + ')" fill="none" stroke="#fbf8f2" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">' +
    strokes.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g></svg>\n';
}
fs.writeFileSync(path.join(root, 'assets/iconos/icono.svg'), icon(16, false));
fs.writeFileSync(path.join(root, 'assets/iconos/icono-maskable.svg'), icon(80, true));
console.log('Íconos SVG creados en assets/iconos/');
