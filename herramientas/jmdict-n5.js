/*
 * jmdict-n5.js — Comprueba el vocabulario de la app con JMdict y con la
 * lista N5 de referencia, y guarda SOLO lo necesario para las pruebas.
 *
 * Uso (desde la carpeta del proyecto):
 *     node herramientas/jmdict-n5.js            (usa lo ya descargado)
 *     node herramientas/jmdict-n5.js --descargar (descarga primero, necesita internet)
 *
 * QUÉ HACE
 * 1. Lee las fuentes de herramientas/fuentes/ (carpeta IGNORADA por git: no
 *    se suben al repositorio):
 *      JMdict_e.gz    diccionario JMdict del EDRDG (licencia CC BY-SA 4.0)
 *                     http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz
 *      waller-n5.csv  lista N5 de Jonathan Waller (tanos.co.uk, CC BY),
 *                     copia del proyecto open-anki-jlpt-decks
 * 2. Carga las palabras de la app (js/datos/n5-palabras.js).
 * 3. Para cada palabra busca su entrada en JMdict (misma escritura y misma
 *    lectura) y anota sus lecturas y sus tipos gramaticales (pos).
 * 4. Mira si la palabra está en la lista N5 de referencia.
 * 5. Escribe pruebas/jmdict-n5.js: un archivo pequeño con esos datos
 *    DERIVADOS (no el diccionario). Las pruebas lo usan para comprobar que
 *    cada lectura coincide con JMdict y que el tipo es compatible.
 * 6. Muestra un informe: palabras sin entrada, tipos dudosos y palabras que
 *    no están en la lista N5 (esas necesitan n5: 'motivo' en sus datos).
 *
 * Vuelve a ejecutarlo cada vez que agregues o cambies palabras: si no, la
 * prueba «vocabulario: comprobado con JMdict» te lo recordará.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var zlib = require('zlib');

var root = path.join(__dirname, '..');
var srcDir = path.join(__dirname, 'fuentes');
var JMDICT = path.join(srcDir, 'JMdict_e.gz');
var WALLER = path.join(srcDir, 'waller-n5.csv');
var OUT = path.join(root, 'pruebas', 'jmdict-n5.js');
var URLS = {
  jmdict: 'http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz',
  waller: 'https://raw.githubusercontent.com/jamsinclair/open-anki-jlpt-decks/main/src/n5.csv'
};

// Tipos de la app → tipos de JMdict que se aceptan como compatibles
var POS_OK = {
  'sustantivo': /^(n|n-adv|n-t|n-pr|adj-no|num|pn|adj-na|exp)$/,
  'sustantivo-suru': /^(vs|n)$/,
  'pronombre': /^(pn|n)$/,
  'verbo-1': /^v5/,
  'verbo-2': /^v1$/,
  'verbo-3': /^(vk|vs-i|vs-s)$/,
  'adj-i': /^adj-i/,
  'adj-na': /^adj-na$/,
  'adverbio': /^(adv|adv-to|n-adv|int)$/,
  'expresion': /^(exp|int)$/,
  'numero': /^(num|n)$/,
  'contador': /^(ctr|suf|n-suf|n)$/,
  'sufijo': /^(suf|n-suf|ctr)$/,
  'prefijo': /^(pref)$/,
  'interrogativo': /^(pn|adv|n|int|adj-pn|n-adv)$/,
  'demostrativo': /^(pn|adj-pn|n|adv)$/,
  'conjuncion': /^(conj|int|exp)$/,
  'interjeccion': /^(int|exp)$/
};

function download(url, file) {
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' en ' + url);
    return r.arrayBuffer();
  }).then(function (buf) {
    fs.writeFileSync(file, Buffer.from(buf));
    console.log('Descargado ' + path.relative(root, file) + ' (' + Math.round(buf.byteLength / 1024) + ' KB)');
  });
}

function loadApp() {
  var ctx = {};
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  ['js/config.js', 'js/romaji.js', 'js/datos/n5-situaciones.js', 'js/datos/n5-palabras.js'].forEach(function (f) {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  });
  return ctx.App;
}

function hira(s) {
  return String(s).replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
}

function parseJmdict(xml) {
  var entries = [];
  var re = /<entry>([\s\S]*?)<\/entry>/g;
  var m;
  while ((m = re.exec(xml))) {
    var body = m[1];
    var e = { seq: (/<ent_seq>(\d+)<\/ent_seq>/.exec(body) || [])[1], kebs: [], rebs: [], pos: [], uk: false };
    body.replace(/<keb>([^<]+)<\/keb>/g, function (_, k) { e.kebs.push(k); });
    body.replace(/<r_ele>([\s\S]*?)<\/r_ele>/g, function (_, r) {
      var reb = (/<reb>([^<]+)<\/reb>/.exec(r) || [])[1];
      var restr = [];
      r.replace(/<re_restr>([^<]+)<\/re_restr>/g, function (__, x) { restr.push(x); });
      if (/<re_nokanji\/>/.test(r)) restr.push('\u0000'); // lectura que no va con ningún kanji
      e.rebs.push({ reb: reb, restr: restr });
    });
    body.replace(/<pos>&([^;]+);<\/pos>/g, function (_, p) { if (e.pos.indexOf(p) === -1) e.pos.push(p); });
    if (/<misc>&uk;<\/misc>/.test(body)) e.uk = true;
    entries.push(e);
  }
  return entries;
}

// Lecturas de una entrada que valen para una escritura con kanji
function readingsFor(e, keb) {
  return e.rebs.filter(function (r) { return !r.restr.length || r.restr.indexOf(keb) !== -1; }).map(function (r) { return r.reb; });
}

function parseWaller(csv) {
  var lines = csv.split(/\r?\n/).slice(1);
  var items = [];
  lines.forEach(function (line) {
    if (!line.trim()) return;
    // CSV simple: expression,reading,"meaning",tags,guid
    var cols = [];
    var cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (c === '"') q = !q;
      else if (c === ',' && !q) { cols.push(cur); cur = ''; }
      else cur += c;
    }
    cols.push(cur);
    var clean = function (s) { return s.replace(/[～〜]/g, '').replace(/\s*\(.*?\)\s*/g, '').trim(); };
    var exprs = cols[0].split(/;\s*/).map(clean).filter(Boolean);
    var reads = (cols[1] || cols[0]).split(/;\s*/).map(clean).filter(Boolean);
    items.push({ exprs: exprs, reads: reads });
  });
  return items;
}

