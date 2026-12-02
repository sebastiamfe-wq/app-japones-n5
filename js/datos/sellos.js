/*
 * sellos.js — Los sellos de la libreta (logros).
 *
 * Inspirados en los hanko (sellos personales japoneses, de tinta roja) y en
 * los eki stamps (sellos de estación de tren, con dibujos y otros colores).
 *
 * Cada sello tiene:
 *   id        identificador
 *   title     nombre corto
 *   text      lo que va escrito dentro del sello (en japonés)
 *   reading   cómo se lee y qué significa, para mostrarlo en la libreta
 *   hint      cómo se consigue (en tono amable)
 *   style     'hanko' (redondo rojo), 'cuadrado' (rojo) o 'estacion' (con dibujo)
 *   motif     dibujo para los de estación: montana, torii, ola, sakura,
 *             farol, sol, camino, pincel, libro, tetera
 *   color     (opcional) color de tinta para los de estación
 *   when      condición: { type, ... } (la revisa js/logros.js)
 *     lesson    { id }        terminar esa lección
 *     module    { id }        dominar ese módulo
 *     days      { n }         n días de estudio en total (no seguidos)
 *     hours     { n }         n horas de estudio en total
 *     mastered  { n }         n caracteres dominados
 *     goals     { n }         n metas semanales cumplidas
 *     reviews   { n }         n sesiones de repaso terminadas
 *     paper     { n }         n caracteres practicados en papel
 *     plans     { n }         n días con la meta diaria cumplida (antes: planes
 *                             de "Hoy te toca" completos; el contador es el mismo)
 *     dojoSesiones   { n }    n entrenamientos terminados en el Dōjō
 *     dojoEjercicios { n }    n ejercicios respondidos en el Dōjō
 *     dojoTemas      { n }    n temas distintos entrenados en el Dōjō
 *     palabras          { n }  n palabras en el repaso (aprendiendo o dominadas)
 *     palabrasDominadas { n }  n palabras dominadas
 *     dialogos          { n }  n diálogos distintos terminados (juego de roles)
 *     shadowing         { n }  n grabaciones de shadowing
 *   group     (opcional) 'filas', 'dojo' o 'fase2': en qué sección de la libreta sale
 *
 * Los sellos de cada fila (あ, か, さ...) se crean solos al final del archivo.
 */
