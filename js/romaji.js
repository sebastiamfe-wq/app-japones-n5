/*
 * romaji.js — Convertidor de romaji a kana (y de kana a romaji Hepburn).
 *
 * Lo escribimos a mano (sin librerías) para entenderlo y poder corregirlo.
 *
 * IDEA PRINCIPAL (romaji → kana):
 * Recorremos el texto de izquierda a derecha. En cada posición probamos si
 * los siguientes 4, 3, 2 o 1 caracteres forman una sílaba de la tabla
 * (siempre la más larga primero: así "kya" gana sobre "ky"+"a").
 * Antes de mirar la tabla revisamos dos casos especiales:
 *   1. La "n": "n'" → ん, "nn" → ん, y "n" + consonante → ん ("shinbun").
 *   2. La consonante doble: "kk", "tt", "ss"... → っ + la consonante
 *      ("kitte" → きって). También "tch" → っち ("matcha" → まっちゃ).
 * Si nada coincide, dejamos el carácter tal cual (por ejemplo un espacio).
 *
 * El modo "final" importa mientras se escribe: si la persona va en "ko n",
 * todavía no sabemos si quiere "こん" o "こな", así que la "n" del final se
 * deja como letra. Al enviar la respuesta usamos final = true y esa "n" ya
 * se convierte en ん.
 */
