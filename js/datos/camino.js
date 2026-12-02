/*
 * camino.js — El mapa del camino a N5: los módulos y en qué orden van.
 *
 * Cada módulo tiene:
 *   id          identificador (sin espacios)
 *   title / jp  nombre en español y en japonés
 *   summary     una frase que explica qué se aprende
 *   lessons     lista de identificadores de lecciones (en lecciones-*.js)
 *   requires    módulo que hay que dominar antes (null = abierto desde el inicio)
 *   mastery     cómo se decide que está dominado:
 *                 'lessons'          → basta con terminar todas las lecciones
 *                 { script, ratio }  → terminar las lecciones y dominar ese
 *                                      porcentaje de los kana del sistema
 *                 'never'            → nunca queda «dominado» (Vocabulario)
 *   kind        (opcional) 'situaciones': en vez de lecciones muestra las
 *               situaciones del vocabulario
 *   soon        true = módulo de una fase futura ("Próximamente")
 *
 * Para fases futuras: quita "soon: true" del módulo y añade sus lecciones.
 */
(function (App) {
  'use strict';
  App.data = App.data || {};

  App.data.modules = [
    { id: 'escritura', title: 'Escritura japonesa', jp: '文字',
      summary: 'Los tres sistemas de escritura y cómo se combinan.',
      lessons: ['escritura-1'], requires: null, mastery: 'lessons' },

    { id: 'hiragana', title: 'Hiragana', jp: 'ひらがな',
      summary: 'Los 46 caracteres básicos, sus variantes y tus primeras palabras.',
      lessons: ['hira-a', 'hira-ka', 'hira-sa', 'hira-ta', 'hira-na', 'hira-ha', 'hira-ma',
        'hira-ya', 'hira-ra', 'hira-wa', 'hira-parecidos', 'hira-tenten', 'hira-maru',
        'hira-combi-1', 'hira-combi-2', 'hira-sokuon', 'hira-particulas', 'hira-palabras'],
      requires: 'escritura', mastery: { script: 'hiragana', ratio: 0.9 } },

    { id: 'katakana', title: 'Katakana', jp: 'カタカナ',
      summary: 'El sistema de las palabras extranjeras, los nombres y los países.',
      lessons: ['kata-intro', 'kata-a', 'kata-ka', 'kata-sa', 'kata-ta', 'kata-na', 'kata-ha',
        'kata-ma', 'kata-ya', 'kata-ra', 'kata-wa', 'kata-parecidos', 'kata-tenten', 'kata-maru',
        'kata-combi-1', 'kata-combi-2', 'kata-largas', 'kata-extranjeros', 'kata-palabras'],
      requires: 'hiragana', mastery: { script: 'katakana', ratio: 0.9 } },

    { id: 'pronunciacion', title: 'Pronunciación', jp: '発音',
      summary: 'Cómo suena el japonés, pensado para quien habla español.',
      lessons: ['pron-vocales', 'pron-u-muda', 'pron-largas', 'pron-tsu-n', 'pron-r',
        'pron-acento', 'pron-errores'],
      requires: 'katakana', mastery: 'lessons' },

    // ----- Fase 2: se abren al terminar Pronunciación -----
    // Vocabulario no tiene lecciones en orden: son situaciones libres
    // (kind: 'situaciones', ver js/datos/n5-situaciones.js). Nunca queda
    // «dominado»: se puede volver siempre.
    { id: 'vocabulario', title: 'Vocabulario', jp: '語彙', kind: 'situaciones',
      summary: 'Las palabras del N5 por situaciones reales. Tú eliges cuáles aprender.',
      lessons: [], requires: 'pronunciacion', mastery: 'never' },
    // Gramática: lecciones en orden (js/datos/n5-gramatica.js)
    { id: 'gramatica', title: 'Gramática', jp: '文法',
      summary: 'Las estructuras del N5, en orden, empezando por la forma cortés.',
      lessons: ['gram-desu', 'gram-no', 'gram-mo', 'gram-kosoado', 'gram-numeros', 'gram-jikan'],
      requires: 'pronunciacion', mastery: 'lessons' },

    // ----- Fases futuras: se muestran, pero todavía sin contenido -----
    { id: 'kanji', title: 'Kanji', jp: '漢字', soon: true,
      summary: 'Los kanji del N5: significado, lecturas y trazos.' },
    { id: 'lectura', title: 'Lectura y escucha', jp: '読解・聴解', soon: true,
      summary: 'Textos y audios cortos para entender de verdad.' },
    { id: 'simulacros', title: 'Simulacros JLPT', jp: '模擬試験', soon: true,
      summary: 'Pruebas con el formato del examen, a tu ritmo.' }
  ];
})(window.App = window.App || {});
