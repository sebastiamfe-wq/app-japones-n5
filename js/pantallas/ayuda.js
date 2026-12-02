/*
 * ayuda.js — Ayuda (#/ayuda, #/ayuda/<tema>) y créditos (#/creditos).
 * Textos cortos y prácticos.
 */
(function (App) {
  'use strict';
  App.screens = App.screens || {};
  var h = function () { return App.ui.h.apply(null, arguments); };

  var TOPICS = [
    { id: 'como', title: 'Cómo funciona la app', body: [
      ['p', 'Cada día, «Hoy te toca» te arma un plan según tu tiempo: repaso, lección nueva, práctica, escritura a mano y una mini prueba. Los minutos son orientativos; puedes dejarlo a medias y seguir después.'],
      ['p', 'Los caracteres que aprendes vuelven en el repaso justo antes de que se te olviden. Un carácter queda «dominado» cuando lo aciertas en días distintos.'],
      ['p', 'Además del camino, en el Dōjō puedes practicar libremente el tema que quieras.'],
      ['p', 'Cada etapa del camino se abre cuando la anterior queda firme.']
    ] },
    { id: 'dojo', title: 'El Dōjō: práctica libre', body: [
      ['p', 'Un dōjō (道場) es el lugar donde se entrena. En la pestaña «Dōjō» eliges un tema (por ejemplo, los hiragana que se confunden) y lo practicas cuando quieras, aparte del camino.'],
      ['p', 'Los temas se abren a medida que avanzas en el camino. Cada uno tiene una ficha con lo clave (que puedes imprimir para tu cuaderno) y ejercicios variados: elegir, completar, encontrar el error, ordenar bloques, escuchar pares de palabras, escribir en el cuaderno…'],
      ['p', 'Eliges cuánto practicar: 10 ejercicios, 20, o «Libre» hasta que decidas parar. No hay reloj.'],
      ['p', 'Lo que haces en el Dōjō no cambia tu camino: no mueve tu repaso, no cambia lo dominado ni lo desbloqueado. Sí cuenta como día de estudio (y suma para las metas y sellos de días). Dentro de cada tema verás tus aciertos y cómo han cambiado.'],
      ['p', 'Si un tema te está costando, el Dōjō te lo sugerirá en «Temas para reforzar». Es solo una sugerencia.']
    ] },
    { id: 'instalar', title: 'Instalar la app', body: [
      ['h3', 'Android (Chrome)'],
      ['p', 'Abre la app en Chrome, toca el menú ⋮ y elige «Instalar aplicación» o «Agregar a la pantalla principal».'],
      ['h3', 'iPhone o iPad (Safari)'],
      ['p', 'Ábrela en Safari, toca el botón Compartir (el cuadrado con la flecha) y elige «Agregar a inicio».'],
      ['h3', 'Computador (Chrome o Edge)'],
      ['p', 'En la barra de direcciones aparece un ícono de instalar (una pantallita con una flecha). Tócalo y confirma.'],
      ['p', 'Una vez instalada, funciona sin internet.']
    ] },
    { id: 'audio', title: 'Audio: instalar la voz japonesa', body: [
      ['p', 'El audio usa la voz del propio dispositivo. Si no suena, probablemente falta la voz japonesa:'],
      ['h3', 'Android'],
      ['p', 'Ajustes → Sistema (o Administración general) → Idiomas → Salida de texto a voz → Motor de Google → ⚙ → Instalar datos de voz → Japonés. Si no la ves, instala o actualiza «Servicios de voz de Google» desde Play Store.'],
      ['h3', 'Windows'],
      ['p', 'Configuración → Hora e idioma → Voz → Agregar voces → Japonés. Luego reinicia el navegador.'],
      ['h3', 'macOS'],
      ['p', 'Configuración del Sistema → Accesibilidad → Contenido leído → Voz del sistema → Gestionar voces → Japonés (por ejemplo Kyoko).'],
      ['h3', 'iPhone o iPad'],
      ['p', 'Ajustes → Accesibilidad → Contenido leído → Voces → Japonés → descarga una voz (por ejemplo Kyoko).'],
      ['p', 'Después de instalarla, cierra y vuelve a abrir la app. Mientras tanto, todo funciona igual: los ejercicios de oír muestran el romaji en su lugar.']
    ] },
    { id: 'progreso', title: 'Pasar el progreso entre celular y computador', body: [
      ['p', 'Cada dispositivo guarda su propio progreso. Para pasarlo: en el que tiene lo más reciente, ve a Más → «Pasar el progreso» → Exportar. Envía el archivo al otro dispositivo y allí usa Importar. Antes de reemplazar nada, verás una comparación.'],
      ['p', 'Lo ideal es estudiar en un dispositivo y pasar el progreso cuando cambies al otro.']
    ] },
    { id: 'imprimir', title: 'Imprimir las hojas', body: [
      ['p', 'Ve a Practicar → «Imprimir hojas», elige los caracteres y toca «Imprimir o guardar como PDF». Para crear un PDF, elige «Guardar como PDF» como impresora.'],
      ['p', 'Al final de cada lección, el bloque «Para tu cuaderno» también se puede imprimir.']
    ] },
    { id: 'teclado', title: 'Escribir japonés con el teclado', body: [
      ['p', 'Escribe en romaji y se convierte solo: ka → か, kya → きゃ, tte → って, nn o n\' → ん, el guion (-) → ー.'],
      ['p', 'Para は, へ y を como partículas escribe ha, he y wo. Para ティ escribe thi; para ディ, dhi.'],
      ['p', 'Si una n queda sola al final, se convierte al comprobar la respuesta.']
    ] }
  ];

  function helpScreen(container, params) {
    var focus = params[0];
    var page = h('div', { class: 'pantalla ayuda' },
      App.ui.backLink('#/mas', 'Más'),
      h('h1', { tabindex: '-1' }, 'Ayuda'));
    TOPICS.forEach(function (t) {
      var d = h('details', { id: 'ayuda-' + t.id, open: focus === t.id ? true : null }, h('summary', null, t.title));
      t.body.forEach(function (b) { d.appendChild(h(b[0], null, b[1])); });
      page.appendChild(d);
    });
    App.ui.clear(container).appendChild(page);
    if (focus) {
      var el = document.getElementById('ayuda-' + focus);
      if (el) el.scrollIntoView();
    }
  }

  function creditsScreen(container) {
    var c = window.APP_CONFIG;
    var page = h('div', { class: 'pantalla creditos' },
      App.ui.backLink('#/mas', 'Más'),
      h('h1', { tabindex: '-1' }, 'Créditos y licencias'),
      h('p', null, h('strong', { lang: 'ja' }, c.name), ' (' + c.nameReading + ', «' + c.nameMeaning + '») · versión ' + c.version),
      h('h2', null, 'Orden de trazos: KanjiVG'),
      h('p', null, 'Los trazos y su orden vienen de KanjiVG, © Ulrich Apel y colaboradores, publicados con licencia Creative Commons Atribución-CompartirIgual 3.0 (CC BY-SA 3.0). Se usan sin cambios en el dibujo, convertidos a un archivo de datos. Los archivos originales y la licencia están en la carpeta assets/kanjivg del proyecto.'),
      h('p', null, h('a', { href: 'https://kanjivg.tagaini.net', rel: 'noopener', target: '_blank' }, 'kanjivg.tagaini.net')),
      h('h2', null, 'Fuente: Noto Sans JP'),
      h('p', null, 'Los caracteres japoneses se muestran con Noto Sans JP, de Google, con licencia SIL Open Font License 1.1. El texto completo de la licencia está en fonts/OFL.txt. Se incluye solo la parte de la fuente que usa la app.'),
      h('h2', null, 'Audio'),
      h('p', null, 'La pronunciación usa la voz japonesa instalada en tu dispositivo (síntesis de voz del navegador). No se incluyen grabaciones.'),
      h('h2', null, 'Contenido'),
      h('p', null, 'Las explicaciones, los trucos para recordar, los ejercicios y los sellos son originales de esta app.'));
    App.ui.clear(container).appendChild(page);
  }

  App.screens.ayuda = helpScreen;
  App.screens.creditos = creditsScreen;
})(window.App = window.App || {});
