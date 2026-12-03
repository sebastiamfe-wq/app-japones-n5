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
      ['p', 'La app tiene cuatro secciones: Camino, Dōjō, Libreta y Más. Abre siempre en el Camino.'],
      ['p', 'En el Camino están las lecciones en orden. Cada etapa se abre cuando la anterior queda firme.'],
      ['p', 'En Hiragana y Katakana, al terminar las lecciones, el siguiente módulo se abre cuando dominas casi todos sus caracteres (el 90 %). Eso toma unos días, porque un carácter se domina acertándolo en días distintos. Mientras tanto, el Camino te dice cuántos llevas, desde qué día se puede abrir lo siguiente y tiene un botón «Repasar…» con los caracteres que tocan: puedes usarlo las veces que quieras.'],
      ['p', 'Al terminar Pronunciación se abren Vocabulario y Gramática. El vocabulario es libre (tú eliges); la gramática va en orden.'],
      ['p', 'Para practicar, vuelve a la lección que quieras y toca «Practicar» (aparece en las lecciones que ya hiciste o empezaste). Ahí están los ejercicios de esa lección, la escritura a mano, una mini prueba y, cuando ya puedes leerlas, palabras y dictado. Todo eso cuenta para tu repaso.'],
      ['p', 'En el Hiragana y el Katakana también hay una «Práctica variada» de todo el módulo, que empieza por lo que más te cuesta.'],
      ['p', 'Al terminar una lección también puedes hacer, si quieres, la escritura a mano y la mini prueba.'],
      ['p', 'Además, en el Dōjō puedes entrenar libremente el tema que quieras.'],
      ['p', 'La Libreta guarda tus sellos, tus estadísticas y el avance de tus metas (la del día y la de la semana).']
    ] },
    { id: 'repaso', title: 'El repaso: para no olvidar', body: [
      ['p', 'Lo que aprendes vuelve justo antes de que se te olvide. Un carácter queda «dominado» cuando lo aciertas en días distintos.'],
      ['p', 'Las palabras que eliges aprender y las lecciones de gramática también entran al repaso. Una palabra queda «dominada» igual que un carácter: cuando la aciertas en días distintos.'],
      ['p', 'Cuando hay cosas listas para repasar (caracteres, palabras o gramática), arriba del Camino aparece una tarjeta pequeña con el botón «Repasar». Una tanda es suficiente; lo que quede vuelve otro día.'],
      ['p', 'Si prefieres no verla, quítala en Más → Ajustes («Mostrar en el Camino cuándo hay cosas para repasar»). Lo que practiques sigue contando para el repaso.']
    ] },
    { id: 'copias', title: 'Tu progreso: copias y cómo no perderlo', body: [
      ['p', 'Tu progreso se guarda en este dispositivo, dentro del navegador (o de la app instalada). No se sube a internet.'],
      ['h3', 'Importante'],
      ['p', 'Si desinstalas la app, o borras los datos del navegador (o «borrar datos» / «borrar almacenamiento» de Chrome en Ajustes del celular), tu progreso se borra para siempre, salvo que lo hayas exportado a un archivo antes.'],
      ['p', 'Por eso, de vez en cuando, ve a Más → «Pasar el progreso a otro dispositivo» → «Exportar progreso» y guarda el archivo en un lugar seguro (por ejemplo en Drive o enviándotelo por correo). Una vez al mes la app te lo recuerda; puedes tocar «Ahora no».'],
      ['h3', 'Copias automáticas'],
      ['p', 'Además, la app guarda sola una copia de tu progreso cada día que la abres (se conservan las 7 más recientes) y antes de cambios importantes, como importar un archivo. Las ves en Más → «Copias de seguridad», con su fecha y un resumen, y puedes volver a cualquiera con «Restaurar» (antes se guarda lo que tienes ahora, así que se puede deshacer).'],
      ['p', 'Ojo: esas copias viven en el mismo navegador, así que también se borran si desinstalas la app o borras sus datos. La única copia que sobrevive a eso es el archivo exportado.'],
      ['p', 'Si algo raro pasa con tu progreso, no lo borres ni desinstales la app: pide ayuda primero. Casi siempre se puede recuperar.']
    ] },
    { id: 'meta', title: 'La meta diaria', body: [
      ['p', 'Es una preferencia: en Más → Ajustes → «Mi meta diaria» eliges los minutos o «Sin meta diaria».'],
      ['p', 'Su avance solo se ve en la Libreta. El día que llegas a ella aparece un mensaje corto y suma para los sellos. Si un día no llegas, no pasa nada.'],
      ['p', 'El tiempo se cuenta mientras usas la app (no si la dejas abierta sin tocarla).']
    ] },
    { id: 'vocabulario', title: 'Vocabulario: las palabras por situaciones', body: [
      ['p', 'En el Camino → Vocabulario están las situaciones de la vida real: presentarse, la familia, los números y el dinero, la hora… Entra a la que quieras.'],
      ['p', 'Cada situación tiene temas. En cada tema ves las palabras con su lectura, su audio, su significado y una frase de ejemplo (toca una palabra para verla).'],
      ['p', 'Tú eliges qué aprender: «Aprender esta palabra», o «Aprender todas las de este tema». Las que eliges entran a tu repaso. Nada es obligatorio.'],
      ['p', 'Cada palabra dice si es nueva, si la estás aprendiendo o si ya la dominas. Con «Practicar este tema» la repasas de japonés a español, de español a japonés (escribiendo en romaji), de oído o dentro de una frase.'],
      ['p', 'Si quieres un ritmo, en Más → Ajustes elige «Palabras nuevas por día». Es opcional y su avance solo se ve en la Libreta.'],
      ['p', 'Cada situación tiene también «Frases útiles», que se dicen tal cual, con una explicación de cuándo usarlas, y sus diálogos.']
    ] },
    { id: 'furigana', title: 'Los kanji y la furigana', body: [
      ['p', 'Las palabras se muestran como se escriben en Japón, con kanji, y con su lectura encima en pequeño (eso se llama furigana). No hace falta estudiar los kanji ahora.'],
      ['p', 'En Más → Ajustes → «Lectura encima de los kanji» eliges: siempre, solo en las palabras que todavía no dominas, o nunca.']
    ] },
    { id: 'gramatica', title: 'Gramática', body: [
      ['p', 'Las lecciones de gramática van en orden y empiezan por la forma cortés (です), la que usarías en el trabajo.'],
      ['p', 'Si una lección usa palabras que todavía no viste, te las presenta primero. Después vienen la explicación corta, la estructura con colores, ejemplos con audio, los errores típicos de quien habla español y el bloque «Para tu cuaderno».'],
      ['p', 'Al terminar, la lección entra a tu repaso y puedes volver con «Practicar». También se abre su tema en el Dōjō.']
    ] },
    { id: 'dialogos', title: 'Diálogos y juego de roles', body: [
      ['p', 'Los diálogos están dentro de cada situación del vocabulario y se abren cuando terminas las lecciones de gramática que usan.'],
      ['p', '«Escuchar»: todo el diálogo con audio; la traducción, si la quieres ver.'],
      ['p', '«Juego de roles»: la app hace de la otra persona. Cuando te toca, eliges la respuesta (si no encaja, te explica por qué) o la dices en voz alta y comparas con la respuesta.']
    ] },
    { id: 'shadowing', title: 'Shadowing: grabarte y comparar', body: [
      ['p', 'En las frases útiles, los ejemplos y los diálogos hay un botón «Shadowing»: escuchas la frase, te grabas repitiéndola y luego oyes tu grabación seguida del audio original. Puedes repetirlo las veces que quieras.'],
      ['p', 'Tu grabación no se sube a ningún lado ni se guarda: vive solo en esa pantalla y se borra al salir.'],
      ['p', 'La primera vez, el navegador pide permiso para usar el micrófono. Si dijiste que no y quieres activarlo: toca el candado junto a la dirección → Permisos → Micrófono → Permitir. Con la app instalada en Android: Ajustes del celular → Aplicaciones → Chrome → Permisos → Micrófono.'],
      ['p', 'Si el dispositivo no tiene micrófono, todo lo demás funciona igual.']
    ] },
    { id: 'dojo', title: 'El Dōjō: práctica libre', body: [
      ['p', 'Un dōjō (道場) es el lugar donde se entrena. En la pestaña «Dōjō» eliges un tema (por ejemplo, los hiragana que se confunden) y lo practicas cuando quieras, aparte del camino.'],
      ['p', 'Los temas se abren a medida que avanzas en el camino. Cada uno tiene una ficha con lo clave (que puedes imprimir para tu cuaderno) y ejercicios variados: elegir, completar, encontrar el error, ordenar bloques, escuchar pares de palabras, escribir en el cuaderno…'],
      ['p', 'Los temas de partículas y gramática (は, の, も, か, から/まで) se abren con su lección de gramática y solo usan palabras que ya estás aprendiendo.'],
      ['p', 'Eliges cuánto practicar: 10 ejercicios, 20, o «Libre» hasta que decidas parar. No hay reloj.'],
      ['p', 'Lo que haces en el Dōjō no cambia tu camino: no mueve tu repaso, no cambia lo dominado ni lo desbloqueado. Sí cuenta como día de estudio (y suma para las metas y sellos de días). Dentro de cada tema verás tus aciertos y cómo han cambiado.'],
      ['p', 'Si un tema te está costando, el Dōjō te lo sugerirá en «Temas para reforzar». Es solo una sugerencia.']
    ] },
    { id: 'instalar', title: 'Instalar la app', body: [
      ['p', 'Instalada, la app abre en su propia ventana, aparece junto a tus otras aplicaciones y funciona sin internet. Tu progreso sigue siendo el mismo.'],
      ['h3', '«Instalar aplicación» no es lo mismo que «Agregar a la pantalla principal»'],
      ['ul', [
        '«Instalar aplicación» (o el botón «Instalar la app» en Más) la instala de verdad: aparece en el cajón de aplicaciones y en la pantalla de inicio.',
        '«Agregar a la pantalla principal» solo crea un acceso directo, como un marcador: queda en la pantalla de inicio, pero NO aparece en el cajón de aplicaciones y es fácil perderlo.'
      ]],
      ['h3', 'Android con Chrome (lo recomendado)'],
      ['ul', [
        'Abre la app en Chrome, escribiendo la dirección o desde un marcador (no desde el navegador interno de WhatsApp, Instagram o Gmail: ahí no se puede instalar).',
        'Ve a Más y toca «Instalar la app». Si no aparece el botón, toca el menú ⋮ de Chrome y elige «Instalar aplicación» (no «Agregar a la pantalla principal»).',
        'Confirma con «Instalar» y espera unos segundos: Chrome avisa cuando está lista.',
        'Si antes habías creado un acceso directo, bórralo (mantenlo presionado → Quitar) para no tener dos íconos.'
      ]],
      ['h3', 'Si Chrome solo ofrece «Agregar a la pantalla principal»'],
      ['ul', [
        'Actualiza Chrome y «Servicios de Google Play» desde Play Store, cierra Chrome y vuelve a abrir la app.',
        'Recarga la página una vez y espera a que termine de cargar: Chrome necesita verla completa antes de ofrecer la instalación.',
        'En celulares sin servicios de Google (por ejemplo algunos Huawei) solo se puede crear el acceso directo.'
      ]],
      ['h3', 'Xiaomi, Redmi y POCO'],
      ['ul', [
        'Si no aparece ningún ícono: Ajustes → Aplicaciones → Administrar aplicaciones → Chrome → Otros permisos (o Permisos) → «Accesos directos de pantalla de inicio» → Permitir. Luego instálala otra vez.',
        'Algunos Xiaomi no tienen cajón de aplicaciones: todo va en la pantalla de inicio. Si quieres el cajón: Ajustes → Pantalla de inicio → «Pantalla de inicio» → «Con cajón de aplicaciones».'
      ]],
      ['h3', 'Samsung'],
      ['ul', [
        'Con Chrome funciona como arriba. Si la app no aparece en la pantalla de inicio, en los ajustes de la pantalla de inicio activa «Añadir nuevas aplicaciones a la pantalla de inicio»; en el cajón aparece igual.',
        'Con Samsung Internet: menú ≡ → «Añadir página a» → «Pantalla de inicio». Si Samsung Internet ofrece «Instalar», úsalo; si no, es mejor instalarla con Chrome.'
      ]],
      ['h3', 'Otros navegadores en Android'],
      ['ul', [
        'Edge: menú ⋯ → «Agregar al teléfono» → Instalar.',
        'Firefox, Opera y otros suelen crear solo un acceso directo. Para tenerla en el cajón, usa Chrome o Edge.',
        'Si tu celular pide permiso para «crear accesos directos» o «añadir a la pantalla de inicio», acéptalo.'
      ]],
      ['h3', 'iPhone o iPad (Safari)'],
      ['p', 'Ábrela en Safari, toca el botón Compartir (el cuadrado con la flecha) y elige «Agregar a inicio». En iPhone no hay cajón: queda en la pantalla de inicio y en la Biblioteca de apps. Ojo: en iPhone la app instalada guarda su progreso aparte del de Safari; si ya estudiaste en Safari, pásalo con Más → «Pasar el progreso».'],
      ['h3', 'Computador (Chrome o Edge)'],
      ['p', 'Toca «Instalar la app» en Más, o el ícono de instalar en la barra de direcciones (una pantallita con una flecha), y confirma.']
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
      ['p', 'Ve a Más → «Hojas para imprimir», elige los caracteres y toca «Imprimir o guardar como PDF». Para crear un PDF, elige «Guardar como PDF» como impresora.'],
      ['p', 'Desde «Practicar» de una lección, «Imprimir una hoja con estos caracteres» abre la hoja con los caracteres de esa lección ya elegidos.'],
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
      t.body.forEach(function (b) {
        // ['ul', [textos]] es una lista; lo demás, una etiqueta con texto
        if (b[0] === 'ul') d.appendChild(h('ul', null, b[1].map(function (item) { return h('li', null, item); })));
        else d.appendChild(h(b[0], null, b[1]));
      });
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
      h('h2', null, 'Vocabulario: JMdict y la lista N5'),
      h('p', null, 'Las lecturas y los tipos de las palabras se comprobaron con JMdict, del Electronic Dictionary Research and Development Group (EDRDG), con licencia Creative Commons Atribución-CompartirIgual 4.0 (CC BY-SA 4.0).'),
      h('p', null, h('a', { href: 'https://www.edrdg.org/edrdg/licence.html', rel: 'noopener', target: '_blank' }, 'edrdg.org')),
      h('p', null, 'Qué palabras son de N5 se tomó como referencia de las listas JLPT de Jonathan Waller (tanos.co.uk), con licencia Creative Commons Atribución (CC BY). No existe una lista oficial.'),
      h('p', null, h('a', { href: 'https://www.tanos.co.uk/jlpt/', rel: 'noopener', target: '_blank' }, 'tanos.co.uk/jlpt')),
      h('h2', null, 'Contenido'),
      h('p', null, 'Las explicaciones, los significados en español, las frases de ejemplo, los diálogos, los trucos para recordar, los ejercicios y los sellos son originales de esta app.'));
    App.ui.clear(container).appendChild(page);
  }

  App.screens.ayuda = helpScreen;
  App.screens.creditos = creditsScreen;
})(window.App = window.App || {});
