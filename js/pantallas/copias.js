/*
 * copias.js (pantalla) — «Copias de seguridad» (#/copias), desde Más.
 * La lógica está en js/copias.js.
 *
 * Muestra las copias guardadas en este navegador, con su fecha y un resumen,
 * y permite restaurar una (pide confirmación, guarda antes lo actual y
 * convierte la copia al formato actual). No hay botón para borrar copias.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  function summaryLine(sum) {
    var parts = [
      sum.mastered + (sum.mastered === 1 ? ' carácter dominado' : ' caracteres dominados'),
      sum.lessons + (sum.lessons === 1 ? ' lección' : ' lecciones'),
      sum.stamps + (sum.stamps === 1 ? ' sello' : ' sellos'),
      sum.daysStudied + (sum.daysStudied === 1 ? ' día de estudio' : ' días de estudio')
    ];
    if (sum.words) parts.push(sum.words + (sum.words === 1 ? ' palabra' : ' palabras'));
    return parts.join(' · ');
  }

  function whenText(c) {
    if (c.kind === 'version') return 'Del formato ' + c.format + ' de la app, antes de convertirlo';
    if (!c.date) return 'Sin fecha';
    var t = App.dates.pretty(c.date);
    if (c.time) { var d = new Date(c.time); t += ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
    return t;
  }

  function render(container) {
    var page = h('div', { class: 'pantalla copias' },
      App.ui.backLink('#/mas', 'Más'),
      h('h1', { tabindex: '-1' }, 'Copias de seguridad'),
      h('p', { class: 'subtitulo' }, 'La app guarda sola una copia de tu progreso cada día que la abres (las 7 más recientes), y también antes de importar, de restaurar o de cualquier cambio importante.'),
      h('p', { class: 'nota-suave' }, 'Estas copias viven en este mismo navegador: si desinstalas la app o borras los datos del navegador, se borran con todo lo demás. Para tener una copia a salvo de verdad, ',
        h('a', { href: '#/progreso' }, 'exporta tu progreso a un archivo'), '.'));

    var use = App.backups.usage();
    var pct = Math.round(use.total / 5000000 * 100);
    page.appendChild(h('p', { class: 'pista' }, 'Espacio usado en este navegador: cerca de ' + Math.max(1, pct) + ' % (las copias, ' + Math.round(use.copies / 1000) + ' KB).' +
      (pct >= 70 ? ' Se está llenando: exporta tu progreso y pide ayuda para hacer sitio.' : '')));
    var copies = App.backups.list();
    if (!copies.length) {
      page.appendChild(h('p', null, 'Todavía no hay copias. La primera se hará sola la próxima vez que abras la app (cuando ya tengas algo de progreso).'));
    }
    var list = h('ul', { class: 'lista-copias' });
    copies.forEach(function (c) {
      var item = h('li', { class: 'copia' },
        h('p', { class: 'copia-fecha' }, h('strong', null, whenText(c))),
        h('p', { class: 'pista' }, c.kindText),
        c.ok ? h('p', null, summaryLine(c.summary)) : h('p', { class: 'pista' }, c.error));
      if (c.ok) {
        var btn = h('button', { type: 'button', class: 'boton chico' }, 'Restaurar');
        btn.addEventListener('click', function () { confirmRestore(c); });
        item.appendChild(btn);
      }
      list.appendChild(item);
    });
    page.appendChild(list);
    App.ui.clear(container).appendChild(page);
  }

  function confirmRestore(c) {
    var r = App.backups.read(c.key);
    if (!r.ok) { App.ui.toast(r.error); return; }
    App.ui.confirmDialog({
      title: '¿Volver a esta copia?',
      text: 'Tu progreso pasará a ser el de la copia (' + whenText(c) + '). Antes se guarda una copia de lo que tienes ahora, así que puedes deshacerlo desde esta misma pantalla.',
      content: App.screens.summaryTable(App.progress.summary(), App.progress.summary(r.state), 'En la copia'),
      yes: 'Sí, restaurar', no: 'Cancelar'
    }).then(function (yes) {
      if (!yes) return;
      var res = App.backups.restore(c.key);
      if (!res.ok) { App.ui.toast(res.error); return; }
      if (App.admin) App.admin.note('Restauró la copia «' + c.label + '»');
      App.ui.toast('Listo: progreso restaurado.');
      location.hash = '#/camino';
      location.reload();
    });
  }

  App.screens.copias = render;
})(window.App = window.App || {});
