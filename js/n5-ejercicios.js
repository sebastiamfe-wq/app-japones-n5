/*
 * n5-ejercicios.js — Ejercicios de la Fase 2 (lógica, sin pantalla).
 *
 * 1. PRÁCTICA DE PALABRAS (cuenta para el repaso espaciado):
 *      significado  ver la palabra y elegir qué significa
 *      escribir     ver el significado y escribirla en romaji (se convierte a kana)
 *      oido         oírla y elegir qué significa
 *      frase        elegir la palabra que falta en su frase de ejemplo
 *
 * 2. EJERCICIOS ESCRITOS CON FRASES EN BLOQUES (gramática y Dōjō). Cada uno
 *    es un objeto con type y una frase s (ver js/n5.js para los bloques):
 *      completar  { s: 'watashi [は] gakusei です。', options: ['は','も','の'], es, explain }
 *                 el hueco [ ] es la respuesta; options usa la misma escritura
 *                 de bloques (partículas o ids de palabras)
 *      error      { s: '*田中 san は isha {じゃありません|です}。', es, explain }
 *                 {correcto|lo que se muestra}: hay que tocar el bloque equivocado
 *      ordenar    { s: 'kore は watashi の saifu です。', es, explain? }
 *                 se parte sola en bloques (cada palabra con sus partículas)
 *      elegir     { prompt, s?, options: [frases o bloques], answer: índice, explain }
 *      lectura    { s: '#600:en', options: ['ろっぴゃくえん', …], explain }
 *                 elegir cómo se lee (se muestra SIN furigana)
 *      escribir   { s: '#300:en', explain }  escribir cómo se lee, en romaji
 *    fromItem() los convierte en ejercicios del motor (js/motor.js) y anota
 *    qué palabras usan (words), para mostrarlos solo si ya las conoce.
 *
 * 3. REPASO: dueCards() y reviewExercises() mezclan caracteres, palabras y
 *    gramática que tocan hoy.
 */
