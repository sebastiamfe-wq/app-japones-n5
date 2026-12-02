/*
 * motor.js — Motor genérico de ejercicios (la parte lógica, sin pantalla).
 *
 * Lo usa el Dōjō y está pensado para crecer en la Fase 2 (partículas,
 * gramática) SIN reescribirlo: un tema nuevo solo trae datos.
 *
 * Aquí está:
 *   - el formato de cada TIPO de ejercicio y cómo se comprueba (check),
 *   - la validación de ejercicios y de temas (la usan las pruebas),
 *   - los GENERADORES, que crean ejercicios a partir del contenido de un
 *     tema (grupos de confusiones, pares mínimos, frases…),
 *   - build() y pick(): reunir los ejercicios posibles de un tema según lo
 *     que ella ya sabe, y elegir una tanda variada.
 * El dibujo de cada tipo y el reproductor de sesiones están en motor-vista.js.
 *
 * TIPOS DE EJERCICIO (campos de cada objeto; «explain» es la explicación que
 * se muestra al responder, sobre todo si se falla):
 *
 *   reconocer  ver un carácter, palabra o frase y dar su lectura.
 *              { show, reading, meaning?, options?, answer?, explain? }
 *              Sin options se escribe en romaji (acepta macrones, ou/oo…);
 *              con options se elige (answer = la lectura correcta).
 *   elegir     elegir entre opciones parecidas.
 *              { prompt, show?, mark?, translation?, audio?, options, answer,
 *                marks?: { opción: rasgo }, explain }
 *              mark = posición del carácter resaltado dentro de show.
 *   oido       par mínimo de oído: suena una y se elige cuál fue.
 *              { options: [{ jp, meaning }], answer: índice, explain }
 *   completar  llenar el espacio en blanco (＿) eligiendo una opción.
 *              { text: 'い＿', options, answer, meaning?, translation?, explain }
 *   error      encontrar la pieza equivocada y tocarla.
 *              { pieces: ['い', 'め'], wrong: 1, fix: 'ぬ', meaning?, prompt?, explain }
 *   ordenar    tocar bloques en orden para formar una palabra o frase.
 *              { blocks: ['き', 'ょ', 'う'] (en el orden correcto), meaning?,
 *                joiner?: '' o ' ', explain? }
 *   papel      escribir en el cuaderno y autoevaluarse.
 *              { prompt, show?, hint?, answer, audio?, explain? }
 *   dictado    oír una palabra y escribirla (el romaji se convierte a kana).
 *              { word, meaning, romaji?, explain? }
 *   escribir   ver algo (un significado, un precio…) y escribir su lectura
 *              en romaji, que se convierte a kana (Fase 2).
 *              { prompt, show?, hint?, accept: [lecturas en kana], katakana?, explain }
 *
 * Campos opcionales de la Fase 2 (solo para DIBUJAR con furigana; la
 * comprobación usa los textos de siempre). Los crea js/n5-ejercicios.js:
 *   showFuri    pedazos [{t, r}] de show          furi   la frase de completar (con {gap})
 *   optionFuri  { texto de la opción: pedazos }   blockFuri / pieceFuri  de ordenar / error
 *   audio       (elegir) lo que suena al empezar  full + say  la frase correcta, al responder
 *   words       ids de palabras que usa (solo sale si ya las conoce)
 *   card        tarjeta del repaso a la que cuenta (en el repaso y la práctica de palabras)
 *
 * Campo opcional en todos: speakKana = kana cuyo sonido se ofrece con un
 * botón de audio (se usa la voz del sistema, ver voz.js).
 *
 * Campos que el motor completa solo (finalize):
 *   key    identificador del ejercicio (para no repetir en una sesión)
 *   needs  textos en japonés que ella tiene que saber leer; si no conoce
 *          todos sus caracteres, el ejercicio no aparece.
 */
