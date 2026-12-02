/*
 * kana.js — Índice de los kana y de las palabras.
 *
 * Los archivos de js/datos/ son listas fáciles de editar. Aquí las
 * organizamos para buscar rápido: "dame el objeto de か", "qué caracteres se
 * confunden con さ", "qué palabras puede leer con lo que ya sabe"...
 */
(function (App) {
  'use strict';

  var byKana = {};
  var all = [];

  function buildIndex() {
    byKana = {};
    all = [];
    [['hiragana', App.data.hiragana], ['katakana', App.data.katakana]].forEach(function (pair) {
      (pair[1] || []).forEach(function (item) {
        item.script = pair[0];
        byKana[item.kana] = item;
        all.push(item);
      });
    });
  }

  function get(kana) { return byKana[kana] || null; }

  function cardId(kana) { return 'kana:' + kana; }
  function kanaFromCardId(id) { return id.indexOf('kana:') === 0 ? id.slice(5) : null; }

  function list(filter) {
    filter = filter || {};
    return all.filter(function (item) {
      return (!filter.script || item.script === filter.script) &&
        (!filter.group || item.group === filter.group);
    });
  }

  function confusionsFor(kana) {
    var item = get(kana);
    if (!item) return [];
    var groups = item.script === 'hiragana' ? App.data.hiraganaConfusions : App.data.katakanaConfusions;
    return (groups || []).filter(function (g) { return g.chars.indexOf(kana) !== -1; });
  }

  // Caracteres "parecidos" para las preguntas de elegir: primero los de su
  // grupo de confusiones y luego otros del mismo sistema y del mismo tipo.
  function similarTo(kana, count, pool) {
    var item = get(kana);
    var result = [];
    confusionsFor(kana).forEach(function (g) {
      g.chars.forEach(function (c) { if (c !== kana && result.indexOf(c) === -1 && get(c).romaji !== item.romaji) result.push(c); });
    });
    var candidates = (pool || list({ script: item.script })).filter(function (other) {
      var o = typeof other === 'string' ? get(other) : other;
      return o && o.kana !== kana && result.indexOf(o.kana) === -1 &&
        (o.kana.length === item.kana.length) && o.script === item.script &&
        // nunca dos que suenan igual (お/を, じ/ぢ, ず/づ): sería imposible acertar de oído
        o.romaji !== item.romaji;
    }).map(function (o) { return typeof o === 'string' ? o : o.kana; });
    shuffle(candidates);
    return result.concat(candidates).slice(0, count);
  }

  // ¿El romaji que escribió es válido para este kana?
  function acceptsRomaji(item, typed) {
    var t = String(typed || '').trim().toLowerCase();
    if (!t) return false;
    return t === item.romaji || (item.alt || []).indexOf(t) !== -1;
  }

  // ----- Palabras -----
  var words = null;

  function allWords() {
    if (words) return words;
    var seen = {};
    words = [];
    function add(w, source) {
      if (!w || !w.word || seen[w.word]) return;
      // Solo palabras en kana (las que tienen kanji son para fases futuras)
      if (!/^[ぁ-ゖァ-ヺー\s]+$/.test(w.word)) return;
      seen[w.word] = true;
      words.push({
        word: w.word,
        meaning: w.meaning,
        romaji: w.romaji || App.romaji.toHepburn(w.word),
        tag: w.tag || null,
        special: !!w.romaji, // se lee distinto a como se escribe (partículas)
        script: /[ァ-ヺ]/.test(w.word) ? 'katakana' : 'hiragana',
        source: source
      });
    }
    (App.data.words || []).forEach(function (w) { add(w, 'lista'); });
    all.forEach(function (item) { if (item.example) add(item.example, 'ejemplo'); });
    return words;
  }

  // Parte una palabra en las piezas que hay que conocer: きょう → [きょ, う]
  function tokens(word) {
    var out = [];
    var s = word.replace(/\s+/g, '');
    for (var i = 0; i < s.length;) {
      var two = s.substr(i, 2);
      if (two.length === 2 && byKana[two]) { out.push(two); i += 2; continue; }
      out.push(s[i]);
      i += 1;
    }
    return out;
  }

  /**
   * Palabras que ya puede leer.
   * @param {function} isKnown  recibe un kana (o っ, ー) y dice si ya lo sabe
   */
  function readableWords(isKnown, filter) {
    filter = filter || {};
    return allWords().filter(function (w) {
      if (filter.script && w.script !== filter.script) return false;
      if (filter.tags && filter.tags.indexOf(w.tag) === -1) return false;
      // contains: solo palabras que usen al menos uno de estos kana
      if (filter.contains && !filter.contains.some(function (k) { return w.word.indexOf(k) !== -1; })) return false;
      return tokens(w.word).every(isKnown);
    });
  }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function sample(arr, n) { return shuffle(arr.slice()).slice(0, n); }

  App.kana = {
    buildIndex: buildIndex,
    get: get,
    list: list,
    cardId: cardId,
    kanaFromCardId: kanaFromCardId,
    confusionsFor: confusionsFor,
    similarTo: similarTo,
    acceptsRomaji: acceptsRomaji,
    allWords: allWords,
    tokens: tokens,
    readableWords: readableWords,
    shuffle: shuffle,
    sample: sample
  };

  buildIndex();
})(window.App = window.App || {});
