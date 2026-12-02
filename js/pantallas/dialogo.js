/*
 * dialogo.js (pantalla) — Un diálogo con dos modos.
 *
 *   #/dialogo/<id>               presentación (y las palabras nuevas, si hay)
 *   #/dialogo/<id>/escuchar      todo el diálogo con audio y traducción opcional
 *   #/dialogo/<id>/roles?como=elegir|voz
 *                                juego de roles: la app hace de la otra persona;
 *                                ella elige su respuesta, o la dice en voz alta y
 *                                se autoevalúa mirando la respuesta.
 * Sin relojes ni notas grandes. Responder cuenta como estudio del día.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };
  var V = function () { return App.n5view; };
  var PITCH = { a: 1.0, b: 1.2 }; // dos voces un poco distintas

  function voiceOk() { return App.voice.status() === 'lista'; }
  function who(d, line) { return line.who === 'a' ? d.roles.a : d.roles.b; }

  function header(d, back) {
    return [App.ui.backLink(back, 'Volver'),
      h('p', { class: 'sobretitulo' }, 'Diálogo'),
      h('h1', { tabindex: '-1' }, d.title),
      h('p', { class: 'subtitulo' }, d.summary)];
  }

  // ------------------------------------------------------------------
  // Presentación
  // ------------------------------------------------------------------
  function intro(container, d) {
    var sitBack = '#/vocabulario/' + d.situation;
    var page = h('div', { class: 'pantalla dialogo' }, header(d, sitBack));
    if (!App.dialogs.isOpen(d)) {
      page.appendChild(h('p', { class: 'nota-suave' }, App.dialogs.lockedText(d)));
      App.ui.clear(container).appendChild(page);
      return;
    }
    page.appendChild(h('p', null, h('strong', null, 'Personajes: '), d.roles.a + ' y ' + d.roles.b + '.'));
    var unknown = App.dialogs.unknownWords(d);
    var modes = h('ul', { class: 'lista-modos' },
      h('li', null, h('a', { href: '#/dialogo/' + d.id + '/escuchar', class: 'modo modo-principal' },
        h('strong', null, 'Escuchar'), h('span', null, 'Todo el diálogo, con audio. La traducción, si la quieres ver.'))),
      h('li', null, h('a', { href: '#/dialogo/' + d.id + '/roles?como=elegir', class: 'modo' },
        h('strong', null, 'Juego de roles: elegir la respuesta'), h('span', null, 'La app hace de ' + d.roles.a.split(',')[0] + '. Tú eliges qué decir.'))),
      h('li', null, h('a', { href: '#/dialogo/' + d.id + '/roles?como=voz', class: 'modo' },
        h('strong', null, 'Juego de roles: decirlo en voz alta'), h('span', null, 'Ves lo que quieres decir, lo dices y comparas con la respuesta.'))));
    if (unknown.length) {
      var box = h('section', { class: 'tarjeta palabras-antes' },
        h('h2', null, 'Antes de empezar'),
        h('p', null, unknown.length === 1 ? 'En este diálogo hay una palabra que todavía no has visto:' : 'En este diálogo hay ' + unknown.length + ' palabras que todavía no has visto:'));
      var ul = h('ul', { class: 'lista-palabras simple' });
      unknown.forEach(function (id) { ul.appendChild(h('li', null, V().wordHead(App.n5.word(id)))); });
      box.appendChild(ul);
      var go = h('button', { type: 'button', class: 'boton primario' }, 'Ya las vi: empezar');
      go.addEventListener('click', function () {
        App.progress.introduceCards(unknown.map(App.n5.cardId));
        App.achievements.check();
        App.ui.toast('Esas palabras entran a tu repaso.');
        intro(container, d);
      });
      box.appendChild(h('p', { class: 'pista' }, 'Al empezar, entran a tu repaso para que no se te olviden.'));
      box.appendChild(h('div', { class: 'acciones' }, go));
      page.appendChild(box);
    } else {
      page.appendChild(modes);
    }
    App.ui.clear(container).appendChild(page);
  }

  // ------------------------------------------------------------------
  // Escuchar
  // ------------------------------------------------------------------
  function listen(container, d) {
    var back = '#/dialogo/' + d.id;
    var page = h('div', { class: 'pantalla dialogo' }, header(d, back));
    var showEs = false;
    var lines = h('ol', { class: 'dialogo-lineas' });
    var nodes = [];
    function draw() {
      App.ui.clear(lines);
      nodes = d.lines.map(function (l) {
        var li = h('li', { class: 'linea linea-' + l.who },
          V().sentence(l.s, { label: who(d, l), es: showEs ? l.es : null }),
          showEs && l.note ? h('p', { class: 'pista' }, l.note) : null);
        lines.appendChild(li);
        return li;
      });
    }
    var toggle = h('button', { type: 'button', class: 'boton chico' }, 'Mostrar traducción');
    toggle.addEventListener('click', function () {
      showEs = !showEs;
      toggle.textContent = showEs ? 'Esconder traducción' : 'Mostrar traducción';
      draw();
    });
    var all = h('button', { type: 'button', class: 'boton chico primario' }, App.ui.icon('sonido', 18), 'Escuchar todo');
    all.addEventListener('click', function () {
      var items = d.lines.map(function (l) { return { text: App.n5.sentence(l.s).say, pitch: PITCH[l.who] }; });
      var ok = App.voice.speakSequence(items, function (i) {
        nodes.forEach(function (n, k) { n.classList.toggle('sonando', k === i); });
        if (nodes[i]) nodes[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, function () { nodes.forEach(function (n) { n.classList.remove('sonando'); }); });
      if (!ok) App.ui.toast('Este dispositivo no tiene voz japonesa. Mira «Ayuda → Audio».');
    });
    page.appendChild(h('div', { class: 'acciones izquierda' }, all, toggle));
    page.appendChild(lines);
    page.appendChild(h('div', { class: 'acciones' },
      h('a', { href: '#/dialogo/' + d.id + '/roles?como=elegir', class: 'boton primario' }, 'Hacer el juego de roles')));
    draw();
    App.ui.clear(container).appendChild(page);
  }

  // ------------------------------------------------------------------
  // Juego de roles
  // ------------------------------------------------------------------
  function roles(container, d, how) {
    var back = '#/dialogo/' + d.id;
    var voiceMode = how === 'voz';
    var page = h('div', { class: 'pantalla dialogo roles' }, header(d, back));
    page.appendChild(h('p', { class: 'pista' }, voiceMode
      ? 'Cuando te toque, verás lo que quieres decir en español. Dilo en voz alta y después mira la respuesta.'
      : 'Cuando te toque, elige lo que dirías. Si algo no encaja, te explico por qué.'));
    var chat = h('ol', { class: 'dialogo-lineas chat' });
    var area = h('div', { class: 'dialogo-turno', 'aria-live': 'polite' });
    page.appendChild(chat);
    page.appendChild(area);
    App.ui.clear(container).appendChild(page);

    var i = 0, mine = 0, firstTry = 0;

    function bubble(line) {
      var li = h('li', { class: 'linea linea-' + line.who }, V().sentence(line.s, { label: who(d, line), es: line.es, hideEs: true }));
      chat.appendChild(li);
      li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return li;
    }

    function say(line) { if (voiceOk()) App.voice.speak(App.n5.sentence(line.s).say, { pitch: PITCH[line.who] }); }

    function next() {
      App.ui.clear(area);
      if (i >= d.lines.length) { end(); return; }
      var line = d.lines[i];
      if (line.who === 'a') {
        bubble(line);
        say(line);
        var cont = h('button', { type: 'button', class: 'boton primario' }, 'Seguir', App.ui.icon('flecha', 18));
        cont.addEventListener('click', function () { i++; next(); });
        if (line.note) area.appendChild(h('p', { class: 'pista' }, line.note));
        area.appendChild(h('div', { class: 'acciones' }, cont));
        cont.focus({ preventScroll: true });
        return;
      }
      mine++;
      if (voiceMode) sayTurn(line); else chooseTurn(line);
    }

    function chooseTurn(line) {
      area.appendChild(h('p', { class: 'consigna' }, 'Te toca. ¿Qué dices?'));
      var options = App.kana.shuffle([{ s: line.s, ok: true }].concat(line.wrong.map(function (w) { return { s: w.s, why: w.why }; })));
      var grid = h('div', { class: 'opciones texto frases' });
      var tried = false;
      options.forEach(function (o) {
        var btn = h('button', { type: 'button', class: 'opcion' }, V().jp(o.s));
        btn.addEventListener('click', function () {
          if (btn.disabled) return;
          App.progress.recordActivity(!!o.ok);
          if (o.ok) {
            if (!tried) firstTry++;
            grid.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
            btn.classList.add('es-correcta');
            bubble(line);
            say(line);
            var cont = h('button', { type: 'button', class: 'boton primario' }, 'Seguir', App.ui.icon('flecha', 18));
            cont.addEventListener('click', function () { i++; next(); });
            area.appendChild(h('div', { class: 'retro bien' }, h('div', { class: 'retro-caja' },
              h('p', { class: 'retro-titulo' }, App.ui.icon('check', 20), tried ? 'Eso es' : App.ui.pick(['¡Bien!', '¡Eso es!', '¡Muy bien!'])), cont)));
            cont.focus({ preventScroll: true });
          } else {
            tried = true;
            btn.disabled = true;
            btn.classList.add('elegida');
            var why = area.querySelector('.porque') || h('p', { class: 'porque explicacion' });
            why.textContent = 'Esa no encaja: ' + o.why + ' Prueba otra.';
            area.appendChild(why);
          }
        });
        grid.appendChild(btn);
      });
      area.appendChild(grid);
    }

    function sayTurn(line) {
      area.appendChild(h('p', { class: 'consigna' }, 'Te toca. Dilo en japonés:'));
      area.appendChild(h('p', { class: 'grande centro' }, '«' + line.es + '»'));
      var reveal = h('button', { type: 'button', class: 'boton primario' }, App.ui.icon('ojo', 18), 'Ya lo dije: ver la respuesta');
      reveal.addEventListener('click', function () {
        reveal.remove();
        bubble(line);
        say(line);
        var good = h('button', { type: 'button', class: 'boton primario' }, App.ui.icon('check', 18), 'Me salió');
        var notYet = h('button', { type: 'button', class: 'boton' }, 'Todavía no');
        function answer(ok) {
          App.progress.recordActivity(ok);
          if (ok) firstTry++;
          i++;
          next();
        }
        good.addEventListener('click', function () { answer(true); });
        notYet.addEventListener('click', function () { answer(false); });
        area.appendChild(h('p', { class: 'pista' }, 'Compara con lo que dijiste. Si quieres, usa el shadowing de la frase.'));
        area.appendChild(h('div', { class: 'acciones' }, notYet, good));
        good.focus({ preventScroll: true });
      });
      area.appendChild(h('div', { class: 'centro' }, reveal));
    }

    function end() {
      App.dialogs.recordDone(d.id);
      App.achievements.check();
      area.appendChild(h('div', { class: 'resultado' },
        h('p', { class: 'grande' }, '¡Terminaste el diálogo!'),
        h('p', null, voiceMode
          ? 'Dijiste ' + mine + ' frases · ' + firstTry + ' te salieron.'
          : firstTry + ' de ' + mine + ' respuestas salieron a la primera.'),
        h('p', { class: 'pista' }, 'Repetirlo otro día ayuda mucho a que te salga natural.')));
      var again = h('button', { type: 'button', class: 'boton' }, App.ui.icon('repetir', 18), 'Otra vez');
      again.addEventListener('click', function () { roles(container, d, how); });
      area.appendChild(h('div', { class: 'acciones' }, again,
        voiceMode ? h('a', { href: '#/dialogo/' + d.id + '/roles?como=elegir', class: 'boton' }, 'Elegir la respuesta') :
          h('a', { href: '#/dialogo/' + d.id + '/roles?como=voz', class: 'boton' }, 'En voz alta'),
        h('a', { href: back, class: 'boton primario' }, 'Volver')));
    }

    next();
  }

  function render(container, params, query) {
    var d = App.dialogs.byId(params[0]);
    if (!d) { location.replace('#/vocabulario'); return; }
    if (!App.dialogs.isOpen(d) || (params[1] && App.dialogs.unknownWords(d).length)) {
      if (params[1]) { location.replace('#/dialogo/' + d.id); return; }
    }
    if (params[1] === 'escuchar') listen(container, d);
    else if (params[1] === 'roles') roles(container, d, (query && query.como) || 'elegir');
    else intro(container, d);
  }

  App.screens.dialogo = render;
})(window.App = window.App || {});
