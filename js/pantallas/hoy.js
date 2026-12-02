/*
 * hoy.js — "Hoy te toca": el plan del día (#/hoy).
 *
 * El plan reparte el tiempo diario elegido en cinco bloques. Para 90 minutos:
 *   repaso 15 · lección nueva 30 · práctica 20 · escritura a mano 15 · mini prueba 10
 * Con otro tiempo se reparte en la misma proporción.
 *
 * Los minutos son una GUÍA: no hay cuenta regresiva. Cada bloque se marca
 * como hecho al terminarlo, y el plan se guarda, así que se puede dejar a
 * medias y seguir más tarde.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  var SHARES = { repaso: 15, leccion: 30, practica: 20, escritura: 15, prueba: 10 }; // de 90

  function minutesFor(block) {
    var total = App.progress.state.settings.dailyMinutes;
    return Math.max(5, Math.round(total * SHARES[block] / 90 / 5) * 5);
  }

  // ----- Lógica del plan (la usan también otras pantallas) -----
  function todayPlan() {
    var s = App.progress.state;
    var today = App.dates.today();
    if (!s.plan || s.plan.date !== today) {
      s.plan = { date: today, blocks: {}, completed: false };
      App.progress.save();
    }
    return s.plan;
  }

  function markDone(block) {
    var plan = todayPlan();
    if (plan.blocks[block]) return;
    plan.blocks[block] = true;
    var allDone = Object.keys(SHARES).every(function (b) { return plan.blocks[b]; });
    if (allDone && !plan.completed) {
      plan.completed = true;
      App.progress.state.counters.plans += 1;
      App.ui.toast('¡Completaste el plan de hoy! Disfruta el resto del día.');
    }
    App.progress.save();
  }

  // Cuántos ejercicios caben, más o menos, en los minutos de cada bloque
  function counts() {
    return {
      repaso: Math.max(10, minutesFor('repaso') * 2),
      practica: Math.max(8, Math.round(minutesFor('practica') * 0.9)),
      escritura: Math.max(4, Math.round(minutesFor('escritura') * 0.6)),
      prueba: Math.max(8, minutesFor('prueba'))
    };
  }

  App.plan = { todayPlan: todayPlan, markDone: markDone, minutesFor: minutesFor, counts: counts };

  // ----- Pantalla -----
  function greeting() {
    var hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  function block(id, title, jp, description, action, extra) {
    var plan = todayPlan();
    var done = !!plan.blocks[id];
    return h('li', { class: 'bloque' + (done ? ' hecho' : '') },
      h('div', { class: 'bloque-marca', 'aria-hidden': 'true' }, done ? App.ui.icon('check', 18) : h('span', { lang: 'ja' }, jp)),
      h('div', { class: 'bloque-texto' },
        h('h3', null, title, h('span', { class: 'bloque-min' }, ' · unos ' + minutesFor(id) + ' min')),
        h('p', null, done ? 'Hecho. ¡Bien!' : description),
        extra || null),
      h('div', { class: 'bloque-accion' }, action || null));
  }

  function render(container) {
    var s = App.progress.state;
    var newWeek = App.achievements.rolloverGoal();
    App.achievements.check({ silent: true });
    var today = App.dates.today();
    var plan = todayPlan();
    var learned = App.path.learnedKana().length;
    var due = App.srs.dueIds(s.cards, today, 'kana:');
    var next = App.path.nextLesson();
    var waiting = App.path.waitingModule();
    var c = counts();

    var page = h('div', { class: 'pantalla hoy' });
    page.appendChild(h('header', { class: 'hoy-cabecera' },
      h('p', { class: 'sobretitulo' }, greeting()),
      h('h1', { tabindex: '-1' }, 'Hoy te toca'),
      h('p', { class: 'subtitulo' }, 'Una guía para tus ' + s.settings.dailyMinutes + ' minutos. Los tiempos son aproximados: ve a tu ritmo, y si hoy hay menos tiempo, cualquier bloque cuenta.')));

    // Aviso amable si no hay voz japonesa
    if (App.voice.status() === 'sin-voz' || App.voice.status() === 'sin-soporte') {
      page.appendChild(h('div', { class: 'nota-suave' },
        h('p', null, 'Este dispositivo no tiene una voz japonesa para el audio. La app funciona igual, pero escuchar ayuda mucho. '),
        h('a', { href: '#/ayuda/audio' }, 'Cómo instalar la voz japonesa')));
    }

    var list = h('ol', { class: 'plan' });

    // 1. Repaso
    var reviewAction = null;
    var reviewText;
    if (!learned) reviewText = 'Cuando aprendas tus primeros caracteres, aquí aparecerá su repaso.';
    else if (!due.length) reviewText = 'Nada pendiente por hoy. Tu memoria está al día.';
    else {
      // No mostramos el total pendiente (tras un descanso podría ser grande): solo una tanda
      var batch = Math.min(due.length, counts().repaso);
      reviewText = 'Hay caracteres listos para repasar. Con una tanda de unos ' + batch + ' es suficiente por hoy.';
      reviewAction = h('a', { href: '#/practica/repaso?plan=repaso', class: 'boton primario' }, 'Repasar');
    }
    if (learned && !due.length && !plan.blocks.repaso) { plan.blocks.repaso = true; App.progress.save(); }
    list.appendChild(block('repaso', 'Repaso', '復', reviewText, reviewAction));

    // 2. Lección nueva
    var lessonText, lessonAction;
    if (next) {
      var lesson = App.data.lessons[next];
      var started = App.progress.lesson(next).step > 0;
      lessonText = lesson.title;
      lessonAction = h('a', { href: '#/leccion/' + next, class: 'boton primario' }, started ? 'Seguir' : 'Empezar');
    } else if (waiting) {
      var count = App.path.masteryCount(waiting);
      lessonText = 'Terminaste las lecciones de ' + waiting.title + '. Ahora el repaso de los próximos días va asentando los caracteres (' +
        count.mastered + ' de ' + count.total + ' dominados). Mientras, puedes releer una lección o leer palabras.';
      lessonAction = h('a', { href: '#/practica/palabras?plan=leccion', class: 'boton' }, 'Leer palabras');
    } else {
      lessonText = 'Completaste todo el contenido disponible. ¡Enhorabuena! Repasa lecciones cuando quieras desde el camino.';
      lessonAction = h('a', { href: '#/camino', class: 'boton' }, 'Ver el camino');
    }
    list.appendChild(block('leccion', 'Lección nueva', '新', lessonText, lessonAction));

    // 3-5. Práctica, escritura y mini prueba (necesitan caracteres aprendidos)
    var needsLearning = 'Se activa cuando termines tu primera lección de kana.';
    list.appendChild(block('practica', 'Práctica', '練',
      learned ? 'Ejercicios variados con lo que ya conoces (' + c.practica + ').' : needsLearning,
      learned ? h('a', { href: '#/practica/mezcla?plan=practica', class: 'boton' }, 'Practicar') : null));
    list.appendChild(block('escritura', 'Escritura a mano', '書',
      learned ? 'Escucha, escribe en tu cuaderno y compara con el modelo (' + c.escritura + ' caracteres).' : needsLearning,
      learned ? h('a', { href: '#/practica/papel?plan=escritura', class: 'boton' }, 'Escribir') : null));
    list.appendChild(block('prueba', 'Mini prueba', '試',
      learned ? 'Una prueba cortita para ver cuánto has avanzado (' + c.prueba + ' preguntas).' : needsLearning,
      learned ? h('a', { href: '#/practica/prueba?plan=prueba', class: 'boton' }, 'Hacer la prueba') : null));
    page.appendChild(list);

    if (plan.completed) {
      page.appendChild(h('p', { class: 'nota-suave centro' }, '¡Plan de hoy completo! Lo que hagas de más es un regalo extra.'));
    }

    // Meta semanal
    var goalBox = h('section', { class: 'tarjeta meta' }, h('h2', null, 'Tu meta de esta semana'));
    var goal = s.goals.current;
    if (goal) {
      var p = App.achievements.goalProgress(goal);
      goalBox.appendChild(h('p', { class: 'meta-texto' }, App.achievements.goalLabel(goal)));
      goalBox.appendChild(App.ui.progressBar(Math.min(p.value, p.target), p.target, 'Progreso de la meta'));
      goalBox.appendChild(h('p', { class: 'pista' }, goal.doneAt ? '¡Cumplida! Todo lo que sumes ahora es extra.' :
        'Llevas ' + p.value + ' de ' + p.target + '.'));
      if (newWeek) goalBox.appendChild(h('p', { class: 'pista' }, 'Empezó una semana nueva. Seguimos con la misma meta; si quieres, cámbiala.'));
      goalBox.appendChild(h('a', { href: '#/libreta/meta', class: 'enlace' }, 'Cambiar la meta'));
    } else {
      goalBox.appendChild(h('p', null, 'Elige una meta pequeña para esta semana.'));
      goalBox.appendChild(h('a', { href: '#/libreta/meta', class: 'boton' }, 'Elegir meta'));
    }
    page.appendChild(goalBox);

    // Sugerencia de ocultar el romaji, cuando ya domina un sistema
    ['hiragana', 'katakana'].forEach(function (script) {
      var mode = s.settings.romaji[script];
      if (mode === 'nunca' || s.settings.romajiTipSeen[script]) return;
      // Primero se propone esconderlo (80 % dominado); quitarlo del todo, más tarde (95 %)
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

    App.ui.clear(container).appendChild(page);
  }

  App.screens.hoy = render;
})(window.App = window.App || {});
