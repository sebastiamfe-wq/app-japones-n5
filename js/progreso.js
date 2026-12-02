/*
 * progreso.js — Guardar, cargar, exportar e importar el progreso.
 *
 * TODO el progreso vive en un solo objeto (App.progress.state) que se
 * guarda en localStorage como texto JSON. localStorage es un pequeño
 * almacén del navegador (unos 5 MB) que no se borra al cerrar la página.
 *
 * Reglas que seguimos:
 * 1. Cada acceso a localStorage va dentro de try/catch: en modo incógnito
 *    o con el almacenamiento lleno puede fallar, y la app no debe romperse.
 * 2. El objeto guardado lleva "formatVersion". Si en una fase futura cambia
 *    la forma de los datos, se sube ese número (en config.js) y se añade un
 *    paso en migrate() que convierte los datos viejos a la forma nueva.
 * 3. Todo lo que se carga (del navegador o de un archivo importado) pasa por
 *    sanitize(): se copia campo por campo, comprobando tipos y límites.
 *    Así, si un archivo viene dañado o modificado, no se cuela nada raro.
 */
(function (App) {
  'use strict';

  var CONFIG = window.APP_CONFIG;
  var listeners = [];

  function defaults() {
    var today = App.dates.today();
    return {
      formatVersion: CONFIG.dataVersion,
      createdAt: today,
      settings: {
        onboarded: false,
        dailyMinutes: 90,
        romaji: { hiragana: 'siempre', katakana: 'siempre' }, // siempre | tocar | nunca
        romajiTipSeen: { hiragana: false, katakana: false },
        fontSize: 'normal',   // normal | grande | muy-grande
        theme: 'auto',        // auto | claro | oscuro
        voiceRate: 0.85
      },
      cards: {},     // tarjetas del repaso espaciado: { 'kana:あ': {...} }
      lessons: {},   // { 'hira-a': { done, doneAt, step } }
      days: {},      // { '2026-12-01': { min, ans, ok } }
      goals: { current: null, completed: 0, history: [] },
      stamps: {},    // { 'primer-paso': '2026-12-01' }
      plan: null,    // plan de "Hoy te toca" del día
      counters: { reviews: 0, paper: 0, plans: 0 },
      placement: { done: false, date: null }
    };
  }

  // ------------------------------------------------------------------
  // Validación: funciones pequeñas que devuelven un valor seguro
  // ------------------------------------------------------------------
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function num(v, min, max, fallback) {
    return (typeof v === 'number' && isFinite(v)) ? Math.min(max, Math.max(min, v)) : fallback;
  }
  function oneOf(v, options, fallback) { return options.indexOf(v) !== -1 ? v : fallback; }
  function dateOr(v, fallback) { return App.dates.isValidKey(v) ? v : fallback; }
  function bool(v, fallback) { return typeof v === 'boolean' ? v : fallback; }
  function idOk(v) { return typeof v === 'string' && v.length > 0 && v.length <= 40 && /^[\w\-:぀-ヿ一-鿿]+$/.test(v); }

  var GOAL_TYPES = ['lecciones', 'aprender', 'dominar', 'filas', 'dias', 'horas'];

  function sanitizeCard(c, today) {
    if (!isObj(c)) return null;
    var card = {
      stage: Math.round(num(c.stage, 0, App.srs.MAX_STAGE, 0)),
      due: dateOr(c.due, today),
      correctDays: Array.isArray(c.correctDays) ? c.correctDays.filter(App.dates.isValidKey).slice(-12) : [],
      reps: Math.round(num(c.reps, 0, 1e6, 0)),
      lapses: Math.round(num(c.lapses, 0, 1e6, 0)),
      addedAt: dateOr(c.addedAt, today),
      lastSeen: c.lastSeen === null ? null : dateOr(c.lastSeen, null),
      masteredAt: c.masteredAt === null ? null : dateOr(c.masteredAt, null)
    };
    return card;
  }

  function sanitizeGoal(g) {
    if (!isObj(g)) return null;
    if (GOAL_TYPES.indexOf(g.type) === -1) return null;
    return {
      week: dateOr(g.week, App.dates.weekStart(App.dates.today())),
      type: g.type,
      target: Math.round(num(g.target, 1, 500, 1)),
      doneAt: g.doneAt ? dateOr(g.doneAt, null) : null
    };
  }

  /**
   * Convierte cualquier cosa en un estado válido. Lo que no se reconoce se
   * descarta; lo que falta se rellena con el valor por defecto.
   */
  function sanitize(raw) {
    var base = defaults();
    var today = App.dates.today();
    if (!isObj(raw)) return base;

    base.createdAt = dateOr(raw.createdAt, base.createdAt);

    var s = isObj(raw.settings) ? raw.settings : {};
    base.settings.onboarded = bool(s.onboarded, false);
    base.settings.dailyMinutes = Math.round(num(s.dailyMinutes, 15, 240, 90));
    if (isObj(s.romaji)) {
      base.settings.romaji.hiragana = oneOf(s.romaji.hiragana, ['siempre', 'tocar', 'nunca'], 'siempre');
      base.settings.romaji.katakana = oneOf(s.romaji.katakana, ['siempre', 'tocar', 'nunca'], 'siempre');
    }
    if (isObj(s.romajiTipSeen)) {
      base.settings.romajiTipSeen.hiragana = bool(s.romajiTipSeen.hiragana, false);
      base.settings.romajiTipSeen.katakana = bool(s.romajiTipSeen.katakana, false);
    }
    base.settings.fontSize = oneOf(s.fontSize, ['normal', 'grande', 'muy-grande'], 'normal');
    base.settings.theme = oneOf(s.theme, ['auto', 'claro', 'oscuro'], 'auto');
    base.settings.voiceRate = num(s.voiceRate, 0.5, 1.2, 0.85);

    if (isObj(raw.cards)) {
      Object.keys(raw.cards).slice(0, 5000).forEach(function (id) {
        if (!idOk(id)) return;
        var card = sanitizeCard(raw.cards[id], today);
        if (card) base.cards[id] = card;
      });
    }

    if (isObj(raw.lessons)) {
      Object.keys(raw.lessons).slice(0, 1000).forEach(function (id) {
        var l = raw.lessons[id];
        if (!idOk(id) || !isObj(l)) return;
        base.lessons[id] = {
          done: bool(l.done, false),
          doneAt: l.doneAt ? dateOr(l.doneAt, null) : null,
          step: Math.round(num(l.step, 0, 500, 0))
        };
      });
    }

    if (isObj(raw.days)) {
      Object.keys(raw.days).slice(0, 5000).forEach(function (key) {
        var d = raw.days[key];
        if (!App.dates.isValidKey(key) || !isObj(d)) return;
        base.days[key] = {
          min: num(d.min, 0, 1440, 0),
          ans: Math.round(num(d.ans, 0, 1e5, 0)),
          ok: Math.round(num(d.ok, 0, 1e5, 0))
        };
      });
    }

    if (isObj(raw.goals)) {
      base.goals.current = sanitizeGoal(raw.goals.current);
      base.goals.completed = Math.round(num(raw.goals.completed, 0, 1e4, 0));
      if (Array.isArray(raw.goals.history)) {
        base.goals.history = raw.goals.history.slice(-200).map(function (g) {
          var clean = sanitizeGoal(g);
          return clean ? { week: clean.week, type: clean.type, target: clean.target, achieved: bool(g.achieved, false) } : null;
        }).filter(Boolean);
      }
    }

    if (isObj(raw.stamps)) {
      Object.keys(raw.stamps).forEach(function (id) {
        if (idOk(id) && App.dates.isValidKey(raw.stamps[id])) base.stamps[id] = raw.stamps[id];
      });
    }

    if (isObj(raw.plan) && App.dates.isValidKey(raw.plan.date) && isObj(raw.plan.blocks)) {
      var blocks = {};
      Object.keys(raw.plan.blocks).forEach(function (k) {
        if (['repaso', 'leccion', 'practica', 'escritura', 'prueba'].indexOf(k) !== -1) {
          blocks[k] = bool(raw.plan.blocks[k], false);
        }
      });
      base.plan = { date: raw.plan.date, blocks: blocks, completed: bool(raw.plan.completed, false) };
    }

    if (isObj(raw.counters)) {
      ['reviews', 'paper', 'plans'].forEach(function (k) {
        base.counters[k] = Math.round(num(raw.counters[k], 0, 1e6, 0));
      });
    }

    if (isObj(raw.placement)) {
      base.placement.done = bool(raw.placement.done, false);
      base.placement.date = raw.placement.date ? dateOr(raw.placement.date, null) : null;
    }
    return base;
  }

  /**
   * Migraciones entre versiones del formato. Hoy solo existe la versión 1.
   * Ejemplo para el futuro (versión 2):
   *   if (raw.formatVersion === 1) { raw.vocab = {}; raw.formatVersion = 2; }
   */
  function migrate(raw) {
    if (!isObj(raw)) return raw;
    if (typeof raw.formatVersion !== 'number') raw.formatVersion = 1;
    // (aquí irán los pasos de migración de las fases futuras)
    return raw;
  }

  // ------------------------------------------------------------------
  // Guardar y cargar
  // ------------------------------------------------------------------
  var state = defaults();
  var storageWorks = true;

  function load() {
    try {
      var text = window.localStorage.getItem(CONFIG.storageKey);
      state = text ? sanitize(migrate(JSON.parse(text))) : defaults();
    } catch (e) {
      // Si falla (datos dañados o almacenamiento bloqueado), empezamos con
      // valores por defecto; no borramos nada de lo guardado.
      storageWorks = canUseStorage();
      state = defaults();
    }
    state.formatVersion = CONFIG.dataVersion;
    return state;
  }

  function canUseStorage() {
    try {
      var k = CONFIG.storageKey + ':prueba';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }

  function save() {
    try {
      window.localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
      storageWorks = true;
    } catch (e) {
      storageWorks = false;
    }
    listeners.forEach(function (fn) { try { fn(state); } catch (e) { /* una pantalla con error no debe frenar el guardado */ } });
  }

  function onChange(fn) { listeners.push(fn); }

  // ------------------------------------------------------------------
  // Operaciones de uso diario
  // ------------------------------------------------------------------
  function today() { return App.dates.today(); }

  function dayEntry(key) {
    key = key || today();
    if (!state.days[key]) state.days[key] = { min: 0, ans: 0, ok: 0 };
    return state.days[key];
  }

  // Registra una respuesta sobre una tarjeta del repaso (y la cuenta en el día)
  function recordAnswer(cardId, correct) {
    var t = today();
    var before = state.cards[cardId];
    var wasMastered = App.srs.isMastered(before);
    state.cards[cardId] = App.srs.review(before || null, correct, t);
    var d = dayEntry(t);
    d.ans += 1;
    if (correct) d.ok += 1;
    save();
    return { card: state.cards[cardId], newlyMastered: !wasMastered && App.srs.isMastered(state.cards[cardId]) };
  }

  // Cuenta una respuesta que no es de una tarjeta (por ejemplo leer palabras)
  function recordActivity(correct) {
    var d = dayEntry();
    d.ans += 1;
    if (correct) d.ok += 1;
    save();
  }

  // Añade caracteres al repaso (al terminar una lección)
  function introduceCards(ids) {
    var t = today();
    ids.forEach(function (id) {
      if (!state.cards[id]) state.cards[id] = App.srs.newCard(t);
    });
    save();
  }

  function markKnown(ids) {
    var t = today();
    ids.forEach(function (id) { state.cards[id] = App.srs.markKnown(state.cards[id] || null, t); });
    save();
  }

  function addMinutes(minutes) {
    dayEntry().min += minutes;
    save();
  }

  function lesson(id) {
    return state.lessons[id] || { done: false, doneAt: null, step: 0 };
  }

  function setLessonStep(id, step) {
    var l = lesson(id);
    state.lessons[id] = { done: l.done, doneAt: l.doneAt, step: step };
    save();
  }

  function completeLesson(id) {
    var l = lesson(id);
    state.lessons[id] = { done: true, doneAt: l.doneAt || today(), step: 0 };
    dayEntry();
    save();
  }

  // ------------------------------------------------------------------
  // Resumen (para estadísticas y para comparar al importar)
  // ------------------------------------------------------------------
  function summary(s) {
    s = s || state;
    var days = Object.keys(s.days).filter(function (k) { return s.days[k].ans > 0 || s.days[k].min >= 1; });
    var minutes = Object.keys(s.days).reduce(function (sum, k) { return sum + s.days[k].min; }, 0);
    var mastered = Object.keys(s.cards).filter(function (id) { return App.srs.isMastered(s.cards[id]); }).length;
    var learned = Object.keys(s.cards).length;
    var lessons = Object.keys(s.lessons).filter(function (id) { return s.lessons[id].done; }).length;
    days.sort();
    return {
      daysStudied: days.length,
      lastDay: days.length ? days[days.length - 1] : null,
      hours: Math.round(minutes / 6) / 10, // horas con un decimal
      minutes: Math.round(minutes),
      mastered: mastered,
      learned: learned,
      lessons: lessons,
      stamps: Object.keys(s.stamps).length
    };
  }

  // ------------------------------------------------------------------
  // Exportar e importar
  // ------------------------------------------------------------------
  function exportText() {
    return JSON.stringify({
      app: CONFIG.exportId,
      formatVersion: CONFIG.dataVersion,
      exportedAt: new Date().toISOString(),
      data: state
    }, null, 1);
  }

  function exportFileName() {
    return 'nihongo-progreso-' + today() + '.json';
  }

  /**
   * Lee el texto de un archivo importado. NO cambia nada todavía: devuelve
   * el estado limpio y un resumen para que la persona confirme.
   */
  function parseImport(text) {
    if (typeof text !== 'string' || text.length > 5 * 1024 * 1024) {
      return { ok: false, error: 'El archivo es demasiado grande o no es de texto.' };
    }
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) {
      return { ok: false, error: 'El archivo no se pudo leer. ¿Seguro que es el archivo de progreso (.json) de esta app?' };
    }
    if (!isObj(parsed) || parsed.app !== CONFIG.exportId || !isObj(parsed.data)) {
      return { ok: false, error: 'Este archivo no parece ser un progreso exportado desde esta app.' };
    }
    if (typeof parsed.formatVersion === 'number' && parsed.formatVersion > CONFIG.dataVersion) {
      return { ok: false, error: 'Este progreso viene de una versión más nueva de la app. Actualiza la app en este dispositivo y vuelve a intentarlo.' };
    }
    var raw = parsed.data;
    raw.formatVersion = typeof parsed.formatVersion === 'number' ? parsed.formatVersion : 1;
    var clean = sanitize(migrate(raw));
    return { ok: true, state: clean, summary: summary(clean), exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt.slice(0, 10) : null };
  }

  function replaceState(newState) {
    state = sanitize(newState);
    state.formatVersion = CONFIG.dataVersion;
    save();
  }

  function resetAll() {
    state = defaults();
    save();
  }

  App.progress = {
    defaults: defaults,
    sanitize: sanitize,
    migrate: migrate,
    load: load,
    save: save,
    onChange: onChange,
    get state() { return state; },
    get storageWorks() { return storageWorks; },
    dayEntry: dayEntry,
    recordAnswer: recordAnswer,
    recordActivity: recordActivity,
    introduceCards: introduceCards,
    markKnown: markKnown,
    addMinutes: addMinutes,
    lesson: lesson,
    setLessonStep: setLessonStep,
    completeLesson: completeLesson,
    summary: summary,
    exportText: exportText,
    exportFileName: exportFileName,
    parseImport: parseImport,
    replaceState: replaceState,
    resetAll: resetAll,
    GOAL_TYPES: GOAL_TYPES
  };
})(window.App = window.App || {});
