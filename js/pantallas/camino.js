/*
 * camino.js — El mapa del camino a N5 (#/camino). Es la pantalla de inicio.
 * Muestra todos los módulos en orden, con su estado y sus lecciones. Cada
 * lección abierta tiene su botón «Practicar» (ver practicar.js).
 *
 * Arriba, solo cuando hace falta y sin insistir:
 *   - la tarjeta «Tienes N cosas listas para repasar» (caracteres, palabras y
 *     gramática; se oculta en Ajustes),
 *   - un aviso si el dispositivo no tiene voz japonesa,
 *   - la propuesta de esconder el romaji cuando ya domina un sistema.
 * (Estas dos últimas estaban en «Hoy te toca», que se quitó en la 1.2.0.)
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  var STATUS_TEXT = {
    libre: 'Abierto: a tu ritmo',
    dominado: 'Dominado',
    abierto: 'En camino',
    cerrado: 'Más adelante',
    proximamente: 'Próximamente'
  };

  // Sugerencia de esconder (80 % dominado) o quitar (95 %) el romaji
  function romajiTips(page) {
    var s = App.progress.state;
    ['hiragana', 'katakana'].forEach(function (script) {
      var mode = s.settings.romaji[script];
      if (mode === 'nunca' || s.settings.romajiTipSeen[script]) return;
      if (App.path.scriptMasteryRatio(script) < (mode === 'siempre' ? 0.8 : 0.95)) return;
      var next = mode === 'siempre' ? 'tocar' : 'nunca';
      var tip = h('section', { class: 'tarjeta sugerencia' },
        h('h2', null, 'Ya lees muy bien el ' + script),
        h('p', null, next === 'tocar'
          ? '¿Probamos a esconder el romaji del ' + script + '? Seguirá ahí: lo verás tocando «ver romaji». Leer sin él es justo lo que hará falta en Japón.'
          : '¿Quitamos del todo el romaji del ' + script + '? Puedes volver a activarlo en Ajustes cuando quieras.'));
      var yes = h('button', { type: 'button', class: 'boton primario' }, next === 'tocar' ? 'Sí, esconderlo' : 'Sí, quitarlo');
      var no = h('button', { type: 'button', class: 'boton' }, 'Ahora no');
      yes.addEventListener('click', function () {
        s.settings.romaji[script] = next;
        if (next === 'nunca') s.settings.romajiTipSeen[script] = true;
        App.progress.save();
        App.ui.toast('Listo. Lo puedes cambiar en Ajustes.');
        tip.remove();
      });
      no.addEventListener('click', function () { s.settings.romajiTipSeen[script] = true; App.progress.save(); tip.remove(); });
      tip.appendChild(h('div', { class: 'acciones' }, no, yes));
      page.appendChild(tip);
    });
  }

  // Vocabulario (Fase 2): situaciones libres en vez de lecciones en orden
  function situationsBlock(info) {
    var all = App.n5.allWords();
    var learned = all.filter(function (w) { return App.n5.status(w.id) !== 'nueva'; }).length;
    var mastered = all.filter(function (w) { return App.n5.status(w.id) === 'dominada'; }).length;
    info.appendChild(App.ui.progressBar(learned, all.length, 'Palabras que estás aprendiendo'));
    info.appendChild(h('p', { class: 'pista' }, learned
      ? learned + (learned === 1 ? ' palabra aprendiendo' : ' palabras aprendiendo') + (mastered ? ' · ' + mastered + ' dominadas' : '') + '. Sin orden fijo: tú eliges.'
      : 'Sin orden fijo: entra a la situación que quieras y elige qué palabras aprender.'));
    var list = h('ul', { class: 'situaciones-mini' });
    App.n5.situations().forEach(function (s) {
      if (s.soon) return;
      list.appendChild(h('li', null, h('a', { href: '#/vocabulario/' + s.id }, s.title)));
    });
    info.appendChild(h('details', { open: true }, h('summary', null, 'Situaciones'), list,
      h('p', null, h('a', { href: '#/vocabulario', class: 'enlace' }, 'Ver todas las situaciones'))));
  }

  /**
   * Un módulo con todas sus lecciones hechas que espera a que se dominen sus
   * caracteres (1.4.0). Antes solo decía «0 de 104 dominados» durante días y
   * parecía atascado: ahora dice cómo va, desde cuándo se puede abrir lo
   * siguiente si repasa lo que toque, y ofrece ese repaso (sin insistir).
   */
  function waitingBlock(m) {
    var est = App.path.openEstimate(m);
    var after = App.path.modulesAfter(m);
    var next = after.map(function (x) { return x.title; }).join(' y ') || 'lo siguiente';
    var alreadyOpen = after.length > 0 && after.every(App.path.isModuleOpen);
    var box = h('div', { class: 'espera-modulo' });
    box.appendChild(h('p', null, 'Ya terminaste todas las lecciones. ' + (alreadyOpen ? m.title + ' queda dominado' : next + ' se abre') + ' cuando domines ' + est.needed + ' de los ' + est.total +
      ' caracteres (un carácter queda dominado cuando lo aciertas en días distintos, cuando le toca repasarlo).'));
    if (est.settling > 0) {
      box.appendChild(h('p', { class: 'pista' }, est.settling + (est.settling === 1 ? ' carácter ya lo acertaste' : ' caracteres ya los acertaste') + ' en dos días o más: van bien encaminados.'));
    }
    if (est.date && est.date !== '9999-12-31' && est.date > App.dates.today()) {
      box.appendChild(h('p', { class: 'pista' }, 'Si repasas lo que vaya tocando, ' + (alreadyOpen ? m.title + ' puede quedar dominado' : next + ' se puede abrir') + ' desde el ' + App.dates.pretty(est.date) + '.'));
    }
    var due = App.practice.unlockReviewIds(m).length;
    if (due > 0) {
      box.appendChild(h('p', null, h('a', { href: '#/repaso/abrir/' + m.id, class: 'boton chico' },
        'Repasar ' + m.title + ' (' + (due > App.practice.REVIEW_BATCH ? 'una tanda de ' + App.practice.REVIEW_BATCH : due + (due === 1 ? ' listo' : ' listos')) + ')')));
    } else {
      box.appendChild(h('p', { class: 'pista' }, 'Por hoy ya repasaste todo lo de ' + m.title + '. Lo demás vuelve en los próximos días.'));
    }
    return box;
  }

  /**
   * Recordatorio amable de exportar (1.4.0): una vez al mes, si hay progreso.
   * Se descarta con «Ahora no» y vuelve al mes siguiente.
   */
  function exportReminder() {
    var s = App.progress.state;
    if (!App.backups || App.progress.saveBlocked || !App.backups.reminderDue(s, App.dates.today())) return null;
    var later = h('button', { type: 'button', class: 'boton chico discreto' }, 'Ahora no');
    var box = h('div', { class: 'nota-suave recordatorio-exportar' },
      h('p', null, 'Un consejo para cuidar tu progreso: guarda una copia en un archivo de vez en cuando. Si algún día se borran los datos del navegador, con ese archivo lo recuperas todo.'),
      h('div', { class: 'acciones izquierda' }, h('a', { href: '#/progreso', class: 'boton chico' }, 'Exportar progreso'), later));
    later.addEventListener('click', function () {
      s.reminders.exportDismissedAt = App.dates.today();
      App.progress.save();
      box.remove();
    });
    return box;
  }

  function render(container) {
    App.achievements.check({ silent: true });
    var page = h('div', { class: 'pantalla camino' });
    page.appendChild(h('h1', { tabindex: '-1' }, 'El camino a N5'));
    page.appendChild(h('p', { class: 'subtitulo' }, 'Cada etapa se abre cuando la anterior queda firme. Así las bases quedan sólidas.'));
    var card = App.practice.reviewCard();
    if (card) page.appendChild(card);
    if (App.progress.saveBlocked || !App.progress.storageWorks) {
      page.appendChild(h('p', { class: 'nota-suave' }, 'Ahora mismo este navegador no está guardando tu progreso. ',
        h('a', { href: '#/mas' }, 'Ver qué pasa en «Más»')));
    }

    // Aviso amable si no hay voz japonesa
    if (App.voice.status() === 'sin-voz' || App.voice.status() === 'sin-soporte') {
      page.appendChild(h('div', { class: 'nota-suave' },
        h('p', null, 'Este dispositivo no tiene una voz japonesa para el audio. La app funciona igual, pero escuchar ayuda mucho. '),
        h('a', { href: '#/ayuda/audio' }, 'Cómo instalar la voz japonesa')));
    }
    romajiTips(page);
    var reminder = exportReminder();
    if (reminder) page.appendChild(reminder);

    var nextId = App.path.nextLesson();
    var list = h('ol', { class: 'mapa' });

    App.data.modules.forEach(function (m, i) {
      var status = App.path.moduleStatus(m);
      var statusText = m.kind === 'situaciones' && status === 'abierto' ? STATUS_TEXT.libre : STATUS_TEXT[status];
      var item = h('li', { class: 'etapa estado-' + status });
      var marker = h('div', { class: 'etapa-marca', 'aria-hidden': 'true' },
        status === 'dominado' ? App.ui.icon('check', 20) : h('span', { lang: 'ja' }, String(i + 1)));
      var info = h('div', { class: 'etapa-info' },
        h('h2', null, h('span', { class: 'etapa-jp', lang: 'ja' }, m.jp), ' ', m.title),
        h('p', { class: 'etapa-estado' }, statusText),
        h('p', null, m.summary));

      if (status === 'proximamente') {
        info.appendChild(h('p', { class: 'pista' }, 'Llegará en una próxima fase de la app.'));
      } else if (status === 'cerrado') {
        var req = App.path.moduleById(m.requires);
        var extra = '';
        if (req.mastery !== 'lessons') {
          var cnt = App.path.masteryCount(req);
          extra = ' (llevas ' + cnt.mastered + ' de ' + cnt.total + ' caracteres dominados)';
        }
        info.appendChild(h('p', { class: 'pista' }, (req.mastery === 'lessons' ? 'Se abre cuando termines ' : 'Se abre cuando domines ') + req.title + extra + '.'));
      } else if (m.kind === 'situaciones') {
        situationsBlock(info);
      } else {
        var done = App.path.lessonsDoneCount(m);
        info.appendChild(App.ui.progressBar(done, m.lessons.length, 'Lecciones de ' + m.title));
        var line = done + ' de ' + m.lessons.length + (m.lessons.length === 1 ? ' lección' : ' lecciones');
        if (m.mastery !== 'lessons') {
          var c = App.path.masteryCount(m);
          line += ' · ' + c.mastered + ' de ' + c.total + ' caracteres dominados';
        }
        info.appendChild(h('p', { class: 'pista' }, line));
        if (status === 'abierto' && done === m.lessons.length && m.mastery !== 'lessons') {
          info.appendChild(waitingBlock(m));
        }
        // Práctica variada de todo el módulo (lo que más cuesta primero); cuenta para el repaso
        if (App.practice.mixModule(m)) {
          info.appendChild(h('p', null, h('a', { href: '#/repaso/modulo/' + m.id, class: 'enlace' },
            'Práctica variada de ' + m.title + ' (lo que más te cuesta, primero)')));
        }
        var lessons = h('ol', { class: 'lecciones' });
        m.lessons.forEach(function (lid) {
          var l = App.data.lessons[lid];
          var open = App.path.isLessonOpen(lid);
          var isDone = App.path.lessonDone(lid);
          var started = !isDone && App.progress.lesson(lid).step > 0;
          if (!open) {
            lessons.appendChild(h('li', { class: 'cerrada' },
              h('span', null, App.ui.icon('candado', 14), h('span', { class: 'sr-only' }, 'Todavía cerrada: '), l.title)));
            return;
          }
          lessons.appendChild(h('li', { class: isDone ? 'hecha' : 'abierta' },
            h('div', { class: 'leccion-fila' },
              h('a', { href: '#/leccion/' + lid, class: 'leccion-enlace' }, isDone ? App.ui.icon('check', 16) : null,
                h('span', { class: 'leccion-texto' }, l.title,
                  lid === nextId ? h('span', { class: 'aqui-vas' }, started ? ' · sigue aquí' : ' · la siguiente') : null)),
              isDone || started ? h('a', { href: '#/leccion/' + lid + '/practicar', class: 'practicar-leccion',
                'aria-label': 'Practicar esta lección: ' + l.title }, 'Practicar') : null)));
        });
        var details = h('details', { open: status === 'abierto' ? true : null }, h('summary', null, 'Lecciones'), lessons);
        info.appendChild(details);
      }
      item.appendChild(marker);
      item.appendChild(info);
      list.appendChild(item);
    });
    page.appendChild(list);
    App.ui.clear(container).appendChild(page);
  }

  App.screens.camino = render;
  App.screens.caminoParts = { exportReminder: exportReminder, waitingBlock: waitingBlock };
})(window.App = window.App || {});
