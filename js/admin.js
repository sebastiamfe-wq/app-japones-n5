/*
 * admin.js — Modo administrador (desde la 1.4.0): la lógica, sin pantalla.
 * La pantalla está en js/pantallas/admin.js (#/admin).
 *
 * ¿PARA QUÉ? Para que quien mantiene la app pueda reconstruir o corregir el
 * progreso de su hermana: completar el camino hasta un punto, abrir un
 * módulo o una lección, ajustar caracteres, palabras o lecciones sueltas,
 * reiniciar (solo aquí) y ver un registro de lo que se hizo.
 *
 * ⚠️ ESTO ES UN CANDADO CONTRA ACCIDENTES, NO SEGURIDAD REAL.
 * La app no tiene servidor: todo el código y todo el progreso están en el
 * navegador de ella. Cualquiera con conocimientos puede abrir las herramientas
 * del navegador (F12) y cambiar el progreso directamente, o saltarse esta
 * comprobación. La clave solo evita que alguien entre SIN QUERER, desde la
 * interfaz normal, a funciones que pueden cambiar o borrar su progreso.
 * Una seguridad de verdad necesitaría un servidor que guarde el progreso y
 * compruebe la clave fuera del dispositivo.
 *
 * LA CLAVE NUNCA SE GUARDA. El repositorio es público, así que en
 * js/admin-config.js solo hay una «sal» aleatoria y el resultado de pasar la
 * clave por PBKDF2-SHA-256 con muchas iteraciones (lento a propósito, para
 * que probar claves al azar cueste mucho). Ese archivo lo crea el script
 * herramientas/crear-clave-admin.js. Si no existe, el modo admin no está
 * disponible. Para comprobar una clave se repite el mismo cálculo con Web
 * Crypto (crypto.subtle), que solo existe en https o localhost: abierta con
 * doble clic (file://) no se puede.
 *
 * Otras reglas:
 * - 5 intentos fallidos seguidos → hay que esperar 5 minutos (se recuerda
 *   aunque se cierre la app).
 * - La sesión dura hasta cerrar (o recargar) la app, o 30 minutos.
 * - ANTES de cada acción que cambia el progreso se guarda una copia
 *   (…:respaldo-antes-de-admin-<n>, que nunca se borra). Si la copia no se
 *   puede hacer, la acción no se hace.
 * - Cada acción queda en un registro (fecha y qué se hizo), aparte del
 *   progreso: reiniciar o restaurar no lo borra.
 */
