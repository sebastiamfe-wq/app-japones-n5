/*
 * logros.js — Sellos, metas semanales y estadísticas.
 *
 * Filosofía: todo suma, nada resta. No hay rachas que se rompen ni
 * contadores que bajan. Los días de descanso no se mencionan.
 */
(function (App) {
  'use strict';

  // ------------------------------------------------------------------
  // Metas semanales
  // ------------------------------------------------------------------
  var GOALS = {
    // parts: texto antes y después del número (para el formulario)
    lecciones: { label: function (n) { return 'Terminar ' + n + (n === 1 ? ' lección' : ' lecciones'); }, parts: ['Terminar', 'lecciones'] },
    aprender: { label: function (n) { return 'Aprender ' + n + ' caracteres nuevos'; }, parts: ['Aprender', 'caracteres nuevos'] },
    dominar: { label: function (n) { return 'Dominar ' + n + ' caracteres'; }, parts: ['Dominar', 'caracteres'] },
    filas: { label: function (n) { return 'Dominar ' + n + (n === 1 ? ' fila o grupo' : ' filas o grupos'); }, parts: ['Dominar', 'filas o grupos'] },
    dias: { label: function (n) { return 'Estudiar ' + n + (n === 1 ? ' día' : ' días'); }, parts: ['Estudiar', 'días'] },
    horas: { label: function (n) { return 'Estudiar ' + n + (n === 1 ? ' hora' : ' horas'); }, parts: ['Estudiar', 'horas'] }
  };

  // Sugerencias según el tiempo diario (minutos)
  function goalSuggestions(minutes) {
    var f = Math.max(0.35, minutes / 90);
    return [
      { type: 'lecciones', target: Math.max(1, Math.round(4 * f)) },
      { type: 'filas', target: Math.max(1, Math.round(2 * f)) },
      { type: 'aprender', target: Math.max(5, Math.round(20 * f / 5) * 5) },
      { type: 'dias', target: 4 },
      { type: 'horas', target: Math.max(1, Math.round(6 * f)) }
    ];
  }

  function goalLabel(goal) { return GOALS[goal.type] ? GOALS[goal.type].label(goal.target) : ''; }

  // Cuánto lleva de la meta en la semana que empieza en goal.week
  function goalProgress(goal) {
    var s = App.progress.state;
    var from = goal.week;
    var to = App.dates.addDays(from, 6);
    var inWeek = function (d) { return d && d >= from && d <= to; };
    var value = 0;
    if (goal.type === 'lecciones') {
      value = Object.keys(s.lessons).filter(function (id) { return s.lessons[id].done && inWeek(s.lessons[id].doneAt); }).length;
    } else if (goal.type === 'aprender') {
      // «caracteres»: solo las tarjetas de kana (las palabras van aparte)
      value = Object.keys(s.cards).filter(function (id) { return id.indexOf('kana:') === 0 && inWeek(s.cards[id].addedAt); }).length;
    } else if (goal.type === 'dominar') {
      value = Object.keys(s.cards).filter(function (id) { return id.indexOf('kana:') === 0 && inWeek(s.cards[id].masteredAt); }).length;
    } else if (goal.type === 'filas') {
      value = masteredGroupsIn(from, to);
    } else if (goal.type === 'dias') {
      value = Object.keys(s.days).filter(function (k) { return inWeek(k) && (s.days[k].ans > 0 || s.days[k].min >= 1); }).length;
    } else if (goal.type === 'horas') {
      var min = Object.keys(s.days).filter(inWeek).reduce(function (sum, k) { return sum + s.days[k].min; }, 0);
      value = Math.floor(min / 6) / 10;
    }
    return { value: value, target: goal.target, done: value >= goal.target };
  }

  // Grupos (lecciones de kana) cuyo último carácter se dominó en esas fechas
  function masteredGroupsIn(from, to) {
    var cards = App.progress.state.cards;
    return Object.keys(App.data.lessons).filter(function (id) {
      var l = App.data.lessons[id];
      if (l.kind !== 'kana') return false;
      var dates = l.items.map(function (k) { var c = cards[App.kana.cardId(k)]; return c && c.masteredAt; });
      if (dates.some(function (d) { return !d; })) return false;
      var last = dates.sort()[dates.length - 1];
      return last >= from && last <= to;
    }).length;
  }

  function setGoal(type, target) {
    var s = App.progress.state;
    s.goals.current = { week: App.dates.weekStart(App.dates.today()), type: type, target: target, doneAt: null };
    App.progress.save();
    checkGoal();
  }

  /**
   * Al empezar una semana nueva, la meta anterior pasa al historial y se
   * propone la misma para esta semana (ella puede cambiarla). Devuelve true
   * si empezó una semana nueva, para mostrar un mensaje amable.
   */
  function rolloverGoal() {
    var s = App.progress.state;
    var week = App.dates.weekStart(App.dates.today());
    var g = s.goals.current;
    if (!g || g.week === week) return false;
    s.goals.history.push({ week: g.week, type: g.type, target: g.target, achieved: !!g.doneAt });
    s.goals.current = { week: week, type: g.type, target: g.target, doneAt: null };
    App.progress.save();
    newWeekNotice = true;
    return true;
  }
  // Para mostrar UNA vez «Empezó una semana nueva» en la Libreta
  var newWeekNotice = false;
  function takeNewWeekNotice() { var v = newWeekNotice; newWeekNotice = false; return v; }

  // Revisa si la meta se cumplió. Devuelve true si se acaba de cumplir.
  function checkGoal() {
    var s = App.progress.state;
    var g = s.goals.current;
    if (!g || g.doneAt) return false;
    if (goalProgress(g).done) {
      g.doneAt = App.dates.today();
      s.goals.completed += 1;
      App.progress.save();
      return true;
    }
    return false;
  }

  // ------------------------------------------------------------------
  // Meta diaria (una preferencia de Ajustes: minutos al día, o sin meta).
  // Solo se ve en la Libreta. Al cumplirla sale UN mensaje breve ese día y
  // cuenta para los sellos (counters.plans, el mismo contador que usaba el
  // plan completo de «Hoy te toca», para no perder lo que ya llevaba).
  // ------------------------------------------------------------------
  function dailyGoalProgress(dateKey) {
    var s = App.progress.state;
    var key = dateKey || App.dates.today();
    var day = s.days[key];
    var minutes = day ? Math.floor(day.min) : 0;
    return {
      on: s.settings.dailyGoalOn,
      value: minutes,
      target: s.settings.dailyMinutes,
      done: s.dailyGoalDays.indexOf(key) !== -1
    };
  }

  /**
   * Si hoy ya llegó a su meta diaria y todavía no se había anotado, la anota
   * (una sola vez por día) y devuelve true. Con la meta desactivada, nada.
   */
  function checkDailyGoal() {
    var s = App.progress.state;
    if (!s.settings.dailyGoalOn) return false;
    var today = App.dates.today();
    if (s.dailyGoalDays.indexOf(today) !== -1) return false;
    var day = s.days[today];
    if (!day || day.min < s.settings.dailyMinutes) return false;
    s.dailyGoalDays.push(today);
    s.dailyGoalDays.sort();
    s.counters.plans += 1;
    App.progress.save();
    return true;
  }

  // ------------------------------------------------------------------
  // Palabras nuevas por día (Fase 2): una preferencia de Ajustes. Solo se ve
  // en la Libreta. Se cuentan las palabras que entraron hoy a su repaso.
  // ------------------------------------------------------------------
  function wordsToday() {
    var cards = App.progress.state.cards;
    var today = App.dates.today();
    return Object.keys(cards).filter(function (id) { return id.indexOf('vocab:') === 0 && cards[id].addedAt === today; }).length;
  }

  function dailyGoalMessage() {
    return 'Llegaste a tu meta de hoy: ' + App.progress.state.settings.dailyMinutes + ' minutos. ¡Qué bien! Lo que sigas haciendo es un extra.';
  }

  // ------------------------------------------------------------------
  // Sellos
  // ------------------------------------------------------------------
  function conditionMet(when) {
    var s = App.progress.state;
    var sum = App.progress.summary();
    switch (when.type) {
      case 'lesson': return App.path.lessonDone(when.id);
      case 'module': return App.path.isModuleMastered(App.path.moduleById(when.id));
      case 'days': return sum.daysStudied >= when.n;
      case 'hours': return sum.minutes >= when.n * 60;
      case 'mastered': return sum.mastered >= when.n;
      case 'goals': return s.goals.completed >= when.n;
      case 'reviews': return s.counters.reviews >= when.n;
      case 'paper': return s.counters.paper >= when.n;
      case 'plans': return s.counters.plans >= when.n; // días con la meta diaria cumplida
      case 'dojoSesiones': return s.dojo.sessions >= when.n;
      case 'dojoEjercicios': return s.dojo.answered >= when.n;
      case 'dojoTemas': return App.dojo ? App.dojo.practicedTopics() >= when.n : false;
      // Fase 2
      case 'palabras': return sum.words >= when.n;
      case 'palabrasDominadas': return sum.wordsMastered >= when.n;
      case 'dialogos': return sum.dialogs >= when.n;
      case 'shadowing': return (s.counters.shadow || 0) >= when.n;
      default: return false;
    }
  }

  /**
   * Revisa todos los sellos y entrega los nuevos. Si hay alguno nuevo,
   * muestra la celebración (sin bloquear: se puede cerrar con un toque).
   */
  function check(options) {
    var s = App.progress.state;
    var fresh = [];
    // stampsOnly (modo administrador): solo los sellos, sin tocar las metas
    var stampsOnly = !!(options && options.stampsOnly);
    var goalJustDone = !stampsOnly && checkGoal();
    // La meta diaria solo se revisa cuando se puede avisar (no en silencio),
    // para que el mensaje del día no se pierda
    var dailyJustDone = !stampsOnly && !(options && options.silent) && checkDailyGoal();
    App.data.stamps.forEach(function (stamp) {
      if (s.stamps[stamp.id]) return;
      if (conditionMet(stamp.when)) {
        s.stamps[stamp.id] = App.dates.today();
        fresh.push(stamp);
      }
    });
    if (fresh.length) App.progress.save();
    if (!(options && options.silent)) {
      if (dailyJustDone) App.ui.toast(dailyGoalMessage());
      if (goalJustDone) App.ui.toast('¡Cumpliste tu meta de la semana! ' + goalLabel(s.goals.current) + '.');
      if (fresh.length) celebrate(fresh);
    }
    return fresh;
  }

  function celebrate(stamps) {
    var h = App.ui.h;
    var dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') {
      App.ui.toast('¡Nuevo sello en tu libreta: ' + stamps.map(function (s) { return s.title; }).join(', ') + '!');
      return;
    }
    dialog.className = 'dialogo celebracion';
    var close = h('button', { type: 'button', class: 'boton primario' }, 'Guardar en la libreta');
    dialog.appendChild(h('h2', null, stamps.length === 1 ? 'Un sello nuevo' : stamps.length + ' sellos nuevos'));
    var row = h('div', { class: 'sellos-nuevos' });
    stamps.slice(0, 4).forEach(function (st) {
      row.appendChild(h('figure', { class: 'sello-nuevo' }, App.stampArt.render(st, true), h('figcaption', null, st.title)));
    });
    dialog.appendChild(row);
    dialog.appendChild(h('p', null, App.ui.pick(['Paso a paso se hace el camino.', 'Lo estás haciendo muy bien.', 'Cada sello es un pedacito de camino recorrido.', 'Qué bonito progreso.'])));
    dialog.appendChild(h('div', { class: 'acciones' }, close));
    close.addEventListener('click', function () { dialog.close(); dialog.remove(); });
    dialog.addEventListener('close', function () { dialog.remove(); });
    document.body.appendChild(dialog);
    dialog.showModal();
    close.focus();
  }

  App.achievements = {
    GOALS: GOALS,
    goalSuggestions: goalSuggestions,
    goalLabel: goalLabel,
    goalProgress: goalProgress,
    setGoal: setGoal,
    rolloverGoal: rolloverGoal,
    takeNewWeekNotice: takeNewWeekNotice,
    checkGoal: checkGoal,
    dailyGoalProgress: dailyGoalProgress,
    checkDailyGoal: checkDailyGoal,
    dailyGoalMessage: dailyGoalMessage,
    wordsToday: wordsToday,
    check: check
  };
})(window.App = window.App || {});
