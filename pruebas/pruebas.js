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
      else ok(['days', 'hours', 'mastered', 'goals', 'reviews', 'paper', 'plans', 'dojoSesiones', 'dojoEjercicios', 'dojoTemas'].indexOf(w.type) !== -1 && w.n > 0, s.id + ': condición rara');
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
  // Lo que añadió el formato 3 (app 1.2.0). Para comparar con progresos
  // viejos, se quita de una COPIA y se compara el resto, que debe ser idéntico.
  var NEW_IN_3 = { settings: ['dailyGoalOn', 'reviewCard'], top: ['dailyGoalDays'] };
  function withoutV3(state) {
    var c = copy(state);
    NEW_IN_3.settings.forEach(function (k) { if (c.settings) delete c.settings[k]; });
    NEW_IN_3.top.forEach(function (k) { delete c[k]; });
    return c;
  }

  test('migración: el formato actual es el 3', function () {
    eq(CURRENT, 3);
    var d = App.progress.defaults();
    eq(d.formatVersion, 3);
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
    eq(Object.keys(migrated).sort().join(','), V1_SECTIONS.concat(['formatVersion', 'dojo', 'dailyGoalDays']).sort().join(','));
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
  test('dōjō: los 10 temas existen, con id único', function () {
    var ids = App.data.dojoTopics.map(function (t) { return t.id; });
    eq(ids.length, 10);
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
    eq(migrated.formatVersion, 3);
    var old = withoutV3(migrated);
    V2_SECTIONS.forEach(function (k) { deepEq(old[k], V2.data[k], k); });
    eq(Object.keys(migrated).sort().join(','), V2_SECTIONS.concat(['formatVersion', 'dailyGoalDays']).sort().join(','), 'nada inventado');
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
      eq(stored.formatVersion, 3);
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
    eq(result.state.formatVersion, 3);
    eq(result.summary.dojo, 23);
    eq(result.exportedAt, '2026-12-02');
  });
  test('migración 1 → 3 de un salto: no se pierde nada', function () {
    var fake = fakeStorage({});
    fake.data[KEY] = JSON.stringify(V1.data);
    withStorage(fake, function () {
      var s = App.progress.load();
      V1_SECTIONS.forEach(function (k) { deepEq(withoutV3(s)[k], V1.data[k], k); });
      eq(s.formatVersion, 3);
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
      eq(JSON.parse(fake.getItem(KEY)).formatVersion, 3, 'guardado ya convertido');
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

  // ---------------------------------------------------------------------
  function run() {
    return tests.map(function (t) {
      try { t.fn(); return { name: t.name, ok: true }; } catch (e) { return { name: t.name, ok: false, error: e.message }; }
    });
  }

  App.tests = { run: run, count: function () { return tests.length; } };
})(window.App = window.App || {});