(function (App) {
  'use strict';

  var BLANK = '＿';
  function shuffle(a) { return App.kana.shuffle(a); }
  function sample(a, n) { return shuffle(a.slice()).slice(0, n); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  // ==================================================================
  // 1. Práctica de palabras
  // ==================================================================
  var WORD_KINDS = ['significado', 'escribir', 'oido', 'frase'];
  var KIND_TEXT = {
    mezcla: { title: 'Mezcla', desc: 'Un poco de todo.' },
    significado: { title: 'De japonés a español', desc: 'Ves la palabra y eliges qué significa.' },
    escribir: { title: 'De español a japonés', desc: 'Ves el significado y la escribes en romaji (se convierte sola).' },
    oido: { title: 'De oído', desc: 'La escuchas y eliges qué significa.' },
    frase: { title: 'En una frase', desc: 'Eliges la palabra que falta en una frase.' }
  };

  function meaning(w) { return w.es[0]; }
  // «quién» y «quién (con respeto)» son casi lo mismo: no pueden ir juntas
  function base(m) { return String(m).replace(/\s*\(.*?\)/g, '').trim().toLowerCase(); }

  /** Otras palabras para las opciones: mismo tipo y situación primero, sin significados repetidos. */
  function distractors(w, n, pool) {
    var mine = w.es.join('|');
    var used = w.es.map(base);
    var all = shuffle((pool || App.n5.allWords()).filter(function (o) {
      return o.id !== w.id && o.es.join('|') !== mine && App.romaji.normalize(o.kana) !== App.romaji.normalize(w.kana);
    }));
    var sit = (w.topics[0] || '').split('/')[0];
    function score(o) {
      return (o.type === w.type ? 0 : 2) + ((o.topics[0] || '').split('/')[0] === sit ? 0 : 1);
    }
    all.sort(function (a, b) { return score(a) - score(b); });
    var out = [];
    all.forEach(function (o) {
      if (out.length >= n || o.es.some(function (m) { return used.indexOf(base(m)) !== -1; })) return;
      used.push(base(meaning(o)));
      out.push(o);
    });
    return out;
  }

  // Lecturas aceptadas al escribirla: la suya y las de palabras que significan
  // exactamente lo mismo (なん / なに = «qué»), para no castigar una respuesta correcta
  function acceptFor(w) {
    var list = App.n5.readings(w);
    App.n5.allWords().forEach(function (o) {
      if (o.id !== w.id && o.es.join('|') === w.es.join('|')) list = list.concat(App.n5.readings(o));
    });
    return uniq(list);
  }

  // El bloque de la palabra en su frase de ejemplo (solo si aparece una vez, sin conjugar)
  function exampleGap(w) {
    if (!w.ex) return null;
    var bl = App.n5.parse(w.ex[0]);
    var at = [];
    bl.forEach(function (b, i) { if (b.kind === 'word' && b.id === w.id && !b.form) at.push(i); });
    if (at.length !== 1) return null;
    return { blocks: bl, index: at[0] };
  }

  function wordExercise(w, kind) {
    var card = App.n5.cardId(w.id);
    var wordSegs = App.n5.wordSegs(w).map(function (s) { return { t: s.t, r: s.r, w: w.id }; });
    var why = w.jp + (App.n5.hasKanji(w.jp) ? ' (' + w.kana + ')' : '') + ' = ' + w.es.join(', ') + '.';
    if (kind === 'frase') {
      var g = exampleGap(w);
      // Opciones del mismo tipo que se ESCRIBAN distinto (私 = わたし y わたくし no sirven juntas)
      var seenJp = [w.jp];
      var others = g ? distractors(w, 6, App.n5.allWords().filter(function (o) { return o.type === w.type; })).filter(function (o) {
        if (seenJp.indexOf(o.jp) !== -1) return false;
        seenJp.push(o.jp);
        return true;
      }).slice(0, 3) : [];
      if (!g || others.length < 2) kind = 'significado';
      else {
        var info = App.n5.sentence(g.blocks);
        var furi = [];
        info.infos.forEach(function (inf, i) {
          if (i === g.index) furi.push({ gap: true });
          else furi = furi.concat(inf.segs);
        });
        var opts = [w].concat(others);
        var optionFuri = {};
        opts.forEach(function (o) { optionFuri[o.jp] = App.n5.wordSegs(o).map(function (s) { return { t: s.t, r: s.r, w: o.id }; }); });
        return {
          type: 'completar', prompt: 'Elige la palabra que falta', text: furi.map(function (s) { return s.gap ? BLANK : s.t; }).join(''),
          furi: furi, options: shuffle(opts.map(function (o) { return o.jp; })), optionFuri: optionFuri, answer: w.jp,
          translation: w.ex[1], explain: why, full: info.segs, say: info.say, card: card, words: [w.id], key: 'w:frase:' + w.id
        };
      }
    }
    if (kind === 'escribir') {
      var accept = acceptFor(w);
      return {
        type: 'escribir', prompt: 'Escríbela en japonés', show: '«' + w.es.join(', ') + '»',
        hint: App.n5.TYPES[w.type] + (w.level ? ' · ' + App.n5.LEVELS[w.level] : ''),
        accept: accept, katakana: /^[ァ-ヺー]+$/.test(w.kana), answer: w.kana,
        full: wordSegs, say: w.kana, explain: why, card: card, words: [w.id], key: 'w:escribir:' + w.id
      };
    }
    var opts2 = shuffle([meaning(w)].concat(distractors(w, 3).map(meaning)));
    if (kind === 'oido') {
      return {
        type: 'elegir', prompt: 'Escucha. ¿Qué significa?', audio: w.kana, audioFallback: w.kana,
        options: opts2, answer: meaning(w), explain: why, full: wordSegs, say: w.kana,
        card: card, words: [w.id], key: 'w:oido:' + w.id
      };
    }
    return {
      type: 'elegir', prompt: '¿Qué significa?', show: w.jp, showFuri: wordSegs,
      options: opts2, answer: meaning(w), explain: why, say: w.kana, speakAfter: true,
      card: card, words: [w.id], key: 'w:significado:' + w.id
    };
  }

  /**
   * Una tanda de práctica: una pregunta por palabra (así cada palabra cuenta
   * una sola vez en el repaso de hoy). kind: 'mezcla' o uno de WORD_KINDS.
   */
  function wordSession(words, kind, n, hasVoice) {
    var list = sample(words, n || 12);
    var kinds = WORD_KINDS.filter(function (k) { return k !== 'oido' || hasVoice; });
    return list.map(function (w, i) {
      var k = kind === 'mezcla' || !kind ? kinds[i % kinds.length] : kind;
      if (k === 'oido' && !hasVoice) k = 'significado';
      return wordExercise(w, k);
    });
  }

  /** Palabras aprendidas, las más frágiles primero (para practicar «todas»). */
  function weakestWords(n) {
    var cards = App.progress.state.cards;
    return App.n5.allWords().filter(function (w) { return cards[App.n5.cardId(w.id)]; }).map(function (w) {
      var c = cards[App.n5.cardId(w.id)];
      return { w: w, k: (App.srs.MAX_STAGE + 1 - c.stage) + c.lapses * 0.5 + Math.random() * 3 };
    }).sort(function (a, b) { return b.k - a.k; }).slice(0, n).map(function (x) { return x.w; });
  }

  // ==================================================================
  // 2. Ejercicios escritos con frases en bloques
  // ==================================================================
  // 'は' → 'は'; 'kono' → 'この'; 'watashi は gakusei です。' → frase
  function surfaceOf(tokens) {
    var s = App.n5.sentence(tokens);
    return s.ok ? s.text : null;
  }
  function segsOf(tokens) { return App.n5.sentence(tokens).segs; }

  // Bloques que forman cada pedazo para «ordenar»: una palabra con las
  // partículas y terminaciones que la siguen (わたしは / がくせいです)
  function chunks(s) {
    var info = App.n5.sentence(s);
    var out = [];
    info.blocks.forEach(function (b, i) {
      var inf = info.infos[i];
      if (!inf) return;
      if (b.kind === 'punct' && i === info.blocks.length - 1) return; // el punto final no se ordena
      var attach = b.kind === 'gram' || b.kind === 'punct' || (b.kind === 'word' && App.n5.word(b.id) && App.n5.word(b.id).type === 'sufijo');
      if (attach && out.length) {
        var last = out[out.length - 1];
        last.segs = last.segs.concat(inf.segs);
      } else {
        out.push({ segs: inf.segs.slice() });
      }
    });
    return out.map(function (c) { return { text: c.segs.map(function (x) { return x.t; }).join(''), segs: c.segs }; });
  }

  function hideReadings(segs) { return segs.map(function (s) { return { t: s.t }; }); }

  /** Convierte un ejercicio escrito en bloques en un ejercicio del motor. */
  function fromItem(item, where) {
    var ex = { explain: item.explain, translation: item.es, bucket: 'frases' };
    var words = [];
    function use(tokens) { App.n5.sentence(tokens).words.forEach(function (id) { if (words.indexOf(id) === -1) words.push(id); }); }

    if (item.type === 'completar') {
      var bl = App.n5.parse(item.s);
      var gi = -1;
      bl.forEach(function (b, i) { if (b.gap) gi = i; });
      var info = App.n5.sentence(bl.map(function (b) { var c = Object.assign({}, b); delete c.gap; return c; }));
      var furi = [];
      info.infos.forEach(function (inf, i) { if (i === gi) furi.push({ gap: true }); else if (inf) furi = furi.concat(inf.segs); });
      var answer = info.infos[gi] ? info.infos[gi].text : '';
      var optFuri = {};
      var options = (item.options || []).map(function (o) {
        var segs = segsOf(o);
        var text = surfaceOf(o);
        optFuri[text] = segs;
        use(o);
        return text;
      });
      use(info.blocks);
      Object.assign(ex, { type: 'completar', text: furi.map(function (s) { return s.gap ? BLANK : s.t; }).join(''), furi: furi,
        options: shuffle(options), optionFuri: optFuri, answer: answer, full: info.segs, say: info.say });
    } else if (item.type === 'error') {
      var bl2 = App.n5.parse(item.s);
      var wi = -1;
      var pieces = [], pieceFuri = [];
      bl2.forEach(function (b, i) {
        var shown = b.wrong ? App.n5.parseToken(b.wrong) : b;
        if (b.wrong) wi = i;
        var inf = App.n5.blockInfo(shown);
        pieces.push(inf ? inf.text : '?');
        pieceFuri.push(inf ? inf.segs : [{ t: '?' }]);
      });
      var fixed = App.n5.sentence(bl2.map(function (b) { var c = Object.assign({}, b); delete c.wrong; return c; }));
      use(fixed.blocks);
      use(bl2.map(function (b) { return b.wrong ? App.n5.parseToken(b.wrong) : b; }));
      Object.assign(ex, { type: 'error', prompt: item.prompt || (item.es ? 'Quiere decir «' + item.es + '», pero hay un error. Toca el bloque equivocado.' : 'Hay un error. Toca el bloque equivocado.'),
        pieces: pieces, pieceFuri: pieceFuri, wrong: wi, fix: fixed.infos[wi] ? fixed.infos[wi].text : '',
        fixedText: fixed.text, full: fixed.segs, say: fixed.say });
      delete ex.translation; // ya va en la consigna
    } else if (item.type === 'ordenar') {
      var ch = chunks(item.s);
      var inf3 = App.n5.sentence(item.s);
      use(inf3.blocks);
      Object.assign(ex, { type: 'ordenar', blocks: ch.map(function (c) { return c.text; }), blockFuri: ch.map(function (c) { return c.segs; }),
        joiner: '', meaning: item.es, full: inf3.segs, say: inf3.say,
        explain: item.explain || 'En japonés, lo que se dice de algo va al final: ' + inf3.text });
      delete ex.translation;
    } else if (item.type === 'elegir') {
      var optFuri2 = {};
      var texts = (item.options || []).map(function (o) { var t = surfaceOf(o); optFuri2[t] = segsOf(o); use(o); return t; });
      if (item.s) use(item.s);
      var shownInfo = item.s ? App.n5.sentence(item.s) : null;
      var right = (item.options || [])[item.answer];
      var fullInfo = App.n5.sentence(right && /\s|。/.test(right) ? right : (item.s || right || ''));
      Object.assign(ex, { type: 'elegir', prompt: item.prompt, options: shuffle(texts.slice()), optionFuri: optFuri2,
        answer: texts[item.answer], full: fullInfo.ok ? fullInfo.segs : null, say: fullInfo.ok ? fullInfo.say : null });
      if (shownInfo) { ex.show = shownInfo.text; ex.showFuri = shownInfo.segs; }
    } else if (item.type === 'lectura') {
      var inf4 = App.n5.sentence(item.s);
      use(inf4.blocks);
      Object.assign(ex, { type: 'elegir', prompt: item.prompt || '¿Cómo se lee?', show: inf4.text, showFuri: hideReadings(inf4.segs),
        options: shuffle((item.options || []).slice()), answer: inf4.kana, say: inf4.say, full: inf4.segs });
    } else if (item.type === 'escribir') {
      var inf5 = App.n5.sentence(item.s);
      use(inf5.blocks);
      Object.assign(ex, { type: 'escribir', prompt: item.prompt || 'Escribe cómo se lee (en romaji)', show: inf5.text, showFuri: hideReadings(inf5.segs),
        accept: [inf5.kana], answer: inf5.kana, say: inf5.say, full: inf5.segs, katakana: false });
    } else {
      return null;
    }
    ex.words = words;
    ex.needs = [];
    ex.key = (where || 'n5') + ':' + item.type + ':' + item.s + ':' + (item.prompt || '') + ':' + (item.options ? item.options.join('/') : '');
    return ex;
  }

  /** Problemas de un ejercicio escrito en bloques (para las pruebas). */
  function validateItem(item, where) {
    var p = [];
    where = where || ('ejercicio «' + (item && item.s) + '»');
    function need(c, m) { if (!c) p.push(where + ': ' + m); }
    if (!item || ['completar', 'error', 'ordenar', 'elegir', 'lectura', 'escribir'].indexOf(item.type) === -1) return [where + ': tipo desconocido ' + (item && item.type)];
    var V = App.n5.validateSentence;
    if (item.type === 'completar') p = p.concat(V(item.s, where, { marks: true, gap: true }));
    else if (item.type === 'error') p = p.concat(V(item.s, where, { marks: true, wrong: true }));
    else if (item.s) p = p.concat(V(item.s, where, { fragment: item.type === 'lectura' || item.type === 'escribir' || item.type === 'elegir' }));
    (item.options || []).forEach(function (o) { if (item.type !== 'lectura') p = p.concat(V(o, where + ' (opción «' + o + '»)', { fragment: true })); });
    if (item.type !== 'ordenar' && item.type !== 'escribir') need(item.explain, 'falta explain');
    if (item.type === 'ordenar' || item.type === 'completar' || item.type === 'error') need(item.es, 'falta es (la traducción)');
    if (item.type === 'elegir') {
      need(item.prompt, 'falta prompt');
      need(typeof item.answer === 'number' && item.answer >= 0 && item.answer < (item.options || []).length, 'answer debe ser el índice de la opción correcta');
    }
    if (item.type === 'lectura') need((item.options || []).indexOf(App.n5.sentence(item.s).kana) !== -1, 'ninguna opción es la lectura correcta (' + App.n5.sentence(item.s).kana + ')');
    if (!p.length) {
      var ex = fromItem(item, 'validar');
      if (!ex) p.push(where + ': no se pudo convertir');
      else {
        p = p.concat(App.engine.validate(ex).map(function (m) { return where + ': ' + m; }));
        if (ex.type === 'ordenar') need(ex.blocks.length >= 2 && uniq(ex.blocks).length >= 2, 'para ordenar hacen falta al menos 2 bloques distintos');
        if (ex.type === 'completar') need(ex.options.indexOf(ex.answer) !== -1, 'la respuesta (' + ex.answer + ') no está entre las opciones');
      }
    }
    return p;
  }

  /** Palabras que usa una lección de gramática (ejemplos y práctica). */
  function lessonWords(lesson) {
    var words = [];
    function add(s) { App.n5.sentence(s).words.forEach(function (id) { if (words.indexOf(id) === -1) words.push(id); }); }
    (lesson.examples || []).forEach(function (e) { add(e.s); });
    (lesson.practice || []).forEach(function (it) {
      var ex = fromItem(it, lesson.id);
      if (ex) ex.words.forEach(function (id) { if (words.indexOf(id) === -1) words.push(id); });
    });
    return words;
  }

  function lessonExercises(lesson, id) {
    return shuffle((lesson.practice || []).map(function (it) { return fromItem(it, id); }).filter(Boolean)).map(function (ex) {
      return App.engine.finalize(ex, id);
    });
  }

  // ==================================================================
  // 3. Repaso: lo que toca hoy (caracteres, palabras y gramática)
  // ==================================================================
  function dueCards() {
    var s = App.progress.state;
    return App.srs.dueIds(s.cards, App.dates.today()).filter(function (id) {
      if (id.indexOf('kana:') === 0) return !!App.kana.get(id.slice(5));
      if (id.indexOf('vocab:') === 0) return !!App.n5.word(id.slice(6));
      if (id.indexOf('gram:') === 0) { var l = App.data.lessons[id.slice(5)]; return !!(l && l.practice && l.practice.length); }
      return false;
    });
  }

  /** Ejercicios para una tanda de repaso (lista de ids de tarjetas). */
  function reviewExercises(ids, hasVoice) {
    var kana = [], out = [];
    var kinds = WORD_KINDS.filter(function (k) { return k !== 'oido' || hasVoice; });
    ids.forEach(function (id, i) {
      if (id.indexOf('kana:') === 0) kana.push(id.slice(5));
      else if (id.indexOf('vocab:') === 0) {
        var w = App.n5.word(id.slice(6));
        out.push({ type: 'motor', ex: App.engine.finalize(wordExercise(w, kinds[i % kinds.length]), 'repaso'), card: id });
      } else if (id.indexOf('gram:') === 0) {
        var lid = id.slice(5);
        var item = App.ui && App.ui.pick ? App.ui.pick(App.data.lessons[lid].practice) : App.data.lessons[lid].practice[0];
        var ex = fromItem(item, lid);
        if (ex) out.push({ type: 'motor', ex: App.engine.finalize(ex, lid), card: id });
      }
    });
    if (kana.length) out = out.concat(App.exercises.mix(kana, kana.length, ['leer', 'oir', 'parecidos']));
    return shuffle(out);
  }

  App.n5ex = {
    WORD_KINDS: WORD_KINDS, KIND_TEXT: KIND_TEXT,
    distractors: distractors, acceptFor: acceptFor, wordExercise: wordExercise, wordSession: wordSession, weakestWords: weakestWords,
    chunks: chunks, fromItem: fromItem, validateItem: validateItem, lessonWords: lessonWords, lessonExercises: lessonExercises,
    dueCards: dueCards, reviewExercises: reviewExercises
  };
})(window.App = window.App || {});