(function (App) {
  'use strict';

  var BLANK = '＿';
  var TYPES = ['reconocer', 'elegir', 'oido', 'completar', 'error', 'ordenar', 'papel', 'dictado', 'escribir'];
  var JP = /[ぁ-ゖァ-ヺー]/;

  function isJapanese(s) { return typeof s === 'string' && JP.test(s); }
  function shuffle(a) { return App.kana.shuffle(a); }
  function uniq(list) { return list.filter(function (x, i) { return list.indexOf(x) === i; }); }
  function romajiOf(jp) { return App.romaji.toHepburn(String(jp).replace(/\s+/g, ' ')); }
  function nonEmpty(s) { return typeof s === 'string' && s.trim().length > 0; }

  // Quita el tenten y el maru: が → か, ぱ → は
  function stripMarks(text) {
    return String(text).normalize('NFD').replace(/[゙゚]/g, '').normalize('NFC');
  }
  function markOf(ch) {
    var d = ch.normalize('NFD');
    if (d.indexOf('゙') !== -1) return 'tenten';
    if (d.indexOf('゚') !== -1) return 'maru';
    return null;
  }
  var SMALL = { 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ャ': 'ヤ', 'ュ': 'ユ', 'ョ': 'ヨ',
    'ァ': 'ア', 'ィ': 'イ', 'ゥ': 'ウ', 'ェ': 'エ', 'ォ': 'オ', 'っ': 'つ', 'ッ': 'ツ' };
  function bigOf(text) { return Array.from(text).map(function (c) { return SMALL[c] || c; }).join(''); }

  // Lectura sílaba por sílaba: きって → き (ki) · っ (pausa) · て (te)
  function breakdown(word) {
    return App.kana.tokens(word).map(function (t) {
      if (t === 'っ' || t === 'ッ') return t + ' (pausa)';
      if (t === 'ー') return 'ー (alarga la vocal)';
      var item = App.kana.get(t);
      return t + ' (' + (item ? item.romaji : romajiOf(t)) + ')';
    }).join(' · ');
  }

  function readingExplain(show, reading, meaning, special) {
    var text = 'Se lee «' + reading + '»' + (meaning ? ' (' + meaning + ')' : '') + '.';
    var compact = String(show).replace(/\s+/g, '');
    if (!special && !/\s/.test(show) && App.kana.tokens(compact).length > 1 && App.kana.tokens(compact).length <= 8) {
      text += ' Sílaba por sílaba: ' + breakdown(compact) + '.';
    }
    return text;
  }

  // ==================================================================
  // Comprobar respuestas (funciones puras: las usan la pantalla y las pruebas)
  // ==================================================================
  var check = {
    // 'ok' | 'casi' | 'no'
    reconocer: function (ex, value) {
      if (ex.options) return value === (ex.answer || ex.reading) ? 'ok' : 'no';
      var item = App.kana.get(ex.show);
      if (item) {
        var t = String(value || '').trim().toLowerCase();
        return (App.kana.acceptsRomaji(item, t) || t === item.typing) ? 'ok' : 'no';
      }
      return App.romaji.checkReading(value, ex.show, ex.reading);
    },
    elegir: function (ex, choice) { return choice === ex.answer; },
    oido: function (ex, index) { return index === ex.answer; },
    completar: function (ex, choice) { return choice === ex.answer; },
    error: function (ex, index) { return index === ex.wrong; },
    ordenar: function (ex, sequence) {
      var joiner = ex.joiner || '';
      return sequence.join(joiner) === ex.blocks.join(joiner);
    },
    dictado: function (ex, kana) {
      if (App.romaji.normalize(kana) === App.romaji.normalize(ex.word)) return 'ok';
      return App.romaji.looseKey(kana) === App.romaji.looseKey(ex.word) ? 'casi' : 'no';
    },
    // Se acepta cualquiera de sus lecturas, en hiragana o katakana
    escribir: function (ex, kana) {
      var typed = App.romaji.normalize(kana);
      var list = ex.accept || [];
      if (list.some(function (a) { return App.romaji.normalize(a) === typed; })) return 'ok';
      return list.some(function (a) { return App.romaji.looseKey(a) === App.romaji.looseKey(kana); }) ? 'casi' : 'no';
    }
  };

  // El texto correcto de un ejercicio de «encontrar el error»
  function errorFixed(ex) {
    return ex.pieces.map(function (p, i) { return i === ex.wrong ? ex.fix : p; }).join('');
  }

  // ==================================================================
  // Completar y validar ejercicios
  // ==================================================================
  function autoNeeds(ex) {
    switch (ex.type) {
      case 'reconocer': return [ex.show];
      case 'elegir': return [ex.show, ex.answer].concat(ex.options || []);
      case 'oido': return (ex.options || []).map(function (o) { return o.jp; });
      case 'completar': return [String(ex.text).replace(BLANK, ex.answer)].concat(ex.options || []);
      case 'error': return [errorFixed(ex)];
      case 'ordenar': return [ex.blocks.join('')];
      case 'papel': return [ex.answer, ex.show];
      case 'dictado': return [ex.word];
      case 'escribir': return [];
      default: return [];
    }
  }

  function autoKey(ex) {
    var main = ex.show || ex.text || ex.word || ex.answer || (ex.pieces && ex.pieces.join('')) ||
      (ex.blocks && ex.blocks.join('')) || (ex.options && JSON.stringify(ex.options)) || '';
    return ex.type + ':' + main + ':' + (ex.prompt || '') + ':' + (ex.type === 'oido' ? ex.answer : '');
  }

  /** Completa los campos automáticos de un ejercicio (sin cambiar el original). */
  function finalize(ex, topicId) {
    var e = {};
    Object.keys(ex).forEach(function (k) { e[k] = ex[k]; });
    e.topic = topicId || e.topic || null;
    if (e.type === 'oido') {
      e.options = e.options.map(function (o) { return { jp: o.jp, meaning: o.meaning, romaji: o.romaji || romajiOf(o.jp) }; });
    }
    if (!e.explain) {
      if (e.type === 'reconocer') e.explain = readingExplain(e.show, e.reading, e.meaning, e.special);
      else if (e.type === 'dictado') e.explain = 'Se escribe ' + e.word + ' (' + (e.romaji || romajiOf(e.word)) + '). Sílaba por sílaba: ' + breakdown(e.word) + '.';
      else if (e.type === 'ordenar') e.explain = 'Se escribe ' + e.blocks.join(e.joiner || '') + ' (' + romajiOf(e.blocks.join(e.joiner || '')) + ').';
      else if (e.type === 'papel') e.explain = 'Compara el orden y la forma de cada trazo.';
    }
    if (e.type === 'dictado' && !e.romaji) e.romaji = romajiOf(e.word);
    e.needs = (e.needs || autoNeeds(e)).filter(isJapanese);
    e.key = e.key || autoKey(e);
    return e;
  }

  /** Lista de problemas de un ejercicio (vacía = está bien formado). */
  function validate(ex) {
    var p = [];
    function need(cond, msg) { if (!cond) p.push(msg); }
    if (!ex || TYPES.indexOf(ex.type) === -1) return ['tipo desconocido: ' + (ex && ex.type)];
    var where = ex.type + ' «' + (ex.show || ex.text || ex.word || ex.answer || ex.prompt || '') + '»';
    function optionsOk(opts) {
      need(Array.isArray(opts) && opts.length >= 2, where + ': necesita al menos 2 opciones');
      if (Array.isArray(opts)) need(uniq(opts).length === opts.length, where + ': opciones repetidas');
    }
    switch (ex.type) {
      case 'reconocer':
        need(nonEmpty(ex.show), where + ': falta show');
        need(nonEmpty(ex.reading), where + ': falta reading');
        if (ex.options) {
          optionsOk(ex.options);
          need(ex.options.indexOf(ex.answer || ex.reading) !== -1, where + ': la respuesta no está entre las opciones');
        } else if (nonEmpty(ex.show) && nonEmpty(ex.reading)) {
          need(check.reconocer(ex, ex.reading) === 'ok', where + ': su propia lectura no se acepta');
          // La lectura debe corresponder a lo escrito (salvo palabras que se
          // leen distinto, como こんにちは, marcadas con special)
          var single = App.kana.get(ex.show);
          if (single) need(App.kana.acceptsRomaji(single, ex.reading), where + ': la lectura no es la de ' + ex.show);
          else if (!ex.special) need(App.romaji.checkReading(ex.reading, ex.show) === 'ok', where + ': la lectura no corresponde a lo escrito');
        }
        break;
      case 'elegir':
      case 'completar':
        optionsOk(ex.options);
        need(ex.options && ex.options.indexOf(ex.answer) !== -1, where + ': la respuesta no está entre las opciones');
        if (ex.type === 'elegir') need(nonEmpty(ex.prompt), where + ': falta la consigna');
        if (ex.type === 'completar') need(String(ex.text).split(BLANK).length === 2, where + ': debe tener exactamente un ＿');
        if (ex.mark !== undefined) need(ex.show && ex.mark >= 0 && ex.mark < ex.show.length, where + ': mark fuera del texto');
        break;
      case 'oido':
        need(Array.isArray(ex.options) && ex.options.length >= 2, where + ': necesita al menos 2 opciones');
        if (Array.isArray(ex.options)) {
          need(ex.answer >= 0 && ex.answer < ex.options.length, where + ': respuesta fuera de rango');
          var jps = ex.options.map(function (o) { return o.jp; });
          need(uniq(jps).length === jps.length, where + ': opciones repetidas');
          var sounds = ex.options.map(function (o) { return App.romaji.canonRomaji(o.romaji || romajiOf(o.jp)); });
          need(uniq(sounds).length === sounds.length, where + ': dos opciones suenan igual');
          ex.options.forEach(function (o) { need(nonEmpty(o.meaning), where + ': falta el significado de ' + o.jp); });
        }
        break;
      case 'error':
        need(Array.isArray(ex.pieces) && ex.pieces.length >= 2, where + ': necesita al menos 2 piezas');
        if (Array.isArray(ex.pieces)) {
          need(ex.wrong >= 0 && ex.wrong < ex.pieces.length, where + ': wrong fuera de rango');
          need(nonEmpty(ex.fix) && ex.fix !== ex.pieces[ex.wrong], where + ': fix debe ser distinto de la pieza equivocada');
        }
        break;
      case 'ordenar':
        need(Array.isArray(ex.blocks) && ex.blocks.length >= 2, where + ': necesita al menos 2 bloques');
        if (Array.isArray(ex.blocks)) need(uniq(ex.blocks).length > 1, where + ': todos los bloques son iguales');
        break;
      case 'papel':
        need(nonEmpty(ex.prompt), where + ': falta la consigna');
        need(nonEmpty(ex.answer), where + ': falta la respuesta');
        break;
      case 'dictado':
        need(nonEmpty(ex.word) && nonEmpty(ex.meaning), where + ': falta la palabra o su significado');
        break;
      case 'escribir':
        need(nonEmpty(ex.prompt), where + ': falta la consigna');
        need(Array.isArray(ex.accept) && ex.accept.length && ex.accept.every(function (a) { return /^[ぁ-ゖァ-ヺー]+$/.test(a); }), where + ': accept debe tener lecturas en kana');
        break;
    }
    need(nonEmpty(ex.explain), where + ': falta la explicación');
    return p;
  }

  // ==================================================================
  // GENERADORES: contenido del tema → ejercicios
  // Cada uno recibe (topic, types) y devuelve ejercicios SIN filtrar; build()
  // descarta luego los que usan caracteres que ella aún no conoce.
  // ==================================================================
  function wordsWithToken(token, max, filter) {
    var list = App.kana.allWords().filter(function (w) {
      return (!filter || filter(w)) && App.kana.tokens(w.word).indexOf(token) !== -1;
    });
    return shuffle(list.slice()).slice(0, max);
  }

  // Reemplaza la primera aparición del token en la palabra
  function splitAt(word, token) {
    var tokens = App.kana.tokens(word);
    return { tokens: tokens, index: tokens.indexOf(token) };
  }

  function want(types, t) { return !types || types.indexOf(t) !== -1; }

  // n caracteres parecidos a uno dado, sin dos que suenen igual (オ/ヲ, じ/ぢ)
  function similarDistinct(kana, n) {
    var sounds = [App.kana.get(kana).romaji];
    return App.kana.similarTo(kana, n + 6).filter(function (c) {
      var r = App.kana.get(c).romaji;
      if (sounds.indexOf(r) !== -1) return false;
      sounds.push(r);
      return true;
    }).slice(0, n);
  }

  var GENERATORS = {
    // ---- Caracteres que se confunden: content.groups ----
    confusiones: function (topic, types) {
      var out = [];
      (topic.content.groups || []).forEach(function (g) {
        g.chars.forEach(function (c) {
          var item = App.kana.get(c);
          if (!item) return;
          var others = g.chars.filter(function (x) { return x !== c; });
          var script = item.script;
          if (want(types, 'elegir')) {
            out.push({ type: 'elegir', prompt: '¿Cuál es «' + item.romaji + '»?', speakKana: c, options: shuffle(g.chars.slice()), answer: c, marks: g.marks, explain: g.tip,
              needs: g.chars.slice(), key: topic.id + ':elegir:' + g.chars.join('') + ':' + c });
          }
          if (want(types, 'reconocer')) {
            var readings = uniq(g.chars.map(function (x) { return App.kana.get(x).romaji; }));
            if (readings.length >= 2) {
              out.push({ type: 'reconocer', prompt: '¿Cómo se lee?', show: c, reading: item.romaji,
                options: shuffle(readings), answer: item.romaji, explain: g.tip, needs: g.chars.slice(),
                key: topic.id + ':leer:' + g.chars.join('') + ':' + c });
            }
          }
          if (want(types, 'papel')) {
            out.push({ type: 'papel', prompt: 'Escribe «' + item.romaji + '» en tu cuaderno', hint: 'En ' + script + '. Fíjate en el detalle que lo distingue.',
              answer: c, speakKana: c, explain: g.tip, needs: g.chars.slice(), key: topic.id + ':papel:' + g.chars.join('') + ':' + c });
          }
          var words = wordsWithToken(c, 2, function (w) { return w.script === script && !w.special; });
          words.forEach(function (w) {
            var s = splitAt(w.word, c);
            if (s.index === -1) return;
            if (want(types, 'completar')) {
              var text = s.tokens.map(function (t, i) { return i === s.index ? BLANK : t; }).join('');
              out.push({ type: 'completar', text: text, options: shuffle(g.chars.slice()), answer: c, meaning: w.meaning,
                explain: 'Es ' + w.word + ' (' + w.romaji + '). ' + g.tip, needs: [w.word].concat(g.chars) });
            }
            if (want(types, 'error')) {
              var wrongChar = others[Math.floor(Math.random() * others.length)];
              var pieces = s.tokens.slice();
              pieces[s.index] = wrongChar;
              out.push({ type: 'error', prompt: 'Alguien quiso escribir «' + w.meaning + '», pero se equivocó en un carácter. Tócalo.',
                pieces: pieces, wrong: s.index, fix: c, meaning: w.meaning,
                explain: 'Es ' + w.word + ' (' + w.romaji + '). Debía ser ' + c + ', que ' + (g.marks[c] || '') + '; ' + wrongChar + ' ' + (g.marks[wrongChar] || '') + '.',
                needs: [w.word, wrongChar] });
            }
          });
        });
      });
      return out;
    },

    // ---- El mismo sonido en hiragana y katakana ----
    gemelos: function (topic, types) {
      var out = [];
      var lookalikes = (topic.content && topic.content.lookalikes) || [];
      var twins = {};
      App.kana.list({ script: 'hiragana', group: 'basico' }).forEach(function (hi) {
        var ka = App.kana.get(App.romaji.toKatakana(hi.kana));
        if (!ka) return;
        twins[ka.kana] = hi.kana;
        var both = [hi.kana, ka.kana];
        if (want(types, 'elegir')) {
          out.push({ type: 'elegir', prompt: '¿Cuál es su gemelo en katakana?', show: hi.kana,
            options: shuffle([ka.kana].concat(similarDistinct(ka.kana, 3))), answer: ka.kana,
            explain: hi.kana + ' y ' + ka.kana + ' se leen igual: «' + hi.romaji + '». ' + (ka.mnemonic ? 'Para recordar ' + ka.kana + ': ' + ka.mnemonic : ''),
            needs: both });
          out.push({ type: 'elegir', prompt: '¿Cuál es su gemelo en hiragana?', show: ka.kana,
            options: shuffle([hi.kana].concat(similarDistinct(hi.kana, 3))), answer: hi.kana,
            explain: ka.kana + ' y ' + hi.kana + ' se leen igual: «' + hi.romaji + '». ' + (hi.mnemonic ? 'Para recordar ' + hi.kana + ': ' + hi.mnemonic : ''),
            needs: both });
        }
        if (want(types, 'papel')) {
          out.push({ type: 'papel', prompt: 'Escribe en katakana el gemelo de este carácter', show: hi.kana,
            hint: 'Se lee «' + hi.romaji + '».', answer: ka.kana, explain: hi.kana + ' (hiragana) = ' + ka.kana + ' (katakana) = «' + hi.romaji + '».',
            needs: both });
        }
      });
      if (want(types, 'error')) {
        App.kana.allWords().filter(function (w) { return w.script === 'katakana'; }).forEach(function (w) {
          var tokens = App.kana.tokens(w.word);
          var spots = [];
          tokens.forEach(function (t, i) { if (twins[t] && lookalikes.indexOf(t) === -1) spots.push(i); });
          if (!spots.length) return;
          var i = spots[Math.floor(Math.random() * spots.length)];
          var intruder = twins[tokens[i]];
          var pieces = tokens.slice();
          pieces[i] = intruder;
          out.push({ type: 'error', prompt: 'Esta palabra va en katakana, pero se coló un carácter de hiragana. ¿Cuál es?',
            pieces: pieces, wrong: i, fix: tokens[i], meaning: w.meaning,
            explain: intruder + ' es hiragana. En katakana, «' + App.kana.get(tokens[i]).romaji + '» se escribe ' + tokens[i] + ': ' + w.word + ' (' + w.romaji + ').',
            needs: [w.word, intruder] });
        });
      }
      return out;
    },

    // ---- Tenten y maru ----
    marcas: function (topic, types) {
      var out = [];
      var marked = App.kana.list({ group: 'tenten' }).concat(App.kana.list({ group: 'maru' }));
      var soundsLikeOther = /[ぢづヂヅ]/;
      function markName(m) { return m === 'maru' ? 'maru (゜)' : 'tenten (゛)'; }
      function rule(item) {
        var base = App.kana.get(stripMarks(item.kana));
        return base.kana + ' + ' + markName(markOf(item.kana)) + ' = ' + item.kana + ': «' + base.romaji + '» pasa a «' + item.romaji + '».';
      }
      function variants(ch) {
        var base = stripMarks(ch);
        return [base, base.normalize('NFD') + '゙', base.normalize('NFD') + '゚']
          .map(function (x) { return x.normalize('NFC'); })
          .filter(function (x) { return App.kana.get(x); });
      }
      marked.forEach(function (item) {
        var base = App.kana.get(stripMarks(item.kana));
        if (want(types, 'reconocer')) {
          out.push({ type: 'reconocer', show: item.kana, reading: item.romaji, explain: rule(item), needs: [item.kana] });
        }
        if (want(types, 'elegir') && !soundsLikeOther.test(item.kana)) {
          var opts = variants(item.kana);
          similarDistinct(item.kana, 8).forEach(function (o) {
            var sounds = opts.map(function (x) { return App.kana.get(x).romaji; });
            if (opts.length < 4 && opts.indexOf(o) === -1 && markOf(o) && sounds.indexOf(App.kana.get(o).romaji) === -1 && !soundsLikeOther.test(o)) opts.push(o);
          });
          out.push({ type: 'elegir', prompt: '¿Cuál es «' + item.romaji + '»?', speakKana: item.kana, options: shuffle(opts), answer: item.kana,
            explain: rule(item), needs: [item.kana, base.kana] });
        }
        var words = wordsWithToken(item.kana, 2, function (w) { return !w.special && !soundsLikeOther.test(w.word); });
        words.forEach(function (w) {
          var s = splitAt(w.word, item.kana);
          if (s.index === -1) return;
          if (want(types, 'completar')) {
            out.push({ type: 'completar', text: s.tokens.map(function (t, i) { return i === s.index ? BLANK : t; }).join(''),
              options: shuffle(variants(item.kana)), answer: item.kana, meaning: w.meaning,
              explain: 'Es ' + w.word + ' (' + w.romaji + '): lleva ' + markName(markOf(item.kana)) + '. ' + rule(item),
              needs: [w.word].concat(variants(item.kana)) });
          }
          if (want(types, 'error')) {
            var pieces = s.tokens.slice();
            pieces[s.index] = base.kana;
            out.push({ type: 'error', prompt: 'Alguien quiso escribir «' + w.meaning + '», pero le faltó una marca. Toca el carácter equivocado.',
              pieces: pieces, wrong: s.index, fix: item.kana, meaning: w.meaning,
              explain: 'Es ' + w.word + ' (' + w.romaji + '). Debía ser ' + item.kana + ', con ' + markName(markOf(item.kana)) + ': «' + item.romaji + '», no «' + base.romaji + '».',
              needs: [w.word] });
          }
        });
      });
      return out;
    },

    // ---- Combinaciones (きゃ, しゅ, ちょ…) ----
    combinaciones: function (topic, types) {
      var out = [];
      var combos = App.kana.list({ group: 'combinacion' });
      combos.forEach(function (item) {
        var first = item.kana[0];
        var small = item.kana[1];
        var big = SMALL[small];
        var bigRomaji = App.kana.get(first).romaji + '-' + App.kana.get(big).romaji;
        var why = item.kana + ' lleva ' + small + ' pequeña: es una sola sílaba, «' + item.romaji + '». Con ' + big + ' grande (' + first + big + ') serían dos: «' + bigRomaji + '».';
        if (want(types, 'reconocer')) {
          out.push({ type: 'reconocer', show: item.kana, reading: item.romaji, explain: why, needs: [item.kana] });
        }
        if (want(types, 'elegir')) {
          var sameRow = combos.filter(function (o) { return o.script === item.script && o.kana[0] === first && o.kana !== item.kana; });
          var sameVowel = combos.filter(function (o) { return o.script === item.script && o.kana[1] === small && o.kana[0] !== first && o.romaji !== item.romaji; });
          var opts = [item.kana, first + big];
          if (sameRow.length) opts.push(sameRow[Math.floor(Math.random() * sameRow.length)].kana);
          if (sameVowel.length) opts.push(sameVowel[Math.floor(Math.random() * sameVowel.length)].kana);
          out.push({ type: 'elegir', prompt: '¿Cuál es «' + item.romaji + '»?', speakKana: item.kana, options: shuffle(uniq(opts)), answer: item.kana,
            explain: why, needs: opts });
        }
        wordsWithToken(item.kana, 2, function (w) { return !w.special; }).forEach(function (w) {
          var chars = Array.from(w.word);
          var at = w.word.indexOf(item.kana) + 1; // posición de la pequeña
          if (at <= 0) return;
          if (want(types, 'ordenar') && chars.length <= 6) {
            out.push({ type: 'ordenar', blocks: chars, meaning: w.meaning,
              explain: 'Se escribe ' + w.word + ' (' + w.romaji + '). Cada ' + small + ' pequeña va pegada justo después de la sílaba que acompaña (aquí, ' + first + ').', needs: [w.word] });
          }
          if (want(types, 'completar')) {
            out.push({ type: 'completar', text: chars.map(function (c, i) { return i === at ? BLANK : c; }).join(''),
              options: shuffle([small, big]), answer: small, meaning: w.meaning,
              explain: 'Es ' + w.word + ' (' + w.romaji + '). ' + why, needs: [w.word] });
          }
          if (want(types, 'error')) {
            var pieces = chars.slice();
            pieces[at] = big;
            out.push({ type: 'error', prompt: 'Alguien quiso escribir «' + w.meaning + '» (' + w.romaji + '), pero algo quedó del tamaño equivocado. Tócalo.',
              pieces: pieces, wrong: at, fix: small, meaning: w.meaning,
              explain: 'La ' + big + ' debía ser pequeña (' + small + '): ' + why, needs: [w.word] });
          }
        });
      });
      return out;
    },

    // ---- Pares mínimos: content.pairs ----
    paresOido: function (topic, types) {
      var out = [];
      (topic.content.pairs || []).forEach(function (p, pi) {
        var sides = [p.a, p.b];
        sides.forEach(function (s, si) {
          if (want(types, 'oido')) {
            out.push({ type: 'oido', options: sides.map(function (x) { return { jp: x.jp, meaning: x.meaning }; }), answer: si,
              explain: p.explain, key: topic.id + ':oido:' + pi + ':' + si });
          }
          if (want(types, 'elegir')) {
            out.push({ type: 'elegir', prompt: '¿Cuál significa «' + s.meaning + '»?', options: shuffle([p.a.jp, p.b.jp]), answer: s.jp,
              explain: p.explain, key: topic.id + ':significado:' + pi + ':' + si });
          }
          if (want(types, 'reconocer')) {
            out.push({ type: 'reconocer', show: s.jp, reading: romajiOf(s.jp), meaning: s.meaning, explain: p.explain });
          }
        });
      });
      return out;
    },

    // ---- Sonidos extranjeros (ティ, ファ…) ----
    extranjeros: function (topic, types) {
      var out = [];
      var foreign = App.kana.list({ group: 'extranjero' });
      foreign.forEach(function (item) {
        var base = item.kana[0];
        var small = item.kana[1];
        var big = SMALL[small];
        var bigRomaji = App.kana.get(base).romaji + '-' + App.kana.get(big).romaji;
        var why = item.kana + ' = ' + base + ' + ' + small + ' pequeña: un solo sonido, «' + item.romaji + '». Con ' + big + ' grande (' + base + big + ') serían dos: «' + bigRomaji + '».';
        if (want(types, 'reconocer')) {
          out.push({ type: 'reconocer', show: item.kana, reading: item.romaji,
            explain: why + (item.typing ? ' Se teclea «' + item.typing + '».' : ''), needs: [item.kana] });
        }
        if (want(types, 'elegir')) {
          var others = foreign.filter(function (o) { return o.kana !== item.kana && o.romaji !== item.romaji; });
          var similar = others.filter(function (o) { return o.kana[0] === base || o.kana[1] === small; });
          var pool = similar.length ? similar : others;
          var opts = uniq([item.kana, base + big, pool[Math.floor(Math.random() * pool.length)].kana]);
          out.push({ type: 'elegir', prompt: '¿Cuál es «' + item.romaji + '»?', speakKana: item.kana, options: shuffle(opts), answer: item.kana,
            explain: why, needs: opts });
        }
        wordsWithToken(item.kana, 3, function (w) { return w.script === 'katakana'; }).forEach(function (w) {
          var chars = Array.from(w.word);
          var at = w.word.indexOf(item.kana) + 1;
          if (at <= 0) return;
          if (want(types, 'error') && ((topic.content && topic.content.errorExclude) || []).indexOf(w.word) === -1) {
            var pieces = chars.slice();
            pieces[at] = big;
            out.push({ type: 'error', prompt: 'Alguien quiso escribir «' + w.meaning + '» (' + w.romaji + '), pero algo quedó del tamaño equivocado. Tócalo.',
              pieces: pieces, wrong: at, fix: small, meaning: w.meaning,
              explain: 'La ' + big + ' debía ser pequeña (' + small + '). ' + why, needs: [w.word] });
          }
          if (want(types, 'ordenar') && chars.length <= 7) {
            out.push({ type: 'ordenar', blocks: chars, meaning: w.meaning,
              explain: 'Se escribe ' + w.word + ' (' + w.romaji + '). La ' + small + ' pequeña va justo después de ' + base + '.', needs: [w.word] });
          }
        });
      });
      return out;
    },

    // ---- Frases con un carácter resaltado: content.sentences ----
    // text: 'わたし[は] がくせいです。'  reading: cómo se lee el carácter entre [ ]
    resaltadas: function (topic, types) {
      var out = [];
      (topic.content.sentences || []).forEach(function (s, si) {
        var parsed = parseMarked(s.text);
        if (!parsed) return;
        var ch = parsed.char;
        var opts = READINGS[ch];
        if (!opts) return;
        if (want(types, 'elegir')) {
          out.push({ type: 'elegir', prompt: '¿Cómo se lee el carácter resaltado?', show: parsed.plain, mark: parsed.index,
            translation: s.translation, options: opts.slice(), answer: s.reading, explain: s.explain,
            key: topic.id + ':leer:' + si });
        }
        var particle = PHONETIC[ch] && s.reading !== READ_AS_WRITTEN[ch];
        if (!particle) return;
        if (want(types, 'completar')) {
          out.push({ type: 'completar', text: parsed.plain.slice(0, parsed.index) + BLANK + parsed.plain.slice(parsed.index + 1),
            translation: s.translation, options: shuffle([ch, PHONETIC[ch]]), answer: ch,
            explain: 'Se escribe ' + ch + ', aunque suena «' + s.reading + '». ' + s.explain,
            needs: [parsed.plain], key: topic.id + ':escribir:' + si });
        }
        if (want(types, 'error')) {
          var chars = Array.from(parsed.plain);
          var pieces = chars.slice();
          pieces[parsed.index] = PHONETIC[ch];
          out.push({ type: 'error', prompt: 'Esta frase tiene un error de escritura. Toca el carácter equivocado.',
            pieces: pieces, wrong: parsed.index, fix: ch, translation: s.translation,
            explain: 'Se escribe ' + ch + ', aunque suena «' + s.reading + '». ' + s.explain,
            needs: [parsed.plain], key: topic.id + ':error:' + si });
        }
      });
      return out;
    },

    // ---- Leer palabras: content.scripts ----
    palabras: function (topic, types) {
      var scripts = (topic.content && topic.content.scripts) || ['hiragana', 'katakana'];
      if (!want(types, 'reconocer')) return [];
      return App.kana.allWords().filter(function (w) { return scripts.indexOf(w.script) !== -1; }).map(function (w) {
        return { type: 'reconocer', show: w.word, reading: w.romaji, meaning: w.meaning, special: w.special, bucket: w.script };
      });
    },

    // ---- Frases en bloques de la Fase 2 (gramática): content.items ----
    // Cada ejercicio se escribe con frases en bloques (ver js/n5-ejercicios.js)
    oraciones: function (topic, types) {
      return ((topic.content && topic.content.items) || []).map(function (it) {
        return App.n5ex.fromItem(it, topic.id);
      }).filter(function (ex) { return ex && want(types, ex.type); });
    },

    // ---- Dictado (teclado y cuaderno) ----
    dictado: function (topic, types) {
      var out = [];
      App.kana.allWords().forEach(function (w) {
        // De oído no se distingue ぢ/じ ni づ/ず, ni si は/を son partículas;
        // y los sonidos extranjeros (ティ…) se teclean con trucos.
        if (w.special || /[ぢづヂヅァィゥェォ]/.test(w.word)) return;
        if (want(types, 'dictado')) out.push({ type: 'dictado', word: w.word, meaning: w.meaning, romaji: w.romaji });
        if (want(types, 'papel')) {
          out.push({ type: 'papel', prompt: 'Escucha y escríbela en tu cuaderno', hint: 'Significa: ' + w.meaning + ' · en ' + w.script,
            answer: w.word, audio: w.word, romaji: w.romaji, explain: 'Se escribe ' + w.word + ' (' + w.romaji + ').' });
        }
      });
      return out;
    }
  };

  // Lecturas posibles de los caracteres que cambian al ser partícula
  var READINGS = { 'は': ['ha', 'wa'], 'へ': ['he', 'e'], 'を': ['o', 'wo'] };
  var READ_AS_WRITTEN = { 'は': 'ha', 'へ': 'he', 'を': '' };
  var PHONETIC = { 'は': 'わ', 'へ': 'え', 'を': 'お' };

  /** 'わたし[は] がくせいです。' → { plain: 'わたしは がくせいです。', index: 3, char: 'は' } */
  function parseMarked(text) {
    var m = /^([^\[\]]*)\[([^\[\]])\]([^\[\]]*)$/.exec(String(text || ''));
    if (!m) return null;
    return { plain: m[1] + m[2] + m[3], index: m[1].length, char: m[2] };
  }

  // ==================================================================
  // Reunir y elegir ejercicios
  // ==================================================================
  function knownFn(isTokenKnown) {
    return function (text) {
      return App.kana.tokens(String(text)).every(function (t) {
        return !JP.test(t) || isTokenKnown(t);
      });
    };
  }

  /**
   * Todos los ejercicios posibles de un tema.
   * @param {object} topic
   * @param {function} isTokenKnown  (kana) → ¿ya lo aprendió? Si se omite, todo vale.
   * @param {function} isWordKnown   (id de palabra) → ¿ya la está aprendiendo?
   *                                 Los ejercicios de la Fase 2 solo salen si ya
   *                                 conoce todas sus palabras. Si se omite, todo vale.
   */
  function build(topic, isTokenKnown, isWordKnown) {
    var known = isTokenKnown ? knownFn(isTokenKnown) : function () { return true; };
    var list = [];
    (topic.use || []).forEach(function (u) {
      var gen = GENERATORS[u.gen];
      if (gen) list = list.concat(gen(topic, u.types));
    });
    list = list.concat((topic.items || []).map(function (ex) {
      return ex.bucket ? ex : Object.assign({ bucket: 'propios' }, ex);
    }));
    var seen = {};
    return list.map(function (ex) { return finalize(ex, topic.id); }).filter(function (ex) {
      if (seen[ex.key] || !ex.needs.every(known)) return false;
      if (isWordKnown && ex.words && !ex.words.every(isWordKnown)) return false;
      seen[ex.key] = true;
      return true;
    });
  }

  /**
   * Elige n ejercicios variados: va rotando entre los tipos y evita los
   * que ya salieron (avoid = { key: true }). Si no alcanzan, repite.
   */
  function pick(pool, n, avoid) {
    avoid = avoid || {};
    var fresh = {};
    var old = [];
    // Se agrupan por tipo y «bucket» (por ejemplo hiragana / katakana /
    // frases escritas a mano), y se va tomando uno de cada grupo por turnos.
    shuffle(pool.slice()).forEach(function (ex) {
      if (avoid[ex.key]) { old.push(ex); return; }
      var group = ex.type + '|' + (ex.bucket || '');
      (fresh[group] = fresh[group] || []).push(ex);
    });
    var types = shuffle(Object.keys(fresh));
    var out = [];
    while (out.length < n && types.some(function (t) { return fresh[t].length; })) {
      types.forEach(function (t) { if (out.length < n && fresh[t].length) out.push(fresh[t].shift()); });
    }
    while (out.length < n && old.length) out.push(old.shift());
    // Si el tema tiene muy pocos ejercicios, se repiten (otra vuelta)
    var i = 0;
    while (out.length < n && pool.length && i < n * 3) { out.push(pool[i % pool.length]); i++; }
    return shuffleNoRepeatType(out);
  }

  // Mezcla procurando que no salgan dos del mismo tipo seguidos. Se elige al
  // azar entre los tipos distintos al anterior, salvo cuando un tipo ocupa la
  // mitad o más de lo que falta: entonces va ese, porque si se deja para el
  // final quedarían dos seguidos (antes pasaba de vez en cuando).
  function shuffleNoRepeatType(list) {
    var byType = {};
    shuffle(list.slice()).forEach(function (ex) { (byType[ex.type] = byType[ex.type] || []).push(ex); });
    var out = [];
    var left = list.length;
    while (left > 0) {
      var last = out.length ? out[out.length - 1].type : null;
      var withItems = Object.keys(byType).filter(function (t) { return byType[t].length; });
      var options = withItems.filter(function (t) { return t !== last; });
      if (!options.length) options = withItems; // solo queda un tipo: no hay otra
      var urgent = options.filter(function (t) { return byType[t].length * 2 >= left; });
      var pool = urgent.length ? urgent : options;
      var type = pool[Math.floor(Math.random() * pool.length)];
      out.push(byType[type].shift());
      left -= 1;
    }
    return out;
  }

  // ==================================================================
  // Validación de un tema completo (la usan las pruebas)
  // ==================================================================
  function minimalPairKind(a, b) {
    if (a === b) return null;
    if (App.romaji.looseKey(a) === App.romaji.looseKey(b)) return 'tsu-largas';
    if (stripMarks(a) === stripMarks(b)) return 'tenten';
    if (bigOf(a) === bigOf(b)) return 'pequenas';
    return null;
  }

  function validateTopic(topic) {
    var p = [];
    function need(cond, msg) { if (!cond) p.push(topic.id + ': ' + msg); }
    need(/^[a-z0-9\-]+$/.test(topic.id || ''), 'id inválido');
    need(nonEmpty(topic.title) && nonEmpty(topic.summary), 'falta título o resumen');
    var u = topic.unlock || {};
    var lessons = u.lesson ? [u.lesson] : (u.lessons || []);
    need(lessons.length || u.module, 'falta la condición de desbloqueo');
    lessons.forEach(function (l) { need(App.data.lessons[l], 'la lección ' + l + ' no existe'); });
    if (u.module) need(App.path.moduleById(u.module), 'el módulo ' + u.module + ' no existe');
    var sh = topic.sheet || {};
    need(Array.isArray(sh.rules) && sh.rules.length, 'la ficha no tiene reglas');
    need(Array.isArray(sh.examples) && sh.examples.length, 'la ficha no tiene ejemplos');
    need(Array.isArray(sh.mistakes) && sh.mistakes.length, 'la ficha no tiene errores comunes');
    (sh.examples || []).forEach(function (e) {
      // Fase 2: el ejemplo puede ser una frase en bloques (s) en vez de texto (jp)
      need((nonEmpty(e.jp) || nonEmpty(e.s)) && nonEmpty(e.text), 'ejemplo incompleto en la ficha');
      if (e.s && App.n5) App.n5.validateSentence(e.s, 'ejemplo de la ficha', { fragment: true }).forEach(function (m) { p.push(topic.id + ': ' + m); });
    });
    ((topic.content && topic.content.items) || []).forEach(function (it, i) {
      if (App.n5ex) App.n5ex.validateItem(it, 'ejercicio ' + (i + 1)).forEach(function (m) { p.push(topic.id + ': ' + m); });
    });
    (topic.use || []).forEach(function (x) {
      need(GENERATORS[x.gen], 'generador desconocido: ' + x.gen);
      (x.types || []).forEach(function (t) { need(TYPES.indexOf(t) !== -1, 'tipo desconocido: ' + t); });
    });
    need((topic.use && topic.use.length) || (topic.items && topic.items.length), 'no tiene ejercicios');

    var c = topic.content || {};
    (c.groups || []).forEach(function (g) {
      need(g.chars.length >= 2, 'grupo con menos de 2 caracteres');
      var scripts = uniq(g.chars.map(function (ch) { var it = App.kana.get(ch); return it ? it.script : '?'; }));
      need(scripts.length === 1 && scripts[0] !== '?', 'grupo ' + g.chars.join('/') + ': caracteres inexistentes o de sistemas distintos');
      need(nonEmpty(g.tip), 'grupo ' + g.chars.join('/') + ': falta tip');
      g.chars.forEach(function (ch) { need(g.marks && nonEmpty(g.marks[ch]), 'grupo ' + g.chars.join('/') + ': falta el rasgo de ' + ch); });
    });
    (c.pairs || []).forEach(function (pr) {
      var label = (pr.a && pr.a.jp) + '/' + (pr.b && pr.b.jp);
      [pr.a, pr.b].forEach(function (s) {
        need(s && /^[ぁ-ゖァ-ヺー]+$/.test(s.jp || ''), label + ': solo kana');
        need(s && nonEmpty(s.meaning), label + ': falta significado');
      });
      need(nonEmpty(pr.explain), label + ': falta explicación');
      if (pr.a && pr.b) {
        need(minimalPairKind(pr.a.jp, pr.b.jp), label + ': no es un par mínimo (deben diferir solo en っ/vocal larga, tenten/maru o tamaño de ゃゅょ)');
        need(App.romaji.canonRomaji(romajiOf(pr.a.jp)) !== App.romaji.canonRomaji(romajiOf(pr.b.jp)), label + ': suenan igual');
      }
    });
    (c.sentences || []).forEach(function (s) {
      var parsed = parseMarked(s.text);
      need(parsed, '«' + s.text + '»: debe tener exactamente un carácter entre [ ]');
      need(nonEmpty(s.translation) && nonEmpty(s.explain), '«' + s.text + '»: falta traducción o explicación');
      if (!parsed) return;
      need(/^[ぁ-ゖ\s、。？！]+$/.test(parsed.plain), '«' + s.text + '»: solo hiragana');
      need(/[。？！]$/.test(parsed.plain), '«' + s.text + '»: debe terminar en 。 o ？');
      need(READINGS[parsed.char], '«' + s.text + '»: el resaltado debe ser は, へ o を');
      if (!READINGS[parsed.char]) return;
      need(READINGS[parsed.char].indexOf(s.reading) !== -1 && (parsed.char !== 'を' || s.reading === 'o'), '«' + s.text + '»: lectura imposible');
      // Partícula (wa / e / o): va después de una palabra y la sigue un espacio o el final.
      // Parte de una palabra (ha / he): la sigue otra letra de la misma palabra.
      var after = parsed.plain.charAt(parsed.index + 1);
      var isParticle = s.reading !== READ_AS_WRITTEN[parsed.char];
      if (isParticle) {
        need(parsed.index > 0 && /^[ぁ-ゖ]$/.test(parsed.plain.charAt(parsed.index - 1)), '«' + s.text + '»: una partícula va justo después de una palabra');
        need(after === ' ' || /[。？！、]/.test(after), '«' + s.text + '»: después de la partícula va un espacio');
      } else {
        need(/^[ぁ-ゖ]$/.test(after), '«' + s.text + '»: si es parte de una palabra, la sigue otra letra');
      }
    });
    // Todos los ejercicios (con todo aprendido) deben estar bien formados
    build(topic).forEach(function (ex) { validate(ex).forEach(function (msg) { p.push(topic.id + ': ' + msg); }); });
    return p;
  }

  App.engine = {
    TYPES: TYPES,
    BLANK: BLANK,
    GENERATORS: GENERATORS,
    check: check,
    errorFixed: errorFixed,
    finalize: finalize,
    validate: validate,
    validateTopic: validateTopic,
    build: build,
    pick: pick,
    parseMarked: parseMarked,
    minimalPairKind: minimalPairKind,
    breakdown: breakdown,
    stripMarks: stripMarks,
    isJapanese: isJapanese
  };
})(window.App = window.App || {});