(function (App) {
  'use strict';
  App.data = App.data || {};

  var stamps = [
    { id: 'primer-paso', title: 'Primer paso', text: '一歩', reading: 'いっぽ · un paso',
      hint: 'Termina la lección sobre la escritura japonesa.', style: 'estacion', motif: 'camino', color: 'verde',
      when: { type: 'lesson', id: 'escritura-1' } },
    { id: 'primer-repaso', title: 'Primer repaso', text: '復習', reading: 'ふくしゅう · repaso',
      hint: 'Termina tu primera sesión de repaso.', style: 'cuadrado',
      when: { type: 'reviews', n: 1 } },
    { id: 'cuaderno', title: 'Mano y cuaderno', text: '書', reading: 'かく · escribir',
      hint: 'Practica tu primer carácter escribiendo en papel.', style: 'estacion', motif: 'pincel', color: 'indigo',
      when: { type: 'paper', n: 1 } },
    { id: 'plan-completo', title: 'Un día completo', text: '今日', reading: 'きょう · hoy',
      hint: 'Llega un día a tu meta diaria (la eliges en Ajustes).', style: 'hanko',
      when: { type: 'plans', n: 1 } },
    { id: 'diez-dias-meta', title: 'Diez días con tu meta', text: '十日', reading: 'とおか · diez días',
      hint: 'Llega a tu meta diaria 10 días, cuando sea y a tu ritmo.', style: 'estacion', motif: 'tetera', color: 'ciruela',
      when: { type: 'plans', n: 10 } },
    { id: 'primera-meta', title: 'Meta cumplida', text: '目標', reading: 'もくひょう · meta',
      hint: 'Cumple tu primera meta semanal.', style: 'estacion', motif: 'sol', color: 'rojo',
      when: { type: 'goals', n: 1 } },
    { id: 'cinco-metas', title: 'Cinco metas', text: '五', reading: 'ご · cinco',
      hint: 'Cumple cinco metas semanales.', style: 'hanko',
      when: { type: 'goals', n: 5 } },
    { id: 'semana', title: 'Tu primera semana', text: '七日', reading: 'なのか · siete días',
      hint: 'Estudia 7 días en total (no importa si no son seguidos).', style: 'estacion', motif: 'sakura', color: 'ciruela',
      when: { type: 'days', n: 7 } },
    { id: 'treinta-dias', title: 'Treinta días', text: '三十日', reading: 'さんじゅうにち · treinta días',
      hint: 'Estudia 30 días en total, a tu ritmo.', style: 'estacion', motif: 'farol', color: 'rojo',
      when: { type: 'days', n: 30 } },
    { id: 'cien-dias', title: 'Cien días', text: '百日', reading: 'ひゃくにち · cien días',
      hint: 'Estudia 100 días en total, a tu ritmo.', style: 'estacion', motif: 'montana', color: 'indigo',
      when: { type: 'days', n: 100 } },
    { id: 'diez-horas', title: 'Diez horas', text: '十時間', reading: 'じゅうじかん · diez horas',
      hint: 'Suma 10 horas de estudio.', style: 'estacion', motif: 'tetera', color: 'verde',
      when: { type: 'hours', n: 10 } },
    { id: 'cincuenta-horas', title: 'Cincuenta horas', text: '五十時間', reading: 'ごじゅうじかん · cincuenta horas',
      hint: 'Suma 50 horas de estudio.', style: 'cuadrado',
      when: { type: 'hours', n: 50 } },
    { id: 'cincuenta-kana', title: 'Cincuenta caracteres', text: '五十', reading: 'ごじゅう · cincuenta',
      hint: 'Domina 50 caracteres (acertándolos en días distintos).', style: 'hanko',
      when: { type: 'mastered', n: 50 } },
    { id: 'hira-tenten', title: 'Tenten y maru', text: 'が', reading: 'ga · tenten y maru',
      hint: 'Termina las lecciones de tenten y maru del hiragana.', style: 'hanko',
      when: { type: 'lesson', id: 'hira-maru' } },
    { id: 'hira-combi', title: 'Combinaciones', text: 'きゃ', reading: 'kya · combinaciones',
      hint: 'Termina las combinaciones del hiragana.', style: 'hanko',
      when: { type: 'lesson', id: 'hira-combi-2' } },
    { id: 'hira-sokuon', title: 'Pausas y alargues', text: 'っ', reading: 'tsu pequeña y vocales largas',
      hint: 'Termina la lección de la っ y las vocales largas.', style: 'hanko',
      when: { type: 'lesson', id: 'hira-sokuon' } },
    { id: 'hira-particulas', title: 'Partículas', text: 'を', reading: 'o · partículas',
      hint: 'Termina la lección de は, へ y を.', style: 'hanko',
      when: { type: 'lesson', id: 'hira-particulas' } },
    { id: 'primeras-palabras', title: 'Primeras palabras', text: '読む', reading: 'よむ · leer',
      hint: 'Lee tus primeras palabras en hiragana.', style: 'estacion', motif: 'libro', color: 'verde',
      when: { type: 'lesson', id: 'hira-palabras' } },
    { id: 'hiragana', title: 'Hiragana dominado', text: 'ひらがな', reading: 'hiragana',
      hint: 'Domina el hiragana: termina sus lecciones y asienta sus caracteres con el repaso.', style: 'estacion', motif: 'montana', color: 'rojo',
      when: { type: 'module', id: 'hiragana' } },
    { id: 'kata-combi', title: 'Combinaciones en katakana', text: 'キャ', reading: 'kya · combinaciones',
      hint: 'Termina las combinaciones del katakana.', style: 'hanko',
      when: { type: 'lesson', id: 'kata-combi-2' } },
    { id: 'kata-extranjeros', title: 'Sonidos del mundo', text: 'ファ', reading: 'fa · sonidos extranjeros',
      hint: 'Termina la lección de sonidos de otros idiomas.', style: 'hanko',
      when: { type: 'lesson', id: 'kata-extranjeros' } },
    { id: 'mundo', title: 'Palabras del mundo', text: '世界', reading: 'せかい · el mundo',
      hint: 'Lee países y ciudades en katakana.', style: 'estacion', motif: 'sol', color: 'indigo',
      when: { type: 'lesson', id: 'kata-palabras' } },
    { id: 'katakana', title: 'Katakana dominado', text: 'カタカナ', reading: 'katakana',
      hint: 'Domina el katakana: termina sus lecciones y asienta sus caracteres con el repaso.', style: 'estacion', motif: 'torii', color: 'rojo',
      when: { type: 'module', id: 'katakana' } },
    { id: 'pronunciacion', title: 'Buen oído', text: '発音', reading: 'はつおん · pronunciación',
      hint: 'Termina el módulo de pronunciación.', style: 'estacion', motif: 'ola', color: 'indigo',
      when: { type: 'module', id: 'pronunciacion' } }
  ];

  // Un sello por cada fila de hiragana y de katakana
  var rows = [['a', 'あ', 'ア'], ['ka', 'か', 'カ'], ['sa', 'さ', 'サ'], ['ta', 'た', 'タ'], ['na', 'な', 'ナ'],
    ['ha', 'は', 'ハ'], ['ma', 'ま', 'マ'], ['ya', 'や', 'ヤ'], ['ra', 'ら', 'ラ'], ['wa', 'わ', 'ワ']];
  var rowStamps = [];
  rows.forEach(function (r) {
    rowStamps.push({ id: 'fila-hira-' + r[0], title: 'Fila ' + r[1], text: r[1], reading: 'hiragana · fila ' + r[0],
      hint: 'Termina la lección de la fila ' + r[1] + '.', style: 'hanko', group: 'filas',
      when: { type: 'lesson', id: 'hira-' + r[0] } });
  });
  rows.forEach(function (r) {
    rowStamps.push({ id: 'fila-kata-' + r[0], title: 'Fila ' + r[2], text: r[2], reading: 'katakana · fila ' + r[0],
      hint: 'Termina la lección de la fila ' + r[2] + '.', style: 'cuadrado', group: 'filas',
      when: { type: 'lesson', id: 'kata-' + r[0] } });
  });

  // Sellos del Dōjō (práctica libre): solo suman, nunca se pierden
  var dojoStamps = [
    { id: 'dojo-primero', title: 'Primer entrenamiento', text: '稽古', reading: 'けいこ · entrenamiento',
      hint: 'Termina tu primer entrenamiento en el Dōjō.', style: 'estacion', motif: 'torii', color: 'indigo', group: 'dojo',
      when: { type: 'dojoSesiones', n: 1 } },
    { id: 'dojo-cien', title: '100 ejercicios en el Dōjō', text: '百', reading: 'ひゃく · cien',
      hint: 'Responde 100 ejercicios en el Dōjō, poco a poco y a tu ritmo.', style: 'hanko', group: 'dojo',
      when: { type: 'dojoEjercicios', n: 100 } },
    { id: 'dojo-temas', title: 'Cinco temas entrenados', text: '道場', reading: 'どうじょう · dōjō',
      hint: 'Entrena cinco temas distintos del Dōjō.', style: 'cuadrado', group: 'dojo',
      when: { type: 'dojoTemas', n: 5 } }
  ];

  // Sellos de la Fase 2 (vocabulario, gramática y comunicación)
  var phase2Stamps = [
    { id: 'primera-palabra', title: 'Primera palabra', text: '言葉', reading: 'ことば · palabra',
      hint: 'Elige tu primera palabra para aprender.', style: 'estacion', motif: 'libro', color: 'verde', group: 'fase2',
      when: { type: 'palabras', n: 1 } },
    { id: 'cincuenta-palabras', title: '50 palabras', text: '五十', reading: 'ごじゅう · cincuenta',
      hint: 'Ten 50 palabras en tu repaso, poco a poco.', style: 'hanko', group: 'fase2',
      when: { type: 'palabras', n: 50 } },
    { id: 'cien-palabras', title: '100 palabras', text: '百語', reading: 'ひゃくご · cien palabras',
      hint: 'Ten 100 palabras en tu repaso.', style: 'cuadrado', group: 'fase2',
      when: { type: 'palabras', n: 100 } },
    { id: 'diez-palabras-dominadas', title: 'Diez palabras dominadas', text: '覚', reading: 'おぼえる · recordar',
      hint: 'Domina 10 palabras (acertándolas en días distintos).', style: 'estacion', motif: 'sakura', color: 'ciruela', group: 'fase2',
      when: { type: 'palabrasDominadas', n: 10 } },
    { id: 'primera-gramatica', title: 'Primera gramática', text: '文法', reading: 'ぶんぽう · gramática',
      hint: 'Termina tu primera lección de gramática.', style: 'estacion', motif: 'pincel', color: 'indigo', group: 'fase2',
      when: { type: 'lesson', id: 'gram-desu' } },
    { id: 'gramatica-lote-1', title: 'Las bases de la gramática', text: '基本', reading: 'きほん · lo básico',
      hint: 'Termina las seis primeras lecciones de gramática.', style: 'hanko', group: 'fase2',
      when: { type: 'lesson', id: 'gram-jikan' } },
    { id: 'primer-dialogo', title: 'Primer diálogo', text: '会話', reading: 'かいわ · conversación',
      hint: 'Termina el juego de roles de un diálogo.', style: 'estacion', motif: 'tetera', color: 'rojo', group: 'fase2',
      when: { type: 'dialogos', n: 1 } },
    { id: 'dos-dialogos', title: 'Dos conversaciones', text: '話', reading: 'はなす · hablar',
      hint: 'Termina dos diálogos distintos.', style: 'cuadrado', group: 'fase2',
      when: { type: 'dialogos', n: 2 } },
    { id: 'primer-shadowing', title: 'Primer shadowing', text: '声', reading: 'こえ · voz',
      hint: 'Grábate repitiendo una frase (shadowing).', style: 'estacion', motif: 'ola', color: 'indigo', group: 'fase2',
      when: { type: 'shadowing', n: 1 } },
    { id: 'veinte-shadowing', title: 'Veinte grabaciones', text: '発声', reading: 'はっせい · dar voz',
      hint: 'Haz 20 grabaciones de shadowing, cuando quieras.', style: 'hanko', group: 'fase2',
      when: { type: 'shadowing', n: 20 } }
  ];

  App.data.stamps = stamps.concat(rowStamps, dojoStamps, phase2Stamps);
})(window.App = window.App || {});
