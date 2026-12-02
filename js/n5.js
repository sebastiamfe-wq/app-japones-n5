/*
 * n5.js — El MODELO DE DATOS de la Fase 2: palabras, frases en bloques,
 * furigana, números con contadores, conjugación y validación.
 *
 * Es solo lógica (sin pantalla), así que se prueba en Node. Lo que se ve
 * está en n5-vista.js. El contenido está en js/datos/n5-*.js.
 *
 * PALABRAS (App.data.vocab, en n5-palabras.js). Cada una:
 *   id      identificador único en minúsculas, sin espacios: 'gakusei'
 *   jp      cómo se escribe normalmente (con kanji si lo lleva): '学生'
 *   kana    su lectura en kana: 'がくせい'
 *   alt     (opcional) otras lecturas aceptadas: ['し'] para 四
 *   es      significados en español: ['estudiante']
 *   type    tipo (ver TYPES abajo)
 *   topics  situación/tema donde aparece: ['presentarse/ocupacion']
 *   ex      frase de ejemplo: ['watashi は gakusei です。', 'Soy estudiante.']
 *   note    (opcional) nota de uso
 *   level   (opcional) cortesía: ver LEVELS
 *   say     (opcional) lo que se le da a la voz si el kanji se puede leer mal
 *   furi    (opcional) furigana a mano si el automático no sirve: '母:かあ' …
 *   n5      (opcional) 'motivo' si no está en la lista N5 de referencia
 *   jmdict  (opcional) 'motivo' si no se puede comprobar en JMdict
 *
 * FRASES: se escriben como BLOQUES separados por espacios. Cada bloque es:
 *   gakusei        una palabra de la lista (por su id)
 *   hataraku:masu  una palabra conjugada (formas: ver FORMS)
 *   #9:ji          un número con su contador (9時 = くじ); #500:en = 500円
 *   #3             un número solo
 *   *田中          un nombre propio de la lista App.data.names
 *   は です か     partículas y terminaciones (lista GRAMMAR)
 *   。、？！「」    signos (se pueden pegar al bloque anterior: です。)
 * En los ejercicios, además:
 *   [は]           el hueco que hay que completar
 *   {は|が}        encontrar el error: lo correcto | lo que se muestra
 *
 * Así se puede: poner furigana palabra por palabra, comprobar que ninguna
 * frase use palabras fuera de la lista, saber qué frases puede ver ella según
 * las palabras que ya conoce y armar ejercicios de «ordenar bloques».
 */
