/*
 * lecciones-escritura.js — Módulo 0: cómo funciona la escritura japonesa.
 *
 * FORMATO DE UNA LECCIÓN DE TEXTO (kind: 'texto'):
 *   title, subtitle
 *   sections: lista de secciones. Cada sección puede tener:
 *     heading      título de la sección
 *     paragraphs   párrafos. Se puede usar **negrita** con dos asteriscos.
 *     examples     palabras con audio: { word, meaning, romaji?, speak? }
 *     pairs        parejas para comparar: { a: {word, meaning}, b: {...}, note }
 *     sentence     una frase desarmada en partes (ver la lección escritura-1)
 *     after        párrafos que van después de los ejemplos o de la frase
 *   quiz: preguntas de repaso { q, options, answer (índice desde 0), explain }
 *   notebook: líneas del bloque "Para tu cuaderno"
 */
(function (App) {
  'use strict';
  App.data = App.data || {};
  App.data.lessons = App.data.lessons || {};

  App.data.lessons['escritura-1'] = {
    module: 'escritura',
    kind: 'texto',
    title: 'Cómo funciona la escritura japonesa',
    subtitle: 'Tres sistemas, una sola frase',
    sections: [
      {
        heading: 'Tres sistemas que trabajan juntos',
        paragraphs: [
          'El japonés no tiene un solo alfabeto: se escribe mezclando **tres sistemas** en la misma frase. Al principio suena a mucho, pero cada uno tiene un trabajo claro.',
          '**Hiragana** y **katakana** se llaman «kana». Cada carácter representa un sonido (casi siempre una sílaba, como «ka» o «mi»). Cada uno tiene 46 caracteres básicos; con ellos y unas pocas marcas extra (que verás después) puedes escribir cualquier palabra japonesa.',
          'Los **kanji** son otra cosa: cada uno representa una idea o una palabra (por ejemplo «montaña» o «persona»). Llegaron de China hace muchos siglos. Hay miles, pero para el N5 se necesitan alrededor de cien, y los verás en una fase futura.'
        ]
      },
      {
        heading: 'Hiragana: la base de todo',
        paragraphs: [
          'Es el primer sistema que se aprende y el más usado. Sirve para las palabras japonesas, para las partículas (palabritas que unen la frase) y para las terminaciones de los verbos.',
          'Sus formas son redondeadas y suaves. Los libros para niños pequeños están escritos solo en hiragana.'
        ],
        examples: [
          { word: 'ねこ', meaning: 'gato' },
          { word: 'さくら', meaning: 'flor de cerezo' }
        ]
      },
      {
        heading: 'Katakana: las palabras que vienen de afuera',
        paragraphs: [
          'Tiene los mismos sonidos que el hiragana, pero con formas rectas y angulosas. Se usa sobre todo para palabras de otros idiomas, nombres de personas y países extranjeros, y para dar énfasis (algo así como nuestra letra cursiva).',
          'Tu nombre y el nombre de tu país, en Japón, se escriben en katakana.'
        ],
        examples: [
          { word: 'コーヒー', meaning: 'café' },
          { word: 'コロンビア', meaning: 'Colombia' }
        ]
      },
      {
        heading: 'Kanji: ideas en un solo carácter',
        paragraphs: [
          'Un kanji puede ser una palabra completa o parte de una. Ayudan a leer rápido y a distinguir palabras que suenan igual. Por eso, aunque todo se podría escribir en kana, los japoneses usan kanji todo el tiempo.'
        ],
        examples: [
          { word: '山', romaji: 'yama', meaning: 'montaña (se lee やま)', speak: '山' },
          { word: '日本', romaji: 'Nihon', meaning: 'Japón (se lee にほん)', speak: '日本' }
        ]
      },
      {
        heading: 'Así se ven juntos en una frase',
        paragraphs: [
          'Mira esta frase, que significa «Soy colombiana». Toca cada parte para ver qué es. Cada sistema hace su trabajo:'
        ],
        sentence: {
          speak: '私はコロンビア人です。',
          romaji: 'Watashi wa Koronbia-jin desu.',
          translation: 'Soy colombiana.',
          parts: [
            { text: '私', script: 'kanji', reading: 'わたし', meaning: 'yo' },
            { text: 'は', script: 'hiragana', reading: 'は (se lee «wa»)', meaning: 'partícula que marca el tema («en cuanto a mí…»). Se escribe は pero se lee «wa».' },
            { text: 'コロンビア', script: 'katakana', reading: 'コロンビア', meaning: 'Colombia: nombre extranjero, por eso va en katakana' },
            { text: '人', script: 'kanji', reading: 'じん', meaning: 'persona (aquí: «de nacionalidad…»)' },
            { text: 'です', script: 'hiragana', reading: 'です', meaning: '«soy», «es». Suena casi como «des».' }
          ]
        },
        after: [
          'Fíjate también en que el japonés **no deja espacios** entre palabras. Los distintos sistemas ayudan a ver dónde empieza y dónde termina cada parte.'
        ]
      },
      {
        heading: 'El romaji es solo una ayuda temporal',
        paragraphs: [
          'El **romaji** es el japonés escrito con nuestras letras (como «watashi»). Al principio es muy útil para saber cómo suena cada carácter, por eso la app lo muestra.',
          'Pero en Japón casi no se usa: los letreros, los libros, los documentos del trabajo y el examen JLPT están en kana y kanji. Además, el romaji puede engañarte con la pronunciación: «ha» no se lee «a» como en español, sino «ja» suave.',
          'Por eso la app te irá proponiendo ocultarlo poco a poco, a medida que domines los kana. Sin prisa: tú decides cuándo.'
        ]
      }
    ],
    quiz: [
      { q: '¿Con qué sistema se escribe コロンビア?', options: ['Hiragana', 'Katakana', 'Kanji'], answer: 1,
        explain: 'Es un nombre de país extranjero, así que va en katakana, con sus formas rectas.' },
      { q: '¿Cuál es el sistema base, el que se aprende primero?', options: ['Hiragana', 'Katakana', 'Romaji'], answer: 0,
        explain: 'El hiragana es la base: palabras japonesas, partículas y terminaciones de verbos.' },
      { q: '¿Qué representa un kanji?', options: ['Un sonido, como «ka»', 'Una idea o una palabra', 'Una letra del alfabeto latino'], answer: 1,
        explain: 'Los kana representan sonidos; los kanji representan ideas o palabras.' },
      { q: '¿Por qué el romaji es solo una ayuda temporal?', options: ['Porque en Japón casi no se usa y puede confundir la pronunciación', 'Porque es más difícil que el kana', 'Porque solo sirve para el katakana'], answer: 0,
        explain: 'Es útil para empezar, pero la vida diaria en Japón (y el JLPT) es en kana y kanji.' }
    ],
    notebook: [
      'El japonés mezcla 3 sistemas en la misma frase.',
      'Hiragana (ひらがな): sonidos. Palabras japonesas, partículas y terminaciones. Formas redondas.',
      'Katakana (カタカナ): los mismos sonidos. Palabras extranjeras, nombres, países, énfasis. Formas rectas.',
      'Kanji (漢字): ideas o palabras. Para el N5, unos 100.',
      'Ejemplo: 私はコロンビア人です = Soy colombiana (kanji + hiragana + katakana).',
      'No hay espacios entre palabras.',
      'El romaji es una ayuda temporal: en Japón casi no se usa.'
    ]
  };
})(window.App = window.App || {});
