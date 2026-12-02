/*
 * comunes.js — Piezas de pantalla que usan varias lecciones:
 * la ficha de un kana, las secciones de texto, el cuestionario y el bloque
 * "Para tu cuaderno".
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  function scriptOf(text) { return /[ァ-ヺ]/.test(text) ? 'katakana' : 'hiragana'; }

  // Una palabra con su lectura, significado y botón de audio
  function wordRow(w) {
    var reading = w.romaji || App.romaji.toHepburn(w.word);
    return h('div', { class: 'palabra-fila' },
      h('span', { class: 'palabra-jp', lang: 'ja' }, w.word),
      h('span', { class: 'palabra-datos' },
        App.ui.romaji(reading, scriptOf(w.word)),
        h('span', { class: 'significado' }, w.meaning)),
      App.ui.speakButton(w.speak || w.word, 'Escuchar ' + w.word));
  }

  // ------------------------------------------------------------------
  // Ficha completa de un kana (dentro de una lección)
  // ------------------------------------------------------------------
  function kanaCard(item) {
    var card = h('article', { class: 'ficha-kana' });
    var head = h('div', { class: 'ficha-cabecera' },
      h('div', { class: 'ficha-caracter', lang: 'ja' }, item.kana),
      h('div', { class: 'ficha-sonido' },
        h('p', { class: 'ficha-romaji' }, item.romaji),
        App.ui.speakButton(App.voice.textForKana(item), 'Escuchar ' + item.romaji, { big: true }),
        item.typing ? h('p', { class: 'pista' }, 'Se teclea «' + item.typing + '»') : null));
    card.appendChild(head);
    if (item.sound) card.appendChild(h('p', { class: 'ficha-nota' }, item.sound));

    card.appendChild(h('section', { class: 'ficha-bloque' },
      h('h3', null, 'Orden de los trazos'),
      App.strokes.viewer(item.kana),
      h('p', { class: 'pista' }, 'Escríbelo un par de veces en tu cuaderno, siguiendo los números.')));

    if (item.mnemonic) {
      card.appendChild(h('section', { class: 'ficha-bloque truco' },
        h('h3', null, 'Truco para recordarlo'),
        h('p', null, item.mnemonic)));
    }
    if (item.example) {
      card.appendChild(h('section', { class: 'ficha-bloque' },
        h('h3', null, 'Palabra de ejemplo'),
        wordRow(item.example),
        h('p', { class: 'pista' }, 'Si el carácter suelto suena raro, escucha la palabra.')));
    }
    var groups = App.kana.confusionsFor(item.kana);
    if (groups.length) {
      var box = h('section', { class: 'ficha-bloque confusiones' }, h('h3', null, 'No lo confundas'));
      groups.forEach(function (g) {
        box.appendChild(h('div', { class: 'confusion' },
          h('p', { class: 'confusion-kana', lang: 'ja' }, g.chars.map(function (c) {
            return h('span', { class: c === item.kana ? 'este' : null }, c);
          })),
          h('p', null, g.explain)));
      });
      card.appendChild(box);
    }
    return card;
  }

  // ------------------------------------------------------------------
  // Sección de texto de una lección
  // ------------------------------------------------------------------
  function paragraphs(list) {
    return (list || []).map(function (p) { return h('p', null, App.ui.rich(p)); });
  }

  function pairCard(pair) {
    function side(w) {
      return h('div', { class: 'pareja-lado' },
        h('p', { class: 'pareja-jp', lang: 'ja' }, w.word),
        App.ui.romaji(w.romaji || App.romaji.toHepburn(w.word), scriptOf(w.word)),
        h('p', { class: 'significado' }, w.meaning),
        App.ui.speakButton(w.speak || w.word, 'Escuchar ' + w.word + ': ' + w.meaning));
    }
    return h('div', { class: 'pareja' },
      h('div', { class: 'pareja-lados' }, side(pair.a), h('span', { class: 'pareja-vs', 'aria-hidden': 'true' }, '≠'), side(pair.b)),
      pair.note ? h('p', { class: 'pista' }, pair.note) : null);
  }

  function sentenceBlock(sentence) {
    var detail = h('div', { class: 'frase-detalle', 'aria-live': 'polite' },
      h('p', { class: 'pista' }, 'Toca una parte de la frase.'));
    var parts = h('div', { class: 'frase-partes', lang: 'ja' });
    sentence.parts.forEach(function (part) {
      var btn = h('button', { type: 'button', class: 'frase-parte sistema-' + part.script }, part.text);
      btn.addEventListener('click', function () {
        parts.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');
        App.ui.clear(detail);
        detail.appendChild(h('p', null, h('strong', { lang: 'ja' }, part.text), ' · ', h('span', { class: 'etiqueta-sistema sistema-' + part.script }, part.script)));
        detail.appendChild(h('p', null, 'Lectura: ', h('span', { lang: 'ja' }, part.reading)));
        detail.appendChild(h('p', null, part.meaning));
      });
      btn.setAttribute('aria-pressed', 'false');
      parts.appendChild(btn);
    });
    return h('div', { class: 'frase' },
      h('div', { class: 'frase-linea' }, parts, App.ui.speakButton(sentence.speak, 'Escuchar la frase')),
      h('p', { class: 'romaji' }, sentence.romaji),
      h('p', { class: 'traduccion' }, '«' + sentence.translation + '»'),
      h('div', { class: 'leyenda' },
        h('span', { class: 'etiqueta-sistema sistema-hiragana' }, 'hiragana'),
        h('span', { class: 'etiqueta-sistema sistema-katakana' }, 'katakana'),
        h('span', { class: 'etiqueta-sistema sistema-kanji' }, 'kanji')),
      detail);
  }

  function section(sec) {
    return h('section', { class: 'seccion-texto' },
      sec.heading ? h('h2', null, sec.heading) : null,
      paragraphs(sec.paragraphs),
      sec.sentence ? sentenceBlock(sec.sentence) : null,
      sec.examples ? h('div', { class: 'ejemplos' }, sec.examples.map(wordRow)) : null,
      sec.pairs ? h('div', { class: 'parejas' }, sec.pairs.map(pairCard)) : null,
      paragraphs(sec.after));
  }

  // ------------------------------------------------------------------
  // Preguntas de repaso de una lección de texto (sin nota, sin presión)
  // ------------------------------------------------------------------
  function quiz(questions) {
    var box = h('div', { class: 'cuestionario' });
    questions.forEach(function (q, qi) {
      var feedback = h('p', { class: 'cuestionario-retro', 'aria-live': 'polite' });
      var options = h('div', { class: 'opciones texto', role: 'group', 'aria-labelledby': 'preg-' + qi });
      q.options.forEach(function (opt, oi) {
        var btn = h('button', { type: 'button', class: 'opcion' }, opt);
        btn.addEventListener('click', function () {
          options.querySelectorAll('button').forEach(function (b, bi) {
            b.classList.toggle('es-correcta', bi === q.answer);
            b.classList.toggle('elegida', b === btn && bi !== q.answer);
          });
          var ok = oi === q.answer;
          feedback.textContent = (ok ? '¡Correcto! ' : 'No exactamente. ') + q.explain;
          feedback.className = 'cuestionario-retro ' + (ok ? 'bien' : 'repaso');
          App.progress.recordActivity(ok);
        });
        options.appendChild(btn);
      });
      box.appendChild(h('div', { class: 'pregunta' },
        h('p', { class: 'pregunta-texto', id: 'preg-' + qi }, (qi + 1) + '. ', q.q),
        options, feedback));
    });
    return box;
  }

  // ------------------------------------------------------------------
  // "Para tu cuaderno": resumen para copiar a mano (también imprimible)
  // ------------------------------------------------------------------
  function notebookLinesFor(lesson) {
    var lines = [];
    if (lesson.kind === 'kana') {
      lesson.items.forEach(function (k) {
        var item = App.kana.get(k);
        lines.push({ kana: item.kana, text: item.romaji + (item.mnemonic ? ' — ' + item.mnemonic : ''),
          example: item.example ? item.example.word + ' (' + (item.example.romaji || App.romaji.toHepburn(item.example.word)) + ') = ' + item.example.meaning : null });
      });
    }
    (lesson.notebook || []).forEach(function (t) { lines.push({ text: t }); });
    return lines;
  }

  function notebookBlock(lesson) {
    var lines = notebookLinesFor(lesson);
    var list = h('ul', { class: 'cuaderno-lista' });
    lines.forEach(function (l) {
      list.appendChild(h('li', null,
        l.kana ? h('span', { class: 'cuaderno-kana', lang: 'ja' }, l.kana) : null,
        h('span', null, h('span', null, l.text),
          l.example ? h('span', { class: 'cuaderno-ejemplo', lang: 'ja' }, l.example) : null)));
    });
    var printBtn = h('button', { type: 'button', class: 'boton chico no-imprimir' }, App.ui.icon('imprimir', 18), 'Imprimir este resumen');
    printBtn.addEventListener('click', function () { printOnly('imprimiendo-cuaderno'); });
    return h('section', { class: 'cuaderno', 'aria-labelledby': 'cuaderno-titulo' },
      h('h2', { id: 'cuaderno-titulo' }, App.ui.icon('cuaderno', 20), 'Para tu cuaderno'),
      h('p', { class: 'cuaderno-sub' }, lesson.title),
      list,
      h('p', { class: 'pista no-imprimir' }, 'Cópialo a mano con calma: escribir ayuda a recordar.'),
      printBtn);
  }

  // Imprime solo una parte: añade una clase al <body> que el CSS de
  // impresión usa para esconder todo lo demás.
  function printOnly(bodyClass) {
    document.body.classList.add(bodyClass);
    var cleanup = function () { document.body.classList.remove(bodyClass); window.removeEventListener('afterprint', cleanup); };
    window.addEventListener('afterprint', cleanup);
    window.print();
    // En algunos celulares print() no espera; el router también quita la
    // clase al cambiar de pantalla (ver app.js).
  }

  App.screens.common = {
    wordRow: wordRow, kanaCard: kanaCard, section: section, quiz: quiz,
    notebookBlock: notebookBlock, printOnly: printOnly, scriptOf: scriptOf
  };
})(window.App = window.App || {});
