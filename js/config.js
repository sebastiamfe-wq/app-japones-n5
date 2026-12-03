/*
 * config.js — Configuración general de la app.
 *
 * Este archivo es el ÚNICO lugar donde está el nombre de la app y su versión.
 * Lo cargan tanto la página (index.html) como el service worker (sw.js con
 * importScripts), por eso usamos "self": en una página "self" es la ventana
 * y dentro del service worker es el propio worker. Así funciona en los dos.
 */
(function (root) {
  root.APP_CONFIG = {
    // Nombre visible de la app. Cámbialo aquí y se actualiza en toda la app
    // (el título de la pestaña y el manifest.json se cambian a mano, ver GUIA).
    name: '日本語の道',
    nameReading: 'Nihongo no Michi',
    nameMeaning: 'el camino del japonés',

    // Versión de la app. SÚBELA cada vez que publiques cambios (por ejemplo
    // de '1.0.0' a '1.0.1'): el service worker la usa para saber que hay
    // archivos nuevos y la app le avisa a tu hermana para que actualice.
    version: '1.4.0',

    // Versión del FORMATO del progreso guardado. Solo se sube cuando cambia la
    // forma de los datos guardados (y entonces hay que escribir una migración
    // en js/progreso.js). No tiene nada que ver con la versión de la app.
    //   1 = app 1.0.x (Fase 1)
    //   2 = app 1.1.0 (se añaden las estadísticas del Dōjō)
    //   3 = app 1.2.0 (meta diaria como preferencia y tarjeta de repaso)
    //   4 = app 1.3.0 (Fase 2A: furigana, palabras nuevas por día, shadowing y diálogos)
    //   5 = app 1.4.0 (desbloqueos hechos por el administrador y recordatorio de exportar)
    dataVersion: 5,

    // Clave con la que se guarda el progreso en el navegador (localStorage).
    storageKey: 'nihongo-no-michi:progreso',

    // Identificador que se escribe dentro de los archivos exportados.
    exportId: 'nihongo-no-michi'
  };
})(typeof self !== 'undefined' ? self : this);