(function (App) {
  'use strict';

  // ------------------------------------------------------------------
  // Listas cerradas
  // ------------------------------------------------------------------
  var TYPES = {
    'sustantivo': 'sustantivo',
    'sustantivo-suru': 'sustantivo (con する es verbo)',
    'pronombre': 'pronombre',
    'verbo-1': 'verbo del grupo 1',
    'verbo-2': 'verbo del grupo 2',
    'verbo-3': 'verbo del grupo 3 (irregular)',
    'adj-i': 'adjetivo い',
    'adj-na': 'adjetivo な',
    'adverbio': 'adverbio',
    'expresion': 'expresión',
    'numero': 'número',
    'contador': 'contador',
    'sufijo': 'sufijo',
    'prefijo': 'prefijo',
    'interrogativo': 'palabra para preguntar',
    'demostrativo': 'demostrativo',
    'conjuncion': 'conjunción',
    'interjeccion': 'interjección'
  };

  var LEVELS = {
    'humilde': 'humilde: para hablar de lo tuyo',
    'respetuoso': 'respetuoso: para otras personas',
    'formal': 'formal',
    'cortes': 'cortés (forma です/ます)',
    'neutro': 'neutro',
    'informal': 'informal: con amigos y familia'
  };

  // Partículas y terminaciones que pueden ir en una frase sin ser palabras
  var GRAMMAR = {
    'は': 'partícula: el tema de la frase', 'が': 'partícula', 'を': 'partícula: el objeto',
    'に': 'partícula', 'へ': 'partícula: dirección', 'で': 'partícula', 'と': 'partícula: y / con',
    'も': 'partícula: también', 'の': 'partícula: de (posesión, relación)', 'か': 'partícula: pregunta',
    'から': 'partícula: desde / de (origen)', 'まで': 'partícula: hasta', 'や': 'partícula: y (entre otros)',
    'ね': 'partícula: ¿verdad?', 'よ': 'partícula: te lo digo', 'ぐらい': 'partícula: más o menos',
    'です': 'terminación cortés: es / está', 'でした': 'terminación cortés: era (pasado)',
    'じゃありません': 'terminación cortés: no es', 'ではありません': 'terminación cortés: no es (más formal)',
    'じゃありませんでした': 'terminación cortés: no era'
  };
  var PUNCT = /^[。、？！「」]$/;

  // Formas de conjugación que se pueden pedir en un bloque (palabra:forma)
  var FORMS = {
    jisho: 'forma de diccionario', masu: '〜ます', masen: '〜ません', mashita: '〜ました',
    masendeshita: '〜ませんでした', mashou: '〜ましょう', masenka: '〜ませんか',
    te: 'forma て', teimasu: '〜ています', teimasen: '〜ていません'
  };

  // ------------------------------------------------------------------
  // Índices
  // ------------------------------------------------------------------
  var byId = {};
  var names = {};
  function buildIndex() {
    byId = {};
    (App.data.vocab || []).forEach(function (w) { if (!byId[w.id]) byId[w.id] = w; });
    names = {};
    (App.data.names || []).forEach(function (n) { names[n.jp] = n; });
  }
  function word(id) { return byId[id] || null; }
  function allWords() { return App.data.vocab || []; }

  // ------------------------------------------------------------------
  // Kana y kanji
  // ------------------------------------------------------------------
  var KANJI = /[一-鿿々〆ヶ]/;
  function hasKanji(s) { return KANJI.test(String(s || '')); }
  function isKana(s) { return /^[ぁ-ゖァ-ヺー・]+$/.test(String(s || '')); }
  function hira(s) { return App.romaji.toHiragana(String(s || '')); }

  /**
   * Furigana de una palabra: la parte con kanji lleva su lectura encima.
   *   ('お母さん', 'おかあさん') → [{t:'お'}, {t:'母', r:'かあ'}, {t:'さん'}]
   * Se calcula buscando los kana de la escritura dentro de la lectura.
   * Si no se puede, toda la palabra lleva la lectura encima.
   * w.furi permite darlo a mano: 'お|母:かあ|さん'.
   */
  function segmentWord(jp, kana, manual) {
    if (manual) {
      return manual.split('|').map(function (p) {
        var kv = p.split(':');
        return kv.length > 1 ? { t: kv[0], r: kv[1] } : { t: kv[0] };
      });
    }
    if (!hasKanji(jp)) return [{ t: jp }];
    var runs = jp.match(/[一-鿿々〆ヶ]+|[^一-鿿々〆ヶ]+/g);
    var pattern = '^' + runs.map(function (r) {
      return KANJI.test(r) ? '(.+?)' : hira(r).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('') + '$';
    var m = new RegExp(pattern).exec(hira(kana));
    if (!m) return [{ t: jp, r: kana }];
    var out = [];
    var g = 1;
    runs.forEach(function (r) {
      if (KANJI.test(r)) out.push({ t: r, r: m[g++] });
      else out.push({ t: r });
    });
    return out;
  }

  function segsReading(segs) { return segs.map(function (s) { return s.r || s.t; }).join(''); }
  function segsText(segs) { return segs.map(function (s) { return s.t; }).join(''); }

  function wordSegs(w) { return segmentWord(w.jp, w.kana, w.furi); }

  // ------------------------------------------------------------------
  // Conjugación (solo la cortés y la forma て, lo que se usa en N5)
  // ------------------------------------------------------------------
  var I_ROW = { 'う': 'い', 'く': 'き', 'ぐ': 'ぎ', 'す': 'し', 'つ': 'ち', 'ぬ': 'に', 'ぶ': 'び', 'む': 'み', 'る': 'り' };
  var TE_1 = { 'う': 'って', 'つ': 'って', 'る': 'って', 'く': 'いて', 'ぐ': 'いで', 'す': 'して', 'ぬ': 'んで', 'ぶ': 'んで', 'む': 'んで' };
  var ENDING_OF = {
    masu: 'ます', masen: 'ません', mashita: 'ました', masendeshita: 'ませんでした',
    mashou: 'ましょう', masenka: 'ませんか'
  };

  function isVerb(w) { return /^verbo-/.test(w.type) || w.type === 'sustantivo-suru'; }

  /**
   * Conjuga una palabra. Devuelve { segs } con la furigana ya ajustada, o
   * null si esa forma no existe para esa palabra.
   */
  function conjugate(w, form) {
    if (!w || !FORMS[form] || !isVerb(w)) return null;
    var segs = wordSegs(w).map(function (s) { return { t: s.t, r: s.r }; });
    if (form === 'jisho') return { segs: w.type === 'sustantivo-suru' ? segs.concat([{ t: 'する' }]) : segs };
    var stem, te;
    if (w.type === 'sustantivo-suru') {
      stem = segs.concat([{ t: 'し' }]);
      te = segs.concat([{ t: 'して' }]);
    } else {
      var last = segs[segs.length - 1];
      if (last.r) return null; // un verbo siempre termina en kana
      var end = last.t.slice(-1);
      var head = segs.slice(0, -1).concat(last.t.length > 1 ? [{ t: last.t.slice(0, -1) }] : []);
      var kuru = w.type === 'verbo-3' && hira(w.kana).slice(-2) === 'くる';
      if (w.type === 'verbo-3' && hira(w.kana).slice(-2) === 'する') {
        head = segs.slice(0, -1).concat(last.t.length > 2 ? [{ t: last.t.slice(0, -2) }] : []);
        stem = head.concat([{ t: 'し' }]);
        te = head.concat([{ t: 'して' }]);
      } else if (kuru) {
        // 来る: la lectura del kanji cambia (く → き)
        var k = head.map(function (s) { return s.r === 'く' ? { t: s.t, r: 'き' } : s; });
        if (!hasKanji(w.jp)) k = [{ t: 'き' }];
        stem = k.slice();
        te = k.concat([{ t: 'て' }]);
      } else if (w.type === 'verbo-2') {
        if (end !== 'る') return null;
        stem = head.slice();
        te = head.concat([{ t: 'て' }]);
      } else if (w.type === 'verbo-1') {
        if (!I_ROW[end]) return null;
        stem = head.concat([{ t: I_ROW[end] }]);
        var teEnd = TE_1[end];
        if (hira(w.kana) === 'いく' || /行く$/.test(w.jp)) teEnd = 'って'; // 行く → 行って (excepción)
        te = head.concat([{ t: teEnd }]);
      } else {
        return null;
      }
    }
    var out;
    if (ENDING_OF[form]) out = stem.concat([{ t: ENDING_OF[form] }]);
    else if (form === 'te') out = te;
    else if (form === 'teimasu') out = te.concat([{ t: 'います' }]);
    else if (form === 'teimasen') out = te.concat([{ t: 'いません' }]);
    return { segs: mergeKana(out) };
  }

  // Junta los pedazos seguidos que no llevan lectura (para que quede limpio)
  function mergeKana(segs) {
    var out = [];
    segs.forEach(function (s) {
      if (!s.t) return;
      var prev = out[out.length - 1];
      if (prev && !prev.r && !s.r) prev.t += s.t;
      else out.push({ t: s.t, r: s.r });
    });
    return out;
  }

  // ------------------------------------------------------------------
  // Números y contadores
  // ------------------------------------------------------------------
  var DIGIT = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  var HUNDRED = { 1: 'ひゃく', 3: 'さんびゃく', 6: 'ろっぴゃく', 8: 'はっぴゃく' };
  var THOUSAND = { 1: 'せん', 3: 'さんぜん', 8: 'はっせん' };
  var DIGIT_WORD = ['num-zero', 'num-ichi', 'num-ni', 'num-san', 'num-yon', 'num-go', 'num-roku', 'num-nana', 'num-hachi', 'num-kyuu'];

  /** Lectura de un número: 1234 → せんにひゃくさんじゅうよん */
  function readNumber(n) {
    if (n === 0) return 'ゼロ';
    var out = '';
    if (n >= 10000) { out += readNumber(Math.floor(n / 10000)) + 'まん'; n %= 10000; }
    var th = Math.floor(n / 1000), hu = Math.floor(n / 100) % 10, te = Math.floor(n / 10) % 10, on = n % 10;
    if (th) out += THOUSAND[th] || DIGIT[th] + 'せん';
    if (hu) out += HUNDRED[hu] || DIGIT[hu] + 'ひゃく';
    if (te) out += (te === 1 ? '' : DIGIT[te]) + 'じゅう';
    if (on) out += DIGIT[on];
    return out;
  }

  /** Las palabras de la lista que forman un número (para saber si ya las conoce). */
  function numberWordIds(n) {
    if (n === 0) return ['num-zero'];
    var ids = [];
    if (n >= 10000) { ids = ids.concat(numberWordIds(Math.floor(n / 10000))); ids.push('num-man'); n %= 10000; }
    [[1000, 'num-sen'], [100, 'num-hyaku'], [10, 'num-juu']].forEach(function (p) {
      var d = Math.floor(n / p[0]) % 10;
      if (d) { if (d > 1) ids.push(DIGIT_WORD[d]); ids.push(p[1]); }
    });
    if (n % 10) ids.push(DIGIT_WORD[n % 10]);
    return ids.filter(function (x, i, a) { return a.indexOf(x) === i; });
  }

  /*
   * Cómo cambia el sonido de cada contador (las reglas de N5):
   *   base   lo que se añade normalmente (9 + 円 = きゅうえん)
   *   ones   cuando el número termina en ese dígito (4時 = よじ, 14時 = じゅうよじ)
   *   ten    cuando termina en 10, 20, 30… (10分 = じゅっぷん, 30分 = さんじゅっぷん)
   *   exact  números con lectura propia (20歳 = はたち, 1日 = ついたち)
   *   max    el número más grande que tiene sentido (meses: 12)
   *   words  números que son una PALABRA propia de la lista (1日 = ついたち):
   *          para saber si ella ya la conoce se mira esa palabra
   */
  var COUNTERS = {
    ji: { base: 'じ', ones: { 4: 'よじ', 7: 'しちじ', 9: 'くじ' }, exact: { 0: 'れいじ' }, max: 24 },
    fun: { base: 'ふん', ones: { 1: 'いっぷん', 3: 'さんぷん', 4: 'よんぷん', 6: 'ろっぷん', 8: 'はっぷん' }, ten: 'じゅっぷん', max: 59 },
    en: { base: 'えん', ones: { 4: 'よえん' } },
    sai: { base: 'さい', ones: { 1: 'いっさい', 8: 'はっさい' }, ten: 'じゅっさい', exact: { 20: 'はたち' }, max: 120 },
    gatsu: { base: 'がつ', exact: { 4: 'しがつ', 7: 'しちがつ', 9: 'くがつ' }, min: 1, max: 12 },
    nichi: { base: 'にち', ones: { 4: 'よっか', 7: 'しちにち', 9: 'くにち' },
      exact: { 1: 'ついたち', 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか',
        9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか' }, min: 1, max: 31,
      words: { 1: 'tsuitachi', 2: 'futsuka', 3: 'mikka', 4: 'yokka', 5: 'itsuka', 6: 'muika', 7: 'nanoka', 8: 'youka',
        9: 'kokonoka', 10: 'tooka', 20: 'hatsuka' } },
    nin: { base: 'にん', ones: { 4: 'よにん' }, exact: { 1: 'ひとり', 2: 'ふたり' }, words: { 1: 'hitori', 2: 'futari' } },
    jikan: { base: 'じかん', ones: { 4: 'よじかん', 9: 'くじかん' } },
    nen: { base: 'ねん', ones: { 4: 'よねん' }, noComma: true }, // los años no llevan coma: 2024年
    shuukan: { base: 'しゅうかん', ones: { 1: 'いっしゅうかん', 8: 'はっしゅうかん' }, ten: 'じゅっしゅうかん' },
    kagetsu: { base: 'かげつ', ones: { 1: 'いっかげつ', 6: 'ろっかげつ', 8: 'はっかげつ' }, ten: 'じゅっかげつ' },
    ban: { base: 'ばん' }
  };

  function readWithCounter(n, counterId) {
    var c = COUNTERS[counterId];
    if (!c) return null;
    if (c.exact && c.exact[n] !== undefined) return c.exact[n];
    var d = n % 10;
    // El cambio de sonido va en el último dígito, también en números grandes: 504円 = ごひゃくよえん
    if (d && c.ones && c.ones[d]) return (n > 10 ? readNumber(n - d) : '') + c.ones[d];
    if (!d && n % 100 && c.ten) return readNumber(n).replace(/じゅう$/, '') + c.ten;
    return readNumber(n) + c.base;
  }

  function formatNumber(n) {
    return n >= 1000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(n);
  }

  // ------------------------------------------------------------------
  // Frases: de texto a bloques
  // ------------------------------------------------------------------
  /**
   * 'watashi は gakusei です。' → lista de bloques:
   *   { kind: 'word' | 'num' | 'name' | 'gram' | 'punct', … , gap?, wrong? }
   * Si algo no se reconoce, el bloque es { kind: 'bad', raw } (la validación lo avisa).
   */
  function parse(text) {
    var raw = [];
    String(text || '').trim().split(/\s+/).forEach(function (tok) {
      if (!tok) return;
      // Signos pegados al principio o al final se separan: 「…」 です。
      var pre = [], post = [];
      while (tok.length > 1 && PUNCT.test(tok[0])) { pre.push(tok[0]); tok = tok.slice(1); }
      while (tok.length > 1 && PUNCT.test(tok[tok.length - 1])) { post.unshift(tok[tok.length - 1]); tok = tok.slice(0, -1); }
      raw = raw.concat(pre, [tok], post);
    });
    return raw.map(parseToken);
  }

  function parseToken(tok) {
    var m;
    if ((m = /^\[(.+)\]$/.exec(tok))) { var g = parseToken(m[1]); g.gap = true; return g; }
    if ((m = /^\{([^|{}]+)\|([^|{}]+)\}$/.exec(tok))) { var e = parseToken(m[1]); e.wrong = m[2]; return e; }
    if (PUNCT.test(tok)) return { kind: 'punct', text: tok };
    if (GRAMMAR[tok]) return { kind: 'gram', text: tok };
    if ((m = /^#(\d+)(?::([a-z]+))?$/.exec(tok))) return { kind: 'num', n: +m[1], counter: m[2] || null };
    if ((m = /^\*(.+)$/.exec(tok))) return { kind: 'name', text: m[1] };
    if ((m = /^([a-z][a-z0-9\-]*)(?::([a-z]+))?$/.exec(tok))) return { kind: 'word', id: m[1], form: m[2] || null };
    return { kind: 'bad', raw: tok };
  }

  // Si ya viene en bloques (lista), se deja igual; si es texto, se parte
  function blocks(s) { return Array.isArray(s) ? s : parse(s); }

  /**
   * Lo que se ve y lo que se lee de un bloque:
   *   { segs: [{t, r?}], text, kana, words: [ids], say }
   */
  function blockInfo(b) {
    var segs, words = [], say;
    if (b.kind === 'word') {
      var w = word(b.id);
      if (!w) return null;
      if (b.form) {
        var c = conjugate(w, b.form);
        if (!c) return null;
        segs = c.segs;
      } else {
        segs = wordSegs(w);
      }
      words.push(w.id);
      say = w.say && !b.form ? w.say : segsText(segs);
      segs = segs.map(function (s) { return { t: s.t, r: s.r, w: w.id }; });
    } else if (b.kind === 'num') {
      var reading = b.counter ? readWithCounter(b.n, b.counter) : readNumber(b.n);
      var counter = b.counter ? word(b.counter) : null;
      if (reading === null || (b.counter && !counter)) return null;
      var text = (COUNTERS[b.counter] && COUNTERS[b.counter].noComma ? String(b.n) : formatNumber(b.n)) + (counter ? counter.jp.replace(/^〜/, '') : '');
      segs = [{ t: text, r: reading, num: true }];
      var own = b.counter && COUNTERS[b.counter].words && COUNTERS[b.counter].words[b.n];
      words = own ? [own] : numberWordIds(b.n).concat(counter ? [counter.id] : []);
      say = reading; // en kana: así la voz no se equivoca con 8分 (はっぷん) o 1日 (ついたち)
    } else if (b.kind === 'name') {
      var n = names[b.text];
      if (!n) return null;
      segs = hasKanji(n.jp) ? [{ t: n.jp, r: n.kana }] : [{ t: n.jp }];
      say = n.kana;
    } else if (b.kind === 'gram' || b.kind === 'punct') {
      segs = [{ t: b.text }];
      say = b.text;
    } else {
      return null;
    }
    return { segs: segs, text: segsText(segs), kana: segsReading(segs), words: words, say: say };
  }

  // Versión de un bloque con el error a la vista (para «encontrar el error»)
  function shownBlock(b) {
    if (!b.wrong) return b;
    var x = parseToken(b.wrong);
    return x;
  }

  /** Resumen de una frase completa (lo que más se usa). */
  function sentence(s) {
    var bl = blocks(s);
    var infos = bl.map(blockInfo);
    var ok = infos.every(Boolean);
    var segs = [], words = [];
    infos.forEach(function (i) {
      if (!i) return;
      segs = segs.concat(i.segs);
      i.words.forEach(function (id) { if (words.indexOf(id) === -1) words.push(id); });
    });
    return {
      ok: ok,
      blocks: bl,
      infos: infos,
      segs: segs,
      text: segsText(segs),
      kana: segsReading(segs),
      say: infos.map(function (i) { return i ? i.say : ''; }).join(''),
      words: words
    };
  }

  // ------------------------------------------------------------------
  // Validación (la usan las pruebas)
  // ------------------------------------------------------------------
  function validateSentence(s, where, opts) {
    opts = opts || {};
    var p = [];
    var bl = blocks(s);
    where = where || '«' + s + '»';
    if (!bl.length) return [where + ': frase vacía'];
    var gaps = 0, wrongs = 0;
    bl.forEach(function (b) {
      if (b.kind === 'bad') { p.push(where + ': no se reconoce el bloque «' + b.raw + '» (¿una palabra sin id, o una partícula fuera de la lista?)'); return; }
      if (b.kind === 'word' && !word(b.id)) { p.push(where + ': la palabra «' + b.id + '» no está en la lista de vocabulario'); return; }
      if (b.kind === 'word' && b.form && !conjugate(word(b.id), b.form)) { p.push(where + ': «' + b.id + ':' + b.form + '» no es una forma válida'); return; }
      if (b.kind === 'num') {
        var c = b.counter && COUNTERS[b.counter];
        if (b.counter && (!c || !word(b.counter))) { p.push(where + ': contador desconocido «' + b.counter + '»'); return; }
        if (c && ((c.max && b.n > c.max) || (c.min && b.n < c.min))) p.push(where + ': ' + b.n + ' no tiene sentido con ' + b.counter);
      }
      if (b.kind === 'name' && !names[b.text]) p.push(where + ': el nombre «' + b.text + '» no está en App.data.names');
      if (b.gap) gaps++;
      if (b.wrong) {
        wrongs++;
        var x = parseToken(b.wrong);
        if (x.kind === 'bad' || (x.kind === 'word' && !word(x.id))) p.push(where + ': el error «' + b.wrong + '» no es un bloque válido');
        else if (blockInfo(x) && blockInfo(b) && blockInfo(x).text === blockInfo(b).text) p.push(where + ': el error es igual a lo correcto');
      }
    });
    if (!opts.marks && (gaps || wrongs)) p.push(where + ': esta frase no debería tener [ ] ni { }');
    if (opts.gap && gaps !== 1) p.push(where + ': debe tener exactamente un hueco [ ]');
    if (opts.wrong && wrongs !== 1) p.push(where + ': debe tener exactamente un error { | }');
    var last = bl[bl.length - 1];
    if (!opts.fragment && !(last.kind === 'punct' && /[。？！」]/.test(last.text))) p.push(where + ': debe terminar en 。, ？ o ！');
    return p;
  }

  var ID_RE = /^[a-z][a-z0-9\-]*$/;

  function validateWord(w) {
    var p = [];
    var where = 'palabra «' + (w && w.id) + '»';
    function need(c, m) { if (!c) p.push(where + ': ' + m); }
    need(w && ID_RE.test(w.id || '') && w.id.length <= 30, 'id inválido (minúsculas, números y guiones)');
    if (!w) return p;
    need(typeof w.jp === 'string' && w.jp.length, 'falta jp');
    need(isKana(w.kana), 'kana debe estar solo en kana');
    if (!hasKanji(w.jp)) need(hira(w.jp.replace(/^〜/, '')) === hira(w.kana), 'sin kanji, jp y kana deben coincidir');
    need(Array.isArray(w.es) && w.es.length && w.es.every(function (x) { return typeof x === 'string' && x.trim(); }), 'faltan significados en español');
    need(TYPES[w.type], 'tipo desconocido: ' + w.type);
    if (w.level) need(LEVELS[w.level], 'nivel de cortesía desconocido: ' + w.level);
    (w.alt || []).forEach(function (a) { need(isKana(a), 'lectura alternativa no es kana: ' + a); });
    need(Array.isArray(w.topics) && w.topics.length, 'falta en qué situación y tema está');
    (w.topics || []).forEach(function (t) { need(topicByRef(t), 'el tema «' + t + '» no existe'); });
    var segs = wordSegs(w);
    need(hira(segsReading(segs)) === hira(w.kana.replace(/^〜/, '')) || hira(segsReading(segs)) === hira(w.kana), 'la furigana no coincide con la lectura (usa furi)');
    need(segsText(segs) === w.jp, 'la furigana no reproduce lo escrito');
    if (/^verbo-/.test(w.type)) need(conjugate(w, 'masu'), 'no se puede conjugar: revisa el tipo y la terminación');
    need(Array.isArray(w.ex) && w.ex.length === 2, 'falta la frase de ejemplo [frase, traducción]');
    if (Array.isArray(w.ex)) {
      p = p.concat(validateSentence(w.ex[0], where + ' (ejemplo)'));
      need(typeof w.ex[1] === 'string' && w.ex[1].trim(), 'falta la traducción del ejemplo');
      var used = sentence(w.ex[0]).words;
      need(used.indexOf(w.id) !== -1, 'el ejemplo no usa la palabra');
    }
    return p;
  }

  function validateSituation(s) {
    var p = [];
    var where = 'situación «' + (s && s.id) + '»';
    function need(c, m) { if (!c) p.push(where + ': ' + m); }
    need(s && ID_RE.test(s.id || ''), 'id inválido');
    if (!s) return p;
    need(s.title && s.summary && s.jp && isKana(s.kana), 'faltan title, summary, jp o kana');
    need(Array.isArray(s.topics), 'falta topics (puede estar vacío si es soon)');
    var seen = {};
    (s.topics || []).forEach(function (t) {
      need(ID_RE.test(t.id || '') && !seen[t.id], 'tema con id inválido o repetido: ' + t.id);
      seen[t.id] = true;
      need(t.title, 'tema sin título: ' + t.id);
      if (!s.soon) need(wordsOf(s.id, t.id).length > 0, 'el tema «' + t.id + '» no tiene palabras');
    });
    if (!s.soon) {
      need((s.topics || []).length > 0, 'no tiene temas (si todavía no tiene contenido, pon soon: true)');
      need((s.phrases || []).length > 0, 'no tiene frases útiles');
    }
    (s.phrases || []).forEach(function (f, i) {
      p = p.concat(validateSentence(f.s, where + ', frase útil ' + (i + 1)));
      need(f.es && f.when, 'a la frase útil ' + (i + 1) + ' le falta es o when');
    });
    return p;
  }

  // ------------------------------------------------------------------
  // Situaciones y temas (App.data.situations, en n5-situaciones.js)
  // ------------------------------------------------------------------
  function situations() { return App.data.situations || []; }
  function situation(id) { return situations().filter(function (s) { return s.id === id; })[0] || null; }
  /** 'presentarse/personas' → el tema */
  function topicByRef(ref) {
    var parts = String(ref).split('/');
    var s = situation(parts[0]);
    if (!s) return null;
    return (s.topics || []).filter(function (t) { return t.id === parts[1]; })[0] || null;
  }
  /** Palabras de un tema, en el orden de la lista */
  function wordsOf(sitId, topicId) {
    var ref = sitId + '/' + topicId;
    var list = allWords().filter(function (w) { return (w.topics || []).indexOf(ref) !== -1; });
    // Primero las palabras cuyo tema principal es este; después las que también están aquí
    return list.filter(function (w) { return w.topics[0] === ref; }).concat(list.filter(function (w) { return w.topics[0] !== ref; }));
  }
  function wordsOfSituation(sitId) {
    return allWords().filter(function (w) {
      return (w.topics || []).some(function (t) { return t.split('/')[0] === sitId; });
    });
  }

  // ------------------------------------------------------------------
  // Lo que ella ya sabe
  // ------------------------------------------------------------------
  function cardId(id) { return 'vocab:' + id; }
  function idFromCard(cid) { return cid.indexOf('vocab:') === 0 ? cid.slice(6) : null; }

  /** ¿Ya la está aprendiendo (está en su repaso)? */
  function isKnown(id) {
    if (App.dev && App.dev.allKnown()) return true;
    return !!App.progress.state.cards[cardId(id)];
  }
  /** 'nueva' | 'aprendiendo' | 'dominada' */
  function status(id) {
    var c = App.progress.state.cards[cardId(id)];
    if (!c) return 'nueva';
    return App.srs.isMastered(c) ? 'dominada' : 'aprendiendo';
  }
  function isMastered(id) { return status(id) === 'dominada'; }

  /** Palabras de una frase que todavía no conoce */
  function unknownIn(s) {
    return sentence(s).words.filter(function (id) { return !isKnown(id); });
  }

  /** Lecturas aceptadas al escribir una palabra (sin el 〜 de los sufijos) */
  function readings(w) {
    return [w.kana].concat(w.alt || []).map(function (k) { return k.replace(/^〜/, ''); });
  }

  App.n5 = {
    TYPES: TYPES, LEVELS: LEVELS, GRAMMAR: GRAMMAR, FORMS: FORMS, COUNTERS: COUNTERS,
    buildIndex: buildIndex, word: word, allWords: allWords,
    hasKanji: hasKanji, isKana: isKana,
    segmentWord: segmentWord, wordSegs: wordSegs, segsText: segsText, segsReading: segsReading,
    conjugate: conjugate,
    readNumber: readNumber, readWithCounter: readWithCounter, numberWordIds: numberWordIds,
    parse: parse, parseToken: parseToken, blocks: blocks, blockInfo: blockInfo, shownBlock: shownBlock, sentence: sentence,
    validateSentence: validateSentence, validateWord: validateWord, validateSituation: validateSituation,
    situations: situations, situation: situation, topicByRef: topicByRef, wordsOf: wordsOf, wordsOfSituation: wordsOfSituation,
    cardId: cardId, idFromCard: idFromCard, isKnown: isKnown, status: status, isMastered: isMastered,
    unknownIn: unknownIn, readings: readings
  };

  buildIndex();
})(window.App = window.App || {});