(function (App) {
  'use strict';

  // Tabla de sílabas en hiragana. La de katakana se calcula a partir de esta.
  // Incluimos las formas Hepburn (shi, chi, tsu, fu, ji) y las de teclado
  // (si, ti, tu, hu, zi), porque las dos se usan al escribir con un IME.
  var TABLE = {
    a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
    ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
    sa: 'さ', si: 'し', shi: 'し', su: 'す', se: 'せ', so: 'そ',
    ta: 'た', ti: 'ち', chi: 'ち', tu: 'つ', tsu: 'つ', te: 'て', to: 'と',
    na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
    ha: 'は', hi: 'ひ', hu: 'ふ', fu: 'ふ', he: 'へ', ho: 'ほ',
    ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
    ya: 'や', yu: 'ゆ', yo: 'よ',
    ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
    la: 'ら', li: 'り', lu: 'る', le: 'れ', lo: 'ろ',
    wa: 'わ', wo: 'を',
    ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
    za: 'ざ', zi: 'じ', ji: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
    da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
    ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
    pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
    // Combinaciones (yōon)
    kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
    sha: 'しゃ', shu: 'しゅ', sho: 'しょ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ',
    cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ',
    cya: 'ちゃ', cyu: 'ちゅ', cyo: 'ちょ',
    nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
    hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
    mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
    rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
    gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
    ja: 'じゃ', ju: 'じゅ', jo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ',
    zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ',
    dya: 'ぢゃ', dyu: 'ぢゅ', dyo: 'ぢょ',
    bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
    pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
    // Sonidos para palabras extranjeras (se usan sobre todo en katakana)
    she: 'しぇ', je: 'じぇ', che: 'ちぇ',
    fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ',
    thi: 'てぃ', dhi: 'でぃ', dhu: 'でゅ', twu: 'とぅ', dwu: 'どぅ',
    wi: 'うぃ', we: 'うぇ', who: 'うぉ', ye: 'いぇ', tsa: 'つぁ',
    va: 'ゔぁ', vi: 'ゔぃ', vu: 'ゔ', ve: 'ゔぇ', vo: 'ゔぉ',
    kwa: 'くぁ', gwa: 'ぐぁ',
    // Kana pequeños escritos a propósito: x o l delante (xa, ltu, xya...)
    xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',
    xtu: 'っ', xtsu: 'っ', ltu: 'っ', ltsu: 'っ',
    xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ', lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ',
    // Signos
    '-': 'ー', '.': '。', ',': '、', '?': '？', '!': '！'
  };

  // Longitud máxima de una clave de la tabla ("xtsu", "ltsu" → 4)
  var MAX_KEY = 4;
  var VOWELS = 'aeiou';

  function isConsonant(ch) {
    return /^[a-z]$/.test(ch) && VOWELS.indexOf(ch) === -1;
  }

  // Convierte hiragana a katakana. En Unicode cada katakana está exactamente
  // 0x60 posiciones después de su hiragana (あ=3042, ア=30A2), así que basta
  // con sumar ese número. La raya ー no cambia.
  function toKatakana(text) {
    var out = '';
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      out += (code >= 0x3041 && code <= 0x3096) ? String.fromCharCode(code + 0x60) : text[i];
    }
    return out;
  }

  // Lo contrario: katakana → hiragana.
  function toHiragana(text) {
    var out = '';
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      out += (code >= 0x30A1 && code <= 0x30F6) ? String.fromCharCode(code - 0x60) : text[i];
    }
    return out;
  }

  /**
   * Convierte romaji a kana.
   * @param {string} input   Texto escrito (puede tener kana ya convertidos).
   * @param {object} options { katakana: bool, final: bool }
   */
  function toKana(input, options) {
    options = options || {};
    var s = String(input || '').toLowerCase();
    var out = '';
    var i = 0;

    while (i < s.length) {
      var ch = s[i];
      var next = s[i + 1];

      // --- Caso especial 1: la letra n ---
      if (ch === 'n') {
        if (next === "'") { out += 'ん'; i += 2; continue; }
        if (next === 'n') {
          var after = s[i + 2];
          out += 'ん';
          // "nn" + vocal o y: la segunda n empieza la sílaba siguiente.
          // Por eso "konnichiwa" → こんにちわ y "onna" → おんな.
          if (after !== undefined && (VOWELS.indexOf(after) !== -1 || after === 'y')) {
            i += 1;
          } else {
            i += 2; // "nn" solo, o antes de consonante: es una sola ん
          }
          continue;
        }
        if (next === undefined) {
          // "n" al final: solo es ん si ya terminó de escribir
          if (options.final) { out += 'ん'; i += 1; continue; }
          out += 'n'; i += 1; continue;
        }
        if (isConsonant(next) && next !== 'y') {
          out += 'ん'; i += 1; continue; // "shinbun" → しんぶん
        }
        if (!/[a-z]/.test(next) && next !== "'") {
          // n seguida de un espacio, un signo o un kana: es ん
          out += 'ん'; i += 1; continue;
        }
      }

      // --- Caso especial 2: consonante doble → っ ---
      if (isConsonant(ch) && ch === next && ch !== 'n') {
        out += 'っ'; i += 1; continue; // "kitte": la primera t se vuelve っ
      }
      if (ch === 't' && next === 'c' && s[i + 2] === 'h') {
        out += 'っ'; i += 1; continue; // "matcha" → まっちゃ
      }

      // --- Búsqueda en la tabla, de la clave más larga a la más corta ---
      var found = false;
      for (var len = MAX_KEY; len >= 1; len--) {
        var piece = s.substr(i, len);
        if (piece.length === len && Object.prototype.hasOwnProperty.call(TABLE, piece)) {
          out += TABLE[piece];
          i += len;
          found = true;
          break;
        }
      }
      if (found) continue;

      // Sin coincidencia: se deja igual (letras a medio escribir, espacios...)
      out += ch;
      i += 1;
    }

    return options.katakana ? toKatakana(out) : out;
  }

  // ------------------------------------------------------------------
  // Kana → romaji Hepburn (para MOSTRAR la lectura de las palabras).
  // Usamos el Hepburn moderno: vocales largas con macrón (ō, ū, ā),
  // pero "ei" e "ii" se escriben tal cual (sensei, oniisan), como hace
  // la mayoría de diccionarios.
  // ------------------------------------------------------------------
  var HEPBURN = {};
  // Construimos la tabla inversa a partir de TABLE, eligiendo siempre la
  // forma Hepburn (shi y no si, chi y no ti, etc.).
  var PREFERRED = ['shi', 'chi', 'tsu', 'fu', 'ji', 'sha', 'shu', 'sho', 'cha', 'chu', 'cho',
    'ja', 'ju', 'jo', 'wo'];
  (function buildHepburn() {
    Object.keys(TABLE).forEach(function (key) {
      var kana = TABLE[key];
      if (!/^[a-z]+$/.test(key) || /^[xl]/.test(key)) return;
      if (!HEPBURN[kana] || PREFERRED.indexOf(key) !== -1) HEPBURN[kana] = key;
    });
    // Ajustes del Hepburn que no salen de la tabla de teclado
    HEPBURN['を'] = 'o';
    HEPBURN['ぢ'] = 'ji';
    HEPBURN['づ'] = 'zu';
    HEPBURN['ぢゃ'] = 'ja'; HEPBURN['ぢゅ'] = 'ju'; HEPBURN['ぢょ'] = 'jo';
    HEPBURN['てぃ'] = 'ti'; HEPBURN['でぃ'] = 'di'; HEPBURN['でゅ'] = 'dyu';
    HEPBURN['とぅ'] = 'tu'; HEPBURN['どぅ'] = 'du';
    HEPBURN['ゔ'] = 'vu';
    HEPBURN['うぉ'] = 'wo';
    HEPBURN['ら'] = 'ra'; HEPBURN['り'] = 'ri'; HEPBURN['る'] = 'ru'; HEPBURN['れ'] = 're'; HEPBURN['ろ'] = 'ro';
    HEPBURN['ぁ'] = 'a'; HEPBURN['ぃ'] = 'i'; HEPBURN['ぅ'] = 'u'; HEPBURN['ぇ'] = 'e'; HEPBURN['ぉ'] = 'o';
    HEPBURN['ゃ'] = 'ya'; HEPBURN['ゅ'] = 'yu'; HEPBURN['ょ'] = 'yo';
    HEPBURN['ん'] = 'n';
  })();

  var MACRON = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

  /**
   * Convierte kana (hiragana o katakana) a romaji Hepburn.
   * Ejemplos: きょう → kyō, がっこう → gakkō, コーヒー → kōhī, おばあさん → obāsan.
   */
  function toHepburn(kanaText) {
    var s = toHiragana(String(kanaText || ''));
    var syllables = []; // lista de { kana, romaji }
    var i = 0;
    while (i < s.length) {
      var two = s.substr(i, 2);
      var one = s[i];
      if (two.length === 2 && HEPBURN[two]) { syllables.push({ kana: two, romaji: HEPBURN[two] }); i += 2; continue; }
      if (HEPBURN[one]) { syllables.push({ kana: one, romaji: HEPBURN[one] }); i += 1; continue; }
      syllables.push({ kana: one, romaji: one }); // っ, ー, espacios, signos
      i += 1;
    }

    var out = '';
    for (var j = 0; j < syllables.length; j++) {
      var syl = syllables[j];
      var nextSyl = syllables[j + 1];
      var prev = out[out.length - 1];

      if (syl.kana === 'っ') {
        // Se duplica la consonante siguiente; ch se escribe "tch" (matcha)
        if (nextSyl && /^[a-z]/.test(nextSyl.romaji)) {
          out += nextSyl.romaji.indexOf('ch') === 0 ? 't' : nextSyl.romaji[0];
        }
        continue;
      }
      if (syl.kana === 'ー') {
        if (prev && MACRON[prev]) out = out.slice(0, -1) + MACRON[prev];
        continue;
      }
      if (syl.kana === 'ん') {
        // ん antes de vocal o y lleva apóstrofo para no confundirse: kin'en
        out += (nextSyl && /^[aeiouy]/.test(nextSyl.romaji)) ? "n'" : 'n';
        continue;
      }
      // Vocales largas: o+u, o+o, u+u, a+a, e+e → macrón
      if ((syl.kana === 'う' && (prev === 'o' || prev === 'u')) ||
          (syl.kana === 'お' && prev === 'o') ||
          (syl.kana === 'あ' && prev === 'a') ||
          (syl.kana === 'え' && prev === 'e')) {
        out = out.slice(0, -1) + MACRON[prev];
        continue;
      }
      out += syl.romaji;
    }
    return out;
  }

  // ------------------------------------------------------------------
  // Comparación de respuestas
  // ------------------------------------------------------------------
  var VOWEL_OF = {}; // kana → su vocal (か → あ), para convertir ー en vocal
  (function buildVowels() {
    var rows = {
      'あ': 'あかさたなはまやらわがざだばぱぁゃ', 'い': 'いきしちにひみりぎじぢびぴぃ',
      'う': 'うくすつぬふむゆるぐずづぶぷぅゅゔ', 'え': 'えけせてねへめれげぜでべぺぇ',
      'お': 'おこそとのほもよろをごぞどぼぽぉょ'
    };
    Object.keys(rows).forEach(function (v) {
      rows[v].split('').forEach(function (k) { VOWEL_OF[k] = v; });
    });
  })();

  /**
   * Normaliza kana para comparar respuestas: pasa todo a hiragana, cambia
   * la raya ー por la vocal que alarga y quita espacios. Así "ko-hi-",
   * "koohii" y コーヒー se consideran iguales.
   */
  function normalize(kanaText) {
    var s = toHiragana(String(kanaText || '')).replace(/\s+/g, '');
    var out = '';
    for (var i = 0; i < s.length; i++) {
      if (s[i] === 'ー' && out.length) {
        out += VOWEL_OF[out[out.length - 1]] || 'ー';
      } else {
        out += s[i];
      }
    }
    return out;
  }

  /**
   * Una "clave floja": además de normalizar, quita vocales largas y っ.
   * Sirve para decir "¡casi!" cuando el único error es la vocal larga o la っ.
   */
  function looseKey(kanaText) {
    var s = normalize(kanaText).replace(/っ/g, '');
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var prevVowel = out.length ? VOWEL_OF[out[out.length - 1]] : null;
      var isLong = (s[i] === 'う' && (prevVowel === 'お' || prevVowel === 'う')) ||
        (s[i] === 'い' && (prevVowel === 'い' || prevVowel === 'え')) ||
        (prevVowel && s[i] === prevVowel);
      if (isLong) continue;
      out += s[i];
    }
    return out;
  }

  /**
   * Pasa un romaji a una forma "canónica" para comparar lecturas:
   * minúsculas, sin espacios ni apóstrofos, macrones como vocal doble
   * (ō → oo), "ou" → "oo", "ei" → "ee" y el guion repite la vocal (ko-hi- → koohii).
   * Así "otōsan", "otoosan" y "otousan" quedan iguales.
   */
  function canonRomaji(text) {
    return String(text || '').toLowerCase()
      .replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ee').replace(/ō/g, 'oo')
      .replace(/([aeiou])-/g, '$1$1')
      .replace(/[\s'’\-]/g, '')
      .replace(/m(?=[pbm])/g, 'n') // Hepburn tradicional: tempura = tenpura, sampo = sanpo
      .replace(/ou/g, 'oo').replace(/ei/g, 'ee');
  }

  // Versión "floja": vocales y consonantes dobles se cuentan como una sola
  function looseRomaji(text) {
    return canonRomaji(text).replace(/([a-z])\1+/g, '$1').replace(/tch/g, 'ch');
  }

  /**
   * Compara lo que escribió (en romaji) con una palabra en kana.
   * Devuelve 'ok', 'casi' (solo falla una vocal larga o la っ) o 'no'.
   * Se acepta tanto la lectura (konnichiwa, hon o yomu, pātī) como la forma
   * de teclado (konnichiha, honwoyomu, pa-thi-).
   * @param {string} expectedRomaji  lectura correcta; si falta, se calcula
   */
  function checkReading(typedRomaji, targetKana, expectedRomaji) {
    var typed = String(typedRomaji || '').trim();
    if (!typed) return 'no';
    var expected = expectedRomaji || toHepburn(targetKana);
    if (canonRomaji(typed) === canonRomaji(expected)) return 'ok';
    var isKatakana = /[\u30A1-\u30FA]/.test(targetKana);
    var typedKana = toKana(typed, { final: true, katakana: isKatakana });
    if (normalize(typedKana) === normalize(targetKana)) return 'ok';
    if (looseRomaji(typed) === looseRomaji(expected) || looseKey(typedKana) === looseKey(targetKana)) return 'casi';
    return 'no';
  }

  /**
   * Conecta un <input> para que convierta a kana mientras se escribe.
   * Guardamos en una marca (dataset.nn) si la última ん vino de "nn", para
   * que al escribir después una vocal se lea como "n + vocal" (onna → おんな).
   */
  function bindInput(input, options) {
    options = options || {};
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('spellcheck', 'false');
    input.addEventListener('input', function (event) {
      if (event.isComposing) return; // si usa un teclado japonés real, no tocamos nada
      var value = input.value;
      var atEnd = input.selectionStart === value.length;
      if (input.dataset.nn === '1' && /[ンん][aeiouy]$/.test(value)) {
        value = value.slice(0, -1) + 'n' + value.slice(-1);
      }
      var converted = toKana(value, { katakana: !!options.katakana, final: false });
      input.dataset.nn = (/nn$/i.test(value)) ? '1' : '0';
      if (converted !== input.value) {
        input.value = converted;
        if (atEnd) input.setSelectionRange(converted.length, converted.length);
      }
    });
  }

  // Al enviar: convierte lo que quede (por ejemplo una n final).
  function finishInput(input, options) {
    options = options || {};
    input.value = toKana(input.value, { katakana: !!options.katakana, final: true });
    return input.value;
  }

  App.romaji = {
    toKana: toKana,
    toHepburn: toHepburn,
    toKatakana: toKatakana,
    toHiragana: toHiragana,
    normalize: normalize,
    looseKey: looseKey,
    checkReading: checkReading,
    canonRomaji: canonRomaji,
    bindInput: bindInput,
    finishInput: finishInput
  };
})(window.App = window.App || {});
