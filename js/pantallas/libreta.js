/*
 * libreta.js — La libreta de sellos, las estadísticas, la meta diaria y la
 * meta semanal (#/libreta y #/libreta/meta). La meta diaria se elige en
 * Ajustes («Mi meta diaria») y su progreso SOLO se ve aquí.
 * Las estadísticas siempre suman: días estudiados EN TOTAL (no seguidos),
 * caracteres dominados y horas.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  function stat(value, label) {
    return h('div', { class: 'cifra' }, h('strong', null, String(value)), h('span', null, label));
  }

  function goalChooser(container) {
    var s = App.progress.state;
    var page = h('div', { class: 'pantalla' },
      App.ui.backLink('#/libreta', 'Libreta'),
      h('h1', { tabindex: '-1' }, 'Meta de la semana'),
      h('p', { class: 'subtitulo' }, 'Elige algo alcanzable. Una meta pequeña que se cumple motiva más que una grande que pesa.'));
    page.appendChild(goalForm(function () { location.hash = '#/libreta'; }));
    if (s.goals.history.length) {
      page.appendChild(h('p', { class: 'pista' }, 'Metas cumplidas hasta ahora: ' + s.goals.completed + '.'));
    }
    App.ui.clear(container).appendChild(page);
  }

  // Formulario reutilizable (también lo usa la bienvenida)
  function goalForm(onSaved) {
    var s = App.progress.state;
    var current = s.goals.current;
    var form = h('form', { class: 'form-meta' });
    var suggestions = App.achievements.goalSuggestions(s.settings.dailyMinutes);
    var fieldset = h('fieldset', null, h('legend', null, 'Mi meta para esta semana'));
    suggestions.forEach(function (sug, i) {
      var id = 'meta-' + i;
      var checked = current ? current.type === sug.type : i === 0;
      var input = h('input', { type: 'radio', name: 'tipo', id: id, value: sug.type, checked: checked ? true : null });
      var amount = h('input', { type: 'number', min: 1, max: 200, value: current && current.type === sug.type ? current.target : sug.target,
        class: 'cantidad', 'aria-label': 'Cantidad para: ' + App.achievements.GOALS[sug.type].parts.join(' …'), 'data-tipo': sug.type });
      // Al tocar el número, se elige también esa opción
      amount.addEventListener('focus', function () { input.checked = true; });
      var parts = App.achievements.GOALS[sug.type].parts;
      fieldset.appendChild(h('div', { class: 'opcion-meta' },
        input,
        h('label', { for: id }, parts[0]),
        amount,
        h('span', { class: 'opcion-meta-fin' }, parts[1])));
    });
    form.appendChild(fieldset);
    form.appendChild(h('p', { class: 'pista' }, 'Toca el número para cambiarlo.'));
    form.appendChild(h('button', { type: 'submit', class: 'boton primario' }, 'Guardar meta'));
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var chosen = form.querySelector('input[name="tipo"]:checked');
      if (!chosen) return;
      var amountInput = form.querySelector('input[data-tipo="' + chosen.value + '"]');
      var target = Math.max(1, Math.min(200, parseInt(amountInput.value, 10) || 1));
      App.achievements.setGoal(chosen.value, target);
      App.ui.toast('Meta guardada: ' + App.achievements.goalLabel(App.progress.state.goals.current) + '.');
      App.achievements.check();
      onSaved && onSaved();
    });
    return form;
  }

  function render(container, params) {
    if (params[0] === 'meta') { goalChooser(container); return; }
    var s = App.progress.state;
    var sum = App.progress.summary();
    var page = h('div', { class: 'pantalla libreta' },
      h('h1', { tabindex: '-1' }, 'Tu libreta'),
      h('p', { class: 'subtitulo' }, 'Todo lo que has recorrido. Aquí nada se pierde.'));

    page.appendChild(h('section', { class: 'cifras', 'aria-label': 'Estadísticas' },
      stat(sum.daysStudied, sum.daysStudied === 1 ? 'día de estudio' : 'días de estudio'),
      stat(sum.mastered, 'caracteres dominados'),
      stat(sum.hours.toLocaleString('es'), sum.hours === 1 ? 'hora de estudio' : 'horas de estudio'),
      stat(sum.lessons, sum.lessons === 1 ? 'lección terminada' : 'lecciones terminadas'),
      sum.words ? stat(sum.words, sum.words === 1 ? 'palabra aprendiendo' : 'palabras aprendiendo') : null,
      sum.wordsMastered ? stat(sum.wordsMastered, sum.wordsMastered === 1 ? 'palabra dominada' : 'palabras dominadas') : null));
    page.appendChild(h('p', { class: 'pista' }, 'Los días se cuentan en total: descansar también es parte del camino.'));

    // Meta diaria (solo si está activada en Ajustes)
    var daily = App.achievements.dailyGoalProgress();
    if (daily.on) {
      var dailyBox = h('section', { class: 'tarjeta meta' }, h('h2', null, 'Meta de hoy'),
        h('p', { class: 'meta-texto' }, 'Estudiar ' + daily.target + ' minutos'),
        App.ui.progressBar(Math.min(daily.value, daily.target), daily.target, 'Minutos de hoy'),
        h('p', { class: 'pista' }, daily.done ? '¡Cumplida! Lo que sumes ahora es un extra.'
          : 'Llevas ' + daily.value + (daily.value === 1 ? ' minuto' : ' minutos') + '. Cualquier rato cuenta.'));
      if (s.dailyGoalDays.length) {
        dailyBox.appendChild(h('p', { class: 'pista' }, 'Días que llegaste a tu meta: ' + s.dailyGoalDays.length + '.'));
      }
      dailyBox.appendChild(h('a', { href: '#/mas?ver=meta-diaria', class: 'enlace' }, 'Cambiar o quitar la meta diaria'));
      page.appendChild(dailyBox);
    }

    // Palabras nuevas por día (solo si eligió una meta en Ajustes)
    var wordGoal = s.settings.newWordsGoal;
    if (wordGoal) {
      var today = App.achievements.wordsToday();
      page.appendChild(h('section', { class: 'tarjeta meta' }, h('h2', null, 'Palabras nuevas de hoy'),
        h('p', { class: 'meta-texto' }, 'Tu ritmo: ' + wordGoal + (wordGoal === 1 ? ' palabra al día' : ' palabras al día')),
        App.ui.progressBar(Math.min(today, wordGoal), wordGoal, 'Palabras nuevas de hoy'),
        h('p', { class: 'pista' }, today >= wordGoal ? '¡Listo por hoy! Si te quedan ganas, cualquier palabra más es un extra.'
          : 'Llevas ' + today + '. Las eliges tú en Vocabulario, a tu ritmo.'),
        h('a', { href: '#/mas?ver=palabras-dia', class: 'enlace' }, 'Cambiar o quitar este ritmo')));
    }

    // Meta semanal
    var goal = s.goals.current;
    var goalBox = h('section', { class: 'tarjeta meta' }, h('h2', null, 'Meta de la semana'));
    if (goal) {
      var p = App.achievements.goalProgress(goal);
      goalBox.appendChild(h('p', { class: 'meta-texto' }, App.achievements.goalLabel(goal)));
      goalBox.appendChild(App.ui.progressBar(Math.min(p.value, p.target), p.target, 'Progreso de la meta'));
      goalBox.appendChild(h('p', { class: 'pista' }, goal.doneAt ? '¡Cumplida! Todo lo que sumes ahora es extra.' : 'Llevas ' + p.value + ' de ' + p.target + '.'));
      if (App.achievements.takeNewWeekNotice()) {
        goalBox.appendChild(h('p', { class: 'pista' }, 'Empezó una semana nueva. Seguimos con la misma meta; si quieres, cámbiala.'));
      }
    }
    goalBox.appendChild(h('p', { class: 'pista' }, 'Metas cumplidas: ' + s.goals.completed));
    goalBox.appendChild(h('a', { href: '#/libreta/meta', class: 'enlace' }, goal ? 'Cambiar la meta' : 'Elegir una meta'));
    page.appendChild(goalBox);

    // Sellos
    function stampGrid(title, stamps) {
      var grid = h('ul', { class: 'sellos' });
      stamps.forEach(function (st) {
        var date = s.stamps[st.id];
        grid.appendChild(h('li', { class: 'sello-celda' + (date ? ' ganado' : '') },
          App.stampArt.render(st, !!date),
          h('p', { class: 'sello-titulo' }, st.title),
          h('p', { class: 'sello-lectura', lang: 'ja' }, st.reading),
          h('p', { class: 'sello-pista' }, date ? App.dates.pretty(date) : st.hint)));
      });
      return h('section', { class: 'grupo-sellos' }, h('h2', null, title), grid);
    }
    var earned = Object.keys(s.stamps).length;
    page.appendChild(h('p', { class: 'contador-sellos' }, earned + ' de ' + App.data.stamps.length + ' sellos en tu libreta'));
    page.appendChild(stampGrid('Sellos del camino', App.data.stamps.filter(function (x) { return !x.group; })));
    page.appendChild(stampGrid('Sellos de las filas', App.data.stamps.filter(function (x) { return x.group === 'filas'; })));
    page.appendChild(stampGrid('Sellos del Dōjō', App.data.stamps.filter(function (x) { return x.group === 'dojo'; })));
    page.appendChild(stampGrid('Sellos de palabras y conversación', App.data.stamps.filter(function (x) { return x.group === 'fase2'; })));
    if (s.dojo.answered) {
      page.appendChild(h('p', { class: 'pista' }, 'En el Dōjō llevas ' + s.dojo.answered + (s.dojo.answered === 1 ? ' ejercicio' : ' ejercicios') +
        ' y ' + s.dojo.sessions + (s.dojo.sessions === 1 ? ' entrenamiento' : ' entrenamientos') + '. ', h('a', { href: '#/dojo' }, 'Ir al Dōjō')));
    }
    App.ui.clear(container).appendChild(page);
  }

  App.screens.libreta = render;
  App.screens.goalForm = goalForm;
})(window.App = window.App || {});