(function (App) {
  'use strict';

  var MAX_FAILS = 5;
  var LOCK_MS = 5 * 60 * 1000;      // espera después de 5 fallos
  var SESSION_MS = 30 * 60 * 1000;  // duración máxima de la sesión
  var LOG_KEEP = 300;               // entradas del registro que se conservan
  var STAGGER_PER_DAY = 8;          // repasos nuevos por día, como máximo, al marcar como dominado
  var MIN_SPAN = 7, MAX_SPAN = 42;  // los repasos se reparten entre 1 y 6 semanas

  var ATTEMPTS_KEY = 'nihongo-no-michi:admin-intentos';

  // ------------------------------------------------------------------
  // Configuración (js/admin-config.js, creada por el script)
  // ------------------------------------------------------------------
  var config = null;
  var configTried = false;

  function validConfig(c) {
    return !!(c && typeof c.salt === 'string' && typeof c.hash === 'string' && c.salt.length >= 16 && c.hash.length >= 40 &&
      typeof c.iterations === 'number' && c.iterations >= 100000 && c.algorithm === 'PBKDF2-SHA-256');
  }

  /** Solo para las pruebas (y por si se quiere cargar a mano). */
  function useConfig(c) { config = validConfig(c) ? c : null; configTried = true; }

  /**
   * Carga js/admin-config.js la primera vez que hace falta (no está en
   * index.html: así, si el archivo no existe, nada falla). Devuelve una
   * promesa con la configuración o null.
   */
  function loadConfig() {
    if (configTried) return Promise.resolve(config);
    if (window.APP_ADMIN) { useConfig(window.APP_ADMIN); return Promise.resolve(config); }
    if (typeof document === 'undefined') { configTried = true; return Promise.resolve(null); }
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = 'js/admin-config.js';
      s.onload = function () { useConfig(window.APP_ADMIN); resolve(config); };
      s.onerror = function () { configTried = true; config = null; resolve(null); };
      document.head.appendChild(s);
    });
  }

  function hasCrypto() {
    return !!(window.crypto && window.crypto.subtle && typeof window.crypto.subtle.deriveBits === 'function' && typeof TextEncoder !== 'undefined');
  }

  /** 'ok' | 'sin-crypto' (doble clic: falta crypto.subtle) | 'sin-config' (no se creó la clave) */
  function availability() {
    return loadConfig().then(function (c) {
      if (!hasCrypto()) return 'sin-crypto';
      return c ? 'ok' : 'sin-config';
    });
  }

  // ------------------------------------------------------------------
  // PBKDF2 con Web Crypto (el script de Node hace exactamente lo mismo)
  // ------------------------------------------------------------------
  function b64ToBytes(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function bytesToB64(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  /** PBKDF2-SHA-256 → base64 (32 bytes). La clave se normaliza (NFC) igual que en el script. */
  function derive(password, saltB64, iterations) {
    var subtle = window.crypto.subtle;
    var pass = new TextEncoder().encode(String(password).normalize('NFC'));
    return subtle.importKey('raw', pass, { name: 'PBKDF2' }, false, ['deriveBits']).then(function (key) {
      return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64ToBytes(saltB64), iterations: iterations }, key, 256);
    }).then(function (bits) { return bytesToB64(new Uint8Array(bits)); });
  }

  // Comparación que no se corta en la primera diferencia
  function sameText(a, b) {
    if (a.length !== b.length) return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  // ------------------------------------------------------------------
  // Intentos fallidos y espera (se guardan aparte del progreso)
  // ------------------------------------------------------------------
  var clock = function () { return Date.now(); };
  function now() { return clock(); }

  function readAttempts() {
    try {
      var v = JSON.parse(App.progress.storage().getItem(ATTEMPTS_KEY) || 'null');
      if (v && typeof v.fails === 'number' && typeof v.until === 'number') return v;
    } catch (e) { /* nada */ }
    return { fails: 0, until: 0 };
  }
  function writeAttempts(v) {
    try { App.progress.storage().setItem(ATTEMPTS_KEY, JSON.stringify(v)); } catch (e) { /* nada */ }
  }
  /** Milisegundos que faltan para poder volver a intentar (0 = ya se puede). */
  function lockedFor() {
    var a = readAttempts();
    return Math.max(0, a.until - now());
  }

  // ------------------------------------------------------------------
  // Sesión (solo en memoria: al cerrar o recargar la app, se acaba)
  // ------------------------------------------------------------------
  var sessionUntil = 0;
  var watchers = [];
  function isActive() {
    if (sessionUntil && now() >= sessionUntil) { sessionUntil = 0; notify(); }
    return sessionUntil > 0;
  }
  function notify() { watchers.forEach(function (fn) { try { fn(sessionUntil > 0); } catch (e) { /* nada */ } }); }
  function onChange(fn) { watchers.push(fn); }
  function remaining() { return isActive() ? sessionUntil - now() : 0; }
  // Al volver a una página guardada por el navegador (atrás/adelante), la sesión no sigue
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('pageshow', function (e) { if (e.persisted && sessionUntil) { sessionUntil = 0; notify(); } });
  }
  function logout() {
    var was = sessionUntil > 0;
    sessionUntil = 0;
    if (was) { log('Salió del modo administrador'); notify(); }
  }

  /**
   * Comprueba la clave. Devuelve una promesa con:
   *   { ok: true }                         clave correcta: empieza la sesión
   *   { ok: false, reason: 'incorrecta', left }   quedan «left» intentos
   *   { ok: false, reason: 'espera', waitMs }     hay que esperar
   *   { ok: false, reason: 'sin-config' | 'sin-crypto' }
   */
  function login(password) {
    var wait = lockedFor();
    if (wait > 0) return Promise.resolve({ ok: false, reason: 'espera', waitMs: wait });
    return availability().then(function (status) {
      if (status !== 'ok') return { ok: false, reason: status };
      return derive(password, config.salt, config.iterations).then(function (hash) {
        if (sameText(hash, config.hash)) {
          writeAttempts({ fails: 0, until: 0 });
          sessionUntil = now() + SESSION_MS;
          log('Entró al modo administrador');
          notify();
          return { ok: true };
        }
        var a = readAttempts();
        a.fails += 1;
        if (a.fails >= MAX_FAILS) {
          writeAttempts({ fails: 0, until: now() + LOCK_MS });
          return { ok: false, reason: 'espera', waitMs: LOCK_MS };
        }
        writeAttempts({ fails: a.fails, until: 0 });
        return { ok: false, reason: 'incorrecta', left: MAX_FAILS - a.fails };
      });
    });
  }

  // ------------------------------------------------------------------
  // Registro de acciones (aparte del progreso: no se borra al reiniciar)
  // ------------------------------------------------------------------
  function logKey() { return App.progress.storageKey + ':registro-admin'; }
  function readLog() {
    try {
      var v = JSON.parse(App.progress.storage().getItem(logKey()) || '[]');
      return Array.isArray(v) ? v.filter(function (e) { return e && typeof e.at === 'string' && typeof e.what === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function log(what) {
    var list = readLog();
    list.push({ at: new Date(now()).toISOString(), what: String(what).slice(0, 300) });
    try { App.progress.storage().setItem(logKey(), JSON.stringify(list.slice(-LOG_KEEP))); } catch (e) { /* nada */ }
  }

  // ------------------------------------------------------------------
  // Acciones. Todas: exigen sesión, guardan antes una copia y se registran.
  // ------------------------------------------------------------------
  function guarded(description, fn) {
    if (!isActive()) return { ok: false, error: 'El modo administrador no está activo.' };
    if (App.progress.saveBlocked) return { ok: false, error: 'Ahora mismo este navegador no está guardando el progreso; no se cambió nada.' };
    var copy = App.progress.snapshot('antes-de-admin');
    if (!copy) return { ok: false, error: 'No se pudo guardar la copia de seguridad (¿almacenamiento lleno?). No se cambió nada.' };
    var result;
    try { result = fn() || {}; } catch (e) {
      // Algo falló a mitad: se descarta lo que hubiera cambiado en memoria
      App.progress.load();
      return { ok: false, error: 'No se pudo hacer el cambio (' + e.message + '). El progreso sigue como estaba.', copy: copy };
    }
    App.progress.save();
    if (!App.progress.storageWorks) {
      App.progress.load(); // se descarta el cambio en memoria: queda lo que estaba guardado
      return { ok: false, error: 'No se pudo guardar el cambio en este navegador. No se cambió nada.', copy: copy };
    }
    log(typeof description === 'function' ? description(result) : description);
    result.ok = true;
    result.copy = copy;
    return result;
  }

  /**
   * Fechas de repaso ESCALONADAS para n tarjetas que se marcan como dominadas:
   * se reparten desde mañana a lo largo de 1 a 6 semanas, con como mucho 8
   * por día (si son muchísimas, algunas más), para que no aparezcan cientos
   * de repasos el mismo día.
   */
  function staggerDates(n, today, cards) {
    var span = Math.max(MIN_SPAN, Math.min(MAX_SPAN, Math.ceil(n / STAGGER_PER_DAY)));
    var cap = Math.max(STAGGER_PER_DAY, Math.ceil(n / MAX_SPAN));
    // Repasos que YA hay agendados (de acciones anteriores o de su estudio):
    // se cuentan, para que varias acciones seguidas tampoco se amontonen.
    var per = {};
    Object.keys(cards || {}).forEach(function (id) { var d = cards[id].due; if (d > today) per[d] = (per[d] || 0) + 1; });
    var out = [];
    for (var i = 0; i < n; i++) {
      var day = App.dates.addDays(today, 1 + Math.floor(i * span / n));
      for (var guard = 0; (per[day] || 0) >= cap && guard < 400; guard++) day = App.dates.addDays(day, 1);
      per[day] = (per[day] || 0) + 1;
      out.push(day);
    }
    return out;
  }

  /**
   * Fecha que se anota en lo que reconstruye el administrador (lección
   * terminada, carácter dominado, tarjeta nueva): el domingo de la semana
   * anterior. Así lo reconstruido no cuenta como avance de ESTA semana (no
   * cumple sus metas semanales ni la de palabras nuevas del día).
   */
  function pastDate(today) { return App.dates.addDays(App.dates.weekStart(today), -1); }

  /** Una tarjeta dominada, que vuelve el día «due». Conserva lo que ya tenía. */
  function masteredCard(card, due, today) {
    var c = card ? JSON.parse(JSON.stringify(card)) : App.srs.newCard(pastDate(today));
    c.stage = Math.max(c.stage, App.srs.MASTERY_STAGE);
    c.due = due;
    c.masteredAt = c.masteredAt || pastDate(today);
    return c;
  }

  /** Las tarjetas que enseña una lección: kana, la de gramática y sus palabras. */
  function lessonCards(id) {
    var l = App.data.lessons[id];
    if (!l) return [];
    var ids = (l.items || []).map(App.kana.cardId);
    if (l.kind === 'gramatica') {
      ids = ids.concat(App.n5ex.lessonWords(l).map(App.n5.cardId));
      if (l.practice && l.practice.length) ids.push('gram:' + id);
    }
    return ids;
  }

  /** Los puntos del camino que se pueden elegir (en orden): módulos y lecciones. */
  function pathPoints() {
    var out = [];
    App.data.modules.forEach(function (m) {
      if (m.soon || m.kind === 'situaciones' || !m.lessons.length) return;
      m.lessons.forEach(function (lid) {
        var l = App.data.lessons[lid];
        out.push({ type: 'lesson', id: lid, module: m.id, title: l ? l.title : lid });
      });
      out.push({ type: 'module', id: m.id, module: m.id, title: 'Todo el módulo «' + m.title + '»' });
    });
    return out;
  }

  /** Las lecciones desde el principio del camino hasta el punto elegido (incluido). */
  function lessonsUntil(target) {
    var list = [];
    var found = false;
    App.data.modules.some(function (m) {
      if (m.soon || m.kind === 'situaciones') return false;
      for (var i = 0; i < m.lessons.length; i++) {
        list.push(m.lessons[i]);
        if (target.type === 'lesson' && m.lessons[i] === target.id) { found = true; return true; }
      }
      if (target.type === 'module' && m.id === target.id) { found = true; return true; }
      return false;
    });
    return found ? list : null;
  }

  /** Aplica «completar hasta aquí» sobre un estado (el real o una copia). */
  function applyComplete(state, lessonIds, today) {
    var cardIds = [];
    lessonIds.forEach(function (lid) {
      lessonCards(lid).forEach(function (cid) { if (cardIds.indexOf(cid) === -1) cardIds.push(cid); });
    });
    var toMaster = cardIds.filter(function (cid) { return !App.srs.isMastered(state.cards[cid]); });
    var dates = staggerDates(toMaster.length, today, state.cards);
    toMaster.forEach(function (cid, i) { state.cards[cid] = masteredCard(state.cards[cid], dates[i], today); });
    var newLessons = [];
    lessonIds.forEach(function (lid) {
      var l = state.lessons[lid];
      if (!l || !l.done) newLessons.push(lid);
      state.lessons[lid] = { done: true, doneAt: (l && l.doneAt) || pastDate(today), step: 0 };
    });
    return { lessons: newLessons, cards: toMaster, already: cardIds.length - toMaster.length, dates: dates };
  }

  function stampsWith(state) {
    var before = Object.keys(state.stamps);
    var got = App.progress.withState(state, function () { return App.achievements.check({ silent: true, stampsOnly: true }); });
    return got.map(function (st) { return st.id; }).filter(function (id) { return before.indexOf(id) === -1; });
  }

  function moduleStatuses(state) {
    return App.progress.withState(state, function () {
      var out = {};
      App.data.modules.forEach(function (m) { out[m.id] = App.path.moduleStatus(m); });
      return out;
    });
  }

  /**
   * Vista previa de «Completar hasta aquí» (no cambia nada): qué lecciones se
   * marcan, cuántas tarjetas pasan a dominadas, cómo se reparten sus repasos,
   * qué módulos se abren y qué sellos se ganan.
   */
  function previewComplete(target) {
    var lessonIds = lessonsUntil(target);
    if (!lessonIds) return { ok: false, error: 'Ese punto del camino no existe.' };
    var today = App.dates.today();
    var temp = JSON.parse(JSON.stringify(App.progress.state));
    var before = moduleStatuses(temp);
    var r = applyComplete(temp, lessonIds, today);
    var after = moduleStatuses(temp);
    var opened = Object.keys(after).filter(function (id) { return before[id] === 'cerrado' && after[id] !== 'cerrado'; });
    var mastered = Object.keys(after).filter(function (id) { return before[id] !== 'dominado' && after[id] === 'dominado'; });
    var perDay = {};
    r.dates.forEach(function (d) { perDay[d] = (perDay[d] || 0) + 1; });
    var days = Object.keys(perDay).sort();
    return {
      ok: true, lessonIds: lessonIds, newLessons: r.lessons, cards: r.cards, already: r.already,
      kana: r.cards.filter(function (c) { return c.indexOf('kana:') === 0; }).length,
      words: r.cards.filter(function (c) { return c.indexOf('vocab:') === 0; }).length,
      grammar: r.cards.filter(function (c) { return c.indexOf('gram:') === 0; }).length,
      firstReview: days[0] || null, lastReview: days[days.length - 1] || null,
      maxPerDay: days.reduce(function (m, d) { return Math.max(m, perDay[d]); }, 0),
      opened: opened, masteredModules: mastered, stamps: stampsWith(temp)
    };
  }

  function pointTitle(target) {
    if (target.type === 'module') { var m = App.path.moduleById(target.id); return 'todo «' + (m ? m.title : target.id) + '»'; }
    var l = App.data.lessons[target.id];
    return '«' + (l ? l.title : target.id) + '»';
  }

  /** «Completar hasta aquí»: marca todo lo anterior (incluido el punto) como completado y dominado. */
  function completeUntil(target) {
    var lessonIds = lessonsUntil(target);
    if (!lessonIds) return { ok: false, error: 'Ese punto del camino no existe.' };
    return guarded(function (r) {
      return 'Completar hasta ' + pointTitle(target) + ': ' + r.lessons.length + ' lecciones marcadas, ' + r.cards.length +
        ' tarjetas dominadas (repasos repartidos hasta el ' + (r.dates.length ? r.dates[r.dates.length - 1] : '—') + '), sellos: ' + (r.stamps.length ? r.stamps.join(', ') : 'ninguno');
    }, function () {
      var r = applyComplete(App.progress.state, lessonIds, App.dates.today());
      r.stamps = App.achievements.check({ silent: true, stampsOnly: true }).map(function (st) { return st.id; });
      return r;
    });
  }

  /** Abrir (o volver a cerrar) un módulo a mano, sin marcarlo como dominado. */
  function setModuleUnlocked(id, open) {
    var m = App.path.moduleById(id);
    if (!m || m.soon) return { ok: false, error: 'Ese módulo no existe o todavía no tiene contenido.' };
    return guarded((open ? 'Abrió a mano el módulo «' : 'Quitó la apertura a mano del módulo «') + m.title + '»', function () {
      var list = App.progress.state.unlocks.modules;
      var i = list.indexOf(id);
      if (open && i === -1) list.push(id);
      if (!open && i !== -1) list.splice(i, 1);
    });
  }

  /** Abrir (o volver a cerrar) una lección a mano. Abrir una lección abre también su módulo. */
  function setLessonUnlocked(id, open) {
    var l = App.data.lessons[id];
    if (!l) return { ok: false, error: 'Esa lección no existe.' };
    return guarded((open ? 'Abrió a mano la lección «' : 'Quitó la apertura a mano de la lección «') + l.title + '»', function () {
      var u = App.progress.state.unlocks;
      var i = u.lessons.indexOf(id);
      if (open && i === -1) u.lessons.push(id);
      if (!open && i !== -1) u.lessons.splice(i, 1);
      if (open && u.modules.indexOf(l.module) === -1 && !App.path.isModuleOpen(App.path.moduleById(l.module))) u.modules.push(l.module);
    });
  }

  var STATUS_TEXT = { nuevo: 'nuevo', aprendiendo: 'aprendiendo', dominado: 'dominado' };

  /**
   * Ajustar un elemento suelto.
   *   kind: 'kana' (id = el carácter), 'vocab' (id de la palabra), 'lesson' (id de la lección)
   *   status: 'nuevo' (fuera del repaso / lección sin empezar), 'aprendiendo'
   *           (en el repaso sin dominar / lección empezada), 'dominado'
   *           (dominado / lección terminada con sus tarjetas dominadas)
   */
  function setItemStatus(kind, id, status) {
    if (!STATUS_TEXT[status]) return { ok: false, error: 'Estado desconocido.' };
    var cardId, label;
    if (kind === 'kana') {
      if (!App.kana.get(id)) return { ok: false, error: 'Ese carácter no está en la app.' };
      cardId = App.kana.cardId(id); label = 'el carácter ' + id;
    } else if (kind === 'vocab') {
      var w = App.n5.word(id);
      if (!w) return { ok: false, error: 'Esa palabra no está en la app.' };
      cardId = App.n5.cardId(id); label = 'la palabra ' + w.jp + ' (' + w.kana + ')';
    } else if (kind === 'lesson') {
      var l = App.data.lessons[id];
      if (!l) return { ok: false, error: 'Esa lección no existe.' };
      label = 'la lección «' + l.title + '»';
    } else {
      return { ok: false, error: 'Tipo desconocido.' };
    }
    return guarded('Marcó ' + label + ' como ' + STATUS_TEXT[status], function () {
      var s = App.progress.state;
      var today = App.dates.today();
      function setCard(cid) {
        if (status === 'nuevo') { delete s.cards[cid]; return; }
        if (status === 'dominado') { if (!App.srs.isMastered(s.cards[cid])) s.cards[cid] = masteredCard(s.cards[cid], staggerDates(1, today, s.cards)[0], today); return; }
        // aprendiendo: en el repaso, sin dominar; vuelve mañana
        var c = s.cards[cid] ? JSON.parse(JSON.stringify(s.cards[cid])) : App.srs.newCard(pastDate(today));
        c.masteredAt = null;
        c.stage = Math.min(c.stage, 1);
        c.due = App.dates.addDays(today, 1);
        s.cards[cid] = c;
      }
      if (cardId) { setCard(cardId); return; }
      // Lección
      var prev = s.lessons[id];
      if (status === 'nuevo') delete s.lessons[id];
      else if (status === 'aprendiendo') s.lessons[id] = { done: false, doneAt: null, step: Math.max(1, prev && !prev.done ? prev.step : 1) };
      else {
        s.lessons[id] = { done: true, doneAt: (prev && prev.doneAt) || pastDate(today), step: 0 };
        var ids = lessonCards(id).filter(function (cid) { return !App.srs.isMastered(s.cards[cid]); });
        var dates = staggerDates(ids.length, today, s.cards);
        ids.forEach(function (cid, i) { s.cards[cid] = masteredCard(s.cards[cid], dates[i], today); });
        App.achievements.check({ silent: true, stampsOnly: true });
      }
    });
  }

  /**
   * Reiniciar el progreso (solo aquí). progress.resetAll() guarda antes una
   * copia «antes-de-reiniciar»; además se guarda la copia de admin.
   */
  function resetProgress() {
    if (!isActive()) return { ok: false, error: 'El modo administrador no está activo.' };
    var copy = App.progress.snapshot('antes-de-admin');
    if (!copy) return { ok: false, error: 'No se pudo guardar la copia de seguridad. No se cambió nada.' };
    var resetCopy = App.progress.resetAll();
    if (!resetCopy) return { ok: false, error: 'No se pudo reiniciar (no se pudo hacer la copia). No se cambió nada.' };
    log('Reinició el progreso (copia guardada antes)');
    return { ok: true, copy: resetCopy };
  }

  /** Para el registro: restaurar e importar desde el modo admin. */
  function note(what) { if (isActive()) log(what); }

  App.admin = {
    MAX_FAILS: MAX_FAILS, LOCK_MS: LOCK_MS, SESSION_MS: SESSION_MS, ATTEMPTS_KEY: ATTEMPTS_KEY,
    useConfig: useConfig, loadConfig: loadConfig, availability: availability, hasCrypto: hasCrypto,
    derive: derive, login: login, logout: logout, isActive: isActive, remaining: remaining, onChange: onChange,
    lockedFor: lockedFor, readLog: readLog, note: note,
    pathPoints: pathPoints, lessonsUntil: lessonsUntil, previewComplete: previewComplete, completeUntil: completeUntil,
    setModuleUnlocked: setModuleUnlocked, setLessonUnlocked: setLessonUnlocked, setItemStatus: setItemStatus,
    resetProgress: resetProgress, staggerDates: staggerDates, lessonCards: lessonCards,
    _setClock: function (fn) { clock = fn || function () { return Date.now(); }; } // solo para las pruebas
  };
})(window.App = window.App || {});
