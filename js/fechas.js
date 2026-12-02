/*
 * fechas.js — Ayudas para trabajar con días.
 *
 * Guardamos los días como texto "AAAA-MM-DD" (por ejemplo "2026-12-01")
 * en la hora LOCAL del dispositivo. ¿Por qué texto y no milisegundos?
 * Porque para el repaso nos importa el DÍA, no la hora exacta, y el texto se
 * puede comparar directamente: "2026-12-01" < "2026-12-15" es verdadero.
 */
(function (App) {
  'use strict';

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function toKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function fromKey(key) {
    var parts = String(key).split('-');
    // Mediodía: así un cambio de horario (verano/invierno) nunca cambia el día
    return new Date(+parts[0], +parts[1] - 1, +parts[2], 12, 0, 0);
  }

  function today() { return toKey(new Date()); }

  function addDays(key, days) {
    var d = fromKey(key);
    d.setDate(d.getDate() + days);
    return toKey(d);
  }

  function diffDays(fromKeyValue, toKeyValue) {
    return Math.round((fromKey(toKeyValue) - fromKey(fromKeyValue)) / 86400000);
  }

  // Lunes de la semana de ese día (las metas semanales empiezan el lunes)
  function weekStart(key) {
    var d = fromKey(key);
    var weekday = (d.getDay() + 6) % 7; // lunes = 0 ... domingo = 6
    d.setDate(d.getDate() - weekday);
    return toKey(d);
  }

  function isValidKey(key) {
    return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key) && !isNaN(fromKey(key).getTime());
  }

  var MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
    'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // "1 de diciembre de 2026"
  function pretty(key) {
    var d = fromKey(key);
    return d.getDate() + ' de ' + MONTHS[d.getMonth()] + ' de ' + d.getFullYear();
  }

  App.dates = {
    toKey: toKey, fromKey: fromKey, today: today, addDays: addDays,
    diffDays: diffDays, weekStart: weekStart, isValidKey: isValidKey, pretty: pretty
  };
})(window.App = window.App || {});
