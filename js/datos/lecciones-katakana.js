/*
 * lecciones-katakana.js — Lecciones del módulo Katakana.
 * Los tipos de lección se explican en lecciones-hiragana.js.
 */
(function (App) {
  'use strict';
  App.data = App.data || {};
  var L = App.data.lessons = App.data.lessons || {};

  function row(id, title, items, intro, notebook) {
    L[id] = { module: 'katakana', kind: 'kana', script: 'katakana', title: title,
      items: items, intro: intro || [], notebook: notebook || [] };
  }

  L['kata-intro'] = {
    module: 'katakana', kind: 'texto',
    title: '¿Para qué sirve el katakana?',
    subtitle: 'Los mismos sonidos, otra forma de escribirlos',
    sections: [
      {
        heading: 'Los mismos sonidos que ya conoces',
        paragraphs: [
          'El katakana tiene exactamente los mismos sonidos que el hiragana: a, ka, sa, shi, tsu… Lo que cambia es la forma: aquí los trazos son rectos y angulosos.',
          'Varios katakana se parecen a su hiragana, porque vienen del mismo origen: か y カ, き y キ, へ y ヘ, り y リ, も y モ, や y ヤ. Los trucos te lo irán señalando.'
        ]
      },
      {
        heading: '¿Cuándo se usa?',
        paragraphs: [
          '**Palabras de otros idiomas.** El japonés ha tomado muchísimas palabras del inglés y de otras lenguas, y se escriben en katakana: テレビ (televisión), パン (pan, que viene del portugués).',
          '**Nombres extranjeros.** Los nombres de personas, países y ciudades de afuera: コロンビア, メキシコ, マドリード. En Japón, tu nombre se escribirá en katakana.',
          '**Énfasis y sonidos.** Para resaltar una palabra (como nuestra cursiva) y para muchas onomatopeyas, como ワンワン (el «guau guau» de un perro).'
        ],
        examples: [
          { word: 'テレビ', meaning: 'televisión' },
          { word: 'パン', meaning: 'pan' },
          { word: 'ワンワン', meaning: '«guau, guau» (ladrido)' }
        ]
      },
      {
        heading: 'Los nombres en katakana',
        paragraphs: [
          'Como el japonés no tiene todos los sonidos del español, los nombres se adaptan. La «l» y la «r» se escriben con la fila ラ, la «v» con la fila バ, y las consonantes sueltas llevan una vocal (casi siempre «u» u «o»).'
        ],
        examples: [
          { word: 'ソフィア', meaning: 'Sofía' },
          { word: 'カルロス', meaning: 'Carlos' },
          { word: 'バレンティナ', meaning: 'Valentina' }
        ]
      },
      {
        heading: 'Una raya muy importante: ー',
        paragraphs: [
          'En katakana las vocales largas casi siempre se escriben con una raya: **ー**. Alarga la vocal anterior un tiempo más. En textos verticales, la raya también va vertical.'
        ],
        examples: [
          { word: 'コーヒー', meaning: 'café' },
          { word: 'ケーキ', meaning: 'torta, pastel' }
        ]
      }
    ],
    quiz: [
      { q: '¿Cuál de estas palabras se escribiría en katakana?', options: ['Una palabra japonesa de siempre', 'El nombre de un país extranjero', 'Una partícula'], answer: 1,
        explain: 'Los nombres extranjeros, como países y ciudades, se escriben en katakana.' },
      { q: '¿Qué hace la raya ー?', options: ['Separa dos palabras', 'Alarga la vocal anterior', 'Hace una pausa'], answer: 1,
        explain: 'ー alarga la vocal anterior un tiempo: コーヒー = kōhī.' },
      { q: '¿Los sonidos del katakana son distintos a los del hiragana?', options: ['Sí, son otros sonidos', 'No, son los mismos con otra forma'], answer: 1,
        explain: 'Son los mismos sonidos: solo cambia la forma de escribirlos.' }
    ],
    notebook: [
      'Katakana = mismos sonidos que el hiragana, con trazos rectos.',
      'Se usa para: palabras extranjeras, nombres de personas y países, énfasis y onomatopeyas.',
      'l y r → fila ラ · v → fila バ.',
      'ー alarga la vocal anterior: コーヒー (kōhī).'
    ]
  };

  row('kata-a', 'Fila ア: a, i, u, e, o', ['ア', 'イ', 'ウ', 'エ', 'オ'], [
    'Los sonidos ya los conoces; solo hay que aprender las formas nuevas. Fíjate en el orden de los trazos: en katakana se nota mucho si un trazo va de arriba abajo o al revés.'
  ]);
  row('kata-ka', 'Fila カ: ka, ki, ku, ke, ko', ['カ', 'キ', 'ク', 'ケ', 'コ'], [
    'カ y キ son casi iguales a か y き de hiragana, pero sin algunos trazos. Buena ayuda para empezar.'
  ]);
  row('kata-sa', 'Fila サ: sa, shi, su, se, so', ['サ', 'シ', 'ス', 'セ', 'ソ'], [
    'Aquí aparecen シ y ソ, dos de los katakana que más se confunden con ツ y ン. Fíjate muy bien en la dirección del trazo largo.'
  ], ['シ: el trazo largo SUBE desde abajo.', 'ソ: el trazo largo CAE desde arriba.']);
  row('kata-ta', 'Fila タ: ta, chi, tsu, te, to', ['タ', 'チ', 'ツ', 'テ', 'ト'], [
    'Ahora llega ツ, la pareja de シ. Recuerda: en ツ las rayitas están arriba y el trazo largo cae como una ola.'
  ], ['ツ: rayitas arriba, el trazo largo CAE.']);
  row('kata-na', 'Fila ナ: na, ni, nu, ne, no', ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'], [
    'ニ es casi igual a に sin el palo de la izquierda, y ノ es un solo trazo. Una fila amable.'
  ]);
  row('kata-ha', 'Fila ハ: ha, hi, fu, he, ho', ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'], [
    'ヘ es prácticamente igual a へ de hiragana. Y ハ, «ha», es una boca abierta que se ríe.'
  ]);
  row('kata-ma', 'Fila マ: ma, mi, mu, me, mo', ['マ', 'ミ', 'ム', 'メ', 'モ'], [
    'ミ tiene tres rayitas, igual que el kanji del número tres tiene tres líneas. Y モ se parece a も.'
  ]);
  row('kata-ya', 'Fila ヤ: ya, yu, yo', ['ヤ', 'ユ', 'ヨ'], [
    'Igual que en hiragana, esta fila solo tiene tres caracteres. ヤ se parece mucho a や.'
  ]);
  row('kata-ra', 'Fila ラ: ra, ri, ru, re, ro', ['ラ', 'リ', 'ル', 'レ', 'ロ'], [
    'En katakana la fila ラ trabaja doble: sirve para la «r» y para la «l» de las palabras extranjeras (レモン = limón).'
  ], ['La fila ラ se usa para la r y para la l extranjeras.']);
  row('kata-wa', 'Fila ワ, ヲ y ン', ['ワ', 'ヲ', 'ン'], [
    'ヲ casi nunca aparece en katakana, pero está bien reconocerla. ン, en cambio, la verás todo el tiempo.'
  ]);

  L['kata-parecidos'] = {
    module: 'katakana', kind: 'parecidos', script: 'katakana',
    title: 'Katakana parecidos',
    intro: [
      'El katakana tiene formas muy simples, así que algunas se parecen mucho. Las más famosas son シ, ツ, ソ y ン: hasta a los japoneses les pasa que las escriben confusas.',
      'La clave casi siempre está en la DIRECCIÓN de los trazos. Mira cada grupo con calma.'
    ],
    notebook: ['シ y ン: el trazo largo sube. ツ y ソ: el trazo largo cae.', 'Dibuja cada grupo lado a lado y marca la diferencia.']
  };

  L['kata-tenten'] = {
    module: 'katakana', kind: 'kana', script: 'katakana',
    title: 'Tenten (゛) en katakana',
    items: ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ', 'ザ', 'ジ', 'ズ', 'ゼ', 'ゾ', 'ダ', 'ヂ', 'ヅ', 'デ', 'ド', 'バ', 'ビ', 'ブ', 'ベ', 'ボ'],
    sections: [{
      heading: 'Igual que en hiragana',
      paragraphs: [
        'Las dos rayitas funcionan exactamente igual: カ → ガ, サ → ザ, タ → ダ, ハ → バ.',
        'Como el japonés no tiene «v», en las palabras extranjeras la «v» casi siempre se escribe con la fila バ: バレンティナ (Valentina). Existe también ヴ, pero se usa poco.'
      ]
    }],
    intro: [],
    notebook: ['Tenten igual que en hiragana: k→g, s→z, t→d, h→b.', 'La «v» extranjera se escribe con バ ビ ブ ベ ボ.']
  };

  L['kata-maru'] = {
    module: 'katakana', kind: 'kana', script: 'katakana',
    title: 'Maru (゜) en katakana',
    items: ['パ', 'ピ', 'プ', 'ペ', 'ポ'],
    sections: [{
      heading: 'La «p» con su burbuja',
      paragraphs: ['El circulito convierte la fila ハ en «p»: ハ → パ. ¡Así se escribe パン, pan!']
    }],
    intro: [],
    notebook: ['Maru: ハ → パ (h → p).']
  };

  L['kata-combi-1'] = {
    module: 'katakana', kind: 'kana', script: 'katakana',
    title: 'Combinaciones (1) en katakana',
    items: ['キャ', 'キュ', 'キョ', 'シャ', 'シュ', 'ショ', 'チャ', 'チュ', 'チョ', 'ニャ', 'ニュ', 'ニョ', 'ヒャ', 'ヒュ', 'ヒョ'],
    sections: [{
      heading: 'Las mismas combinaciones',
      paragraphs: ['Funcionan igual que en hiragana: un carácter en «i» + ャ, ュ, ョ pequeñas = una sola sílaba. シャツ (camisa), ニュース (noticias).']
    }],
    intro: [],
    notebook: ['キャ kya · シャ sha · チャ cha · ニャ nya · ヒャ hya']
  };

  L['kata-combi-2'] = {
    module: 'katakana', kind: 'kana', script: 'katakana',
    title: 'Combinaciones (2) en katakana',
    items: ['ミャ', 'ミュ', 'ミョ', 'リャ', 'リュ', 'リョ', 'ギャ', 'ギュ', 'ギョ', 'ジャ', 'ジュ', 'ジョ', 'ビャ', 'ビュ', 'ビョ', 'ピャ', 'ピュ', 'ピョ'],
    sections: [{
      heading: 'Completamos las combinaciones',
      paragraphs: ['Las demás filas siguen la misma regla. ジャ, ジュ, ジョ aparecen mucho en palabras extranjeras: ジュース (jugo), ジャム (mermelada).']
    }],
    intro: [],
    notebook: ['ミャ mya · リャ rya · ギャ gya · ジャ ja · ビャ bya · ピャ pya']
  };

  L['kata-largas'] = {
    module: 'katakana', kind: 'texto',
    title: 'La raya ー y la ッ pequeña',
    subtitle: 'Alargar y hacer pausas en katakana',
    sections: [
      {
        heading: 'ー: la vocal se sostiene',
        paragraphs: [
          'En katakana, para alargar una vocal casi nunca se añade otra vocal: se usa la raya **ー**. Vale un tiempo completo, como cualquier sílaba.',
          'Al escribir en la app, la raya se teclea con el guion: «ko-hi-» se convierte en コーヒー.'
        ],
        examples: [
          { word: 'コーヒー', meaning: 'café' },
          { word: 'スーパー', meaning: 'supermercado' },
          { word: 'ルール', meaning: 'regla' }
        ],
        pairs: [
          { a: { word: 'ビル', meaning: 'edificio' }, b: { word: 'ビール', meaning: 'cerveza' },
            note: 'Si no alargas la «i», pides un edificio en lugar de una cerveza.' }
        ]
      },
      {
        heading: 'ッ: la misma pausa de siempre',
        paragraphs: [
          'La ッ pequeña funciona igual que la っ del hiragana: una pausa de un tiempo antes de la consonante siguiente. En las palabras extranjeras aparece muchísimo.'
        ],
        examples: [
          { word: 'サッカー', meaning: 'fútbol' },
          { word: 'ベッド', meaning: 'cama' },
          { word: 'ロボット', meaning: 'robot' }
        ]
      }
    ],
    quiz: [
      { q: '¿Cuál significa «cerveza»?', options: ['ビル', 'ビール'], answer: 1,
        explain: 'ビール tiene la «i» larga (bīru). ビル es un edificio.' },
      { q: '¿Qué tecla usas en la app para escribir ー?', options: ['El guion (-)', 'La letra «u»', 'El punto'], answer: 0,
        explain: 'El guion se convierte en ー: «su-pa-» → スーパー.' }
    ],
    notebook: [
      'ー alarga la vocal anterior: コーヒー (kōhī). Se teclea con «-».',
      'ビル (edificio) ≠ ビール (cerveza).',
      'ッ = pausa, igual que っ: サッカー, ベッド, ロボット.'
    ],
    unlocksSymbols: ['ー', 'ッ']
  };

  L['kata-extranjeros'] = {
    module: 'katakana', kind: 'kana', script: 'katakana',
    title: 'Sonidos de otros idiomas',
    items: ['ティ', 'ディ', 'トゥ', 'ドゥ', 'デュ', 'ファ', 'フィ', 'フェ', 'フォ', 'ウィ', 'ウェ', 'ウォ', 'シェ', 'ジェ', 'チェ', 'ツァ'],
    sections: [{
      heading: 'Vocales pequeñas para sonidos nuevos',
      paragraphs: [
        'El japonés tradicional no tiene sonidos como «ti», «fa» o «che». Para escribirlos en palabras extranjeras se usa una vocal **pequeña** (ァ ィ ゥ ェ ォ) que se une a la sílaba anterior.',
        'テ + ィ = ティ (ti), フ + ァ = ファ (fa), チ + ェ = チェ (che).',
        'Para teclear algunas de estas combinaciones hay trucos: «thi» → ティ, «dhi» → ディ, «twu» → トゥ, «dwu» → ドゥ, «dhu» → デュ, «who» → ウォ. Los verás en cada ficha.'
      ]
    }],
    intro: [],
    notebook: ['Vocal pequeña ァィゥェォ = sonido extranjero en una sílaba.', 'ティ ti · ファ fa · フィ fi · フェ fe · フォ fo · チェ che · シェ she · ジェ je', 'Teclear: thi → ティ, dhi → ディ.']
  };

  L['kata-palabras'] = {
    module: 'katakana', kind: 'lectura', script: 'katakana',
    title: 'Palabras del mundo',
    tags: ['pais', 'ciudad'],
    intro: [
      'Ahora a leer palabras extranjeras, incluidos países y ciudades. A veces la palabra en katakana suena bastante distinta a la original: léela en voz alta y adivina cuál es antes de mirar el significado. ¡Es como un juego!'
    ],
    count: 14,
    notebook: ['Escribe en katakana los países y ciudades que más te importan.']
  };
})(window.App = window.App || {});
