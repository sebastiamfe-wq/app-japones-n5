/*
 * motor-vista.js — Cómo se VE cada tipo de ejercicio del motor genérico
 * (motor.js) y el reproductor de sesiones.
 *
 * Cada tipo tiene una función render(area, ex, finish):
 *   area    el contenedor donde se dibuja
 *   ex      el ejercicio (ver los formatos en motor.js)
 *   finish(ok, detalle, marca)  se llama UNA vez al responder; detalle es
 *           un nodo con la explicación y marca puede ser 'casi'.
 *
 * El reproductor (play) no sabe nada del Dōjō: recibe los ejercicios y una
 * función record(ex, ok) que decide qué se guarda. Así el mismo motor sirve
 * para otras secciones en la Fase 2. No hay relojes ni cuentas regresivas.
 */
(function (App) {
  'use strict';
  var h = function () { return App.ui.h.apply(null, arguments); };
  var PRAISE = ['¡Bien!', '¡Eso es!', '¡Correcto!', '¡Muy bien!', '¡Así es!'];

  function hasVoice() { return App.voice.status() === 'lista'; }
  function jpAttr(text) { return App.engine.isJapanese(text) ? 'ja' : null; }

  // Texto grande: un carácter (o combinación) muy grande; palabras y frases, un poco menos
  function big(text, mark) {
    var cls = Array.from(String(text)).length <= 2 ? 'kana-grande' : 'palabra-grande motor-frase';
    var el = h('div', { class: cls, lang: 'ja' });
    if (mark === undefined || mark === null) { el.textContent = text; return el; }
    var chars = Array.from(text);
    el.appendChild(document.createTextNode(chars.slice(0, mark).join('')));
    el.appendChild(h('mark', { class: 'resaltado' }, chars[mark]));
    el.appendChild(document.createTextNode(chars.slice(mark + 1).join('')));
    return el;
  }

  function explainNode(text) { return text ? h('p', { class: 'explicacion' }, text) : null; }

  // ---- Fase 2: furigana y la frase correcta con audio ----
  function fu(segs, cls) { return App.n5view.ruby(segs, cls); }
  // Lo que se muestra en grande: con furigana si el ejercicio la trae
  function bigEx(ex) {
    if (ex.showFuri) return h('div', { class: 'palabra-grande motor-frase' }, fu(ex.showFuri));
    return big(ex.show, ex.mark);
  }
  function optionLabel(ex, opt) {
    return ex.optionFuri && ex.optionFuri[opt] ? { value: opt, label: fu(ex.optionFuri[opt]) } : opt;
  }
  // Al responder: la frase (o palabra) correcta, con furigana y audio
  function fullLine(ex) {
    if (!ex.full) return null;
    return h('div', { class: 'frase-completa' }, fu(ex.full), ex.say ? App.ui.speakButton(ex.say, 'Escuchar') : null);
  }

  function hint(ex) {
    if (ex.translation) return h('p', { class: 'traduccion centro' }, '«' + ex.translation + '»');
    if (ex.meaning) return h('p', { class: 'pista centro' }, 'Significa: ' + ex.meaning);
    return null;
  }

  function speakKanaButton(ex, label) {
    if (!ex.speakKana || !hasVoice()) return null;
    var item = App.kana.get(ex.speakKana);
    return h('div', { class: 'centro' }, App.ui.speakButton(item ? App.voice.textForKana(item) : ex.speakKana, label || 'Escuchar'));
  }

  /**
   * Botones de opción. options: lista de textos o de { label: nodo, value }.
   * onAnswer(valor elegido). Marca la correcta en verde y la elegida en arena.
   */
  function choices(options, correct, onAnswer, extraClass) {
    // Opciones japonesas largas (じゃありません): letra un poco más chica
    var long = options.some(function (o) { return typeof o === 'string' ? Array.from(o).length > 4 : o.value && String(o.value).length > 4; });
    var grid = h('div', { class: 'opciones' + (extraClass ? ' ' + extraClass : '') + (long && !extraClass ? ' largas' : ''), role: 'group', 'aria-label': 'Opciones' });
    var done = false;
    options.forEach(function (opt) {
      var value = typeof opt === 'object' ? opt.value : opt;
      var btn = h('button', { type: 'button', class: 'opcion', lang: typeof opt === 'object' ? null : jpAttr(opt) },
        typeof opt === 'object' ? opt.label : opt);
      btn.dataset.value = String(value);
      btn.addEventListener('click', function () {
        if (done) return;
        done = true;
        grid.querySelectorAll('button').forEach(function (b) {
          b.disabled = true;
          if (b.dataset.value === String(correct)) b.classList.add('es-correcta');
        });
        if (value !== correct) btn.classList.add('elegida');
        onAnswer(value);
      });
      grid.appendChild(btn);
    });
    return grid;
  }

  function textAnswer(options, onSubmit) {
    var id = 'motor-' + Math.random().toString(36).slice(2, 8);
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

  // ------------------------------------------------------------------
  // Un render por tipo
  // ------------------------------------------------------------------
  // Opciones en español: en columna; frases japonesas largas: en columna y más chicas
  function optionsClass(ex) {
    var first = String(ex.options[0]);
    // Significados en español (Fase 2): letra normal y en columna; romaji: 'latin'
    if (!App.engine.isJapanese(first) && !/[一-鿿]/.test(first)) return /\s|[áéíóúñ(]/.test(ex.options.join(' ')) ? 'espanol' : 'latin';
    return ex.optionFuri && first.length > 6 ? 'frases' : null;
  }

  var RENDER = {
    reconocer: function (area, ex, finish) {
      area.appendChild(h('p', { class: 'consigna' }, ex.prompt || '¿Cómo se lee?'));
      area.appendChild(big(ex.show));
      var speak = hasVoice() ? App.ui.speakButton(ex.show, 'Escuchar ' + ex.show) : null;
      function after(result) {
        var ok = result === 'ok';
        finish(ok, h('div', null,
          !ok && result === 'casi' ? h('p', null, '¡Casi! Fíjate en las vocales largas o en la っ pequeña.') : null,
          ex.meaning && ok ? h('p', null, h('span', { lang: 'ja', class: 'jp' }, ex.show), ' · ', h('em', null, ex.reading), ' · ', ex.meaning) : null,
          explainNode(ok && !ex.options ? null : ex.explain),
          speak ? h('div', { class: 'centro' }, speak) : null), result === 'casi' ? 'casi' : null);
        if (ok && hasVoice()) App.voice.speak(ex.show);
      }
      if (ex.options) {
        area.appendChild(choices(ex.options, ex.answer || ex.reading, function (v) { after(App.engine.check.reconocer(ex, v)); }, 'latin'));
      } else {
        area.appendChild(textAnswer({ label: 'Escribe la lectura en romaji', placeholder: 'por ejemplo: neko',
          hint: Array.from(ex.show).length > 2 ? 'Vocales largas: escribe dos vocales (oo, ou, ii) o un guion. No hace falta escribir macrones (ō).' : null },
        function (value) { after(App.engine.check.reconocer(ex, value)); }));
      }
    },

    elegir: function (area, ex, finish) {
      area.appendChild(h('p', { class: 'consigna' }, ex.prompt));
      if (ex.audio) {
        // Fase 2: «de oído». Sin voz japonesa se muestra la palabra en kana.
        if (hasVoice()) {
          area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(ex.audio, 'Escuchar otra vez', { big: true })));
          setTimeout(function () { App.voice.speak(ex.audio); }, 250);
        } else {
          area.appendChild(h('p', { class: 'pista centro' }, 'Este dispositivo no tiene voz japonesa: lee la palabra.'));
          area.appendChild(big(ex.audioFallback || ex.audio));
        }
      }
      if (ex.show) area.appendChild(bigEx(ex));
      var hn = hint(ex);
      if (hn) area.appendChild(hn);
      var speak = speakKanaButton(ex);
      if (speak) area.appendChild(speak);
      area.appendChild(choices(ex.options.map(function (o) { return optionLabel(ex, o); }), ex.answer, function (choice) {
        var ok = App.engine.check.elegir(ex, choice);
        var detail = h('div', null);
        if (!ok && ex.marks && ex.marks[choice] && ex.marks[ex.answer]) {
          detail.appendChild(h('p', null, h('span', { lang: 'ja', class: 'jp' }, ex.answer), ' ' + ex.marks[ex.answer] + '. ',
            h('span', { lang: 'ja', class: 'jp' }, choice), ' ' + ex.marks[choice] + '.'));
        } else if (!ok) {
          detail.appendChild(h('p', null, 'Era ', h('span', { lang: jpAttr(ex.answer), class: jpAttr(ex.answer) ? 'jp' : null }, ex.answer), '.'));
        }
        if (!(ok === false && ex.marks && ex.marks[choice])) detail.appendChild(explainNode(ex.explain));
        var line = fullLine(ex);
        if (line) detail.appendChild(line);
        if (ok && ex.speakAfter && ex.say && hasVoice()) App.voice.speak(ex.say);
        finish(ok, detail);
      }, optionsClass(ex)));
    },

    oido: function (area, ex, finish) {
      var target = ex.options[ex.answer];
      var voice = hasVoice();
      if (voice) {
        area.appendChild(h('p', { class: 'consigna' }, 'Escucha y elige la palabra que oíste'));
        area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(target.jp, 'Escuchar otra vez', { big: true })));
        area.appendChild(h('p', { class: 'pista centro' }, 'Puedes escucharla las veces que quieras.'));
        setTimeout(function () { App.voice.speak(target.jp); }, 250);
      } else {
        area.appendChild(h('p', { class: 'consigna' }, '¿Cuál se lee «' + target.romaji + '»?'));
        area.appendChild(h('p', { class: 'pista centro' }, 'Este dispositivo no tiene voz japonesa: lee el romaji y elige.'));
      }
      var opts = ex.options.map(function (o, i) {
        return { value: i, label: [h('span', { lang: 'ja', class: 'opcion-jp' }, o.jp), h('span', { class: 'opcion-sub' }, o.meaning)] };
      });
      area.appendChild(choices(opts, ex.answer, function (i) {
        var ok = App.engine.check.oido(ex, i);
        finish(ok, h('div', null,
          h('ul', { class: 'lista-par' }, ex.options.map(function (o, k) {
            return h('li', null, h('span', { lang: 'ja', class: 'jp' }, o.jp), ' · ', h('em', null, o.romaji), ' · ', o.meaning,
              k === ex.answer ? h('strong', null, ' (la que sonó)') : null,
              voice ? App.ui.speakButton(o.jp, 'Escuchar ' + o.jp) : null);
          })),
          explainNode(ex.explain)));
      }, 'texto-jp'));
    },

    completar: function (area, ex, finish) {
      area.appendChild(h('p', { class: 'consigna' }, ex.prompt || 'Completa el espacio en blanco'));
      var parts = String(ex.text).split(App.engine.BLANK);
      var gap;
      if (ex.furi) {
        var holder = h('div', { class: 'palabra-grande motor-frase' }, fu(ex.furi));
        gap = holder.querySelector('.hueco');
        area.appendChild(holder);
      } else {
        gap = h('span', { class: 'hueco' }, ' ');
        area.appendChild(h('div', { class: Array.from(ex.text).length <= 3 ? 'kana-grande' : 'palabra-grande motor-frase', lang: 'ja' }, parts[0], gap, parts[1]));
      }
      var hn = hint(ex);
      if (hn) area.appendChild(hn);
      area.appendChild(choices(ex.options.map(function (o) { return optionLabel(ex, o); }), ex.answer, function (choice) {
        var ok = App.engine.check.completar(ex, choice);
        gap.textContent = ex.answer;
        gap.classList.add('lleno');
        finish(ok, h('div', null, ok ? null : h('p', null, 'Va ', h('span', { lang: 'ja', class: 'jp' }, ex.answer), '.'), explainNode(ex.explain), fullLine(ex)));
      }));
    },

    error: function (area, ex, finish) {
      area.appendChild(h('p', { class: 'consigna' }, ex.prompt || 'Hay un error. Toca la parte equivocada.'));
      // Si la consigna ya dice el significado, no lo repetimos debajo
      var hn = ex.meaning && ex.prompt && ex.prompt.indexOf(ex.meaning) !== -1 ? null : hint(ex);
      if (hn) area.appendChild(hn);
      var row = h('div', { class: 'piezas', lang: 'ja', role: 'group', 'aria-label': 'Partes del texto' });
      var done = false;
      ex.pieces.forEach(function (piece, i) {
        if (/^\s+$/.test(piece)) { row.appendChild(h('span', { class: 'pieza-espacio' }, ' ')); return; }
        // Los signos (。、？) se muestran, pero no se tocan: nunca son el error
        if (/^[。、？！]$/.test(piece) && i !== ex.wrong) { row.appendChild(h('span', { class: 'pieza-signo' }, piece)); return; }
        var b = h('button', { type: 'button', class: 'pieza' }, ex.pieceFuri ? fu(ex.pieceFuri[i]) : piece);
        b.addEventListener('click', function () {
          if (done) return;
          done = true;
          row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          var ok = App.engine.check.error(ex, i);
          b.classList.add(ok ? 'es-correcta' : 'elegida');
          var wrongBtn = row.querySelector('[data-i="' + ex.wrong + '"]');
          if (wrongBtn) wrongBtn.classList.add('es-error');
          finish(ok, h('div', null,
            h('p', null, ok ? 'Bien visto. ' : 'El error estaba en ', ok ? null : h('span', { lang: 'ja', class: 'jp' }, ex.pieces[ex.wrong]), ok ? null : '. ',
              ex.full ? 'Corregido:' : 'Corregido: ', ex.full ? null : h('span', { lang: 'ja', class: 'jp' }, App.engine.errorFixed(ex))),
            fullLine(ex),
            explainNode(ex.explain)));
        });
        b.dataset.i = String(i);
        row.appendChild(b);
      });
      area.appendChild(row);
    },

    ordenar: function (area, ex, finish) {
      var joiner = ex.joiner || '';
      area.appendChild(h('p', { class: 'consigna' }, ex.meaning ? 'Toca los bloques en orden para escribir «' + ex.meaning + '»' : 'Toca los bloques en orden'));
      var line = h('div', { class: 'ordenar-linea', lang: 'ja', 'aria-live': 'polite' });
      var pool = h('div', { class: 'piezas', lang: 'ja', role: 'group', 'aria-label': 'Bloques' });
      var chosen = [];
      // Mezclamos procurando que no quede ya en orden
      var order = ex.blocks.map(function (b, i) { return i; });
      for (var tries = 0; tries < 6; tries++) {
        App.kana.shuffle(order);
        if (order.map(function (i) { return ex.blocks[i]; }).join(joiner) !== ex.blocks.join(joiner)) break;
      }
      var checkBtn = h('button', { type: 'button', class: 'boton primario', disabled: true }, 'Comprobar');
      var clearBtn = h('button', { type: 'button', class: 'boton' }, 'Borrar');
      function label(i) { return ex.blockFuri ? fu(ex.blockFuri[i]) : ex.blocks[i]; }
      var buttons = order.map(function (i) {
        var b = h('button', { type: 'button', class: 'pieza' }, label(i));
        b.addEventListener('click', function () {
          if (b.disabled) return;
          b.disabled = true;
          chosen.push({ i: i, btn: b });
          draw();
        });
        pool.appendChild(b);
        return b;
      });
      function draw() {
        App.ui.clear(line);
        if (!chosen.length) line.appendChild(h('span', { class: 'pista', lang: 'es' }, 'Aquí se va formando'));
        chosen.forEach(function (c, k) {
          var chip = h('button', { type: 'button', class: 'pieza puesta', 'aria-label': 'Quitar ' + ex.blocks[c.i] }, label(c.i));
          chip.addEventListener('click', function () {
            if (checkBtn.dataset.done) return;
            chosen.splice(k, 1);
            c.btn.disabled = false;
            draw();
          });
          line.appendChild(chip);
        });
        checkBtn.disabled = chosen.length !== ex.blocks.length;
      }
      clearBtn.addEventListener('click', function () {
        if (checkBtn.dataset.done) return;
        chosen.forEach(function (c) { c.btn.disabled = false; });
        chosen = [];
        draw();
      });
      checkBtn.addEventListener('click', function () {
        checkBtn.dataset.done = '1';
        checkBtn.disabled = true; clearBtn.disabled = true;
        buttons.forEach(function (b) { b.disabled = true; });
        line.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
        var seq = chosen.map(function (c) { return ex.blocks[c.i]; });
        var ok = App.engine.check.ordenar(ex, seq);
        line.classList.add(ok ? 'bien' : 'repaso');
        finish(ok, h('div', null,
          ok || ex.full ? null : h('p', null, 'Era ', h('span', { lang: 'ja', class: 'jp' }, ex.blocks.join(joiner)), '.'),
          fullLine(ex),
          explainNode(ex.explain)));
      });
      draw();
      area.appendChild(line);
      area.appendChild(pool);
      area.appendChild(h('div', { class: 'acciones' }, clearBtn, checkBtn));
    },

    papel: function (area, ex, finish) {
      area.appendChild(h('p', { class: 'consigna' }, ex.prompt));
      if (ex.show) area.appendChild(big(ex.show));
      if (ex.audio) {
        if (hasVoice()) {
          area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(ex.audio, 'Escuchar otra vez', { big: true })));
          setTimeout(function () { App.voice.speak(ex.audio); }, 250);
        } else {
          area.appendChild(h('div', { class: 'romaji-grande' }, ex.romaji || App.romaji.toHepburn(ex.audio)));
        }
      }
      var speak = speakKanaButton(ex);
      if (speak) area.appendChild(speak);
      if (ex.hint) area.appendChild(h('p', { class: 'pista centro' }, ex.hint));
      var reveal = h('button', { type: 'button', class: 'boton primario' }, App.ui.icon('ojo', 18), 'Ya lo escribí: ver respuesta');
      var answer = h('div', { class: 'respuesta-papel' });
      reveal.addEventListener('click', function () {
        reveal.remove();
        var chars = Array.from(ex.answer);
        var drawable = chars.length <= 4 && chars.every(function (c) { return App.data.strokes && App.data.strokes[c]; });
        answer.appendChild(drawable ? App.strokes.viewer(ex.answer) : big(ex.answer));
        answer.appendChild(h('p', { class: 'consigna' }, 'Compara con lo que escribiste.'));
        answer.appendChild(explainNode(ex.explain));
        var good = h('button', { type: 'button', class: 'boton primario' }, App.ui.icon('check', 18), 'Me salió bien');
        var notYet = h('button', { type: 'button', class: 'boton' }, 'Aún no me sale igual');
        function answerWith(ok) {
          good.disabled = true; notYet.disabled = true;
          finish(ok, ok ? null : h('p', null, 'Sin problema. Escríbelo un par de veces más mirando el modelo.'));
        }
        good.addEventListener('click', function () { answerWith(true); });
        notYet.addEventListener('click', function () { answerWith(false); });
        answer.appendChild(h('div', { class: 'acciones' }, notYet, good));
        good.focus();
      });
      area.appendChild(h('div', { class: 'centro' }, reveal));
      area.appendChild(answer);
    },

    // Fase 2: ver un significado (o un precio, una hora) y escribir su lectura
    escribir: function (area, ex, finish) {
      area.appendChild(h('p', { class: 'consigna' }, ex.prompt));
      if (ex.showFuri) area.appendChild(bigEx(ex));
      else if (ex.show) area.appendChild(h('p', { class: 'grande centro' }, ex.show));
      if (ex.hint) area.appendChild(h('p', { class: 'pista centro' }, ex.hint));
      area.appendChild(textAnswer({ label: 'Escribe en romaji: se convierte solo', kana: true, katakana: ex.katakana,
        placeholder: ex.katakana ? 'ko-hi- → コーヒー' : 'gakusei → がくせい' }, function (value) {
        var result = App.engine.check.escribir(ex, value);
        var ok = result === 'ok';
        finish(ok, h('div', null,
          result === 'casi' ? h('p', null, '¡Casi! Revisa las vocales largas o la っ.') : null,
          ok ? null : h('p', null, 'Se lee ', h('span', { lang: 'ja', class: 'jp' }, ex.answer || ex.accept[0]), ' (' + App.romaji.toHepburn(ex.answer || ex.accept[0]) + ').'),
          fullLine(ex),
          explainNode(ex.explain)), result === 'casi' ? 'casi' : null);
        if (ok && ex.say && hasVoice()) App.voice.speak(ex.say);
      }));
    },

    dictado: function (area, ex, finish) {
      var katakana = /[ァ-ヺ]/.test(ex.word);
      var where = katakana ? 'katakana' : 'hiragana';
      if (hasVoice()) {
        area.appendChild(h('p', { class: 'consigna' }, 'Escucha y escribe la palabra en ' + where));
        area.appendChild(h('div', { class: 'centro' }, App.ui.speakButton(ex.word, 'Escuchar otra vez', { big: true })));
        setTimeout(function () { App.voice.speak(ex.word); }, 250);
      } else {
        area.appendChild(h('p', { class: 'consigna' }, 'Escribe en ' + where + ': «' + ex.romaji + '»'));
      }
      area.appendChild(h('p', { class: 'pista centro' }, 'Significa: ' + ex.meaning));
      area.appendChild(textAnswer({ label: 'Escribe en romaji: se convierte solo', kana: true, katakana: katakana,
        placeholder: katakana ? 'ko-hi- → コーヒー' : 'neko → ねこ' }, function (value) {
        var result = App.engine.check.dictado(ex, value);
        var ok = result === 'ok';
        finish(ok, h('div', null,
          result === 'casi' ? h('p', null, '¡Casi! Revisa las vocales largas (la o larga suele escribirse con う y la e larga con い) o la っ.') : null,
          h('p', null, 'Se escribe ', h('span', { lang: 'ja', class: 'jp' }, ex.word), ' (' + ex.romaji + ').'),
          ok ? null : explainNode(ex.explain)), result === 'casi' ? 'casi' : null);
      }));
    }
  };

  // ------------------------------------------------------------------
  // Reproductor de sesiones
  // ------------------------------------------------------------------
  /**
   * @param {HTMLElement} container
   * @param {object} o {
   *   title           título de la sesión
   *   exercises       lista inicial de ejercicios
   *   more()          (opcional) devuelve más ejercicios: modo LIBRE, sin final fijo
   *   record(ex, ok)  guarda la respuesta (solo el primer intento de cada ejercicio)
   *   onEnd(r)        al terminar: r = { answered, correct }
   *   onAgain()       botón «Otra ronda» del final (opcional)
   *   exitHash, exitText  enlace para salir
   *   onDone()        (opcional) en vez del enlace, un botón que llama a esto
   *   emptyText       (opcional) mensaje si termina sin responder nada
   * }
   */
  function play(container, o) {
    var free = typeof o.more === 'function';
    var queue = o.exercises.slice();
    var index = 0;
    var answered = 0, correct = 0;
    var retried = {};
    var ended = false;

    var counter = h('p', { class: 'sesion-contador', 'aria-live': 'polite' });
    var area = h('div', { class: 'ejercicio' });
    var feedback = h('div', { class: 'retro', 'aria-live': 'polite' });
    var stopBtn = h('button', { type: 'button', class: free ? 'boton' : 'boton discreto' }, free ? 'Terminar el entrenamiento' : 'Terminar aquí (lo hecho queda guardado)');
    stopBtn.addEventListener('click', end);
    App.ui.clear(container);
    container.appendChild(h('div', { class: 'pantalla sesion motor' },
      h('div', { class: 'sesion-cabecera' },
        h('h1', { tabindex: '-1' }, o.title),
        counter,
        free ? null : App.ui.progressBar(0, queue.length, 'Avance del entrenamiento')),
      area, feedback,
      h('p', { class: 'salir' }, stopBtn)));
    var bar = container.querySelector('.barra span');

    function next() {
      App.ui.clear(area);
      App.ui.clear(feedback);
      if (free && index >= queue.length - 1) queue = queue.concat(o.more());
      if (index >= queue.length) { end(); return; }
      var ex = queue[index];
      counter.textContent = free ? 'Ejercicio ' + (index + 1) + ' · sin límite' : (index + 1) + ' de ' + queue.length;
      if (bar) bar.style.width = Math.round(index / queue.length * 100) + '%';
      var answeredOnce = false;
      try {
        RENDER[ex.type](area, ex, function (ok, detail, flag) {
          if (answeredOnce) return;
          answeredOnce = true;
          answer(ex, ok, detail, flag);
        });
      } catch (e) {
        // Un ejercicio con datos raros no debe trabar la sesión: se salta
        if (window.console) console.error(e);
        index += 1;
        next();
      }
    }

    function answer(ex, ok, detail, flag) {
      if (!ex._retry) {
        answered += 1;
        if (ok) correct += 1;
        o.record(ex, ok);
      }
      // Lo fallado vuelve una vez más adelante, para practicarlo en el momento
      if (!ok && !retried[ex.key] && !ex._retry) {
        retried[ex.key] = true;
        var again = Object.assign({}, ex, { _retry: true });
        if (free) queue.splice(Math.min(queue.length, index + 4), 0, again);
        else queue.push(again);
      }
      var title = ok ? App.ui.pick(PRAISE) : (flag === 'casi' ? 'Casi' : 'Repasemos este');
      var isLast = !free && index + 1 >= queue.length;
      var nextBtn = h('button', { type: 'button', class: 'boton primario' }, isLast ? 'Ver resultado' : 'Siguiente', App.ui.icon('flecha', 18));
      nextBtn.addEventListener('click', function () { index += 1; next(); });
      feedback.className = 'retro ' + (ok ? 'bien' : 'repaso');
      feedback.appendChild(h('div', { class: 'retro-caja' },
        h('p', { class: 'retro-titulo' }, ok ? App.ui.icon('check', 20) : null, title),
        ex._retry && ok ? h('p', null, 'Esta vez sí.') : null,
        detail || null,
        nextBtn));
      nextBtn.focus();
    }

    function end() {
      if (ended) return;
      ended = true;
      App.ui.clear(area);
      App.ui.clear(feedback);
      counter.textContent = '';
      if (bar) bar.style.width = '100%';
      stopBtn.parentNode.remove();
      // Sin nota grande: lo hecho, en palabras
      var message = !answered ? (o.emptyText || 'Cuando quieras, aquí estará el dōjō.') :
        correct === answered ? '¡Todo salió a la primera! Se nota el entrenamiento.' :
          correct >= answered * 0.7 ? 'Muy buen entrenamiento.' : 'Cada entrenamiento cuenta. Lo que hoy cuesta, en unos días sale solo.';
      area.appendChild(h('div', { class: 'resultado' },
        answered ? h('p', { class: 'grande' }, 'Hiciste ' + answered + (answered === 1 ? ' ejercicio' : ' ejercicios') +
          ' · ' + correct + (correct === 1 ? ' salió' : ' salieron') + ' a la primera') : null,
        h('p', null, message)));
      var actions = h('div', { class: 'acciones' });
      if (o.onAgain && answered) {
        var again = h('button', { type: 'button', class: 'boton' }, App.ui.icon('repetir', 18), 'Otra ronda');
        again.addEventListener('click', o.onAgain);
        actions.appendChild(again);
      }
      // onDone: un botón que sigue en la misma pantalla (por ejemplo, el paso
      // siguiente de una lección); si no, un enlace a exitHash
      var back = o.onDone ? h('button', { type: 'button', class: 'boton primario' }, o.exitText || 'Seguir')
        : h('a', { href: o.exitHash || '#/camino', class: 'boton primario' }, o.exitText || 'Volver');
      if (o.onDone) back.addEventListener('click', o.onDone);
      actions.appendChild(back);
      feedback.className = 'retro';
      feedback.appendChild(actions);
      if (o.onEnd) o.onEnd({ answered: answered, correct: correct });
      back.focus();
    }

    next();
    var heading = container.querySelector('h1');
    if (heading) heading.focus();
  }

  App.engine = App.engine || {};
  App.engine.RENDER = RENDER;
  App.engine.play = play;
})(window.App = window.App || {});
