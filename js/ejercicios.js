/*
 * ejercicios.js — Tipos de ejercicio y el "reproductor" de sesiones.
 *
 * Un ejercicio es un objeto { type, item o word, ... }. Una sesión es una
 * lista de ejercicios que se muestran uno por uno. No hay relojes: cada
 * ejercicio espera lo que haga falta.
 *
 * Tipos:
 *   leer       ver un kana y escribir su romaji
 *   oir        oír un sonido y elegir el kana (sin voz: se muestra el romaji)
 *   parecidos  elegir entre caracteres que se confunden
 *   palabra    leer una palabra y escribir cómo se lee
 *   dictado    oír una palabra y escribirla (el romaji se convierte a kana)
 *   papel      escribir en el cuaderno y autoevaluarse
 *   motor      (Fase 2) un ejercicio del motor genérico (motor.js) que
 *              cuenta para una tarjeta: { type: 'motor', ex, card }. Así el
 *              repaso mezcla caracteres, palabras ('vocab:…') y gramática
 *              ('gram:…') en una sola sesión.
 *
 * Los ejercicios de un solo kana actualizan el repaso espaciado (srs.js).
 * Los de palabras cuentan como actividad del día.
 */
(function (App) {
  'use strict';
  var h = function () { return App.ui.h.apply(null, arguments); };

  var PRAISE = ['¡Bien!', '¡Eso es!', '¡Correcto!', '¡Muy bien!', '¡Así es!'];

  function hasVoice() { return App.voice.status() === 'lista'; }

  // ------------------------------------------------------------------
  // Construcción de ejercicios
  // ------------------------------------------------------------------
  function kanaExercise(type, kana) {
    return { type: type, item: App.kana.get(kana) };
  }

  /**
   * Mezcla variada de ejercicios para una lista de kana.
   * @param {string[]} kanaList
   * @param {number} count
   * @param {string[]} types tipos permitidos
   */
  function mix(kanaList, count, types) {
    types = types || ['leer', 'oir', 'parecidos'];
    var list = [];
    var pool = App.kana.shuffle(kanaList.slice());
    for (var i = 0; i < count && pool.length; i++) {
      var kana = pool[i % pool.length];
      var type = types[i % types.length];
      if (type === 'parecidos' && App.kana.confusionsFor(kana).length === 0 && types.length > 1) type = 'leer';
      list.push(kanaExercise(type, kana));
    }
    return App.kana.shuffle(list);
  }

  /**
   * Elige kana para practicar, dando más peso a los más frágiles
   * (etapa baja o fallados hace poco).
   */
  function pickForPractice(script, count, filterFn) {
    var cards = App.progress.state.cards;
    var learned = App.path.learnedKana(script).filter(filterFn || function () { return true; });
    var weighted = learned.map(function (k) {
      var c = cards[App.kana.cardId(k)];
      var weight = (App.srs.MAX_STAGE + 1 - c.stage) + c.lapses * 0.5 + Math.random() * 3;
      return { k: k, w: weight };
    }).sort(function (a, b) { return b.w - a.w; });
    return weighted.slice(0, count).map(function (x) { return x.k; });
  }

  function wordExercises(type, count, filter) {
    var words = App.kana.readableWords(App.path.isTokenKnown, filter);
    if (type === 'dictado') {
      // De oído no se puede saber si va ぢ/づ o じ/ず, ni si は/を son
      // partículas; y los sonidos extranjeros (ティ…) se teclean con trucos.
      // Esas palabras se practican leyendo, no en el dictado.
      words = words.filter(function (w) { return !w.special && !/[ぢづヂヅァィゥェォ]/.test(w.word); });
    }
    return App.kana.sample(words, count).map(function (w) { return { type: type, word: w }; });
  }

  // ------------------------------------------------------------------
  // Partes visuales que se repiten
  // ------------------------------------------------------------------
  function bigKana(text) { return h('div', { class: 'kana-grande', lang: 'ja' }, text); }

  function choiceButtons(options, correct, onAnswer) {
    var grid = h('div', { class: 'opciones', role: 'group', 'aria-label': 'Opciones' });
    var answered = false;
    options.forEach(function (opt) {
      var btn = h('button', { type: 'button', class: 'opcion', lang: 'ja' }, opt);
      btn.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        grid.querySelectorAll('button').forEach(function (b) {
          b.disabled = true;
          if (b.textContent === correct) b.classList.add('es-correcta');
        });
        if (opt !== correct) btn.classList.add('elegida');
        onAnswer(opt === correct, opt);
      });
      grid.appendChild(btn);
    });
    return grid;
  }

  function textAnswer(options, onSubmit) {
    var id = 'resp-' + Math.random().toString(36).slice(2, 8);
    var input = h('input', { type: 'text', id: id, class: 'respuesta', autocomplete: 'off', inputmode: 'latin',
      placeholder: options.placeholder || 'Escribe aquí', lang: options.kana ? 'ja' : 'en' });
    if (options.kana) App.romaji.bindInput(input, { katakana: options.katakana });
    else {
      input.setAttribute('autocapitalize', 'off');
      input.setAttribute('autocorrect', 'off');
      input.setAttribute('spellcheck', 'false');
    }
    var btn = h('button', { type: 'submit', class: 'boton primario' }, 'Comprobar');
    var form = h('form', { class: 'form-respuesta' },
      h('label', { for: id, class: 'etiqueta' }, options.label),
      h('div', { class: 'fila-respuesta' }, input, btn),
      options.hint ? h('p', { class: 'pista' }, options.hint) : null);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (options.kana) App.romaji.finishInput(input, { katakana: options.katakana });
      if (!input.value.trim()) { input.focus(); return; }
      input.disabled = true;
      btn.disabled = true;
      onSubmit(input.value.trim());
    });
    setTimeout(function () { input.focus(); }, 50);
    return form;
  }

  function reminder(item) {
    if (!item) return null;
    return h('div', { class: 'recordatorio' },
      h('span', { class: 'kana-mini', lang: 'ja' }, item.kana),
      h('div', null,
        h('strong', null, item.romaji),
        item.mnemonic ? h('p', null, item.mnemonic) : null));
  }

  // ------------------------------------------------------------------
  // Cada tipo de ejercicio: render(area, ex, finish)
  // finish(correct, feedbackNode) cierra el ejercicio.
  // ------------------------------------------------------------------
  var RENDER = {
    motor: function (area, ex, finish) {
      App.engine.RENDER[ex.ex.type](area, ex.ex, function (ok, detail, flag) { finish(ok, detail, null, flag); });
    },

    leer: function (area, ex, finish) {
      var item = ex.item;
      area.appendChild(h('p', { class: 'consigna' }, '¿Cómo se lee?'));
      area.appendChild(bigKana(item.kana));
      area.appendChild(textAnswer({ label: 'Escribe el romaji', placeholder: 'por ejemplo: ka' }, function (value) {
        var ok = App.kana.acceptsRomaji(item, value);
        finish(ok, ok ? null : h('div', null, h('p', null, 'Era «' + item.romaji + '».'), reminder(item)), item.kana);
      }));
    },

    oir: function (area, ex, finish) {
      var item = ex.item;
      var voice = hasVoice();
      if (voice) {
        area.appendChild(h('p', { class: 'consigna' }, 'Escucha y elige el carácter'));
        area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(App.voice.textForKana(item), 'Escuchar otra vez', { big: true })));
        setTimeout(function () { App.voice.speak(App.voice.textForKana(item)); }, 250);
      } else {
        area.appendChild(h('p', { class: 'consigna' }, '¿Cuál es «' + item.romaji + '»?'));
      }
      // Distractores: mejor entre los caracteres que ya conoce (si hay suficientes)
      var learned = App.path.learnedKana(item.script).filter(function (k) { return k.length === item.kana.length; });
      var pool = learned.length >= 4 ? learned : null;
      var options = App.kana.shuffle([item.kana].concat(App.kana.similarTo(item.kana, 3, pool)));
      area.appendChild(choiceButtons(options, item.kana, function (ok) {
        finish(ok, ok ? null : h('div', null, h('p', null, 'Era ' + item.kana + ' (' + item.romaji + ').'), reminder(item)));
      }));
    },

    parecidos: function (area, ex, finish) {
      var item = ex.item;
      var groups = App.kana.confusionsFor(item.kana);
      var options = [item.kana];
      groups.forEach(function (g) { g.chars.forEach(function (c) { if (options.indexOf(c) === -1) options.push(c); }); });
      if (options.length < 3) {
        App.kana.similarTo(item.kana, 6).forEach(function (c) { if (options.length < 4 && options.indexOf(c) === -1) options.push(c); });
      }
      area.appendChild(h('p', { class: 'consigna' }, 'Ojo, se parecen. ¿Cuál es «' + item.romaji + '»?'));
      if (hasVoice()) area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(App.voice.textForKana(item), 'Escuchar')));
      area.appendChild(choiceButtons(App.kana.shuffle(options), item.kana, function (ok) {
        var explain = groups.length ? h('p', { class: 'explicacion' }, groups[0].explain) : null;
        finish(ok, h('div', null, ok ? null : h('p', null, 'Era ' + item.kana + '.'), explain));
      }));
    },

    palabra: function (area, ex, finish) {
      var w = ex.word;
      area.appendChild(h('p', { class: 'consigna' }, 'Lee la palabra. ¿Cómo se lee?'));
      area.appendChild(h('div', { class: 'palabra-grande', lang: 'ja' }, w.word));
      area.appendChild(textAnswer({ label: 'Escribe la lectura en romaji', placeholder: 'por ejemplo: neko',
        hint: 'Para vocales largas puedes escribir las dos vocales (oo, ou, ei, ii) o un guion. No hace falta escribir macrones (ō).' }, function (value) {
        var result = App.romaji.checkReading(value, w.word, w.romaji);
        var info = h('div', { class: 'info-palabra' },
          h('p', null, h('span', { lang: 'ja', class: 'jp' }, w.word), ' · ', h('em', null, w.romaji), ' · ', w.meaning),
          App.ui.speakButton(w.word, 'Escuchar ' + w.word));
        if (result === 'ok') { App.voice.speak(w.word); finish(true, info); }
        else if (result === 'casi') finish(false, h('div', null, h('p', null, '¡Casi! Fíjate en las vocales largas o en la っ pequeña.'), info), null, 'casi');
        else finish(false, info);
      }));
    },

    dictado: function (area, ex, finish) {
      var w = ex.word;
      var katakana = w.script === 'katakana';
      if (hasVoice()) {
        area.appendChild(h('p', { class: 'consigna' }, 'Escucha y escribe la palabra en ' + (katakana ? 'katakana' : 'hiragana')));
        area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(w.word, 'Escuchar otra vez', { big: true })));
        setTimeout(function () { App.voice.speak(w.word); }, 250);
      } else {
        area.appendChild(h('p', { class: 'consigna' }, 'Escribe en ' + (katakana ? 'katakana' : 'hiragana') + ': «' + w.romaji + '»'));
      }
      area.appendChild(h('p', { class: 'pista' }, 'Significa: ' + w.meaning));
      area.appendChild(textAnswer({ label: 'Escribe en romaji: se convierte solo', kana: true, katakana: katakana,
        placeholder: katakana ? 'ko-hi- → コーヒー' : 'neko → ねこ' }, function (value) {
        var same = App.romaji.normalize(value) === App.romaji.normalize(w.word);
        var almost = !same && App.romaji.looseKey(value) === App.romaji.looseKey(w.word);
        var info = h('p', null, 'Se escribe ', h('span', { lang: 'ja', class: 'jp' }, w.word), ' (' + w.romaji + ').');
        finish(same, same ? info : h('div', null, almost ? h('p', null, '¡Casi! Revisa las vocales largas o la っ.') : null, info), null, almost ? 'casi' : null);
      }));
    },

    papel: function (area, ex, finish) {
      var item = ex.item;
      area.appendChild(h('p', { class: 'consigna' }, 'Escríbelo de memoria en tu cuaderno'));
      area.appendChild(h('div', { class: 'romaji-grande' }, item.romaji));
      area.appendChild(h('p', { class: 'pista centro' }, item.script === 'hiragana' ? 'En hiragana' : 'En katakana'));
      if (hasVoice()) area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(App.voice.textForKana(item), 'Escuchar')));
      var reveal = h('button', { type: 'button', class: 'boton primario' }, App.ui.icon('ojo', 18), 'Ya lo escribí: ver respuesta');
      var answer = h('div', { class: 'respuesta-papel' });
      reveal.addEventListener('click', function () {
        reveal.remove();
        answer.appendChild(App.strokes.viewer(item.kana));
        answer.appendChild(h('p', { class: 'consigna' }, 'Compara con lo que escribiste, también el orden de los trazos.'));
        var good = h('button', { type: 'button', class: 'boton primario' }, App.ui.icon('check', 18), 'Me salió bien');
        var errors = h('button', { type: 'button', class: 'boton' }, 'Aún no me sale igual');
        function answerWith(ok) {
          good.disabled = true; errors.disabled = true;
          App.progress.state.counters.paper += 1;
          finish(ok, ok ? null : h('p', null, 'Sin problema: lo repasamos pronto. Escríbelo un par de veces más mirando el modelo.'));
        }
        good.addEventListener('click', function () { answerWith(true); });
        errors.addEventListener('click', function () { answerWith(false); });
        answer.appendChild(h('div', { class: 'acciones' }, errors, good));
        good.focus();
      });
      area.appendChild(h('div', { class: 'centro' }, reveal));
      area.appendChild(answer);
    }
  };

  // Cómo se nombra una tarjeta en los mensajes: el kana, la palabra o la lección
  function cardLabel(card) {
    if (!card) return null;
    if (card.indexOf('vocab:') === 0) { var w = App.n5.word(card.slice(6)); return w ? w.jp : null; }
    if (card.indexOf('gram:') === 0) { var l = App.data.lessons[card.slice(5)]; return l ? l.short || l.title : null; }
    return card.replace(/^kana:/, '');
  }
  function masteredText(ex) {
    if (ex.item) return '¡' + ex.item.kana + ' ya está dominado!';
    if (ex.card && ex.card.indexOf('vocab:') === 0) return '¡' + cardLabel(ex.card) + ' ya está dominada!';
    return '¡Ya lo dominas!';
  }

  // ------------------------------------------------------------------
  // Reproductor de sesiones
  // ------------------------------------------------------------------
  /**
   * @param {HTMLElement} container
   * @param {object} options {
   *   title, exercises, onFinish(results), exitHash, exitText,
   *   retryWrong (bool, por defecto true): repetir al final lo fallado
   *   finishText: texto del botón final
   * }
   */
  function run(container, options) {
    var queue = options.exercises.slice();
    var total = queue.length;
    var results = [];
    var retried = {};
    var index = 0;

    var counter = h('p', { class: 'sesion-contador', 'aria-live': 'polite' });
    var area = h('div', { class: 'ejercicio' });
    var feedback = h('div', { class: 'retro', 'aria-live': 'polite' });
    App.ui.clear(container);
    container.appendChild(h('div', { class: 'pantalla sesion' },
      h('div', { class: 'sesion-cabecera' },
        h('h1', { tabindex: '-1' }, options.title),
        counter,
        App.ui.progressBar(0, total, 'Avance de la sesión')),
      area, feedback,
      options.exitHash ? h('p', { class: 'salir' }, h('a', { href: options.exitHash }, options.exitText || 'Terminar aquí (lo hecho queda guardado)')) : null));
    var bar = container.querySelector('.barra span');

    function next() {
      App.ui.clear(area);
      App.ui.clear(feedback);
      if (index >= queue.length) { end(); return; }
      var ex = queue[index];
      var shown = Math.min(index + 1, queue.length);
      counter.textContent = shown + ' de ' + queue.length;
      bar.style.width = Math.round(index / queue.length * 100) + '%';
      RENDER[ex.type](area, ex, function (ok, detail, _unused, flag) { answered(ex, ok, detail, flag); });
    }

    function answered(ex, ok, detail, flag) {
      var newlyMastered = false;
      // La repetición de lo fallado es para practicarlo en el momento: no se
      // anota otra vez en el repaso (si no, el mismo día contaría como acierto)
      if (ex._retry) {
        App.progress.recordActivity(ok);
      } else if (ex.item || ex.card) {
        var r = App.progress.recordAnswer(ex.card || App.kana.cardId(ex.item.kana), ok);
        newlyMastered = r.newlyMastered;
      } else {
        App.progress.recordActivity(ok);
      }
      if (!ex._retry) results.push({ ex: ex, ok: ok, almost: flag === 'casi' });

      // Lo fallado vuelve una vez al final de la sesión, para practicarlo ya
      var key = ex.type + ':' + (ex.card || (ex.item ? ex.item.kana : ex.word.word));
      if (!ok && options.retryWrong !== false && !retried[key]) {
        retried[key] = true;
        queue.push(Object.assign({}, ex, { _retry: true }));
      }

      var title = ok ? App.ui.pick(PRAISE) : (flag === 'casi' ? 'Casi' : 'Repasemos este');
      var nextBtn = h('button', { type: 'button', class: 'boton primario' }, index + 1 >= queue.length ? 'Ver resultado' : 'Siguiente', App.ui.icon('flecha', 18));
      nextBtn.addEventListener('click', function () { index += 1; next(); });
      feedback.className = 'retro ' + (ok ? 'bien' : 'repaso');
      feedback.appendChild(h('div', { class: 'retro-caja' },
        h('p', { class: 'retro-titulo' }, ok ? App.ui.icon('check', 20) : null, title),
        newlyMastered ? h('p', { class: 'dominado' }, masteredText(ex)) : null,
        detail || null,
        nextBtn));
      nextBtn.focus();
    }

    function end() {
      bar.style.width = '100%';
      counter.textContent = '';
      var firstTry = results.slice(0, total);
      var good = firstTry.filter(function (r) { return r.ok; }).length;
      var toReview = [];
      results.forEach(function (r) {
        var label = r.ex.item ? r.ex.item.kana : cardLabel(r.ex.card);
        if (!r.ok && label && toReview.indexOf(label) === -1) toReview.push(label);
      });
      var message = good === total ? '¡Todo bien! Se nota la práctica.' :
        good >= total * 0.7 ? 'Muy buen trabajo.' : 'Cada repaso cuenta. Lo que hoy cuesta, en unos días sale solo.';
      App.ui.clear(area);
      area.appendChild(h('div', { class: 'resultado' },
        // Sin nota grande: lo hecho, en palabras
        h('p', { class: 'grande' }, 'Hiciste ' + total + (total === 1 ? ' ejercicio' : ' ejercicios') + ' · ' + good + (good === 1 ? ' salió' : ' salieron') + ' a la primera'),
        h('p', null, message),
        toReview.length ? h('div', null,
          h('p', { class: 'pista' }, 'Volverán pronto en tu repaso:'),
          h('p', { class: 'lista-kana', lang: 'ja' }, toReview.join('  '))) : null));
      var finishBtn = h('button', { type: 'button', class: 'boton primario' }, options.finishText || 'Continuar');
      finishBtn.addEventListener('click', function () { options.onFinish && options.onFinish(results); });
      feedback.className = 'retro';
      feedback.appendChild(h('div', { class: 'acciones' }, finishBtn));
      finishBtn.focus();
      App.achievements.check();
    }

    next();
    var heading = container.querySelector('h1');
    if (heading) heading.focus();
  }

  App.exercises = {
    mix: mix,
    kanaExercise: kanaExercise,
    pickForPractice: pickForPractice,
    wordExercises: wordExercises,
    run: run,
    hasVoice: hasVoice
  };
})(window.App = window.App || {});
