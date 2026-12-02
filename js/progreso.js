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
        dailyMinutes: 90,     // minutos de la meta diaria
        dailyGoalOn: true,    // meta diaria activada (desde el formato 3)
        reviewCard: true,     // tarjeta «listos para repasar» en el Camino (formato 3)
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
      plan: null,    // plan de "Hoy te toca" (app 1.0–1.1). Ya no se usa; se conserva tal cual
      counters: { reviews: 0, paper: 0, plans: 0 }, // plans = días con la meta diaria cumplida
      dailyGoalDays: [], // días en que cumplió la meta diaria (desde el formato 3)
      placement: { done: false, date: null },
      dojo: emptyDojo() // estadísticas del Dōjō (desde el formato 2)
    };
  }

  /**
   * Datos del Dōjō (práctica libre). Son SOLO estadísticas: el Dōjō nunca
   * toca las tarjetas del repaso, las lecciones ni los desbloqueos.
   *   answered / correct  ejercicios respondidos y acertados (en total)
   *   sessions            entrenamientos terminados
   *   amount              última cantidad elegida: 10, 20 o 0 (= libre)
   *   topics              { 'hira-confusos': { ans, ok, first, last,
   *                         days: { '2026-12-02': [respondidos, acertados] } } }
   */
  function emptyDojo() {
    return { answered: 0, correct: 0, sessions: 0, amount: 10, topics: {} };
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
    base.settings.dailyGoalOn = bool(s.dailyGoalOn, true);
    base.settings.reviewCard = bool(s.reviewCard, true);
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

    base.dojo = sanitizeDojo(raw.dojo);

    if (Array.isArray(raw.dailyGoalDays)) {
      var seenDays = {};
      base.dailyGoalDays = raw.dailyGoalDays.filter(function (d) {
        if (!App.dates.isValidKey(d) || seenDays[d]) return false;
        seenDays[d] = true;
        return true;
      }).sort().slice(-2000);
    }
    return base;
  }

  var DOJO_DAYS_KEPT = 180; // días de historial que se guardan por tema

  function sanitizeDojo(d) {
    var out = emptyDojo();
    if (!isObj(d)) return out;
    out.answered = Math.round(num(d.answered, 0, 1e7, 0));
    out.correct = Math.min(out.answered, Math.round(num(d.correct, 0, 1e7, 0)));
    out.sessions = Math.round(num(d.sessions, 0, 1e6, 0));
    out.amount = oneOf(d.amount, [10, 20, 0], 10);
    if (isObj(d.topics)) {
      Object.keys(d.topics).slice(0, 300).forEach(function (id) {
        var t = d.topics[id];
        if (!idOk(id) || !isObj(t)) return;
        var ans = Math.round(num(t.ans, 0, 1e7, 0));
        var topic = {
          ans: ans,
          ok: Math.min(ans, Math.round(num(t.ok, 0, 1e7, 0))),
          first: t.first ? dateOr(t.first, null) : null,
          last: t.last ? dateOr(t.last, null) : null,
          days: {}
        };
        if (isObj(t.days)) {
          Object.keys(t.days).filter(App.dates.isValidKey).sort().slice(-DOJO_DAYS_KEPT).forEach(function (key) {
            var v = t.days[key];
            if (!Array.isArray(v)) return;
            var a = Math.round(num(v[0], 0, 1e5, 0));
            if (a > 0) topic.days[key] = [a, Math.min(a, Math.round(num(v[1], 0, 1e5, 0)))];
          });
        }
        out.topics[id] = topic;
      });
    }
    return out;
  }

  /**
   * Migraciones entre versiones del formato. Cada paso convierte la versión
   * N en la N+1 y SOLO AÑADE cosas: nunca borra ni renombra lo que ya había.
   * Después, sanitize() valida el resultado campo por campo.
   *
   *   1 → 2 (app 1.1.0): se añade "dojo" (estadísticas de la práctica libre).
   *          Todo lo demás (tarjetas, lecciones, días, metas, sellos, plan,
   *          contadores, ajustes, prueba inicial) se queda tal cual.
   *   2 → 3 (app 1.2.0): se quitan las pestañas «Hoy te toca» y «Practicar».
   *          Se añaden: settings.dailyGoalOn (la meta diaria, activada),
   *          settings.reviewCard (la tarjeta de repaso del Camino, visible) y
   *          dailyGoalDays (días con la meta diaria cumplida). Si el plan de
   *          «Hoy te toca» de algún día quedó completo, ese día entra en
   *          dailyGoalDays (ya contó para el sello; así no cuenta dos veces).
   *          El "plan" viejo NO se borra: se queda guardado como estaba.
   *
   * Para la próxima versión (4), añade otro "if" debajo, por ejemplo:
   *   if (raw.formatVersion === 3) { raw.vocab = {}; raw.formatVersion = 4; }
   * y súbele dataVersion a 4 en config.js. Las pruebas de pruebas.js
   * comprueban que un progreso de ejemplo de cada versión se conserva.
   */
  function migrate(raw) {
    if (!isObj(raw)) return raw;
    if (typeof raw.formatVersion !== 'number') raw.formatVersion = 1;
    if (raw.formatVersion === 1) {
      if (!isObj(raw.dojo)) raw.dojo = emptyDojo();
      raw.formatVersion = 2;
    }
    if (raw.formatVersion === 2) {
      if (!isObj(raw.settings)) raw.settings = {};
      if (typeof raw.settings.dailyGoalOn !== 'boolean') raw.settings.dailyGoalOn = true;
      if (typeof raw.settings.reviewCard !== 'boolean') raw.settings.reviewCard = true;
      if (!Array.isArray(raw.dailyGoalDays)) {
        raw.dailyGoalDays = [];
        if (isObj(raw.plan) && raw.plan.completed === true && App.dates.isValidKey(raw.plan.date)) {
          raw.dailyGoalDays.push(raw.plan.date);
        }
      }
      raw.formatVersion = 3;
    }
    return raw;
  }

  // ------------------------------------------------------------------
  // Guardar y cargar
  // ------------------------------------------------------------------
  var state = defaults();
  var storageWorks = true;

  // El almacén es localStorage. Las pruebas ponen uno de mentira con
  // useStorage() para no tocar nunca el progreso real.
  var customStorage = null;
  function storage() { return customStorage || window.localStorage; }
  function useStorage(fake) { customStorage = fake || null; }

  /**
   * Copia de seguridad: antes de convertir un progreso de otra versión del
   * formato (o si el guardado está dañado), se guarda el texto ORIGINAL, sin
   * tocar, con otra clave. Si algo saliera mal, se puede recuperar (ver GUIA,
   * «Migración del progreso»). No pisa una copia que ya exista.
   */
  function backupKey(label) { return CONFIG.storageKey + ':respaldo-' + label; }
  /**
   * Devuelve true si la copia quedó guardada (o ya existía una idéntica).
   * replace = true: la copia se reescribe (para «antes de importar»).
   */
  function backupOriginal(text, label, replace) {
    try {
      var current = storage().getItem(backupKey(label));
      if (current === text) return true;
      if (current !== null && !replace) return true; // la copia más antigua es la valiosa: no se pisa
      storage().setItem(backupKey(label), text);
      return storage().getItem(backupKey(label)) === text;
    } catch (e) { return false; }
  }

  // Si no se pudo dejar a salvo lo que había, o lo guardado viene de una
  // versión MÁS NUEVA de la app, NO se escribe encima: la app funciona,
  // pero no guarda hasta que se resuelva (lo avisa la pantalla «Más»).
  var saveBlocked = null; // null | 'sin-copia' | 'version-nueva'

  function load() {
    var text = null;
    saveBlocked = null;
    try {
      text = storage().getItem(CONFIG.storageKey);
      if (!text) {
        state = defaults();
      } else {
        var raw = JSON.parse(text);
        var version = isObj(raw) && typeof raw.formatVersion === 'number' ? raw.formatVersion : 1;
        if (version > CONFIG.dataVersion) {
          backupOriginal(text, 'v' + version);
          saveBlocked = 'version-nueva';
        } else if (version !== CONFIG.dataVersion && !backupOriginal(text, 'v' + version)) {
          saveBlocked = 'sin-copia';
        }
        state = sanitize(migrate(raw));
      }
    } catch (e) {
      // Si falla (datos dañados o almacenamiento bloqueado), empezamos con
      // valores por defecto, pero antes guardamos aparte el texto que había
      // (con fecha, para no pisar copias anteriores). Si ni eso se puede,
      // no se guarda nada encima.
      if (text && !backupOriginal(text, 'danado-' + Date.now())) saveBlocked = 'sin-copia';
      storageWorks = canUseStorage();
      state = defaults();
    }
    state.formatVersion = CONFIG.dataVersion;
    return state;
  }

  function canUseStorage() {
    try {
      var k = CONFIG.storageKey + ':prueba';
      storage().setItem(k, '1');
      storage().removeItem(k);
      return true;
    } catch (e) { return false; }
  }

  function save() {
    if (saveBlocked) {
      storageWorks = false;
      listeners.forEach(function (fn) { try { fn(state); } catch (e) { /* nada */ } });
      return;
    }
    try {
      storage().setItem(CONFIG.storageKey, JSON.stringify(state));
      storageWorks = true;
    } catch (e) {
      storageWorks = false;
    }
    listeners.forEach(function (fn) { try { fn(state); } catch (e) { /* una pantalla con error no debe frenar el guardado */ } });
  }

  function onChange(fn) { listeners.push(fn); }

  /**
   * Otra pestaña de la app guardó el progreso. Lo tomamos para no pisarlo.
   * Si esa pestaña es una versión VIEJA (formato anterior), se conserva lo que
   * ella no conoce (las estadísticas del Dōjō, la meta diaria y la tarjeta de
   * repaso) y se vuelve a guardar.
   */
  function externalChange(text) {
    if (!text || saveBlocked) return false;
    try {
      var raw = JSON.parse(text);
      var version = isObj(raw) && typeof raw.formatVersion === 'number' ? raw.formatVersion : 1;
      if (version > CONFIG.dataVersion) { saveBlocked = 'version-nueva'; return false; }
      var mine = state;
      state = sanitize(migrate(raw));
      state.formatVersion = CONFIG.dataVersion;
      if (version < CONFIG.dataVersion) {
        // Igual que al abrir: antes de convertir, el texto original queda en
        // una copia. Si no se puede hacer, se usa en memoria pero no se guarda.
        if (!backupOriginal(text, 'v' + version)) saveBlocked = 'sin-copia';
        if (version < 2) state.dojo = mine.dojo;
        if (version < 3) {
          state.settings.dailyGoalOn = mine.settings.dailyGoalOn;
          state.settings.reviewCard = mine.settings.reviewCard;
          mine.dailyGoalDays.forEach(function (d) { if (state.dailyGoalDays.indexOf(d) === -1) state.dailyGoalDays.push(d); });
          state.dailyGoalDays.sort();
        }
        save();
      }
      return true;
    } catch (e) { return false; }
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('storage', function (e) {
      if (e.key === CONFIG.storageKey && e.newValue) externalChange(e.newValue);
    });
  }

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
      stamps: Object.keys(s.stamps).length,
      dojo: s.dojo ? s.dojo.answered : 0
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
    var fromVersion = raw.formatVersion;
    var clean = sanitize(migrate(raw));
    // Un archivo de antes del formato 3 no sabe de la meta diaria ni de la
    // tarjeta de repaso: se mantienen las de este dispositivo
    if (fromVersion < 3) {
      clean.settings.dailyGoalOn = state.settings.dailyGoalOn;
      clean.settings.reviewCard = state.settings.reviewCard;
    }
    return { ok: true, state: clean, summary: summary(clean), exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt.slice(0, 10) : null };
  }

  var IMPORT_COPIES = 3; // copias «antes de importar» que se conservan

  /**
   * Reemplaza el progreso (importar). Antes, lo que había queda en una copia
   * NUEVA con fecha (…:respaldo-antes-de-importar-<número>); se conservan las
   * 3 últimas, así importar dos veces seguidas no borra el progreso original.
   * Devuelve true si quedó guardado; false si no se pudo (no se cambia nada).
   */
  function replaceState(newState) {
    if (saveBlocked) return false;
    var before = JSON.stringify(state);
    var stamp = Date.now();
    try { while (storage().getItem(backupKey('antes-de-importar-' + stamp)) !== null) stamp += 1; } catch (e) { return false; }
    if (!backupOriginal(before, 'antes-de-importar-' + stamp)) return false;
    try {
      var prefix = backupKey('antes-de-importar-');
      var keys = [];
      var st = storage();
      var n = typeof st.length === 'number' ? st.length : (st.data ? Object.keys(st.data).length : 0);
      for (var i = 0; i < n; i++) {
        var k = st.key ? st.key(i) : Object.keys(st.data)[i];
        if (k && k.indexOf(prefix) === 0) keys.push(k);
      }
      keys.sort(function (a, b) { return +a.slice(prefix.length) - +b.slice(prefix.length); });
      keys.slice(0, Math.max(0, keys.length - IMPORT_COPIES)).forEach(function (k) { st.removeItem(k); });
    } catch (e) { /* limpiar copias viejas no es imprescindible */ }
    state = sanitize(newState);
    state.formatVersion = CONFIG.dataVersion;
    save();
    return storageWorks;
  }

  function resetAll() {
    state = defaults();
    save();
  }

  App.progress = {
    defaults: defaults,
    emptyDojo: emptyDojo,
    sanitize: sanitize,
    migrate: migrate,
    load: load,
    useStorage: useStorage,
    backupKey: backupKey,
    save: save,
    onChange: onChange,
    get state() { return state; },
    get storageWorks() { return storageWorks; },
    get saveBlocked() { return saveBlocked; },
    externalChange: externalChange,
    _resetBlock: function () { saveBlocked = null; storageWorks = true; }, // solo para las pruebas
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
