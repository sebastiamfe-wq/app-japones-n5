/*
 * dev.js — Modo de prueba para quien mantiene la app (oculto).
 *
 * Se activa abriendo la app con ?dev=1 en la dirección, por ejemplo:
 *   http://localhost:8000/?dev=1
 *   https://…github.io/app-japones-n5/?dev=1
 *
 * En modo de prueba:
 *   - el progreso se guarda en un PERFIL APARTE (otra clave de localStorage:
 *     «nihongo-no-michi:progreso:prueba»). El progreso real de ella no se lee
 *     ni se escribe. Al quitar ?dev=1 todo vuelve a ser como antes.
 *   - todo está abierto: módulos, lecciones, situaciones, diálogos y temas
 *     del Dōjō.
 *   - «Simular que ya sabe todo» (activado al empezar): los filtros de «solo
 *     palabras que ya conoce» dejan pasar todo, para ver todos los ejercicios.
 *     Se puede apagar en la barra de arriba para probar el filtro de verdad.
 * Una barra arriba recuerda que es el modo de prueba.
 */
(function (App) {
  'use strict';

  var on = false;
  try {
    on = typeof location !== 'undefined' && /(^|[?&])dev=1(&|$)/.test(location.search || '');
  } catch (e) { on = false; }

  var KNOW_KEY = 'nihongo-no-michi:prueba-sabe-todo';
  function allKnown() {
    if (!on) return false;
    try { return window.sessionStorage.getItem(KNOW_KEY) !== '0'; } catch (e) { return true; }
  }
  function setAllKnown(v) {
    try { window.sessionStorage.setItem(KNOW_KEY, v ? '1' : '0'); } catch (e) { /* nada */ }
  }

  App.dev = {
    get on() { return on; },
    unlockAll: function () { return on; },
    allKnown: allKnown,
    setAllKnown: setAllKnown,
    PROFILE: 'prueba'
  };
})(window.App = window.App || {});
