/*
 * copias.js — Copias de seguridad del progreso (desde la 1.4.0).
 *
 * Todas las copias viven en el mismo almacén que el progreso (localStorage),
 * con claves que empiezan por «nihongo-no-michi:progreso:respaldo-». Tipos:
 *
 *   auto-AAAA-MM-DD            copia automática diaria (la primera vez que
 *                              se abre la app ese día, antes de estudiar).
 *                              Se conservan las 7 más recientes.
 *   antes-de-importar-<n>      antes de importar un archivo
 *   antes-de-restaurar-<n>     antes de restaurar una copia
 *   antes-de-admin-<n>         antes de cada acción del administrador
 *   antes-de-reiniciar-<n>     antes de reiniciar el progreso
 *   v1, v2, v3, v4             el original, antes de convertirlo a un formato nuevo
 *   danado-<n>                 un guardado que no se pudo leer
 *   (<n> = fecha y hora en milisegundos)
 *
 * REGLA DE ORO: el único código que BORRA copias es rotateAuto(), y solo
 * borra copias automáticas («auto-…»). Ninguna otra copia se borra nunca
 * desde la app. (Una prueba revisa todos los archivos para que siga así.)
 *
 * Ojo: las copias viven en el MISMO navegador. Si se desinstala la app o se
 * borran los datos del navegador, se pierden con todo lo demás: para eso está
 * «Exportar progreso» (un archivo fuera del navegador).
 */
