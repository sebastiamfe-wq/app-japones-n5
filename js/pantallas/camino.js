/*
 * camino.js — El mapa del camino a N5 (#/camino).
 * Muestra todos los módulos en orden, con su estado y sus lecciones.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  var STATUS_TEXT = {
    dominado: 'Dominado',
    abierto: 'En camino',
    cerrado: 'Más adelante',
    proximamente: 'Próximamente'
  };

  function render(container) {
    var page = h('div', { class: 'pantalla camino' },
      h('h1', { tabindex: '-1' }, 'El camino a N5'),
      h('p', { class: 'subtitulo' }, 'Cada etapa se abre cuando la anterior queda firme. Así las bases quedan sólidas.'));
    var list = h('ol', { class: 'mapa' });

    App.data.modules.forEach(function (m, i) {
      var status = App.path.moduleStatus(m);
      var item = h('li', { class: 'etapa estado-' + status });
      var marker = h('div', { class: 'etapa-marca', 'aria-hidden': 'true' },
        status === 'dominado' ? App.ui.icon('check', 20) : h('span', { lang: 'ja' }, String(i + 1)));
      var info = h('div', { class: 'etapa-info' },
        h('h2', null, h('span', { class: 'etapa-jp', lang: 'ja' }, m.jp), ' ', m.title),
        h('p', { class: 'etapa-estado' }, STATUS_TEXT[status]),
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
        info.appendChild(h('p', { class: 'pista' }, 'Se abre cuando domines ' + req.title + extra + '.'));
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
          info.appendChild(h('p', { class: 'pista' }, 'Ya terminaste todas las lecciones. El repaso de los próximos días irá asentando los caracteres; un carácter queda dominado cuando lo aciertas en días distintos.'));
        }
        var lessons = h('ol', { class: 'lecciones' });
        m.lessons.forEach(function (lid) {
          var l = App.data.lessons[lid];
          var open = App.path.isLessonOpen(lid);
          var isDone = App.path.lessonDone(lid);
          lessons.appendChild(h('li', { class: isDone ? 'hecha' : (open ? 'abierta' : 'cerrada') },
            open ? h('a', { href: '#/leccion/' + lid }, isDone ? App.ui.icon('check', 16) : null, l.title)
              : h('span', null, App.ui.icon('candado', 14), h('span', { class: 'sr-only' }, 'Todavía cerrada: '), l.title)));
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
})(window.App = window.App || {});
