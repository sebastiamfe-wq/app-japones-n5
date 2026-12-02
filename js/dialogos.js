/*
 * dialogos.js — Reglas de los diálogos (sin pantalla): cuándo se abren, qué
 * palabras usan, cómo se registran y su validación (la usan las pruebas).
 * Los diálogos están en js/datos/n5-dialogos.js; la pantalla, en
 * js/pantallas/dialogo.js.
 */
(function (App) {
  'use strict';

  function list() { return App.data.dialogs || []; }
  function byId(id) { return list().filter(function (d) { return d.id === id; })[0] || null; }
  function ofSituation(sitId) { return list().filter(function (d) { return d.situation === sitId; }); }

  /** Se abre cuando terminó las lecciones de gramática que usa. */
  function isOpen(d) {
    if (App.dev && App.dev.unlockAll()) return true;
    if (!App.path.isModuleOpen(App.path.moduleById('vocabulario'))) return false;
    return (d.requires || []).every(App.path.lessonDone);
  }

  function lockedText(d) {
    var pending = (d.requires || []).filter(function (l) { return !App.path.lessonDone(l); });
    if (!pending.length) return 'Se abre cuando se abra el vocabulario.';
    return 'Se abre cuando termines la lección de gramática «' + (App.data.lessons[pending[0]] || {}).title + '».';
  }

  /** Todas las palabras del diálogo (también las de las respuestas equivocadas). */
  function words(d) {
    var out = [];
    function add(s) { App.n5.sentence(s).words.forEach(function (id) { if (out.indexOf(id) === -1) out.push(id); }); }
    d.lines.forEach(function (l) {
      add(l.s);
      (l.wrong || []).forEach(function (w) { add(w.s); });
    });
    return out;
  }
  function unknownWords(d) { return words(d).filter(function (id) { return !App.n5.isKnown(id); }); }

  /** Lo anota al terminar el juego de roles (para el sello «Primer diálogo»). */
  function recordDone(id) {
    var s = App.progress.state;
    var d = s.dialogs[id];
    if (d) d.n += 1;
    else s.dialogs[id] = { first: App.dates.today(), n: 1 };
    App.progress.save();
  }
  function doneCount() { return Object.keys(App.progress.state.dialogs || {}).length; }

  function validate(d) {
    var p = [];
    var where = 'diálogo «' + (d && d.id) + '»';
    function need(c, m) { if (!c) p.push(where + ': ' + m); }
    need(d && /^[a-z][a-z0-9\-]*$/.test(d.id || ''), 'id inválido');
    if (!d) return p;
    need(d.title && d.summary, 'falta title o summary');
    need(App.n5.situation(d.situation), 'la situación «' + d.situation + '» no existe');
    need(Array.isArray(d.requires) && d.requires.length, 'falta requires (las lecciones de gramática que usa)');
    (d.requires || []).forEach(function (l) { need(App.data.lessons[l] && App.data.lessons[l].kind === 'gramatica', 'la lección «' + l + '» no existe o no es de gramática'); });
    need(d.roles && d.roles.a && d.roles.b, 'faltan los roles');
    need(Array.isArray(d.lines) && d.lines.length >= 4, 'muy corto');
    var mine = 0;
    (d.lines || []).forEach(function (l, i) {
      var w = where + ', línea ' + (i + 1);
      need(l.who === 'a' || l.who === 'b', 'línea ' + (i + 1) + ': who debe ser a o b');
      need(l.es, 'línea ' + (i + 1) + ': falta la traducción');
      p = p.concat(App.n5.validateSentence(l.s, w));
      if (l.who === 'b') {
        mine++;
        need(Array.isArray(l.wrong) && l.wrong.length >= 2, 'línea ' + (i + 1) + ': hacen falta al menos 2 respuestas equivocadas');
        (l.wrong || []).forEach(function (x, k) {
          p = p.concat(App.n5.validateSentence(x.s, w + ', opción equivocada ' + (k + 1)));
          need(x.why, 'línea ' + (i + 1) + ': a una opción equivocada le falta why');
          need(App.n5.sentence(x.s).text !== App.n5.sentence(l.s).text, 'línea ' + (i + 1) + ': una opción equivocada es igual a la correcta');
        });
      }
    });
    need(mine >= 2, 'ella debería decir al menos 2 frases');
    return p;
  }

  App.dialogs = { list: list, byId: byId, ofSituation: ofSituation, isOpen: isOpen, lockedText: lockedText,
    words: words, unknownWords: unknownWords, recordDone: recordDone, doneCount: doneCount, validate: validate };
})(window.App = window.App || {});