(function (App) {
  'use strict';

  var AUTO_KEEP = 7;   // copias automáticas que se conservan
  var AUTO = 'auto-';

  function prefix() { return App.progress.backupKey(''); }

  /** ¿Hay algo que valga la pena copiar? (un progreso vacío no ocupa una copia automática) */
  function hasProgress(s) {
    return Object.keys(s.cards).length > 0 || Object.keys(s.lessons).some(function (id) { return s.lessons[id].done || s.lessons[id].step > 0; });
  }

  /**
   * Copia automática del día: la primera vez que se abre la app cada día se
   * guarda el progreso tal como está (antes de estudiar). Después se borran
   * las copias automáticas que pasen de 7 (solo esas). Devuelve la clave
   * creada, o null si hoy ya había copia, si no hay progreso o si no se pudo.
   */
  function autoDaily() {
    var p = App.progress;
    if (p.saveBlocked) return null;
    var s = p.state;
    if (!hasProgress(s)) return null;
    var label = AUTO + App.dates.today();
    var k = p.backupKey(label);
    var st = p.storage();
    try {
      if (st.getItem(k) !== null) return null;
      var text = JSON.stringify(s);
      // Almacenamiento lleno: NO se hace sitio borrando copias (se perderían
      // las buenas sin lograr la nueva); simplemente no hay copia hoy.
      try { st.setItem(k, text); } catch (full) { return null; }
      if (st.getItem(k) !== text) return null;
    } catch (e) { return null; }
    rotateAuto();
    return k;
  }

  /** Claves de las copias automáticas, de la más vieja a la más nueva. */
  function autoKeys() {
    var pre = prefix() + AUTO;
    return App.progress.storageKeys().filter(function (k) {
      return k.indexOf(pre) === 0 && App.dates.isValidKey(k.slice(pre.length));
    }).sort();
  }

  /**
   * Deja solo las 7 copias automáticas más recientes. Es el ÚNICO lugar de la
   * app que borra copias, y solo borra claves «…:respaldo-auto-AAAA-MM-DD».
   */
  function rotateAuto() {
    var keys = autoKeys();
    var pre = prefix() + AUTO;
    keys.slice(0, Math.max(0, keys.length - AUTO_KEEP)).forEach(function (k) {
      if (k.indexOf(pre) !== 0) return; // nunca otra cosa (doble seguro)
      try { App.progress.storage().removeItem(k); } catch (e) { /* nada */ }
    });
  }

  var KIND_TEXT = {
    auto: 'Copia automática del día',
    'antes-de-importar': 'Antes de importar un archivo',
    'antes-de-restaurar': 'Antes de restaurar una copia',
    'antes-de-admin': 'Antes de un cambio del administrador',
    'antes-de-reiniciar': 'Antes de reiniciar el progreso',
    danado: 'Un guardado que no se pudo leer',
    version: 'Al actualizar la app'
  };

  /** Qué tipo de copia es y cuándo se hizo, a partir de su clave. */
  function describe(label) {
    var m;
    if ((m = /^auto-(\d{4}-\d{2}-\d{2})$/.exec(label))) return { kind: 'auto', date: m[1], time: null };
    if ((m = /^(antes-de-importar|antes-de-restaurar|antes-de-admin|antes-de-reiniciar|danado)-(\d+)$/.exec(label))) {
      var d = new Date(+m[2]);
      return { kind: m[1], date: isNaN(d.getTime()) ? null : App.dates.toKey(d), time: isNaN(d.getTime()) ? null : d.getTime() };
    }
    if ((m = /^v(\d+)$/.exec(label))) return { kind: 'version', date: null, time: null, format: +m[1] };
    return { kind: 'otra', date: null, time: null };
  }

  /** Lee una copia y la deja en el formato actual (sin guardar nada). */
  function read(key) {
    var text = null;
    try { text = App.progress.storage().getItem(key); } catch (e) { return { ok: false, error: 'No se pudo leer la copia.' }; }
    if (text === null) return { ok: false, error: 'La copia ya no está.' };
    var raw;
    try { raw = JSON.parse(text); } catch (e) { return { ok: false, error: 'Esta copia está dañada y no se puede leer.' }; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'Esta copia está dañada y no se puede leer.' };
    var version = typeof raw.formatVersion === 'number' ? raw.formatVersion : 1;
    if (version > window.APP_CONFIG.dataVersion) return { ok: false, error: 'Esta copia es de una versión más nueva de la app. Actualiza la app para usarla.' };
    var clean = App.progress.sanitize(App.progress.migrate(raw));
    return { ok: true, state: clean, fromVersion: version };
  }

  /**
   * Lista de copias para la pantalla «Copias de seguridad», de la más nueva a
   * la más vieja. Cada una con su resumen: caracteres dominados, lecciones,
   * sellos y días estudiados.
   */
  function list() {
    var pre = prefix();
    return App.progress.storageKeys().filter(function (k) { return k.indexOf(pre) === 0; }).map(function (k) {
      var label = k.slice(pre.length);
      var info = describe(label);
      var r = read(k);
      var sum = r.ok ? App.progress.summary(r.state) : null;
      return {
        key: k, label: label, kind: info.kind, kindText: KIND_TEXT[info.kind] || 'Copia', date: info.date,
        time: info.time, format: info.format || null, ok: r.ok, error: r.error || null,
        summary: sum ? { mastered: sum.mastered, lessons: sum.lessons, stamps: sum.stamps, daysStudied: sum.daysStudied, lastDay: sum.lastDay, words: sum.words } : null
      };
    }).sort(function (a, b) {
      // Por fecha (las de actualización, sin fecha, al final); en el mismo día, la más reciente primero
      var da = a.date || '0000', db = b.date || '0000';
      if (da !== db) return da < db ? 1 : -1;
      return (b.time || 0) - (a.time || 0);
    });
  }

  /**
   * Restaura una copia: antes guarda el estado actual (…:respaldo-antes-de-
   * restaurar-<n>), convierte la copia al formato actual y la usa.
   * Devuelve { ok, error? }. Si algo falla, no se cambia nada.
   */
  function restore(key) {
    var r = read(key);
    if (!r.ok) return r;
    if (!App.progress.replaceState(r.state, 'antes-de-restaurar')) {
      return { ok: false, error: 'No se pudo guardar en este navegador (puede que el almacenamiento esté lleno). No se cambió nada.' };
    }
    return { ok: true };
  }

  var REMINDER_DAYS = 30;
  /**
   * ¿Toca el recordatorio amable de exportar? Una vez al mes: si hay progreso
   * y pasaron 30 días desde que exportó, desde que lo descartó («Ahora no»)
   * o, si nunca, desde que empezó.
   */
  function reminderDue(s, today) {
    if (!hasProgress(s)) return false;
    var r = s.reminders || {};
    var last = [r.exportedAt, r.exportDismissedAt, s.createdAt].filter(Boolean).sort().pop();
    return !!last && App.dates.diffDays(last, today) >= REMINDER_DAYS;
  }

  /** Cuánto ocupa el almacén de la app (caracteres) y cuánto las copias. */
  function usage() {
    var total = 0, copies = 0, pre = prefix();
    App.progress.storageKeys().forEach(function (k) {
      var v = null;
      try { v = App.progress.storage().getItem(k); } catch (e) { /* nada */ }
      var n = k.length + (v ? v.length : 0);
      total += n;
      if (k.indexOf(pre) === 0) copies += n;
    });
    return { total: total, copies: copies };
  }

  App.backups = {
    usage: usage,
    reminderDue: reminderDue,
    AUTO_KEEP: AUTO_KEEP,
    autoDaily: autoDaily,
    autoKeys: autoKeys,
    rotateAuto: rotateAuto,
    describe: describe,
    read: read,
    list: list,
    restore: restore,
    hasProgress: hasProgress
  };
})(window.App = window.App || {});
