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
      else ok(['days', 'hours', 'mastered', 'goals', 'reviews', 'paper', 'plans'].indexOf(w.type) !== -1 && w.n > 0, s.id + ': condición rara');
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
    var text = JSON.stringify({ app: window.APP_CONFIG.exportId, formatVersion: 1, data: original });
    var result = App.progress.parseImport(text);
    ok(result.ok, result.error);
    eq(result.state.cards['kana:か'].stage, 1);
    eq(result.state.days[D0].min, 30);
    eq(result.summary.daysStudied, 1);
    eq(result.summary.stamps, 1);
  });

  // ---------------------------------------------------------------------
  function run() {
    return tests.map(function (t) {
      try { t.fn(); return { name: t.name, ok: true }; } catch (e) { return { name: t.name, ok: false, error: e.message }; }
    });
  }

  App.tests = { run: run, count: function () { return tests.length; } };
})(window.App = window.App || {});
