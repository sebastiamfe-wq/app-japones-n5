/*
 * n5-vista.js — Cómo se VEN las palabras y las frases de la Fase 2:
 * la furigana (lectura encima del kanji), las frases con audio, traducción y
 * shadowing, y la ficha de una palabra.
 *
 * FURIGANA (Ajustes → «Lectura encima de los kanji»):
 *   'siempre'    en todas las palabras con kanji
 *   'no-domina'  solo en las palabras que todavía no domina (las dominadas
 *                se ven sin ayuda: así se acostumbra a leerlas)
 *   'nunca'      nunca (la lectura sigue disponible en la ficha de la palabra)
 * Los números con contador (9時, 500円) siempre llevan su lectura salvo con
 * 'nunca', porque su sonido cambia (よじ, ごひゃくえん).
 * No se le pide estudiar kanji: eso será la Fase 3.
 */
(function (App) {
  'use strict';
  var h = function () { return App.ui.h.apply(null, arguments); };

  function mode() { return App.progress.state.settings.furigana || 'siempre'; }

  function showReading(seg) {
    if (!seg.r) return false;
    var m = mode();
    if (m === 'nunca') return false;
    if (m === 'siempre' || !seg.w) return true;
    return !App.n5.isMastered(seg.w);
  }

  /** Pedazos [{t, r}] → nodos con <ruby>. Un hueco ({gap}) se dibuja como ＿. */
  function ruby(segs, cls) {
    var el = h('span', { class: 'jp-texto' + (cls ? ' ' + cls : ''), lang: 'ja' });
    segs.forEach(function (s) {
      if (s.gap) { el.appendChild(h('span', { class: 'hueco' }, s.fill || ' ')); return; }
      if (showReading(s)) el.appendChild(h('ruby', null, s.t, h('rp', null, '('), h('rt', null, s.r), h('rp', null, ')')));
      else el.appendChild(document.createTextNode(s.t));
    });
    return el;
  }

  /** Texto japonés con furigana: acepta una frase (texto en bloques) o pedazos. */
  function jp(sentenceOrSegs, cls) {
    var segs = Array.isArray(sentenceOrSegs) && sentenceOrSegs.length && sentenceOrSegs[0].t !== undefined
      ? sentenceOrSegs : App.n5.sentence(sentenceOrSegs).segs;
    return ruby(segs, cls);
  }

  /**
   * Una frase completa: texto con furigana, botón de audio, shadowing y su
   * traducción (que se puede esconder para practicar).
   * opts: { es, big, hideEs (traducción escondida al principio), noShadow, label }
   */
  function sentence(text, opts) {
    opts = opts || {};
    var info = App.n5.sentence(text);
    var line = h('div', { class: 'frase-linea' },
      ruby(info.segs, opts.big ? 'grande' : null),
      App.ui.speakButton(info.say, 'Escuchar la frase'));
    var box = h('div', { class: 'frase-n5' + (opts.cls ? ' ' + opts.cls : '') });
    if (opts.label) box.appendChild(h('p', { class: 'frase-quien' }, opts.label));
    box.appendChild(line);
    if (opts.es) {
      if (opts.hideEs) {
        var t = h('button', { type: 'button', class: 'romaji-oculto' }, 'ver traducción');
        t.addEventListener('click', function () { t.replaceWith(h('p', { class: 'traduccion' }, opts.es)); });
        box.appendChild(h('p', null, t));
      } else {
        box.appendChild(h('p', { class: 'traduccion' }, opts.es));
      }
    }
    if (!opts.noShadow) {
      var sh = App.shadow.attach(info.say);
      line.appendChild(sh.button);
      box.appendChild(sh.panel);
    }
    return box;
  }

  var STATUS_TEXT = { nueva: 'Nueva', aprendiendo: 'Aprendiendo', dominada: 'Dominada' };
  function statusChip(id) {
    var st = App.n5.status(id);
    return h('span', { class: 'estado-palabra estado-' + st }, STATUS_TEXT[st]);
  }

  /** Cómo se escribe una palabra para mostrarla sola (los sufijos con 〜) */
  function displaySegs(w) {
    var segs = App.n5.wordSegs(w).map(function (s) { return { t: s.t, r: s.r, w: w.id }; });
    if (w.type === 'sufijo' || w.type === 'contador') segs.unshift({ t: '〜' });
    return segs;
  }

  function wordRomaji(w) {
    var r = App.romaji.toHepburn(w.kana);
    return App.ui.romaji(r, /[ァ-ヺ]/.test(w.kana) ? 'katakana' : 'hiragana');
  }

  /** La cabecera de una palabra: grande, con su lectura, audio y significado. */
  function wordHead(w, opts) {
    opts = opts || {};
    return h('div', { class: 'palabra-cabeza' },
      h('div', { class: 'palabra-escrita' }, ruby(displaySegs(w), opts.big ? 'grande' : 'mediana')),
      h('div', { class: 'palabra-info' },
        App.n5.hasKanji(w.jp) ? h('span', { class: 'palabra-lectura', lang: 'ja' }, w.kana) : null,
        wordRomaji(w),
        h('span', { class: 'significado' }, w.es.join(' · '))),
      App.ui.speakButton(w.kana, 'Escuchar ' + w.kana));
  }

  /** Todo lo de una palabra: tipo, cortesía, nota y ejemplo. */
  function wordDetail(w) {
    var box = h('div', { class: 'palabra-detalle' });
    var meta = [App.n5.TYPES[w.type]];
    if (w.alt && w.alt.length) meta.push('también se lee ' + w.alt.join(', '));
    box.appendChild(h('p', { class: 'palabra-meta' }, meta.join(' · ')));
    if (w.level) box.appendChild(h('p', { class: 'palabra-cortesia' }, 'Cortesía: ' + App.n5.LEVELS[w.level]));
    if (w.note) box.appendChild(h('p', { class: 'palabra-nota' }, w.note));
    if (w.ex) {
      box.appendChild(h('p', { class: 'etiqueta-chica' }, 'Ejemplo'));
      box.appendChild(sentence(w.ex[0], { es: w.ex[1] }));
    }
    return box;
  }

  App.n5view = {
    ruby: ruby, jp: jp, sentence: sentence, statusChip: statusChip, STATUS_TEXT: STATUS_TEXT,
    displaySegs: displaySegs, wordHead: wordHead, wordDetail: wordDetail, showReading: showReading
  };
})(window.App = window.App || {});
