/*
 * pruebas.js — Pruebas automáticas.
 *
 * Funcionan en el navegador (abre pruebas/pruebas.html) y en Node
 * (node pruebas/ejecutar-node.js). Cada prueba es una función que lanza un
 * error si algo no es como esperamos.
 */
(function (App) {
  'use strict';

  var tests = [];
  function test(name, fn) { tests.push({ name: name, fn: fn }); }

  function eq(actual, expected, message) {
    if (actual !== expected) {
      throw new Error((message ? message + ': ' : '') + 'se esperaba «' + expected + '» y salió «' + actual + '»');
    }
  }
  function ok(condition, message) { if (!condition) throw new Error(message || 'condición falsa'); }

  // =====================================================================
  // 1. Convertidor de romaji
  // =====================================================================
  var K = function (s) { return App.romaji.toKana(s, { final: true }); };
  var KK = function (s) { return App.romaji.toKana(s, { final: true, katakana: true }); };

  test('romaji: vocales y sílabas simples', function () {
    eq(K('aiueo'), 'あいうえお');
    eq(K('kakikukeko'), 'かきくけこ');
    eq(K('neko'), 'ねこ');
    eq(K('sakura'), 'さくら');
  });
  test('romaji: formas Hepburn y de teclado', function () {
    eq(K('shi'), 'し'); eq(K('si'), 'し');
    eq(K('chi'), 'ち'); eq(K('ti'), 'ち');
    eq(K('tsu'), 'つ'); eq(K('tu'), 'つ');
    eq(K('fu'), 'ふ'); eq(K('hu'), 'ふ');
    eq(K('ji'), 'じ'); eq(K('zi'), 'じ');
    eq(K('wo'), 'を');
  });
  test('romaji: consonante doble (kitte, gakkou, matcha)', function () {
    eq(K('kitte'), 'きって');
    eq(K('gakkou'), 'がっこう');
    eq(K('zasshi'), 'ざっし');
    eq(K('matcha'), 'まっちゃ');
    eq(K('chotto'), 'ちょっと');
    eq(K('tte'), 'って');
  });
  test('romaji: la n (kon\'nichiwa, shinbun, nn)', function () {
    eq(K("kon'nichiwa"), 'こんにちわ');
    eq(K('konnichiwa'), 'こんにちわ');
    eq(K('konnichiha'), 'こんにちは');
    eq(K('shinbun'), 'しんぶん');
    eq(K('nn'), 'ん');
    eq(K('n'), 'ん');
    eq(K('onna'), 'おんな');
    eq(K('kanpai'), 'かんぱい');
    eq(K('hon'), 'ほん');
    eq(K("kin'en"), 'きんえん');
    eq(K('kinen'), 'きねん');
    eq(K("kin'youbi"), 'きんようび');
    eq(K('kinyoubi'), 'きにょうび');
  });
  test('romaji: la n mientras se escribe (sin terminar)', function () {
    eq(App.romaji.toKana('kon', { final: false }), 'こn');
    eq(App.romaji.toKana('konn', { final: false }), 'こん');
    eq(App.romaji.toKana('こnb', { final: false }), 'こんb');
    eq(App.romaji.toKana('k', { final: false }), 'k');
  });
  test('romaji: combinaciones (kyou, sha, jya)', function () {
    eq(K('kyou'), 'きょう');
    eq(K('sha'), 'しゃ'); eq(K('sya'), 'しゃ');
    eq(K('ja'), 'じゃ'); eq(K('jya'), 'じゃ'); eq(K('zya'), 'じゃ');
    eq(K('ryokou'), 'りょこう');
    eq(K('byouin'), 'びょういん');
    eq(K('biyouin'), 'びよういん');
  });
  test('romaji: kana pequeños y signos', function () {
    eq(K('xtu'), 'っ'); eq(K('ltsu'), 'っ'); eq(K('xya'), 'ゃ');
    eq(K('ko-hi-'), 'こーひー');
    eq(K('KA'), 'か');
  });
  test('romaji: katakana', function () {
    eq(KK('koronbia'), 'コロンビア');
    eq(KK('ko-hi-'), 'コーヒー');
    eq(KK('pa-thi-'), 'パーティー');
    eq(KK('fa'), 'ファ');
    eq(KK('who'), 'ウォ');
    eq(KK('sakka-'), 'サッカー');
  });
  test('romaji: kana → Hepburn', function () {
    var H = App.romaji.toHepburn;
    eq(H('きょう'), 'kyō');
    eq(H('がっこう'), 'gakkō');
    eq(H('コーヒー'), 'kōhī');
    eq(H('おばあさん'), 'obāsan');
    eq(H('せんせい'), 'sensei');
    eq(H('おにいさん'), 'oniisan');
    eq(H('きって'), 'kitte');
    eq(H('まっちゃ'), 'matcha');
    eq(H('きんえん'), "kin'en");
    eq(H('しんぶん'), 'shinbun');
    eq(H('ちょっと'), 'chotto');
    eq(H('パーティー'), 'pātī');
    eq(H('とおい'), 'tōi');
  });
  test('romaji: comparar lecturas (ok / casi / no)', function () {
    var C = App.romaji.checkReading;
    eq(C('arigatou', 'ありがとう'), 'ok');
    eq(C('arigato', 'ありがとう'), 'casi');
    eq(C('koohii', 'コーヒー'), 'ok');
    eq(C('ko-hi-', 'コーヒー'), 'ok');
    eq(C('kite', 'きって'), 'casi');
    eq(C('kitte', 'きって'), 'ok');
    eq(C('obasan', 'おばあさん'), 'casi');
    eq(C('inu', 'ねこ'), 'no');
    eq(C('', 'ねこ'), 'no');
    // La lectura que muestra la app también vale (partículas, macrones, extranjeros)
    eq(C('konnichiwa', 'こんにちは', 'konnichiwa'), 'ok');
    eq(C('konnichiha', 'こんにちは', 'konnichiwa'), 'ok');
    eq(C('hon o yomu', 'ほんをよむ', 'hon o yomu'), 'ok');
    eq(C('otoosan', 'おとうさん'), 'ok');
    eq(C('otōsan', 'おとうさん'), 'ok');
    eq(C('sensee', 'せんせい'), 'ok');
    eq(C('paatii', 'パーティー'), 'ok');
    eq(C('hanaji', 'はなぢ'), 'ok');
    eq(C('tsuzuku', 'つづく'), 'ok');
    eq(C('wokka', 'ウォッカ'), 'ok');
    eq(C('kyo', 'きょう'), 'casi');
    // Hepburn tradicional con «m» antes de p, b, m
    eq(C('tempura', 'てんぷら'), 'ok');
    eq(C('sampo', 'さんぽ'), 'ok');
    eq(C('shimbun', 'しんぶん'), 'ok');
  });

  // =====================================================================
  // 2. Motor de repaso espaciado
  // =====================================================================
  var D0 = '2026-01-05';
  var add = function (n) { return App.dates.addDays(D0, n); };

  test('srs: una tarjeta nueva acertada sube a la etapa 1 y vuelve mañana', function () {
    var c = App.srs.review(null, true, D0);
    eq(c.stage, 1); eq(c.due, add(1)); eq(c.correctDays.length, 1);
  });
  test('srs: acertar otra vez el mismo día no sube de etapa', function () {
    var c = App.srs.review(null, true, D0);
    c = App.srs.review(c, true, D0);
    c = App.srs.review(c, true, D0);
    eq(c.stage, 1); eq(c.due, add(1)); eq(c.correctDays.length, 1);
  });
  test('srs: fallar baja una etapa (mínimo 0) y vuelve hoy', function () {
    var c = { stage: 4, due: D0, correctDays: [], reps: 0, lapses: 0, addedAt: D0, lastSeen: null, masteredAt: null };
    c = App.srs.review(c, false, D0);
    eq(c.stage, 3); eq(c.due, D0); eq(c.lapses, 1);
    c = App.srs.review(App.srs.newCard(D0), false, D0);
    eq(c.stage, 0);
  });
  test('srs: intervalos crecientes 1, 3, 7 días', function () {
    var c = App.srs.review(null, true, D0);          // etapa 1 → +1
    c = App.srs.review(c, true, add(1));              // etapa 2 → +3
    eq(c.due, add(4));
    c = App.srs.review(c, true, add(4));              // etapa 3 → +7
    eq(c.stage, 3); eq(c.due, add(11));
  });
  test('srs: dominado solo tras acertar en 3 días distintos', function () {
    var c = App.srs.review(null, true, D0);
    ok(!App.srs.isMastered(c), 'no debería estar dominado el día 1');
    c = App.srs.review(c, true, add(1));
    ok(!App.srs.isMastered(c), 'no debería estar dominado el día 2');
    c = App.srs.review(c, true, add(4));
    ok(App.srs.isMastered(c), 'debería estar dominado tras 3 días distintos');
    eq(c.masteredAt, add(4));
  });
  test('srs: practicar antes de tiempo no adelanta la etapa', function () {
    var c = App.srs.review(null, true, D0); // vuelve mañana
    c = App.srs.review(c, true, D0);
    eq(c.stage, 1);
    var c2 = App.srs.review(App.srs.review(null, true, D0), true, add(1)); // etapa 2, vuelve el día 4
    c2 = App.srs.review(c2, true, add(2)); // antes de tiempo
    eq(c2.stage, 2); eq(c2.due, add(4));
    eq(c2.correctDays.length, 3, 'el acierto sí se anota');
  });
  test('srs: lo dominado no se pierde con un fallo', function () {
    var c = App.srs.review(null, true, D0);
    c = App.srs.review(c, true, add(1));
    c = App.srs.review(c, true, add(4));
    c = App.srs.review(c, false, add(11));
    ok(App.srs.isMastered(c));
    eq(c.due, add(11));
  });
  test('srs: lista de pendientes ordenada (más atrasadas primero)', function () {
    var cards = {
      'kana:a': { stage: 2, due: add(-1) },
      'kana:b': { stage: 1, due: add(-3) },
      'kana:c': { stage: 1, due: add(5) },
      'vocab:x': { stage: 0, due: add(0) }
    };
    var due = App.srs.dueIds(cards, D0, 'kana:');
    eq(due.join(','), 'kana:b,kana:a');
    eq(App.srs.dueIds(cards, D0).length, 3);
  });
  test('srs: marcar como conocido (prueba inicial) vuelve mañana', function () {
    var c = App.srs.markKnown(null, D0);
    eq(c.stage, 1); eq(c.due, add(1)); eq(c.correctDays[0], D0);
  });

  // =====================================================================
  // 3. Validación de los datos
  // =====================================================================
  var EXPECTED = {
    hiragana: {
      basico: 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん',
      tenten: 'がぎぐげござじずぜぞだぢづでどばびぶべぼ',
      maru: 'ぱぴぷぺぽ',
      combinacion: ['きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ', 'にゃ', 'にゅ', 'にょ', 'ひゃ', 'ひゅ', 'ひょ',
        'みゃ', 'みゅ', 'みょ', 'りゃ', 'りゅ', 'りょ', 'ぎゃ', 'ぎゅ', 'ぎょ', 'じゃ', 'じゅ', 'じょ', 'びゃ', 'びゅ', 'びょ', 'ぴゃ', 'ぴゅ', 'ぴょ']
    }
  };
  EXPECTED.katakana = {
    basico: App.romaji.toKatakana(EXPECTED.hiragana.basico),
    tenten: App.romaji.toKatakana(EXPECTED.hiragana.tenten),
    maru: App.romaji.toKatakana(EXPECTED.hiragana.maru),
    combinacion: EXPECTED.hiragana.combinacion.map(App.romaji.toKatakana),
    extranjero: ['ティ', 'ディ', 'トゥ', 'ドゥ', 'デュ', 'ファ', 'フィ', 'フェ', 'フォ', 'ウィ', 'ウェ', 'ウォ', 'シェ', 'ジェ', 'チェ', 'ツァ']
  };

  ['hiragana', 'katakana'].forEach(function (script) {
    test('datos: ' + script + ' tiene todos los caracteres esperados, sin sobrantes', function () {
      Object.keys(EXPECTED[script]).forEach(function (group) {
        var expected = EXPECTED[script][group];
        expected = typeof expected === 'string' ? expected.split('') : expected;
        var actual = App.kana.list({ script: script, group: group }).map(function (i) { return i.kana; });
        eq(actual.length, expected.length, script + '/' + group + ' cantidad');
        expected.forEach(function (k) { ok(actual.indexOf(k) !== -1, 'falta ' + k + ' en ' + group); });
      });
      var total = App.kana.list({ script: script }).length;
      var expectedTotal = Object.keys(EXPECTED[script]).reduce(function (s, g) { return s + EXPECTED[script][g].length; }, 0);
      eq(total, expectedTotal, 'total de ' + script);
    });

    test('datos: ' + script + ' sin caracteres repetidos', function () {
      var seen = {};
      (App.data[script]).forEach(function (item) {
        ok(!seen[item.kana], 'repetido: ' + item.kana);
        seen[item.kana] = true;
      });
    });

    test('datos: ' + script + ' romaji correcto (Hepburn) y tecleable', function () {
      App.kana.list({ script: script }).forEach(function (item) {
        eq(App.romaji.toHepburn(item.kana), item.romaji, 'romaji de ' + item.kana);
        var typed = App.romaji.toKana(item.typing || item.romaji, { final: true, katakana: script === 'katakana' });
        eq(typed, item.kana, 'al teclear ' + (item.typing || item.romaji));
        ok(/^[a-z']+$/.test(item.romaji), 'romaji con caracteres raros en ' + item.kana);
      });
    });

    test('datos: ' + script + ' básicos con truco, ejemplo y trazos', function () {
      App.kana.list({ script: script, group: 'basico' }).forEach(function (item) {
        ok(item.mnemonic && item.mnemonic.length > 10, 'falta truco en ' + item.kana);
        if (item.kana !== 'ヲ') ok(item.example && item.example.word && item.example.meaning, 'falta ejemplo en ' + item.kana);
      });
      App.kana.list({ script: script }).forEach(function (item) {
        Array.from(item.kana).forEach(function (ch) {
          ok(App.data.strokes[ch] && App.data.strokes[ch].s.length > 0, 'faltan trazos de ' + ch);
          eq(App.data.strokes[ch].s.length, App.data.strokes[ch].n.length, 'números de trazo de ' + ch);
        });
      });
    });

    test('datos: ' + script + ' las palabras de ejemplo contienen su carácter', function () {
      App.kana.list({ script: script }).forEach(function (item) {
        if (!item.example) return;
        ok(item.example.word.indexOf(item.kana) !== -1, item.example.word + ' no contiene ' + item.kana);
      });
    });
  });

  test('ejercicios: sin opciones repetidas ni que suenen igual', function () {
    App.kana.list().forEach(function (item) {
      var opts = App.kana.similarTo(item.kana, 6);
      ok(opts.indexOf(item.kana) === -1, 'el propio carácter entre los distractores de ' + item.kana);
      opts.forEach(function (o, i) {
        ok(opts.indexOf(o) === i, 'opción repetida para ' + item.kana);
        ok(App.kana.get(o).romaji !== item.romaji, item.kana + ' y ' + o + ' suenan igual');
      });
    });
  });

  test('datos: grupos de confusiones usan caracteres que existen', function () {
    App.data.hiraganaConfusions.concat(App.data.katakanaConfusions).forEach(function (g) {
      ok(g.chars.length >= 2, 'grupo con menos de 2');
      g.chars.forEach(function (c) { ok(App.kana.get(c), 'no existe ' + c); });
      ok(g.explain.length > 20, 'explicación corta');
    });
  });

  test('datos: módulos y lecciones bien conectados', function () {
    var ids = {};
    App.data.modules.forEach(function (m) {
      ok(!ids[m.id], 'módulo repetido ' + m.id); ids[m.id] = true;
      if (m.soon) return;
      if (m.requires) ok(App.path.moduleById(m.requires), m.id + ' requiere un módulo que no existe');
      m.lessons.forEach(function (lid) {
        var l = App.data.lessons[lid];
        ok(l, 'falta la lección ' + lid);
        eq(l.module, m.id, 'módulo de ' + lid);
        (l.items || []).forEach(function (k) {
          var item = App.kana.get(k);
          ok(item, lid + ': no existe ' + k);
          eq(item.script, l.script, lid + ': ' + k + ' es de otro sistema');
        });
        (l.quiz || []).forEach(function (q) {
          ok(q.answer >= 0 && q.answer < q.options.length, lid + ': respuesta fuera de rango');
        });
      });
    });
    // Toda lección pertenece a algún módulo
    Object.keys(App.data.lessons).forEach(function (lid) {
      var inModule = App.data.modules.some(function (m) { return m.lessons && m.lessons.indexOf(lid) !== -1; });
      ok(inModule, 'la lección ' + lid + ' no está en ningún módulo');
    });
  });

  test('datos: cada kana se enseña en exactamente una lección', function () {
    var count = {};
    Object.keys(App.data.lessons).forEach(function (lid) {
      (App.data.lessons[lid].items || []).forEach(function (k) { count[k] = (count[k] || 0) + 1; });
    });
    App.kana.list().forEach(function (item) { eq(count[item.kana], 1, 'veces que se enseña ' + item.kana); });
  });

  test('datos: palabras solo en kana, sin repetidas y con significado', function () {
    var seen = {};
    App.data.words.forEach(function (w) {
      ok(!seen[w.word], 'palabra repetida: ' + w.word); seen[w.word] = true;
      ok(/^[ぁ-ゖァ-ヺー]+$/.test(w.word), 'caracteres raros en ' + w.word);
      ok(w.meaning && w.meaning.length > 1, 'falta significado de ' + w.word);
    });
    ok(App.kana.allWords().length > 150, 'pocas palabras');
  });

  test('datos: sellos con identificador único y condición válida', function () {
    var seen = {};
    App.data.stamps.forEach(function (s) {
      ok(!seen[s.id], 'sello repetido ' + s.id); seen[s.id] = true;
      var w = s.when;
      if (w.type === 'lesson') ok(App.data.lessons[w.id], s.id + ': lección inexistente ' + w.id);
      else if (w.type === 'module') ok(App.path.moduleById(w.id), s.id + ': módulo inexistente');
      else ok(['days', 'hours', 'mastered', 'goals', 'reviews', 'paper', 'plans', 'dojoSesiones', 'dojoEjercicios', 'dojoTemas',
        'palabras', 'palabrasDominadas', 'dialogos', 'shadowing'].indexOf(w.type) !== -1 && w.n > 0, s.id + ': condición rara');
    });
  });

  // =====================================================================
  // 4. Guardado e importación
  // =====================================================================
  test('progreso: datos basura se convierten en un estado válido', function () {
    var s = App.progress.sanitize({ settings: { dailyMinutes: 'mucho', theme: '<script>' }, cards: { 'kana:あ': { stage: 99, due: 'ayer' }, '<img>': {} }, days: { 'no-fecha': {} } });
    eq(s.settings.dailyMinutes, 90);
    eq(s.settings.theme, 'auto');
    eq(s.cards['kana:あ'].stage, App.srs.MAX_STAGE);
    ok(App.dates.isValidKey(s.cards['kana:あ'].due));
    ok(!s.cards['<img>'], 'identificador peligroso aceptado');
    eq(Object.keys(s.days).length, 0);
    eq(App.progress.sanitize(null).settings.dailyMinutes, 90);
  });
  test('progreso: importar rechaza archivos ajenos o dañados', function () {
    ok(!App.progress.parseImport('esto no es json').ok);
    ok(!App.progress.parseImport('{"app":"otra-app","data":{}}').ok);
    ok(!App.progress.parseImport('[1,2,3]').ok);
    ok(!App.progress.parseImport(JSON.stringify({ app: window.APP_CONFIG.exportId, formatVersion: 999, data: {} })).ok);
  });
  test('progreso: exportar e importar devuelve lo mismo', function () {
    var original = App.progress.defaults();
    original.cards['kana:か'] = App.srs.review(null, true, D0);
    original.days[D0] = { min: 30, ans: 10, ok: 9 };
    original.stamps['primer-paso'] = D0;
    var text = JSON.stringify({ app: window.APP_CONFIG.exportId, formatVersion: window.APP_CONFIG.dataVersion, data: original });
    var result = App.progress.parseImport(text);
    ok(result.ok, result.error);
    eq(result.state.cards['kana:か'].stage, 1);
    eq(result.state.days[D0].min, 30);
    eq(result.summary.daysStudied, 1);
    eq(result.summary.stamps, 1);
  });


  // =====================================================================
  // 5. Migración del progreso (formato 1 → 2 → 3) — ¡no perder nada!
  // =====================================================================
  // Comparación profunda que no depende del orden de las claves
  function deepEq(a, b, path) {
    path = path || 'raíz';
    if (a === b) return;
    if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') {
      throw new Error(path + ': se esperaba ' + JSON.stringify(b) + ' y salió ' + JSON.stringify(a));
    }
    if (Array.isArray(a) !== Array.isArray(b)) throw new Error(path + ': uno es lista y el otro no');
    var ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
    if (ka.join(',') !== kb.join(',')) throw new Error(path + ': claves distintas [' + ka.join(',') + '] vs [' + kb.join(',') + ']');
    ka.forEach(function (k) { deepEq(a[k], b[k], path + '.' + k); });
  }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }

  // Almacén de mentira: así las pruebas NUNCA tocan el progreso real
  function fakeStorage(initial) {
    var data = {};
    Object.keys(initial || {}).forEach(function (k) { data[k] = initial[k]; });
    return {
      data: data,
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
      setItem: function (k, v) { data[k] = String(v); },
      removeItem: function (k) { delete data[k]; }
    };
  }
  function withStorage(fake, fn) {
    App.progress.useStorage(fake);
    App.progress._resetBlock();
    try { fn(); } finally { App.progress.useStorage(null); App.progress._resetBlock(); }
  }
  var KEY = window.APP_CONFIG.storageKey;
  var V1 = App.testFixtures.progressV1;
  var V1_SECTIONS = ['createdAt', 'settings', 'cards', 'lessons', 'days', 'goals', 'stamps', 'plan', 'counters', 'placement'];
  var CURRENT = window.APP_CONFIG.dataVersion;
  // Lo que añadieron los formatos 3 (app 1.2.0) y 4 (app 1.3.0). Para comparar
  // con progresos viejos, se quita de una COPIA y se compara el resto, que
  // debe ser idéntico. (withoutV3 quita lo del 3 y lo del 4; withoutV4, solo lo del 4.)
  var NEW_IN_3 = { settings: ['dailyGoalOn', 'reviewCard'], top: ['dailyGoalDays'] };
  var NEW_IN_4 = { settings: ['furigana', 'newWordsGoal'], counters: ['shadow'], top: ['dialogs'] };
  function withoutV4(state) {
    var c = copy(state);
    NEW_IN_4.settings.forEach(function (k) { if (c.settings) delete c.settings[k]; });
    NEW_IN_4.counters.forEach(function (k) { if (c.counters) delete c.counters[k]; });
    NEW_IN_4.top.forEach(function (k) { delete c[k]; });
    return c;
  }
  function withoutV3(state) {
    var c = withoutV4(state);
    NEW_IN_3.settings.forEach(function (k) { if (c.settings) delete c.settings[k]; });
    NEW_IN_3.top.forEach(function (k) { delete c[k]; });
    return c;
  }

  test('migración: el formato actual es el 4', function () {
    eq(CURRENT, 4);
    var d = App.progress.defaults();
    eq(d.formatVersion, 4);
    eq(d.settings.furigana, 'siempre', 'furigana siempre');
    eq(d.settings.newWordsGoal, 0, 'sin meta de palabras nuevas');
    eq(d.counters.shadow, 0);
    deepEq(d.dialogs, {});
    deepEq(d.dojo, App.progress.emptyDojo());
    eq(d.settings.dailyGoalOn, true, 'meta diaria activada');
    eq(d.settings.dailyMinutes, 90, '90 minutos por defecto');
    eq(d.settings.reviewCard, true, 'tarjeta de repaso visible');
    deepEq(d.dailyGoalDays, []);
  });
  test('migración: el progreso de ejemplo (formato 1) se conserva intacto', function () {
    var migrated = App.progress.sanitize(App.progress.migrate(copy(V1.data)));
    eq(migrated.formatVersion, CURRENT, 'versión');
    var old = withoutV3(migrated);
    V1_SECTIONS.forEach(function (k) { deepEq(old[k], V1.data[k], k); });
    deepEq(migrated.dojo, App.progress.emptyDojo(), 'dojo');
    eq(migrated.settings.dailyGoalOn, true);
    eq(migrated.settings.reviewCard, true);
    eq(migrated.settings.dailyMinutes, V1.data.settings.dailyMinutes, 'su tiempo diario pasa a ser su meta');
    deepEq(migrated.dailyGoalDays, [], 'su plan de ese día no estaba completo');
    // Y no aparece nada inventado
    eq(Object.keys(migrated).sort().join(','), V1_SECTIONS.concat(['formatVersion', 'dojo', 'dailyGoalDays', 'dialogs']).sort().join(','));
  });
  test('migración: se conservan los resúmenes (dominados, días, sellos, horas)', function () {
    var before = App.progress.summary(App.progress.sanitize(copy(V1.data)));
    var after = App.progress.summary(App.progress.sanitize(App.progress.migrate(copy(V1.data))));
    ['daysStudied', 'lastDay', 'hours', 'minutes', 'mastered', 'learned', 'lessons', 'stamps'].forEach(function (k) {
      eq(after[k], before[k], k);
    });
    eq(after.mastered, 2); eq(after.lessons, 3); eq(after.stamps, 4); eq(after.daysStudied, 3);
  });
  test('migración: un archivo exportado con la versión anterior se puede importar', function () {
    var result = App.progress.parseImport(JSON.stringify(V1));
    ok(result.ok, result.error);
    V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(result.state)[k], V1.data[k], k); });
    eq(result.state.formatVersion, CURRENT);
    eq(result.summary.dojo, 0);
    eq(result.exportedAt, '2026-12-01');
  });
  test('migración: un archivo viejo sin formatVersion también se importa', function () {
    var old = copy(V1);
    delete old.formatVersion;
    delete old.data.formatVersion;
    var result = App.progress.parseImport(JSON.stringify(old));
    ok(result.ok, result.error);
    deepEq(result.state.cards, V1.data.cards, 'cards');
  });
  test('migración: al abrir la app se migra lo guardado y se deja una copia del original', function () {
    var original = JSON.stringify(V1.data);
    var fake = fakeStorage({});
    fake.data[KEY] = original;
    withStorage(fake, function () {
      var s = App.progress.load();
      V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(s)[k], V1.data[k], k); });
      eq(s.formatVersion, CURRENT);
      eq(fake.getItem(App.progress.backupKey('v1')), original, 'copia del original');
      App.progress.save();
      var stored = JSON.parse(fake.getItem(KEY));
      eq(stored.formatVersion, CURRENT, 'guardado con el formato nuevo');
      V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(stored)[k], V1.data[k], 'guardado.' + k); });
      // Al volver a abrir: ya está en el formato nuevo, la copia sigue igual
      var again = App.progress.load();
      V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(again)[k], V1.data[k], 'otra vez.' + k); });
      eq(fake.getItem(App.progress.backupKey('v1')), original, 'la copia no cambia');
    });
  });
  function backupsOf(fake, prefix) {
    return Object.keys(fake.data).filter(function (k) { return k.indexOf(App.progress.backupKey(prefix)) === 0; })
      .map(function (k) { return fake.data[k]; });
  }
  test('migración: un guardado dañado no se borra: queda una copia aparte (y no pisa copias anteriores)', function () {
    var fake = fakeStorage({});
    fake.data[KEY] = '{"cards": {roto';
    fake.data[App.progress.backupKey('danado-1')] = 'copia de otra vez';
    withStorage(fake, function () {
      var s = App.progress.load();
      eq(Object.keys(s.cards).length, 0);
      var copies = backupsOf(fake, 'danado-');
      ok(copies.indexOf('{"cards": {roto') !== -1, 'falta la copia nueva');
      ok(copies.indexOf('copia de otra vez') !== -1, 'se pisó la copia anterior');
    });
  });
  test('migración: si no se puede hacer la copia, no se guarda encima', function () {
    var fake = fakeStorage({});
    var original = JSON.stringify(V1.data);
    fake.data[KEY] = original;
    var realSet = fake.setItem;
    fake.setItem = function (k, v) { if (k.indexOf(':respaldo-') !== -1) throw new Error('lleno'); realSet(k, v); };
    withStorage(fake, function () {
      App.progress.load();
      eq(App.progress.saveBlocked, 'sin-copia');
      App.progress.recordActivity(true);
      eq(fake.getItem(KEY), original, 'lo guardado no debe cambiar');
    });
    // Lo mismo con un guardado dañado
    var fake2 = fakeStorage({});
    fake2.data[KEY] = '{roto';
    fake2.setItem = function (k, v) { if (k.indexOf(':respaldo-') !== -1) throw new Error('lleno'); fake2.data[k] = v; };
    withStorage(fake2, function () {
      App.progress.load();
      App.progress.save();
      eq(fake2.getItem(KEY), '{roto', 'no se pisa el guardado dañado sin copia');
    });
  });
  test('migración: un progreso de una versión más nueva no se recorta', function () {
    var fake = fakeStorage({});
    var future = copy(V1.data);
    future.formatVersion = CURRENT + 1; future.vocab = { 'ねこ': 1 };
    fake.data[KEY] = JSON.stringify(future);
    withStorage(fake, function () {
      App.progress.load();
      eq(App.progress.saveBlocked, 'version-nueva');
      App.progress.recordActivity(true);
      deepEq(JSON.parse(fake.getItem(KEY)), future, 'se conserva tal cual');
    });
  });
  test('importar: lo que había queda en una copia (también el Dōjō)', function () {
    var fake = fakeStorage({});
    withStorage(fake, function () {
      var s = App.progress.defaults();
      s.dojo.answered = 9; s.dojo.correct = 4;
      App.progress.replaceState(s);
      var result = App.progress.parseImport(JSON.stringify(V1));
      App.progress.replaceState(result.state);
      var copies = backupsOf(fake, 'antes-de-importar-');
      var saved = JSON.parse(copies[copies.length - 1]);
      eq(saved.dojo.answered, 9, 'el Dōjō de antes quedó en la copia');
      deepEq(App.progress.state.cards, V1.data.cards, 'se importó');
    });
  });
  test('otra pestaña con la versión 1.0 no borra el Dōjō', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.sanitize(App.progress.migrate(copy(V1.data)));
      s.dojo.answered = 5; s.dojo.correct = 3;
      App.progress.replaceState(s);
      var oldTab = copy(V1.data);
      oldTab.days['2026-12-02'] = { min: 3, ans: 2, ok: 2 };
      ok(App.progress.externalChange(JSON.stringify(oldTab)));
      eq(App.progress.state.dojo.answered, 5, 'Dōjō conservado');
      eq(App.progress.state.days['2026-12-02'].ans, 2, 'lo nuevo de la otra pestaña también');
    });
  });
  test('migración: el formato actual se carga igual (no se migra dos veces)', function () {
    var v3 = App.progress.sanitize(App.progress.migrate(copy(V1.data)));
    v3.dojo.answered = 7; v3.dojo.correct = 5; v3.dojo.sessions = 1;
    v3.dojo.topics['hira-confusos'] = { ans: 7, ok: 5, first: '2026-12-02', last: '2026-12-02', days: { '2026-12-02': [7, 5] } };
    v3.settings.dailyGoalOn = false; v3.settings.reviewCard = false; v3.dailyGoalDays = ['2026-11-20', '2026-12-01'];
    var again = App.progress.sanitize(App.progress.migrate(copy(v3)));
    deepEq(again, v3);
  });
  test('exportar e importar incluye las estadísticas del Dōjō', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.sanitize(App.progress.migrate(copy(V1.data)));
      s.dojo = { answered: 12, correct: 9, sessions: 2, amount: 20,
        topics: { 'tsu-largas': { ans: 12, ok: 9, first: '2026-12-01', last: '2026-12-02', days: { '2026-12-01': [5, 3], '2026-12-02': [7, 6] } } } };
      App.progress.replaceState(s);
      var text = App.progress.exportText();
      var parsed = JSON.parse(text);
      eq(parsed.formatVersion, CURRENT);
      var result = App.progress.parseImport(text);
      ok(result.ok, result.error);
      deepEq(result.state.dojo, s.dojo, 'dojo');
      V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(result.state)[k], V1.data[k], k); });
      eq(result.summary.dojo, 12);
    });
  });
  test('progreso: datos raros del Dōjō se corrigen sin romper nada', function () {
    var s = App.progress.sanitize({ dojo: { answered: -3, correct: 99, amount: 7, sessions: 'x',
      topics: { '<b>': { ans: 1 }, 'ok-id': { ans: 2, ok: 5, days: { 'ayer': [1, 1], '2026-12-02': [3, 9], '2026-12-03': 'x' } } } } });
    eq(s.dojo.answered, 0); eq(s.dojo.correct, 0); eq(s.dojo.amount, 10); eq(s.dojo.sessions, 0);
    ok(!s.dojo.topics['<b>'], 'identificador peligroso aceptado');
    eq(s.dojo.topics['ok-id'].ok, 2, 'aciertos no pueden superar respuestas');
    eq(Object.keys(s.dojo.topics['ok-id'].days).join(','), '2026-12-02');
    eq(s.dojo.topics['ok-id'].days['2026-12-02'][1], 3);
  });

  // =====================================================================
  // 6. Motor de ejercicios (genérico)
  // =====================================================================
  var E = App.engine;
  function fin(ex) { return E.finalize(ex, 'prueba'); }

  test('motor: reconocer (escribir o elegir la lectura)', function () {
    eq(E.check.reconocer({ show: 'し', reading: 'shi' }, 'shi'), 'ok');
    eq(E.check.reconocer({ show: 'し', reading: 'shi' }, 'si'), 'ok', 'forma de teclado');
    eq(E.check.reconocer({ show: 'ティ', reading: 'ti' }, 'thi'), 'ok', 'se acepta lo que se teclea');
    eq(E.check.reconocer({ show: 'し', reading: 'shi' }, 'chi'), 'no');
    eq(E.check.reconocer({ show: 'おばあさん', reading: 'obāsan' }, 'obaasan'), 'ok');
    eq(E.check.reconocer({ show: 'おばあさん', reading: 'obāsan' }, 'obasan'), 'casi');
    eq(E.check.reconocer({ show: 'コーヒーと ケーキ', reading: 'kōhī to kēki' }, 'koohii to keeki'), 'ok');
    eq(E.check.reconocer({ show: 'ぬ', reading: 'nu', options: ['nu', 'me'], answer: 'nu' }, 'me'), 'no');
  });
  test('motor: elegir, oído, completar y encontrar el error', function () {
    ok(E.check.elegir({ answer: 'ぬ' }, 'ぬ')); ok(!E.check.elegir({ answer: 'ぬ' }, 'め'));
    ok(E.check.oido({ answer: 1 }, 1)); ok(!E.check.oido({ answer: 1 }, 0));
    ok(E.check.completar({ answer: 'は' }, 'は')); ok(!E.check.completar({ answer: 'は' }, 'わ'));
    var err = { pieces: ['い', 'め'], wrong: 1, fix: 'ぬ' };
    ok(E.check.error(err, 1)); ok(!E.check.error(err, 0));
    eq(E.errorFixed(err), 'いぬ');
  });
  test('motor: ordenar bloques (también con bloques repetidos)', function () {
    var ex = { blocks: ['き', 'ょ', 'う'] };
    ok(E.check.ordenar(ex, ['き', 'ょ', 'う']));
    ok(!E.check.ordenar(ex, ['ょ', 'き', 'う']));
    ok(E.check.ordenar({ blocks: ['こ', 'こ'] }, ['こ', 'こ']));
    ok(E.check.ordenar({ blocks: ['わたし', 'の', 'カメラ'] }, ['わたし', 'の', 'カメラ']));
  });
  test('motor: dictado acepta, avisa «casi» y rechaza', function () {
    var ex = { word: 'きって' };
    eq(E.check.dictado(ex, 'きって'), 'ok');
    eq(E.check.dictado(ex, 'きて'), 'casi');
    eq(E.check.dictado(ex, 'ねこ'), 'no');
    eq(E.check.dictado({ word: 'コーヒー' }, 'コーヒー'), 'ok');
  });
  test('motor: finalize completa explicación, lo que hay que saber y la clave', function () {
    var ex = fin({ type: 'reconocer', show: 'きって', reading: 'kitte' });
    ok(ex.explain.indexOf('pausa') !== -1, 'la explicación desglosa la っ: ' + ex.explain);
    eq(ex.needs.join(','), 'きって');
    ok(ex.key && ex.topic === 'prueba');
    var o = fin({ type: 'oido', options: [{ jp: 'きて', meaning: 'ven' }, { jp: 'きって', meaning: 'estampilla' }], answer: 0, explain: 'x' });
    eq(o.options[1].romaji, 'kitte');
  });
  test('motor: validate detecta ejercicios mal hechos', function () {
    function bad(ex, why) { ok(E.validate(fin(ex)).length > 0, 'debería fallar: ' + why); }
    function good(ex) { var p = E.validate(fin(ex)); ok(!p.length, p.join('; ')); }
    good({ type: 'elegir', prompt: '¿?', options: ['ぬ', 'め'], answer: 'ぬ', explain: 'ぬ termina con un lazo; め no.' });
    bad({ type: 'elegir', prompt: '¿?', options: ['ぬ', 'め'], answer: 'ね', explain: 'x' }, 'respuesta fuera de las opciones');
    bad({ type: 'elegir', prompt: '¿?', options: ['ぬ', 'ぬ'], answer: 'ぬ', explain: 'x' }, 'opciones repetidas');
    bad({ type: 'elegir', prompt: '¿?', options: ['ぬ', 'め'], answer: 'ぬ' }, 'sin explicación');
    bad({ type: 'completar', text: '＿＿', options: ['は', 'わ'], answer: 'は', explain: 'x' }, 'dos huecos');
    bad({ type: 'oido', options: [{ jp: 'じ', meaning: 'a' }, { jp: 'ぢ', meaning: 'b' }], answer: 0, explain: 'x' }, 'suenan igual');
    bad({ type: 'error', pieces: ['い', 'ぬ'], wrong: 1, fix: 'ぬ', explain: 'x' }, 'fix igual a la pieza');
    bad({ type: 'ordenar', blocks: ['あ'], explain: 'x' }, 'un solo bloque');
    bad({ type: 'reconocer', show: 'ねこ', reading: 'inu' }, 'lectura que no corresponde');
    bad({ type: 'inventado' }, 'tipo desconocido');
  });
  test('motor: marca de frases ([は]) se lee bien', function () {
    var p = E.parseMarked('わたし[は] がくせいです。');
    eq(p.plain, 'わたしは がくせいです。'); eq(p.index, 3); eq(p.char, 'は');
    ok(!E.parseMarked('[は][は]'), 'dos marcas'); ok(!E.parseMarked('はは'), 'sin marca');
  });
  test('motor: solo salen ejercicios con lo que ya conoce', function () {
    var knownSet = { 'あ': true, 'お': true, 'い': true };
    var topic = App.dojo.topicById('hira-confusos');
    var list = E.build(topic, function (t) { return !!knownSet[t]; });
    ok(list.length > 0, 'debería haber algo con あ/お');
    list.forEach(function (ex) {
      ex.needs.forEach(function (w) {
        App.kana.tokens(w).forEach(function (t) { ok(knownSet[t] || !/[ぁ-ゖァ-ヺー]/.test(t), ex.key + ' usa ' + t); });
      });
    });
    eq(E.build(topic, function () { return false; }).length, 0, 'sin nada aprendido no hay ejercicios');
  });
  test('motor: pick elige la cantidad pedida, variada y sin repetir', function () {
    var pool = E.build(App.dojo.topicById('hira-confusos'));
    var ten = E.pick(pool, 10);
    eq(ten.length, 10);
    var keys = ten.map(function (e) { return e.key; });
    keys.forEach(function (k, i) { eq(keys.indexOf(k), i, 'repetido ' + k); });
    var types = {}; ten.forEach(function (e) { types[e.type] = true; });
    ok(Object.keys(types).length >= 4, 'poca variedad: ' + Object.keys(types).join(','));
    for (var i = 1; i < ten.length; i++) ok(ten[i].type !== ten[i - 1].type, 'dos ' + ten[i].type + ' seguidos');
    // Evita los ya vistos
    var avoid = {}; keys.forEach(function (k) { avoid[k] = true; });
    E.pick(pool, 10, avoid).forEach(function (e) { ok(!avoid[e.key], 'repitió uno ya visto'); });
    // Con pocos ejercicios, repite hasta completar (no se queda corto)
    eq(E.pick(pool.slice(0, 3), 10).length, 10);
    eq(E.pick([], 10).length, 0);
  });

  // =====================================================================
  // 7. Datos de los temas del Dōjō
  // =====================================================================
  test('dōjō: existen los temas (al menos 10 de la Fase 1 y 5 de la Fase 2), con id único', function () {
    var ids = App.data.dojoTopics.map(function (t) { return t.id; });
    ok(ids.length >= 15, 'faltan temas');
    ids.forEach(function (id, i) { eq(ids.indexOf(id), i, 'repetido ' + id); });
  });
  App.data.dojoTopics.forEach(function (topic) {
    test('dōjō: tema «' + topic.id + '» bien formado (ficha, desbloqueo, ejercicios)', function () {
      var p = E.validateTopic(topic);
      ok(!p.length, p.slice(0, 6).join(' | '));
      ok(E.build(topic).length >= 10, 'muy pocos ejercicios con todo aprendido');
    });
  });
  test('dōjō: todos los pares mínimos son del tipo correcto y suenan distinto', function () {
    var expected = { 'tsu-largas': 'tsu-largas', 'tenten-maru': 'tenten', 'combinaciones': 'pequenas' };
    var count = 0;
    App.data.dojoTopics.forEach(function (t) {
      ((t.content && t.content.pairs) || []).forEach(function (pr) {
        count++;
        eq(E.minimalPairKind(pr.a.jp, pr.b.jp), expected[t.id], pr.a.jp + '/' + pr.b.jp);
        ok(pr.a.meaning !== pr.b.meaning, pr.a.jp + '/' + pr.b.jp + ': mismo significado');
      });
    });
    ok(count >= 15, 'pocos pares mínimos');
    eq(E.minimalPairKind('きて', 'きって'), 'tsu-largas');
    eq(E.minimalPairKind('ここ', 'こうこう'), 'tsu-largas');
    eq(E.minimalPairKind('かき', 'かぎ'), 'tenten');
    eq(E.minimalPairKind('びょういん', 'びよういん'), 'pequenas');
    eq(E.minimalPairKind('ねこ', 'いぬ'), null);
  });
  test('dōjō: frases con は, へ y を — de cada caso hay varias', function () {
    var s = App.dojo.topicById('ha-he-wo').content.sentences;
    var count = {};
    s.forEach(function (x) { var p = E.parseMarked(x.text); var k = p.char + x.reading; count[k] = (count[k] || 0) + 1; });
    ok(count['はwa'] >= 3, 'は = wa'); ok(count['はha'] >= 3, 'は = ha');
    ok(count['へe'] >= 3, 'へ = e'); ok(count['へhe'] >= 2, 'へ = he'); ok(count['をo'] >= 3, 'を = o');
    ok(!count['をwo'], 'を nunca se lee wo');
  });
  test('dōjō: opciones de un solo kana nunca suenan igual (20 generaciones al azar)', function () {
    for (var round = 0; round < 20; round++) App.data.dojoTopics.forEach(function (t) {
      E.build(t).forEach(function (ex) {
        if (!ex.options || ex.type === 'oido') return;
        // En «completar» de は/へ/を se pregunta cómo se ESCRIBE (を u お): ahí
        // que suenen igual es justamente el punto.
        if (t.id === 'ha-he-wo' && ex.type === 'completar') return;
        var sounds = ex.options.map(function (o) { var it = App.kana.get(o); return it ? it.romaji : o; });
        sounds.forEach(function (x, i) { eq(sounds.indexOf(x), i, ex.key + ': dos opciones suenan «' + x + '»'); });
      });
    });
  });

  // =====================================================================
  // 8. El Dōjō no toca el camino
  // =====================================================================
  test('dōjō: practicar no cambia tarjetas, lecciones ni desbloqueos', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.sanitize(App.progress.migrate(copy(V1.data)));
      App.progress.replaceState(s);
      var st = App.progress.state;
      var cardsBefore = JSON.stringify(st.cards);
      var lessonsBefore = JSON.stringify(st.lessons);
      var stampsBefore = JSON.stringify(st.stamps);
      var otherBefore = JSON.stringify([st.goals, st.plan, st.counters, st.settings, st.placement, st.createdAt]);
      var statusBefore = App.data.modules.map(App.path.moduleStatus).join(',');
      var openBefore = App.data.dojoTopics.map(App.dojo.isOpen).join(',');
      for (var i = 0; i < 30; i++) App.dojo.record('hira-confusos', i % 3 !== 0);
      App.dojo.record('tsu-largas', false);
      App.dojo.finishSession();
      eq(JSON.stringify(st.cards), cardsBefore, 'tarjetas del repaso');
      eq(JSON.stringify(st.lessons), lessonsBefore, 'lecciones');
      eq(JSON.stringify(st.stamps), stampsBefore, 'sellos (los entrega logros.js, no el Dōjō)');
      eq(JSON.stringify([st.goals, st.plan, st.counters, st.settings, st.placement, st.createdAt]), otherBefore, 'metas, plan, contadores, ajustes');
      eq(App.data.modules.map(App.path.moduleStatus).join(','), statusBefore, 'módulos');
      eq(App.data.dojoTopics.map(App.dojo.isOpen).join(','), openBefore, 'temas abiertos');
      eq(st.dojo.answered, 31); eq(st.dojo.correct, 20); eq(st.dojo.sessions, 1);
      eq(st.dojo.topics['hira-confusos'].ans, 30);
      eq(App.dojo.practicedTopics(), 2);
      eq(App.dojo.recent('hira-confusos').pct, 67);
    });
  });
  test('dōjō: los temas se abren al terminar su lección', function () {
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.defaults());
      var t = App.dojo.topicById('ha-he-wo');
      ok(!App.dojo.isOpen(t), 'debería estar cerrado');
      ok(App.dojo.lockedText(t).indexOf(App.data.lessons['hira-particulas'].title) !== -1, 'el aviso nombra la lección');
      App.progress.completeLesson('hira-particulas');
      ok(App.dojo.isOpen(t), 'debería abrirse');
    });
  });
  test('dōjō: «temas para reforzar» solo con suficientes respuestas', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults();
      App.progress.replaceState(s);
      App.progress.completeLesson('hira-sokuon');
      for (var i = 0; i < 5; i++) App.dojo.record('tsu-largas', false);
      eq(App.dojo.toReinforce().length, 0, 'con 5 respuestas todavía no se sugiere');
      for (i = 0; i < 10; i++) App.dojo.record('tsu-largas', i < 3);
      eq(App.dojo.toReinforce().map(function (t) { return t.id; }).join(','), 'tsu-largas');
    });
  });

  // =====================================================================
  // 8. Formato 3 (app 1.2.0): meta diaria y tarjeta de repaso
  // =====================================================================
  var V2 = App.testFixtures.progressV2;
  var V2_SECTIONS = V1_SECTIONS.concat(['dojo']);

  test('migración 2 → 3: el progreso de ejemplo (formato 2) se conserva intacto', function () {
    var migrated = App.progress.sanitize(App.progress.migrate(copy(V2.data)));
    eq(migrated.formatVersion, CURRENT);
    var old = withoutV3(migrated);
    V2_SECTIONS.forEach(function (k) { deepEq(old[k], V2.data[k], k); });
    eq(Object.keys(migrated).sort().join(','), V2_SECTIONS.concat(['formatVersion', 'dailyGoalDays', 'dialogs']).sort().join(','), 'nada inventado');
    eq(migrated.settings.dailyGoalOn, true, 'la meta diaria queda activada');
    eq(migrated.settings.dailyMinutes, V2.data.settings.dailyMinutes, 'con sus mismos minutos');
    eq(migrated.settings.reviewCard, true);
  });
  test('migración 2 → 3: el plan completo de «Hoy te toca» cuenta como meta cumplida, sin contar dos veces', function () {
    var migrated = App.progress.sanitize(App.progress.migrate(copy(V2.data)));
    deepEq(migrated.dailyGoalDays, ['2026-12-02']);
    eq(migrated.counters.plans, V2.data.counters.plans, 'el contador de los sellos no cambia');
    eq(migrated.stamps['plan-completo'], V2.data.stamps['plan-completo'], 'el sello ganado se conserva');
    deepEq(migrated.plan, V2.data.plan, 'el plan viejo queda guardado tal cual');
  });
  test('migración 2 → 3: se conservan los resúmenes (dominados, días, sellos, horas, Dōjō)', function () {
    var before = App.progress.summary(copy(V2.data));
    var after = App.progress.summary(App.progress.sanitize(App.progress.migrate(copy(V2.data))));
    Object.keys(before).forEach(function (k) { eq(after[k], before[k], k); });
    eq(after.dojo, 23); eq(after.lessons, 4); eq(after.stamps, 5);
  });
  test('migración 2 → 3: al abrir la app queda una copia del original (respaldo-v2) y se guarda en formato 3', function () {
    var original = JSON.stringify(V2.data);
    var fake = fakeStorage({});
    fake.data[KEY] = original;
    withStorage(fake, function () {
      var s = App.progress.load();
      eq(App.progress.saveBlocked, null);
      V2_SECTIONS.forEach(function (k) { deepEq(withoutV3(s)[k], V2.data[k], k); });
      eq(fake.getItem(App.progress.backupKey('v2')), original, 'copia del original');
      App.progress.recordActivity(true);
      var stored = JSON.parse(fake.getItem(KEY));
      eq(stored.formatVersion, CURRENT);
      eq(stored.dojo.answered, 23, 'Dōjō guardado');
      deepEq(stored.dailyGoalDays, ['2026-12-02']);
      var again = App.progress.load();
      deepEq(withoutV3(again).cards, V2.data.cards, 'tarjetas al volver a abrir');
      eq(fake.getItem(App.progress.backupKey('v2')), original, 'la copia no cambia');
    });
  });
  test('migración 2 → 3: si no se puede hacer la copia, no se guarda encima', function () {
    var fake = fakeStorage({});
    var original = JSON.stringify(V2.data);
    fake.data[KEY] = original;
    var realSet = fake.setItem;
    fake.setItem = function (k, v) { if (k.indexOf(':respaldo-') !== -1) throw new Error('lleno'); realSet(k, v); };
    withStorage(fake, function () {
      App.progress.load();
      eq(App.progress.saveBlocked, 'sin-copia');
      App.progress.recordActivity(true);
      eq(fake.getItem(KEY), original);
    });
  });
  test('migración: un archivo exportado con la app 1.1 (formato 2) se puede importar', function () {
    var result = App.progress.parseImport(JSON.stringify(V2));
    ok(result.ok, result.error);
    V2_SECTIONS.forEach(function (k) { deepEq(withoutV3(result.state)[k], V2.data[k], k); });
    eq(result.state.formatVersion, CURRENT);
    eq(result.summary.dojo, 23);
    eq(result.exportedAt, '2026-12-02');
  });
  test('migración 1 → 3 de un salto: no se pierde nada', function () {
    var fake = fakeStorage({});
    fake.data[KEY] = JSON.stringify(V1.data);
    withStorage(fake, function () {
      var s = App.progress.load();
      V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(s)[k], V1.data[k], k); });
      eq(s.formatVersion, CURRENT);
      deepEq(s.dojo, App.progress.emptyDojo());
    });
  });
  test('migración 2 → 3: datos raros en lo nuevo se corrigen sin romper nada', function () {
    var s = App.progress.sanitize({ settings: { dailyGoalOn: 'sí', reviewCard: 0 }, dailyGoalDays: ['2026-12-01', 'ayer', '2026-12-01', 5, '2026-11-30'] });
    eq(s.settings.dailyGoalOn, true); eq(s.settings.reviewCard, true);
    deepEq(s.dailyGoalDays, ['2026-11-30', '2026-12-01']);
    var off = App.progress.sanitize(App.progress.migrate({ formatVersion: 2, settings: { dailyGoalOn: false, reviewCard: false } }));
    eq(off.settings.dailyGoalOn, false, 'la migración no pisa un valor que ya existe');
    eq(off.settings.reviewCard, false);
  });
  test('otra pestaña con la versión 1.1 (formato 2) no borra la meta diaria ni los ajustes nuevos', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.sanitize(App.progress.migrate(copy(V2.data)));
      s.settings.dailyGoalOn = false; s.settings.reviewCard = false; s.dailyGoalDays = ['2026-11-21', '2026-12-02'];
      App.progress.replaceState(s);
      var oldTab = copy(V2.data);
      oldTab.days['2026-12-03'] = { min: 3, ans: 2, ok: 2 };
      oldTab.plan = { date: '2026-12-03', blocks: {}, completed: false };
      ok(App.progress.externalChange(JSON.stringify(oldTab)));
      var st = App.progress.state;
      eq(st.settings.dailyGoalOn, false); eq(st.settings.reviewCard, false);
      deepEq(st.dailyGoalDays, ['2026-11-21', '2026-12-02']);
      eq(st.days['2026-12-03'].ans, 2, 'lo nuevo de la otra pestaña también');
      eq(st.dojo.answered, 23, 'el Dōjō de la otra pestaña');
    });
  });
  test('importar dos veces no borra el progreso original (se guardan las 3 últimas copias)', function () {
    var fake = fakeStorage({});
    withStorage(fake, function () {
      var mine = App.progress.defaults();
      mine.cards['kana:あ'] = App.srs.newCard(D0); mine.cards['kana:あ'].stage = 5;
      App.progress.replaceState(mine);
      var original = JSON.stringify(App.progress.state);
      ok(App.progress.replaceState(App.progress.parseImport(JSON.stringify(V1)).state), 'primera importación');
      ok(App.progress.replaceState(App.progress.parseImport(JSON.stringify(V2)).state), 'segunda importación');
      ok(backupsOf(fake, 'antes-de-importar-').indexOf(original) !== -1, 'se perdió la copia de su progreso');
      for (var i = 0; i < 4; i++) App.progress.replaceState(App.progress.defaults());
      eq(backupsOf(fake, 'antes-de-importar-').length, 3, 'solo las 3 últimas');
    });
  });
  test('importar: si no se puede guardar, lo dice (no se anuncia como hecho)', function () {
    var fake = fakeStorage({});
    var future = copy(V1.data); future.formatVersion = CURRENT + 1;
    fake.data[KEY] = JSON.stringify(future);
    withStorage(fake, function () {
      App.progress.load();
      ok(!App.progress.replaceState(App.progress.parseImport(JSON.stringify(V2)).state), 'debería decir que no se guardó');
      deepEq(JSON.parse(fake.getItem(KEY)), future, 'lo guardado no cambia');
    });
  });
  test('importar un archivo viejo mantiene la meta diaria y la tarjeta de este dispositivo', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults(); s.settings.dailyGoalOn = false; s.settings.reviewCard = false;
      App.progress.replaceState(s);
      var r = App.progress.parseImport(JSON.stringify(V2));
      eq(r.state.settings.dailyGoalOn, false); eq(r.state.settings.reviewCard, false);
    });
  });
  test('otra pestaña con una versión vieja: antes de convertir queda una copia del original', function () {
    var fake = fakeStorage({});
    withStorage(fake, function () {
      App.progress.replaceState(App.progress.sanitize(App.progress.migrate(copy(V2.data))));
      var oldText = JSON.stringify(V2.data);
      ok(App.progress.externalChange(oldText));
      eq(fake.getItem(App.progress.backupKey('v2')), oldText, 'copia del texto de la otra pestaña');
      eq(JSON.parse(fake.getItem(KEY)).formatVersion, CURRENT, 'guardado ya convertido');
    });
    var full = fakeStorage({});
    full.setItem = function (k, v) { if (k.indexOf(':respaldo-') !== -1) throw new Error('lleno'); full.data[k] = v; };
    withStorage(full, function () {
      var oldText = JSON.stringify(V2.data);
      full.data[KEY] = oldText;
      App.progress.externalChange(oldText);
      eq(App.progress.saveBlocked, 'sin-copia');
      eq(full.getItem(KEY), oldText, 'sin copia no se guarda encima');
    });
  });

  test('meta diaria: se anota una sola vez al día y cuenta para los sellos', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults();
      s.settings.dailyMinutes = 30;
      App.progress.replaceState(s);
      var A = App.achievements;
      ok(!A.checkDailyGoal(), 'sin minutos todavía no');
      App.progress.addMinutes(29.5);
      ok(!A.checkDailyGoal(), 'con 29,5 de 30 todavía no');
      eq(A.dailyGoalProgress().value, 29);
      App.progress.addMinutes(0.5);
      ok(A.checkDailyGoal(), 'al llegar a 30 se cumple');
      ok(!A.checkDailyGoal(), 'el mensaje sale una sola vez ese día');
      App.progress.addMinutes(30);
      ok(!A.checkDailyGoal(), 'ni aunque siga estudiando');
      eq(App.progress.state.counters.plans, 1);
      deepEq(App.progress.state.dailyGoalDays, [App.dates.today()]);
      ok(A.dailyGoalProgress().done);
      var stamp = App.data.stamps.filter(function (x) { return x.id === 'plan-completo'; })[0];
      eq(stamp.when.type, 'plans', 'el sello «Un día completo» usa la meta diaria');
    });
  });
  test('meta diaria: desactivada no se anota ni avisa', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults();
      s.settings.dailyGoalOn = false; s.settings.dailyMinutes = 15;
      App.progress.replaceState(s);
      App.progress.addMinutes(60);
      ok(!App.achievements.checkDailyGoal());
      eq(App.progress.state.counters.plans, 0);
      eq(App.achievements.dailyGoalProgress().on, false);
    });
  });

  // =====================================================================
  // 9. Practicar cada lección y el repaso (reemplazan «Hoy» y «Practicar»)
  // =====================================================================
  function learnEverything() {
    var s = App.progress.defaults();
    App.kana.list({}).forEach(function (item) { s.cards[App.kana.cardId(item.kana)] = App.srs.newCard(D0); });
    App.data.modules.forEach(function (m) { (m.lessons || []).forEach(function (l) { s.lessons[l] = { done: true, doneAt: D0, step: 0 }; }); });
    App.progress.replaceState(s);
  }
  test('práctica: cada lección del camino tiene su «Practicar» con contenido', function () {
    withStorage(fakeStorage({}), function () {
      learnEverything();
      App.data.modules.forEach(function (m) {
        (m.lessons || []).forEach(function (id) {
          var l = App.data.lessons[id];
          if (l.kind === 'texto') return; // se practican con sus preguntas de repaso
          var modes = App.practice.availableModes(l);
          ok(modes.length > 0, id + ': nada para practicar');
          if (l.kind === 'kana') {
            ['leccion', 'papel', 'prueba', 'leer', 'oir'].forEach(function (mode) {
              ok(modes.indexOf(mode) !== -1, id + ': falta ' + mode);
            });
          }
          if (l.kind === 'lectura') ok(modes.indexOf('palabras') !== -1 && modes.indexOf('prueba') !== -1, id + ': falta leer palabras o la prueba');
          if (l.kind === 'parecidos') ok(modes.indexOf('parecidos') !== -1, id + ': falta parecidos');
        });
      });
    });
  });
  test('práctica: los ejercicios usan los caracteres de esa lección y cuentan para el repaso', function () {
    withStorage(fakeStorage({}), function () {
      learnEverything();
      var l = App.data.lessons['hira-ka'];
      ['leer', 'oir', 'papel', 'leccion'].forEach(function (mode) {
        var ex = App.practice.buildExercises(l, mode);
        ok(ex.length > 0, mode + ' vacío');
        ex.forEach(function (e) {
          ok(e.item, mode + ': ejercicio sin carácter (no contaría para el repaso)');
          ok(l.items.indexOf(e.item.kana) !== -1, mode + ': ' + e.item.kana + ' no es de la lección');
        });
      });
      App.practice.buildExercises(l, 'palabras').forEach(function (e) {
        ok(l.items.some(function (k) { return e.word.word.indexOf(k) !== -1; }), e.word.word + ' no usa ningún carácter de la fila か');
      });
      var quiz = App.practice.buildExercises(l, 'prueba');
      ok(quiz.length >= 8 && quiz.length <= 10, 'mini prueba de ' + quiz.length);
      // Responder una tarjeta que tocaba la hace avanzar (igual que en la pestaña Practicar)
      var before = App.progress.state.cards['kana:か'].stage;
      App.progress.recordAnswer('kana:か', true);
      ok(App.progress.state.cards['kana:か'].stage > before, 'el repaso no avanzó');
    });
  });
  test('práctica: una lección que no ha empezado no se practica (no mete caracteres al repaso)', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults();
      s.lessons['escritura-1'] = { done: true, doneAt: D0, step: 0 };
      App.progress.replaceState(s);
      ok(App.path.isLessonOpen('hira-a'), 'hira-a está abierta');
      ok(!App.practice.canPractice('hira-a'), 'sin empezarla no se practica');
      App.progress.setLessonStep('hira-a', 2);
      ok(App.practice.canPractice('hira-a'), 'empezada sí');
    });
  });
  test('práctica variada de un módulo: lo aprendido, contando para el repaso', function () {
    withStorage(fakeStorage({}), function () {
      learnEverything();
      var m = App.path.moduleById('hiragana');
      ok(App.practice.mixModule(m));
      var ex = App.practice.moduleExercises(m);
      ok(ex.length >= 10, 'pocos ejercicios: ' + ex.length);
      ok(ex.filter(function (e) { return e.item; }).every(function (e) { return e.item.script === 'hiragana'; }), 'solo hiragana');
      ok(!App.practice.mixModule(App.path.moduleById('escritura')), 'escritura no tiene práctica de kana');
    });
  });
  test('repaso: solo pendientes, sin repetir, y nada si está al día', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults();
      var today = App.dates.today();
      s.cards['kana:あ'] = App.srs.newCard(today);
      s.cards['kana:い'] = App.srs.review(App.srs.newCard(today), true, today); // vuelve mañana
      App.progress.replaceState(s);
      deepEq(App.practice.dueKana(), ['あ']);
      ok(App.practice.REVIEW_BATCH >= 10 && App.practice.REVIEW_BATCH <= 30, 'tanda razonable');
      App.progress.replaceState(App.progress.defaults());
      eq(App.practice.dueKana().length, 0);
    });
  });

  // =====================================================================
  // 10. Fase 2: el modelo de datos (palabras, frases en bloques, furigana)
  // =====================================================================
  var N = App.n5;
  var X = App.n5ex;

  // Todas las frases que hay en los datos, con dónde están (para revisarlas todas)
  function allSentences() {
    var out = [];
    App.data.vocab.forEach(function (w) { if (w.ex) out.push({ s: w.ex[0], where: 'ejemplo de ' + w.id }); });
    N.situations().forEach(function (s) { (s.phrases || []).forEach(function (f, i) { out.push({ s: f.s, where: s.id + ', frase útil ' + (i + 1) }); }); });
    Object.keys(App.data.lessons).forEach(function (id) {
      var l = App.data.lessons[id];
      if (l.kind !== 'gramatica') return;
      (l.examples || []).forEach(function (e, i) { out.push({ s: e.s, where: id + ', ejemplo ' + (i + 1) }); });
    });
    App.data.dialogs.forEach(function (d) {
      d.lines.forEach(function (l, i) {
        out.push({ s: l.s, where: d.id + ', línea ' + (i + 1) });
        (l.wrong || []).forEach(function (w) { out.push({ s: w.s, where: d.id + ', opción equivocada de la línea ' + (i + 1) }); });
      });
    });
    return out;
  }
  // Todos los ejercicios escritos en bloques (gramática y Dōjō)
  function allItems() {
    var out = [];
    Object.keys(App.data.lessons).forEach(function (id) {
      (App.data.lessons[id].practice || []).forEach(function (it, i) { out.push({ it: it, where: id + ', ejercicio ' + (i + 1) }); });
    });
    App.data.dojoTopics.forEach(function (t) {
      ((t.content && t.content.items) || []).forEach(function (it, i) { out.push({ it: it, where: t.id + ', ejercicio ' + (i + 1) }); });
    });
    return out;
  }

  test('vocabulario: ids únicos y cada palabra bien formada (tipo, tema, furigana, ejemplo)', function () {
    var seen = {};
    var problems = [];
    App.data.vocab.forEach(function (w) {
      ok(!seen[w.id], 'id repetido: ' + w.id);
      seen[w.id] = true;
      problems = problems.concat(N.validateWord(w));
    });
    ok(!problems.length, problems.slice(0, 8).join(' | '));
    ok(App.data.vocab.length >= 200, 'el primer lote debería tener unas 200 palabras o más');
  });
  test('vocabulario: situaciones y temas bien formados (y cada tema tiene palabras)', function () {
    var ids = {};
    var problems = [];
    N.situations().forEach(function (s) {
      ok(!ids[s.id], 'situación repetida ' + s.id); ids[s.id] = true;
      problems = problems.concat(N.validateSituation(s));
    });
    ok(!problems.length, problems.slice(0, 8).join(' | '));
    ok(N.situations().length >= 12, 'al menos las 12 situaciones pedidas');
    ['presentarse', 'familia', 'numeros', 'hora'].forEach(function (id) { ok(!N.situation(id).soon && N.wordsOfSituation(id).length >= 30, id + ': debería tener contenido'); });
  });
  test('frases: cada bloque es una palabra de la lista, un número, un nombre o una partícula válida', function () {
    var problems = [];
    allSentences().forEach(function (x) {
      problems = problems.concat(N.validateSentence(x.s, x.where));
      N.parse(x.s).forEach(function (b) {
        if (['word', 'num', 'name', 'gram', 'punct'].indexOf(b.kind) === -1) problems.push(x.where + ': bloque raro ' + JSON.stringify(b));
        if (b.kind === 'word' && !N.word(b.id)) problems.push(x.where + ': palabra fuera de la lista: ' + b.id);
      });
      ok(N.sentence(x.s).ok, x.where + ': no se pudo leer');
    });
    ok(!problems.length, problems.slice(0, 8).join(' | '));
    ok(allSentences().length > 300, 'pocas frases: ' + allSentences().length);
  });
  test('frases: una palabra que no existe, o una partícula fuera de la lista, se detecta', function () {
    ok(N.validateSentence('watashi は neko です。').length > 0, 'neko no está en la lista');
    ok(N.validateSentence('watashi わ gakusei です。').length > 0, 'わ no es una partícula de la lista');
    ok(N.validateSentence('*佐藤 san です。').length > 0, 'nombre fuera de la lista');
    ok(N.validateSentence('watashi は gakusei です').length > 0, 'sin punto final');
    ok(N.validateSentence('#13:gatsu です。').length > 0, 'no hay mes 13');
    ok(N.validateSentence('gakusei:masu です。').length > 0, 'un sustantivo no se conjuga');
    eq(N.validateSentence('watashi は gakusei です。').length, 0);
  });
  test('vocabulario: comprobado con JMdict (lecturas y tipos) y con la lista N5 de referencia', function () {
    var J = App.testFixtures.jmdict;
    ok(J && J.words, 'falta pruebas/jmdict-n5.js: ejecuta node herramientas/jmdict-n5.js');
    var POS = {
      'sustantivo': /^(n|n-adv|n-t|n-pr|adj-no|num|pn|adj-na|exp)$/, 'sustantivo-suru': /^(vs|n)$/, 'pronombre': /^(pn|n)$/,
      'verbo-1': /^v5/, 'verbo-2': /^v1$/, 'verbo-3': /^(vk|vs-i|vs-s)$/, 'adj-i': /^adj-i/, 'adj-na': /^adj-na$/,
      'adverbio': /^(adv|adv-to|n-adv|int)$/, 'expresion': /^(exp|int)$/, 'numero': /^(num|n)$/, 'contador': /^(ctr|suf|n-suf|n)$/,
      'sufijo': /^(suf|n-suf|ctr)$/, 'prefijo': /^pref$/, 'interrogativo': /^(pn|adv|n|int|adj-pn|n-adv)$/,
      'demostrativo': /^(pn|adj-pn|n|adv)$/, 'conjuncion': /^(conj|int|exp)$/, 'interjeccion': /^(int|exp)$/
    };
    var hira = App.romaji.toHiragana;
    App.data.vocab.forEach(function (w) {
      var j = J.words[w.id];
      ok(j && j.jp === w.jp && j.kana === w.kana, w.id + ': la comprobación con JMdict está vieja. Ejecuta: node herramientas/jmdict-n5.js');
      if (w.jmdict === undefined) {
        ok(j.found, w.id + ': no está en JMdict con esa escritura y lectura');
        var readings = j.readings.map(hira);
        N.readings(w).forEach(function (r) { ok(readings.indexOf(hira(r)) !== -1, w.id + ': la lectura ' + r + ' no coincide con JMdict (' + j.readings.join(', ') + ')'); });
        ok(j.pos.some(function (p) { return POS[w.type].test(p); }), w.id + ': el tipo ' + w.type + ' no coincide con JMdict (' + j.pos.join(', ') + ')');
      }
      ok(j.waller || w.n5, w.id + ': no está en la lista N5 de referencia (añade n5: \'motivo\')');
    });
  });
  test('furigana: la lectura va sobre el kanji y los kana quedan sin lectura', function () {
    function f(jp, kana) { return N.segmentWord(jp, kana).map(function (x) { return x.r ? x.t + '(' + x.r + ')' : x.t; }).join(''); }
    eq(f('お母さん', 'おかあさん'), 'お母(かあ)さん');
    eq(f('男の子', 'おとこのこ'), '男(おとこ)の子(こ)');
    eq(f('分かる', 'わかる'), '分(わ)かる');
    eq(f('か月', 'かげつ'), 'か月(げつ)');
    eq(f('よろしくお願いします', 'よろしくおねがいします'), 'よろしくお願(ねが)いします');
    eq(f('今日', 'きょう'), '今日(きょう)');
    eq(f('これ', 'これ'), 'これ');
    App.data.vocab.forEach(function (w) { eq(N.segsReading(N.wordSegs(w)), w.kana, 'furigana de ' + w.id); });
  });
  test('conjugación: forma cortés y forma て de los tres grupos', function () {
    function c(id, form) { return N.segsText(N.conjugate(N.word(id), form).segs) + '/' + N.segsReading(N.conjugate(N.word(id), form).segs); }
    eq(c('sumu', 'teimasu'), '住んでいます/すんでいます');
    eq(c('hataraku', 'teimasu'), '働いています/はたらいています');
    eq(c('wakaru', 'masu'), '分かります/わかります');
    eq(c('aru', 'masen'), 'ありません/ありません');
    eq(c('iru', 'masu'), 'います/います');
    eq(c('okiru', 'mashita'), '起きました/おきました');
    eq(c('neru', 'masen'), '寝ません/ねません');
    eq(c('kuru', 'mashita'), '来ました/きました');
    eq(c('kuru', 'te'), '来て/きて');
    eq(c('benkyou', 'teimasu'), '勉強しています/べんきょうしています');
    var iku = { id: 'iku', jp: '行く', kana: 'いく', type: 'verbo-1' };
    eq(N.segsText(N.conjugate(iku, 'te').segs), '行って', '行く → 行って (excepción)');
    var nomu = { id: 'nomu', jp: '飲む', kana: 'のむ', type: 'verbo-1' };
    eq(N.segsText(N.conjugate(nomu, 'te').segs), '飲んで');
    ok(!N.conjugate(N.word('gakusei'), 'masu'), 'un sustantivo no se conjuga');
  });
  test('números: lecturas con sus cambios de sonido', function () {
    var R = N.readNumber, C = N.readWithCounter;
    eq(R(11), 'じゅういち'); eq(R(20), 'にじゅう'); eq(R(300), 'さんびゃく'); eq(R(600), 'ろっぴゃく'); eq(R(800), 'はっぴゃく');
    eq(R(3000), 'さんぜん'); eq(R(8000), 'はっせん'); eq(R(10000), 'いちまん'); eq(R(1800), 'せんはっぴゃく'); eq(R(45000), 'よんまんごせん');
    eq(C(4, 'ji'), 'よじ'); eq(C(7, 'ji'), 'しちじ'); eq(C(9, 'ji'), 'くじ'); eq(C(14, 'ji'), 'じゅうよじ'); eq(C(12, 'ji'), 'じゅうにじ');
    eq(C(1, 'fun'), 'いっぷん'); eq(C(3, 'fun'), 'さんぷん'); eq(C(5, 'fun'), 'ごふん'); eq(C(10, 'fun'), 'じゅっぷん'); eq(C(30, 'fun'), 'さんじゅっぷん'); eq(C(45, 'fun'), 'よんじゅうごふん');
    eq(C(4, 'en'), 'よえん'); eq(C(500, 'en'), 'ごひゃくえん'); eq(C(504, 'en'), 'ごひゃくよえん'); eq(C(2024, 'nen'), 'にせんにじゅうよねん');
    eq(C(0, 'ji'), 'れいじ'); eq(C(130, 'fun'), 'ひゃくさんじゅっぷん'); eq(N.sentence('#2024:nen').text, '2024年', 'los años sin coma');
    eq(C(1, 'sai'), 'いっさい'); eq(C(8, 'sai'), 'はっさい'); eq(C(10, 'sai'), 'じゅっさい'); eq(C(20, 'sai'), 'はたち'); eq(C(18, 'sai'), 'じゅうはっさい');
    eq(C(4, 'gatsu'), 'しがつ'); eq(C(7, 'gatsu'), 'しちがつ'); eq(C(9, 'gatsu'), 'くがつ'); eq(C(11, 'gatsu'), 'じゅういちがつ');
    eq(C(1, 'nichi'), 'ついたち'); eq(C(14, 'nichi'), 'じゅうよっか'); eq(C(20, 'nichi'), 'はつか'); eq(C(24, 'nichi'), 'にじゅうよっか'); eq(C(17, 'nichi'), 'じゅうしちにち'); eq(C(11, 'nichi'), 'じゅういちにち');
    eq(C(1, 'nin'), 'ひとり'); eq(C(2, 'nin'), 'ふたり'); eq(C(4, 'nin'), 'よにん'); eq(C(1, 'shuukan'), 'いっしゅうかん'); eq(C(6, 'kagetsu'), 'ろっかげつ');
    // Los días del mes que son palabras propias cuentan como esa palabra
    deepEq(N.sentence('#1:nichi').words, ['tsuitachi']);
    deepEq(N.sentence('#2:nin').words, ['futari']);
    eq(N.sentence('#500:en').text, '500円');
    eq(N.sentence('#10000:en').text, '10,000円');
  });

  // =====================================================================
  // 11. Fase 2: ejercicios (palabras, gramática, Dōjō) y repaso
  // =====================================================================
  test('ejercicios de palabras: los cuatro tipos, bien formados para cada palabra', function () {
    var problems = [];
    App.data.vocab.forEach(function (w) {
      X.WORD_KINDS.forEach(function (k) {
        var ex = E.finalize(X.wordExercise(w, k), 'prueba');
        problems = problems.concat(E.validate(ex).map(function (m) { return w.id + '/' + k + ': ' + m; }));
        eq(ex.card, 'vocab:' + w.id);
        if (ex.type === 'elegir') ok(ex.options.length >= 3, w.id + ': pocas opciones');
      });
    });
    ok(!problems.length, problems.slice(0, 6).join(' | '));
  });
  test('ejercicios de palabras: escribir acepta la lectura, sus alternativas y palabras con el mismo significado', function () {
    var ex = X.wordExercise(N.word('num-yon'), 'escribir');
    eq(E.check.escribir(ex, 'よん'), 'ok'); eq(E.check.escribir(ex, 'し'), 'ok'); eq(E.check.escribir(ex, 'ご'), 'no');
    var nan = X.wordExercise(N.word('nan'), 'escribir');
    eq(E.check.escribir(nan, 'なに'), 'ok', 'なに también es «qué»');
    var obaa = X.wordExercise(N.word('obaasan'), 'escribir');
    eq(E.check.escribir(obaa, 'おばさん'), 'casi', 'sin la vocal larga es «casi»');
    var zero = X.wordExercise(N.word('num-zero'), 'escribir');
    ok(zero.katakana, 'ゼロ se escribe en katakana');
    eq(E.check.escribir(zero, 'ゼロ'), 'ok');
  });
  test('ejercicios de palabras: las opciones no repiten significado (ni «quién» con «quién (con respeto)»)', function () {
    for (var round = 0; round < 5; round++) App.data.vocab.forEach(function (w) {
      var ex = X.wordExercise(w, 'significado');
      var bases = ex.options.map(function (o) { return o.replace(/\s*\(.*?\)/g, '').trim().toLowerCase(); });
      bases.forEach(function (o, i) { eq(bases.indexOf(o), i, w.id + ': dos opciones dicen casi lo mismo: ' + ex.options.join(' / ')); });
    });
  });
  test('ejercicios en bloques: todos los de gramática y del Dōjō son válidos', function () {
    var problems = [];
    allItems().forEach(function (x) { problems = problems.concat(X.validateItem(x.it, x.where)); });
    ok(!problems.length, problems.slice(0, 8).join(' | '));
  });
  test('ejercicios en bloques: completar, error, ordenar y lectura se convierten bien', function () {
    var c = X.fromItem({ type: 'completar', s: 'watashi [は] gakusei です。', options: ['は', 'も', 'の'], es: 'x', explain: 'x' });
    eq(c.text, '私＿学生です。'); eq(c.answer, 'は'); deepEq(c.words.sort(), ['gakusei', 'watashi']);
    ok(E.check.completar(c, 'は') && !E.check.completar(c, 'も'));
    var e = X.fromItem({ type: 'error', s: 'kore は watashi {の|は} saifu です。', es: 'x', explain: 'x' });
    eq(e.pieces.join('|'), 'これ|は|私|は|財布|です|。'); eq(e.wrong, 3); eq(e.fix, 'の'); eq(e.fixedText, 'これは私の財布です。');
    var o = X.fromItem({ type: 'ordenar', s: 'ginkou は #9:ji から #3:ji まで です。', es: 'x' });
    eq(o.blocks.join('|'), '銀行は|9時から|3時までです');
    ok(E.check.ordenar(o, ['銀行は', '9時から', '3時までです']) && !E.check.ordenar(o, ['9時から', '銀行は', '3時までです']));
    var l = X.fromItem({ type: 'lectura', s: '#600:en', options: ['ろっぴゃくえん', 'ろくひゃくえん'], explain: 'x' });
    eq(l.answer, 'ろっぴゃくえん');
    ok(l.showFuri.every(function (seg) { return !seg.r; }), 'en «¿cómo se lee?» no se muestra la lectura');
    // Una opción correcta que no está, o dos errores, se detectan
    ok(X.validateItem({ type: 'completar', s: 'watashi [は] gakusei です。', options: ['も', 'の'], es: 'x', explain: 'x' }).length > 0);
    ok(X.validateItem({ type: 'error', s: '{kore|sore} は {の|は} です。', es: 'x', explain: 'x' }).length > 0);
    ok(X.validateItem({ type: 'lectura', s: '#600:en', options: ['ろくひゃくえん', 'ろっぴゃくねん'], explain: 'x' }).length > 0);
  });
  test('gramática: seis lecciones en orden, completas y con su práctica', function () {
    var m = App.path.moduleById('gramatica');
    eq(m.lessons.slice(0, 6).join(','), 'gram-desu,gram-no,gram-mo,gram-kosoado,gram-numeros,gram-jikan', 'las primeras seis, en orden');
    Object.keys(App.data.lessons).forEach(function (id) { if (App.data.lessons[id].kind === 'gramatica') ok(m.lessons.indexOf(id) !== -1, id + ' no está en la lista del módulo gramatica (camino.js)'); });
    eq(m.requires, 'pronunciacion');
    eq(App.path.moduleById('vocabulario').requires, 'pronunciacion');
    m.lessons.forEach(function (id) {
      var l = App.data.lessons[id];
      eq(l.kind, 'gramatica', id);
      ok(l.title && l.short && l.explain.length && l.patterns.length, id + ': falta explicación o estructura');
      ok(l.examples.length >= 5, id + ': pocos ejemplos');
      ok(l.mistakes.length >= 3, id + ': pocos errores típicos');
      ok(l.notebook.length >= 3, id + ': falta «Para tu cuaderno»');
      ok(l.practice.length >= 8, id + ': poca práctica');
      l.patterns.forEach(function (p) { p.parts.forEach(function (part) { ok(['tema', 'part', 'dato', 'fin', 'preg'].indexOf(part[1]) !== -1, id + ': papel desconocido ' + part[1]); }); });
      ok(X.lessonWords(l).length > 0, id + ': no usa palabras');
      var types = {};
      l.practice.forEach(function (it) { types[it.type] = true; });
      ok(Object.keys(types).length >= 3, id + ': poca variedad de ejercicios');
    });
  });
  test('gramática: la lección presenta solo las palabras que todavía no conoce', function () {
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.defaults());
      var l = App.data.lessons['gram-desu'];
      var all = X.lessonWords(l);
      deepEq(App.lessonTools.unknownWords(l), all);
      App.progress.introduceCards([N.cardId('watashi'), N.cardId('gakusei')]);
      eq(App.lessonTools.unknownWords(l).length, all.length - 2);
      ok(App.lessonTools.unknownWords(l).indexOf('watashi') === -1);
    });
  });
  test('gramática: practicarla cuenta para su tarjeta del repaso (si salió bien 2 de cada 3)', function () {
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.defaults());
      App.lessonTools.grammarRecord('gram-no', { answered: 2, correct: 2 });
      ok(!App.progress.state.cards['gram:gram-no'], 'con menos de 3 respuestas no cuenta');
      App.lessonTools.grammarRecord('gram-no', { answered: 9, correct: 7 });
      eq(App.progress.state.cards['gram:gram-no'].stage, 1, 'acertada: sube');
      App.lessonTools.grammarRecord('gram-desu', { answered: 9, correct: 4 });
      eq(App.progress.state.cards['gram:gram-desu'].stage, 0, 'con menos de 2/3 vuelve hoy');
    });
  });
  test('dōjō (Fase 2): los temas se abren con su lección y solo usan palabras que ya conoce', function () {
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.defaults());
      ['part-wa', 'part-no', 'part-mo', 'part-ka', 'kara-made'].forEach(function (id) {
        var t = App.dojo.topicById(id);
        ok(t, 'falta el tema ' + id);
        ok(!App.dojo.isOpen(t), id + ': debería estar cerrado');
        ok(App.data.lessons[t.unlock.lesson].kind === 'gramatica', id + ': se abre con una lección de gramática');
      });
      App.progress.completeLesson('gram-desu');
      var wa = App.dojo.topicById('part-wa');
      ok(App.dojo.isOpen(wa));
      eq(App.dojo.exercisesFor(wa).length, 0, 'sin palabras aprendidas no hay ejercicios');
      // Con algunas palabras, solo salen los ejercicios que las usan todas
      var known = ['watashi', 'gakusei', 'isha', 'sensei', 'chichi', 'haha', 'ani', 'kaishain'];
      App.progress.introduceCards(known.map(N.cardId));
      var list = App.dojo.exercisesFor(wa);
      ok(list.length > 0, 'con esas palabras ya hay algo');
      list.forEach(function (ex) { ex.words.forEach(function (w) { ok(known.indexOf(w) !== -1, ex.key + ' usa ' + w); }); });
      // Con todas: muchos
      App.progress.introduceCards(App.data.vocab.map(function (w) { return N.cardId(w.id); }));
      ok(App.dojo.exercisesFor(wa).length >= 10);
    });
  });
  test('diálogos: bien formados, con respuestas equivocadas explicadas', function () {
    ok(App.data.dialogs.length >= 2, 'al menos los 2 diálogos del primer lote');
    var dids = App.data.dialogs.map(function (d) { return d.id; });
    dids.forEach(function (id, i) { eq(dids.indexOf(id), i, 'diálogo repetido ' + id); });
    var problems = [];
    App.data.dialogs.forEach(function (d) { problems = problems.concat(App.dialogs.validate(d)); });
    ok(!problems.length, problems.slice(0, 6).join(' | '));
  });
  test('diálogos: se abren con su gramática y presentan las palabras que faltan', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults();
      App.data.modules.forEach(function (m) { if (m.id !== 'gramatica') (m.lessons || []).forEach(function (l) { s.lessons[l] = { done: true, doneAt: D0, step: 0 }; }); });
      App.progress.replaceState(s);
      var d = App.dialogs.byId('presentarse-trabajo');
      ok(!App.dialogs.isOpen(d), 'sin la gramática, cerrado');
      d.requires.forEach(App.progress.completeLesson);
      ok(App.dialogs.isOpen(d), 'con su gramática, abierto');
      eq(App.dialogs.unknownWords(d).length, App.dialogs.words(d).length);
      App.progress.introduceCards(App.dialogs.unknownWords(d).map(N.cardId));
      eq(App.dialogs.unknownWords(d).length, 0);
      App.dialogs.recordDone(d.id); App.dialogs.recordDone(d.id);
      eq(App.progress.state.dialogs[d.id].n, 2);
      eq(App.progress.summary().dialogs, 1);
    });
  });
  test('vocabulario y gramática se abren al terminar Pronunciación', function () {
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.defaults());
      var voc = App.path.moduleById('vocabulario');
      var gram = App.path.moduleById('gramatica');
      eq(App.path.moduleStatus(voc), 'cerrado'); eq(App.path.moduleStatus(gram), 'cerrado');
      ['escritura', 'hiragana', 'katakana'].forEach(function (id) {
        App.path.moduleById(id).lessons.forEach(App.progress.completeLesson);
      });
      App.kana.list().forEach(function (k) {
        var c = App.srs.newCard(D0); c.masteredAt = D0; c.stage = 3;
        App.progress.state.cards[App.kana.cardId(k.kana)] = c;
      });
      eq(App.path.moduleStatus(voc), 'cerrado', 'falta Pronunciación');
      App.path.moduleById('pronunciacion').lessons.forEach(App.progress.completeLesson);
      eq(App.path.moduleStatus(voc), 'abierto'); eq(App.path.moduleStatus(gram), 'abierto');
      ok(App.path.isLessonOpen('gram-desu') && !App.path.isLessonOpen('gram-no'), 'la gramática va en orden');
      eq(App.path.nextLesson(), 'gram-desu');
      ok(!App.path.isModuleMastered(voc), 'el vocabulario nunca queda «dominado»');
    });
  });
  test('repaso: mezcla caracteres, palabras y gramática que tocan hoy, y cada respuesta cuenta para su tarjeta', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults();
      var today = App.dates.today();
      s.cards['kana:あ'] = App.srs.newCard(today);
      s.cards['vocab:gakusei'] = App.srs.newCard(today);
      s.cards['vocab:no-existe'] = App.srs.newCard(today);
      s.cards['gram:gram-desu'] = App.srs.newCard(today);
      s.cards['vocab:sensei'] = App.srs.review(App.srs.newCard(today), true, today); // vuelve mañana
      App.progress.replaceState(s);
      var due = X.dueCards();
      deepEq(due.slice().sort(), ['gram:gram-desu', 'kana:あ', 'vocab:gakusei']);
      var ex = X.reviewExercises(due, false);
      eq(ex.length, 3);
      ex.filter(function (e) { return e.type === 'motor'; }).forEach(function (e) {
        ok(e.card === 'vocab:gakusei' || e.card === 'gram:gram-desu', 'tarjeta ' + e.card);
        ok(!E.validate(e.ex).length, E.validate(e.ex).join(';'));
        ok(e.ex.type !== 'elegir' || !e.ex.audio, 'sin voz no hay ejercicios de oído');
      });
      App.progress.recordAnswer('vocab:gakusei', true);
      eq(App.progress.state.cards['vocab:gakusei'].stage, 1);
      deepEq(App.practice.dueAll().slice().sort(), ['gram:gram-desu', 'kana:あ']);
    });
  });
  test('resumen: los «caracteres dominados» no cuentan las palabras (van aparte)', function () {
    var s = App.progress.defaults();
    var m = App.srs.newCard(D0); m.masteredAt = D0;
    s.cards['kana:あ'] = m; s.cards['vocab:gakusei'] = copy(m); s.cards['vocab:sensei'] = App.srs.newCard(D0);
    var sum = App.progress.summary(s);
    eq(sum.mastered, 1); eq(sum.learned, 1); eq(sum.words, 2); eq(sum.wordsMastered, 1);
  });
  test('sellos de la Fase 2: primera palabra, diálogo y shadowing (solo suman)', function () {
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.defaults());
      App.achievements.check({ silent: true });
      ok(!App.progress.state.stamps['primera-palabra']);
      App.progress.introduceCards(['vocab:gakusei']);
      App.progress.state.counters.shadow = 1;
      App.dialogs.recordDone('hora-precio');
      App.achievements.check({ silent: true });
      ['primera-palabra', 'primer-shadowing', 'primer-dialogo'].forEach(function (id) { ok(App.progress.state.stamps[id], 'falta el sello ' + id); });
      ok(!App.progress.state.stamps['cincuenta-palabras']);
    });
  });
  test('palabras nuevas por día: se cuentan las que entraron hoy al repaso', function () {
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.defaults());
      eq(App.achievements.wordsToday(), 0);
      App.progress.introduceCards(['vocab:gakusei', 'vocab:sensei', 'kana:あ']);
      eq(App.achievements.wordsToday(), 2, 'los caracteres no cuentan');
    });
  });

  // =====================================================================
  // 12. Migración 3 → 4 (app 1.3.0) — ¡no perder nada!
  // =====================================================================
  var V3 = App.testFixtures.progressV3;
  var V3_SECTIONS = V2_SECTIONS.concat(['dailyGoalDays']);

  test('migración 3 → 4: el progreso de ejemplo (formato 3) se conserva intacto', function () {
    var migrated = App.progress.sanitize(App.progress.migrate(copy(V3.data)));
    eq(migrated.formatVersion, CURRENT);
    var old = withoutV4(migrated);
    V3_SECTIONS.forEach(function (k) { deepEq(old[k], V3.data[k], k); });
    eq(Object.keys(migrated).sort().join(','), V3_SECTIONS.concat(['formatVersion', 'dialogs']).sort().join(','), 'nada inventado');
    eq(migrated.settings.furigana, 'siempre');
    eq(migrated.settings.newWordsGoal, 0, 'sin meta de palabras: nada obligatorio');
    eq(migrated.counters.shadow, 0);
    deepEq(migrated.dialogs, {});
    eq(migrated.settings.dailyGoalOn, false, 'su meta diaria desactivada sigue así');
  });
  test('migración 3 → 4: se conservan los resúmenes y se abre la Fase 2', function () {
    var before = App.progress.summary(copy(V3.data));
    var after = App.progress.summary(App.progress.sanitize(App.progress.migrate(copy(V3.data))));
    ['daysStudied', 'lastDay', 'hours', 'minutes', 'mastered', 'learned', 'lessons', 'stamps', 'dojo'].forEach(function (k) { eq(after[k], before[k], k); });
    withStorage(fakeStorage({}), function () {
      App.progress.replaceState(App.progress.sanitize(App.progress.migrate(copy(V3.data))));
      eq(App.path.moduleStatus(App.path.moduleById('gramatica')), 'abierto', 'con la Fase 1 terminada se abre la gramática');
      eq(App.path.moduleStatus(App.path.moduleById('vocabulario')), 'abierto');
    });
  });
  test('migración 3 → 4: al abrir la app queda una copia del original (respaldo-v3)', function () {
    var original = JSON.stringify(V3.data);
    var fake = fakeStorage({});
    fake.data[KEY] = original;
    withStorage(fake, function () {
      var s = App.progress.load();
      eq(App.progress.saveBlocked, null);
      V3_SECTIONS.forEach(function (k) { deepEq(withoutV4(s)[k], V3.data[k], k); });
      eq(fake.getItem(App.progress.backupKey('v3')), original, 'copia del original');
      App.progress.recordActivity(true);
      var stored = JSON.parse(fake.getItem(KEY));
      eq(stored.formatVersion, CURRENT);
      eq(stored.settings.furigana, 'siempre');
      var again = App.progress.load();
      deepEq(withoutV4(again).cards, V3.data.cards, 'tarjetas al volver a abrir');
      eq(fake.getItem(App.progress.backupKey('v3')), original, 'la copia no cambia');
    });
  });
  test('migración 3 → 4: si no se puede hacer la copia, no se guarda encima', function () {
    var fake = fakeStorage({});
    var original = JSON.stringify(V3.data);
    fake.data[KEY] = original;
    var realSet = fake.setItem;
    fake.setItem = function (k, v) { if (k.indexOf(':respaldo-') !== -1) throw new Error('lleno'); realSet(k, v); };
    withStorage(fake, function () {
      App.progress.load();
      eq(App.progress.saveBlocked, 'sin-copia');
      App.progress.recordActivity(true);
      eq(fake.getItem(KEY), original);
    });
  });
  test('migración: un archivo exportado con la app 1.2 (formato 3) se puede importar', function () {
    var result = App.progress.parseImport(JSON.stringify(V3));
    ok(result.ok, result.error);
    V3_SECTIONS.forEach(function (k) { deepEq(withoutV4(result.state)[k], V3.data[k], k); });
    eq(result.state.formatVersion, CURRENT);
    eq(result.exportedAt, '2026-12-03');
  });
  test('importar un archivo viejo mantiene la furigana y la meta de palabras de este dispositivo', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.defaults(); s.settings.furigana = 'nunca'; s.settings.newWordsGoal = 5;
      App.progress.replaceState(s);
      var r = App.progress.parseImport(JSON.stringify(V3));
      eq(r.state.settings.furigana, 'nunca'); eq(r.state.settings.newWordsGoal, 5);
    });
  });
  test('migración 1 → 4 y 2 → 4 de un salto: no se pierde nada', function () {
    var a = App.progress.sanitize(App.progress.migrate(copy(V1.data)));
    V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(a)[k], V1.data[k], 'v1.' + k); });
    var b = App.progress.sanitize(App.progress.migrate(copy(V2.data)));
    V2_SECTIONS.forEach(function (k) { deepEq(withoutV3(b)[k], V2.data[k], 'v2.' + k); });
    eq(a.formatVersion, 4); eq(b.formatVersion, 4);
  });
  test('formato 4: exportar e importar conserva palabras, diálogos y ajustes nuevos', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.sanitize(App.progress.migrate(copy(V3.data)));
      s.cards['vocab:gakusei'] = App.srs.review(null, true, D0);
      s.cards['gram:gram-desu'] = App.srs.newCard(D0);
      s.dialogs['hora-precio'] = { first: D0, n: 3 };
      s.counters.shadow = 7; s.settings.furigana = 'no-domina'; s.settings.newWordsGoal = 10;
      App.progress.replaceState(s);
      var r = App.progress.parseImport(App.progress.exportText());
      ok(r.ok, r.error);
      deepEq(r.state, App.progress.state);
      eq(r.summary.words, 1);
    });
  });
  test('formato 4: datos raros en lo nuevo se corrigen sin romper nada', function () {
    var s = App.progress.sanitize({ settings: { furigana: '<b>', newWordsGoal: 999 }, counters: { shadow: -4 },
      dialogs: { '<x>': { n: 2 }, 'ok-id': { first: 'ayer', n: 'mucho' } } });
    eq(s.settings.furigana, 'siempre'); eq(s.settings.newWordsGoal, 50); eq(s.counters.shadow, 0);
    ok(!s.dialogs['<x>']); ok(App.dates.isValidKey(s.dialogs['ok-id'].first)); eq(s.dialogs['ok-id'].n, 1);
    var keep = App.progress.sanitize(App.progress.migrate({ formatVersion: 3, settings: { furigana: 'nunca' } }));
    eq(keep.settings.furigana, 'nunca', 'la migración no pisa un valor que ya existe');
  });
  test('otra pestaña con la versión 1.2 (formato 3) no borra lo de la Fase 2', function () {
    withStorage(fakeStorage({}), function () {
      var s = App.progress.sanitize(App.progress.migrate(copy(V3.data)));
      s.settings.furigana = 'nunca'; s.settings.newWordsGoal = 5; s.counters.shadow = 4;
      s.dialogs['hora-precio'] = { first: D0, n: 1 };
      s.cards['vocab:gakusei'] = App.srs.newCard(D0);
      s.cards['gram:gram-desu'] = App.srs.newCard(D0);
      s.lessons['gram-desu'] = { done: true, doneAt: D0, step: 0 };
      App.progress.replaceState(s);
      // La pestaña vieja se abrió ANTES de actualizar: no conoce nada de la Fase 2
      var oldTab = copy(V3.data);
      oldTab.days['2026-12-04'] = { min: 3, ans: 2, ok: 2 };
      ok(App.progress.externalChange(JSON.stringify(oldTab)));
      var st = App.progress.state;
      eq(st.settings.furigana, 'nunca'); eq(st.settings.newWordsGoal, 5); eq(st.counters.shadow, 4);
      ok(st.dialogs['hora-precio'], 'diálogos'); ok(st.cards['vocab:gakusei'], 'palabras');
      ok(st.cards['gram:gram-desu'], 'tarjeta de gramática'); ok(st.lessons['gram-desu'] && st.lessons['gram-desu'].done, 'lección de gramática terminada');
      eq(st.days['2026-12-04'].ans, 2, 'lo nuevo de la otra pestaña también');
    });
  });

  test('importar con el almacenamiento lleno: de verdad no cambia nada (ni en memoria)', function () {
    var fake = fakeStorage({});
    withStorage(fake, function () {
      App.progress.replaceState(App.progress.sanitize(App.progress.migrate(copy(V3.data))));
      var before = JSON.stringify(App.progress.state);
      var realSet = fake.setItem;
      fake.setItem = function (k, v) { if (k === KEY) throw new Error('lleno'); realSet(k, v); };
      ok(!App.progress.replaceState(App.progress.parseImport(JSON.stringify(V1)).state), 'debe decir que no se pudo');
      eq(JSON.stringify(App.progress.state), before, 'en memoria sigue lo de antes');
    });
  });
  test('ids: todas las tarjetas, lecciones, diálogos y temas pasan la validación del guardado (máx. 40)', function () {
    var ids = App.data.vocab.map(function (w) { return 'vocab:' + w.id; })
      .concat(Object.keys(App.data.lessons).map(function (l) { return 'gram:' + l; }))
      .concat(App.data.dialogs.map(function (d) { return d.id; }))
      .concat(App.data.dojoTopics.map(function (t) { return t.id; }));
    ids.forEach(function (id) { ok(id.length <= 40 && /^[\w\-:\u3040-\u30ff\u4e00-\u9fff]+$/.test(id), 'id que el guardado descartaría: ' + id); });
  });

  // =====================================================================
  // 13. Modo de prueba (?dev=1): perfil aparte
  // =====================================================================
  test('modo de prueba: el perfil de prueba guarda en otra clave y no toca el progreso real', function () {
    var fake = fakeStorage({});
    var real = JSON.stringify(App.progress.sanitize(App.progress.migrate(copy(V3.data))));
    fake.data[KEY] = real;
    withStorage(fake, function () {
      App.progress.useProfile('prueba');
      try {
        var s = App.progress.load();
        eq(Object.keys(s.cards).length, 0, 'el perfil de prueba empieza vacío');
        App.progress.introduceCards(['vocab:gakusei']);
        App.progress.recordActivity(true);
        App.progress.resetAll();
        eq(fake.getItem(KEY), real, 'el progreso real sigue igual');
        ok(fake.getItem(KEY + ':prueba'), 'lo de prueba va en su propia clave');
        eq(App.progress.storageKey, KEY + ':prueba');
      } finally {
        App.progress.useProfile('');
      }
      eq(App.progress.storageKey, KEY);
    });
  });
  test('modo de prueba: sin ?dev=1 está apagado (nada se desbloquea solo)', function () {
    ok(!App.dev.on, 'en las pruebas no hay ?dev=1');
    ok(!App.dev.unlockAll() && !App.dev.allKnown());
  });

  // ---------------------------------------------------------------------
  function run() {
    return tests.map(function (t) {
      try { t.fn(); return { name: t.name, ok: true }; } catch (e) { return { name: t.name, ok: false, error: e.message }; }
    });
  }

  App.tests = { run: run, count: function () { return tests.length; } };
})(window.App = window.App || {});
