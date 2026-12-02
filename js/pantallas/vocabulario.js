/*
 * vocabulario.js (pantalla) — El vocabulario por situaciones.
 *
 *   #/vocabulario                      las situaciones
 *   #/vocabulario/<situación>          sus temas, frases útiles y diálogos
 *   #/vocabulario/<situación>/<tema>   las palabras del tema: elegir cuáles
 *                                      aprender, practicarlas e imprimirlas
 *   #/palabras/<situación>/<tema>      practicar las palabras de un tema
 *   #/palabras/todas                   practicar todas (lo más frágil primero)
 *     ?modo=mezcla|significado|escribir|oido|frase
 *
 * Nada es obligatorio: ella entra a la situación que quiera y elige qué
 * palabras aprender. Al elegirlas pasan a su repaso espaciado (tarjetas
 * 'vocab:<id>'). La práctica de palabras cuenta para el repaso.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };
  var V = function () { return App.n5view; };

  function moduleOpen() { return App.path.isModuleOpen(App.path.moduleById('vocabulario')); }

  function closedPage(container) {
    App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
      App.ui.backLink('#/camino', 'Volver al camino'),
      h('h1', { tabindex: '-1' }, 'Vocabulario'),
      h('p', { class: 'nota-suave' }, 'Se abre cuando termines Pronunciación, la última etapa de la Fase 1. Así las bases quedan firmes.'),
      h('a', { href: '#/camino', class: 'boton' }, 'Ver el camino')));
  }

  function counts(words) {
    var learned = 0, mastered = 0;
    words.forEach(function (w) {
      var st = App.n5.status(w.id);
      if (st !== 'nueva') learned++;
      if (st === 'dominada') mastered++;
    });
    return { total: words.length, learned: learned, mastered: mastered };
  }

  function countLine(c) {
    return c.learned + ' de ' + c.total + ' aprendiendo' + (c.mastered ? ' · ' + c.mastered + (c.mastered === 1 ? ' dominada' : ' dominadas') : '');
  }

  // Aprender palabras: pasan al repaso. Si tiene meta de palabras nuevas y
  // justo la alcanza, un mensaje breve (la meta solo se ve en la Libreta).
  function learn(ids) {
    var before = App.achievements.wordsToday();
    App.progress.introduceCards(ids.map(App.n5.cardId));
    var after = App.achievements.wordsToday();
    var goal = App.progress.state.settings.newWordsGoal;
    if (goal && before < goal && after >= goal) App.ui.toast('Llegaste a tus ' + goal + ' palabras nuevas de hoy. ¡Muy bien!');
    else App.ui.toast(ids.length === 1 ? 'Lista: entra a tu repaso.' : ids.length + ' palabras entran a tu repaso.');
    App.achievements.check();
  }

  // ------------------------------------------------------------------
  // #/vocabulario
  // ------------------------------------------------------------------
  function listPage(container) {
    var all = App.n5.allWords();
    var c = counts(all);
    var page = h('div', { class: 'pantalla vocabulario' },
      App.ui.backLink('#/camino', 'Camino'),
      h('h1', { tabindex: '-1' }, 'Vocabulario por situaciones'),
      h('p', { class: 'subtitulo' }, 'Entra a la situación que quieras y elige qué palabras aprender. Las que elijas pasan a tu repaso.'));
    if (c.learned) {
      page.appendChild(h('p', { class: 'pista' }, 'Llevas ' + c.learned + (c.learned === 1 ? ' palabra' : ' palabras') +
        (c.mastered ? ', ' + c.mastered + (c.mastered === 1 ? ' dominada' : ' dominadas') : '') + '. Todo suma.'));
    }
    if (c.learned >= 4) {
      page.appendChild(h('p', null, h('a', { href: '#/palabras/todas', class: 'enlace' }, 'Practicar mis palabras (lo que más cuesta, primero)')));
    }
    var ul = h('ul', { class: 'lista-modos situaciones' });
    App.n5.situations().forEach(function (s) {
      var words = App.n5.wordsOfSituation(s.id);
      if (s.soon || !words.length) {
        ul.appendChild(h('li', null, h('div', { class: 'modo situacion cerrado' },
          h('span', { class: 'situacion-jp', lang: 'ja' }, s.jp),
          h('span', { class: 'tema-texto' }, h('strong', null, s.title), h('span', null, s.summary), h('span', { class: 'tema-cifra' }, 'Próximamente')))));
        return;
      }
      var cs = counts(words);
      ul.appendChild(h('li', null, h('a', { href: '#/vocabulario/' + s.id, class: 'modo situacion' },
        h('span', { class: 'situacion-jp' }, V().ruby([{ t: s.jp, r: s.kana }])),
        h('span', { class: 'tema-texto' },
          h('strong', null, s.title),
          h('span', null, s.summary),
          App.ui.progressBar(cs.learned, cs.total, 'Palabras de ' + s.title),
          h('span', { class: 'tema-cifra' }, countLine(cs))))));
    });
    page.appendChild(ul);
    App.ui.clear(container).appendChild(page);
  }

  // ------------------------------------------------------------------
  // #/vocabulario/<situación>
  // ------------------------------------------------------------------
  function situationPage(container, s) {
    var page = h('div', { class: 'pantalla situacion-pagina' },
      App.ui.backLink('#/vocabulario', 'Vocabulario'),
      h('p', { class: 'sobretitulo' }, V().ruby([{ t: s.jp, r: s.kana }])),
      h('h1', { tabindex: '-1' }, s.title),
      h('p', { class: 'subtitulo' }, s.summary));

    page.appendChild(h('h2', null, 'Temas'));
    var ul = h('ul', { class: 'lista-modos temas-vocab' });
    s.topics.forEach(function (t) {
      var cs = counts(App.n5.wordsOf(s.id, t.id));
      ul.appendChild(h('li', null, h('a', { href: '#/vocabulario/' + s.id + '/' + t.id, class: 'modo' },
        h('strong', null, t.title),
        App.ui.progressBar(cs.learned, cs.total, 'Palabras de ' + t.title),
        h('span', { class: 'tema-cifra' }, countLine(cs)))));
    });
    page.appendChild(ul);

    if (s.phrases && s.phrases.length) {
      var box = h('section', { class: 'frases-utiles' },
        h('h2', null, 'Frases útiles'),
        h('p', { class: 'pista' }, 'Se dicen tal cual. Escúchalas y prueba el shadowing: escuchar, grabarte y comparar.'));
      s.phrases.forEach(function (f) {
        box.appendChild(h('div', { class: 'frase-util' },
          V().sentence(f.s, { es: f.es }),
          h('p', { class: 'cuando' }, h('strong', null, 'Cuándo: '), f.when)));
      });
      page.appendChild(box);
    }

    var dialogs = App.dialogs.ofSituation(s.id);
    if (dialogs.length) {
      var dl = h('section', { class: 'dialogos-lista' }, h('h2', null, 'Diálogos'));
      var dul = h('ul', { class: 'lista-modos' });
      dialogs.forEach(function (d) {
        var done = App.progress.state.dialogs[d.id];
        if (App.dialogs.isOpen(d)) {
          dul.appendChild(h('li', null, h('a', { href: '#/dialogo/' + d.id, class: 'modo' },
            h('strong', null, done ? [App.ui.icon('check', 16), ' '] : null, d.title),
            h('span', null, d.summary))));
        } else {
          dul.appendChild(h('li', null, h('div', { class: 'modo cerrado' },
            h('strong', null, App.ui.icon('candado', 14), ' ', d.title),
            h('span', null, App.dialogs.lockedText(d)))));
        }
      });
      dl.appendChild(dul);
      page.appendChild(dl);
    }
    App.ui.clear(container).appendChild(page);
  }

  // ------------------------------------------------------------------
  // #/vocabulario/<situación>/<tema>
  // ------------------------------------------------------------------
  function topicPage(container, s, t, openId) {
    var words = App.n5.wordsOf(s.id, t.id);
    // Después de «Aprender», se vuelve a dibujar en el mismo lugar y con la palabra abierta
    function redraw(id) {
      var y = window.scrollY;
      topicPage(container, s, t, id);
      window.scrollTo(0, y);
    }

    var cs = counts(words);
    var fresh = words.filter(function (w) { return App.n5.status(w.id) === 'nueva'; });
    var page = h('div', { class: 'pantalla tema-vocab' },
      App.ui.backLink('#/vocabulario/' + s.id, s.title),
      h('p', { class: 'sobretitulo' }, s.title),
      h('h1', { tabindex: '-1' }, t.title),
      h('p', { class: 'pista' }, countLine(cs) + '. Toca una palabra para ver su ejemplo.'));

    var actions = h('div', { class: 'acciones izquierda' });
    if (fresh.length) {
      var all = h('button', { type: 'button', class: 'boton primario' }, 'Aprender todas las de este tema (' + fresh.length + ')');
      all.addEventListener('click', function () { learn(fresh.map(function (w) { return w.id; })); redraw(null); });
      actions.appendChild(all);
    }
    if (cs.learned >= 2) {
      actions.appendChild(h('a', { href: '#/palabras/' + s.id + '/' + t.id, class: 'boton' }, 'Practicar este tema'));
    }
    page.appendChild(actions);

    var ul = h('ul', { class: 'lista-palabras' });
    words.forEach(function (w) {
      var st = App.n5.status(w.id);
      var learnBtn = null;
      if (st === 'nueva') {
        learnBtn = h('button', { type: 'button', class: 'boton chico' }, 'Aprender esta palabra');
        learnBtn.addEventListener('click', function () { learn([w.id]); redraw(w.id); });
      }
      var details = h('details', { class: 'palabra-item', open: openId === w.id ? true : null },
        h('summary', null,
          h('span', { class: 'palabra-resumen' },
            V().ruby(V().displaySegs(w), 'mediana'),
            h('span', { class: 'palabra-resumen-es' }, w.es[0])),
          V().statusChip(w.id)),
        V().wordHead(w),
        V().wordDetail(w),
        learnBtn ? h('div', { class: 'acciones izquierda' }, learnBtn) : h('p', { class: 'pista' }, st === 'dominada' ? 'Ya la dominas. Seguirá apareciendo de vez en cuando en tu repaso.' : 'Ya está en tu repaso.'));
      ul.appendChild(h('li', null, details));
    });
    page.appendChild(ul);
    page.appendChild(notebook(s, t, words));
    App.ui.clear(container).appendChild(page);
  }

  // «Para tu cuaderno»: la lista del tema, imprimible
  function notebook(s, t, words) {
    var table = h('table', { class: 'tabla-cuaderno' },
      h('thead', null, h('tr', null, h('th', null, 'Palabra'), h('th', null, 'Lectura'), h('th', null, 'Significado'))),
      h('tbody', null, words.map(function (w) {
        return h('tr', null,
          h('td', { lang: 'ja', class: 'jp' }, (w.type === 'sufijo' || w.type === 'contador' ? '〜' : '') + w.jp),
          h('td', { lang: 'ja' }, w.kana),
          h('td', null, w.es.join(', ')));
      })));
    var printBtn = h('button', { type: 'button', class: 'boton chico no-imprimir' }, App.ui.icon('imprimir', 18), 'Imprimir esta lista');
    printBtn.addEventListener('click', function () { App.screens.common.printOnly('imprimiendo-cuaderno'); });
    return h('section', { class: 'cuaderno' },
      h('h2', null, App.ui.icon('cuaderno', 20), 'Para tu cuaderno'),
      h('p', { class: 'cuaderno-sub' }, s.title + ' · ' + t.title),
      table,
      h('p', { class: 'pista no-imprimir' }, 'Cópiala a mano con calma: escribir ayuda a recordar.'),
      printBtn);
  }

  // ------------------------------------------------------------------
  // #/palabras/… — practicar palabras (cuenta para el repaso)
  // ------------------------------------------------------------------
  function practice(container, params, query) {
    var back, title, words;
    if (params[0] === 'todas') {
      back = '#/vocabulario';
      title = 'Mis palabras';
      words = App.n5ex.weakestWords(15);
    } else {
      var s = App.n5.situation(params[0]);
      var t = s && (s.topics || []).filter(function (x) { return x.id === params[1]; })[0];
      if (!t) { location.replace('#/vocabulario'); return; }
      back = '#/vocabulario/' + s.id + '/' + t.id;
      title = t.title;
      words = App.n5.wordsOf(s.id, t.id).filter(function (w) { return App.n5.status(w.id) !== 'nueva'; });
    }
    var voice = App.voice.status() === 'lista';
    if (words.length < 1) {
      App.ui.clear(container).appendChild(h('div', { class: 'pantalla' },
        App.ui.backLink(back, 'Volver'),
        h('h1', { tabindex: '-1' }, 'Practicar: ' + title),
        h('p', null, 'Todavía no hay palabras aprendidas aquí. Elige algunas con «Aprender» y vuelve cuando quieras.')));
      return;
    }
    var mode = query && query.modo;
    if (!mode || !App.n5ex.KIND_TEXT[mode]) {
      var page = h('div', { class: 'pantalla practicar' },
        App.ui.backLink(back, 'Volver'),
        h('h1', { tabindex: '-1' }, 'Practicar: ' + title),
        h('p', { class: 'subtitulo' }, 'Con las ' + words.length + (words.length === 1 ? ' palabra que estás aprendiendo' : ' palabras que estás aprendiendo') + '. Lo que respondas cuenta para tu repaso.'));
      var list = h('ul', { class: 'lista-modos' });
      ['mezcla', 'significado', 'escribir', 'oido', 'frase'].forEach(function (k) {
        if (k === 'oido' && !voice) return;
        list.appendChild(h('li', null, h('a', { href: '#/palabras/' + params.join('/') + '?modo=' + k, class: 'modo' + (k === 'mezcla' ? ' modo-principal' : '') },
          h('strong', null, App.n5ex.KIND_TEXT[k].title), h('span', null, App.n5ex.KIND_TEXT[k].desc))));
      });
      page.appendChild(list);
      if (!voice) page.appendChild(h('p', { class: 'pista' }, '«De oído» aparece cuando el dispositivo tiene voz japonesa.'));
      App.ui.clear(container).appendChild(page);
      return;
    }
    var exercises = App.n5ex.wordSession(words, mode, 12, voice).map(function (ex) {
      return { type: 'motor', ex: App.engine.finalize(ex, 'palabras'), card: ex.card };
    });
    App.exercises.run(container, {
      title: App.n5ex.KIND_TEXT[mode].title + ': ' + title,
      exercises: exercises,
      exitHash: '#/palabras/' + params.join('/'),
      finishText: 'Listo',
      onFinish: function () { App.progress.save(); location.hash = back; }
    });
  }

  function render(container, params) {
    if (!moduleOpen()) { closedPage(container); return; }
    if (!params[0]) { listPage(container); return; }
    var s = App.n5.situation(params[0]);
    if (!s || s.soon) { location.replace('#/vocabulario'); return; }
    if (!params[1]) { situationPage(container, s); return; }
    var t = (s.topics || []).filter(function (x) { return x.id === params[1]; })[0];
    if (!t) { location.replace('#/vocabulario/' + s.id); return; }
    topicPage(container, s, t);
  }

  function renderPractice(container, params, query) {
    if (!moduleOpen()) { closedPage(container); return; }
    practice(container, params, query);
  }

  App.screens.vocabulario = render;
  App.screens.palabras = renderPractice;
})(window.App = window.App || {});