// ¿Está en la lista N5? Misma lectura (o una de sus lecturas alternativas) y
// misma escritura. Si la app la escribe en kana (como se suele escribir:
// いる, たくさん), basta con la lectura. «ゆっくりと» cuenta como ゆっくり.
function inWaller(list, w) {
  var kanas = [w.kana].concat(w.alt || []).map(hira);
  var kanaOnly = !/[一-鿿々]/.test(w.jp);
  return list.some(function (it) {
    var reads = it.reads.concat(it.exprs).map(hira);
    var sameRead = reads.some(function (r) { return kanas.indexOf(r) !== -1 || kanas.indexOf(r.replace(/と$/, '')) !== -1; });
    var kanaExpr = it.exprs.some(function (x) { return !/[一-鿿々]/.test(x); });
    var sameWrite = kanaOnly || kanaExpr || it.exprs.indexOf(w.jp) !== -1;
    return sameRead && sameWrite;
  });
}

function main() {
  if (!fs.existsSync(JMDICT) || !fs.existsSync(WALLER)) {
    console.error('Faltan las fuentes en herramientas/fuentes/. Ejecuta: node herramientas/jmdict-n5.js --descargar');
    process.exit(1);
  }
  var App = loadApp();
  console.log('Leyendo JMdict…');
  var xml = zlib.gunzipSync(fs.readFileSync(JMDICT)).toString('utf8');
  var created = (/<!-- JMdict created: ([\d-]+) -->/.exec(xml) || [])[1] || 'desconocida';
  var entries = parseJmdict(xml);
  console.log(entries.length + ' entradas (versión del ' + created + ').');
  var byKeb = {}, byReb = {};
  entries.forEach(function (e) {
    e.kebs.forEach(function (k) { (byKeb[k] = byKeb[k] || []).push(e); });
    e.rebs.forEach(function (r) { (byReb[hira(r.reb)] = byReb[hira(r.reb)] || []).push(e); });
  });
  var waller = parseWaller(fs.readFileSync(WALLER, 'utf8'));

  var out = {};
  var report = { missing: [], pos: [], notN5: [] };
  App.data.vocab.forEach(function (w) {
    var kana = hira(w.kana);
    var hasKanji = /[一-鿿々]/.test(w.jp);
    var okPos = POS_OK[w.type] || /./;
    var cands;
    if (hasKanji) {
      cands = (byKeb[w.jp] || []).filter(function (e) { return readingsFor(e, w.jp).some(function (r) { return hira(r) === kana; }); });
    } else {
      cands = (byReb[kana] || []).filter(function (e) { return e.rebs.some(function (r) { return hira(r.reb) === kana || r.reb === w.jp; }); });
    }
    // De las que coinciden, la que tenga un tipo compatible (y, sin kanji, mejor «uk» o sin kanji)
    cands.sort(function (a, b) {
      var pa = a.pos.some(function (p) { return okPos.test(p); }) ? 0 : 1;
      var pb = b.pos.some(function (p) { return okPos.test(p); }) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      var ua = hasKanji ? 0 : (a.uk || !a.kebs.length ? 0 : 1);
      var ub = hasKanji ? 0 : (b.uk || !b.kebs.length ? 0 : 1);
      return ua - ub;
    });
    var e = cands[0];
    var rec = { jp: w.jp, kana: w.kana, found: !!e, waller: inWaller(waller, w) };
    if (e) {
      rec.seq = e.seq;
      rec.readings = hasKanji ? readingsFor(e, w.jp) : e.rebs.map(function (r) { return r.reb; });
      rec.pos = e.pos;
      if (!e.pos.some(function (p) { return okPos.test(p); })) report.pos.push(w.id + ' (' + w.type + ' / JMdict: ' + e.pos.join(', ') + ')');
    } else if (!w.jmdict) {
      report.missing.push(w.id + ' ' + w.jp + ' ' + w.kana);
    }
    if (!rec.waller && !w.n5) report.notN5.push(w.id + ' ' + w.jp + ' ' + w.kana);
    out[w.id] = rec;
  });

  var header = [
    '/*',
    ' * jmdict-n5.js — GENERADO por herramientas/jmdict-n5.js. No editar a mano.',
    ' *',
    ' * Datos derivados (lecturas y tipos gramaticales) de JMdict, del Electronic',
    ' * Dictionary Research and Development Group (EDRDG), con licencia Creative',
    ' * Commons Atribución-CompartirIgual 4.0 (CC BY-SA 4.0):',
    ' * https://www.edrdg.org/edrdg/licence.html . Versión de JMdict: ' + created + '.',
    ' * «waller» dice si la palabra está en la lista N5 de Jonathan Waller',
    ' * (tanos.co.uk, CC BY). Solo lo usan las pruebas; la app no lo carga.',
    ' */'
  ].join('\n');
  var body = '(function (App) {\n  App.testFixtures = App.testFixtures || {};\n  App.testFixtures.jmdict = ' +
    JSON.stringify({ version: created, words: out }, null, 1).replace(/\n/g, '\n  ') + ';\n})(window.App = window.App || {});\n';
  fs.writeFileSync(OUT, header + '\n' + body);
  console.log('Escrito ' + path.relative(root, OUT) + ' (' + Object.keys(out).length + ' palabras).');

  function list(title, items, hint) {
    console.log('\n' + title + ': ' + (items.length ? items.length : 'ninguna'));
    items.forEach(function (x) { console.log('  · ' + x); });
    if (items.length && hint) console.log('  → ' + hint);
  }
  list('Sin entrada en JMdict', report.missing, 'revisa la escritura y la lectura, o añade jmdict: \'motivo\' a la palabra');
  list('Tipo distinto al de JMdict', report.pos, 'revisa el campo type');
  list('No están en la lista N5 de referencia', report.notN5, 'si es a propósito, añade n5: \'motivo\' a la palabra');
}

if (process.argv.indexOf('--descargar') !== -1) {
  if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir);
  download(URLS.jmdict, JMDICT).then(function () { return download(URLS.waller, WALLER); }).then(main)
    .catch(function (e) { console.error('Error: ' + e.message); process.exit(1); });
} else {
  main();
}
