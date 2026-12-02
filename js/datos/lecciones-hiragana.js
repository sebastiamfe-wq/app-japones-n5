/*
 * lecciones-hiragana.js — Lecciones del módulo Hiragana.
 *
 * TIPOS DE LECCIÓN:
 *   kind: 'kana'       presenta caracteres uno por uno (sonido, trazos,
 *                      truco, palabra de ejemplo, confusiones) y termina con
 *                      una práctica corta. Campos: script, items, intro,
 *                      sections (opcional, texto antes de los caracteres),
 *                      notebook (líneas extra para el cuaderno).
 *   kind: 'parecidos'  compara los caracteres que se confunden (usa los
 *                      grupos de hiraganaConfusions / katakanaConfusions).
 *   kind: 'texto'      explicación con ejemplos y preguntas (ver
 *                      lecciones-escritura.js).
 *   kind: 'lectura'    leer palabras completas. Campos: script, tags
 *                      (opcional), count (cuántas palabras).
 */
(function (App) {
  'use strict';
  App.data = App.data || {};
  var L = App.data.lessons = App.data.lessons || {};

  function row(id, title, items, intro, notebook) {
    L[id] = { module: 'hiragana', kind: 'kana', script: 'hiragana', title: title,
      items: items, intro: intro || [], notebook: notebook || [] };
  }

  row('hira-a', 'Fila あ: las cinco vocales', ['あ', 'い', 'う', 'え', 'お'], [
    'Empezamos por las vocales. Buena noticia: suenan casi igual que en español, y el orden japonés es a, i, u, e, o.',
    'Para cada carácter verás cómo suena, el orden de los trazos, un truco para recordarlo y una palabra de ejemplo. Ten a mano tu cuaderno: escribir cada carácter un par de veces, siguiendo los números, ayuda muchísimo a fijarlo.'
  ], ['Orden de las vocales en japonés: a, i, u, e, o.']);

  row('hira-ka', 'Fila か: ka, ki, ku, ke, ko', ['か', 'き', 'く', 'け', 'こ'], [
    'Todas las filas siguientes funcionan igual: una consonante más las cinco vocales. Aquí la consonante es la «k», que suena siempre como en «casa» (nunca como «s»).'
  ], ['La k siempre suena como en «casa»: ki = «qui», ke = «que».']);

  row('hira-sa', 'Fila さ: sa, shi, su, se, so', ['さ', 'し', 'す', 'せ', 'そ'], [
    'Ojo con し: no se dice «si», sino «shi», como la «sh» del inglés «she». Es el primer sonido que no existe en el español estándar.'
  ], ['し = shi (no «si»).']);

  row('hira-ta', 'Fila た: ta, chi, tsu, te, to', ['た', 'ち', 'つ', 'て', 'と'], [
    'Esta fila tiene dos sorpresas: ち se dice «chi» y つ se dice «tsu», una t y una s pegadas, como en «tsunami».'
  ], ['ち = chi, つ = tsu (t y s juntas).']);

  row('hira-na', 'Fila な: na, ni, nu, ne, no', ['な', 'に', 'ぬ', 'ね', 'の'], [
    'Una fila tranquila: todos suenan como en español. Solo hay que fijarse bien en ぬ y ね, que tienen rulitos.'
  ]);

  row('hira-ha', 'Fila は: ha, hi, fu, he, ho', ['は', 'ひ', 'ふ', 'へ', 'ほ'], [
    'En español la «h» no suena, pero en japonés sí: es un soplido suave, parecido a una «j» muy ligera. は se dice «ja» suave.',
    'Y ふ es especial: «fu», soplando suavemente entre los labios casi juntos, sin morder el labio.'
  ], ['La h japonesa sí suena: は = «ja» suave.', 'ふ = fu, soplando entre los labios casi juntos, sin morder el labio.']);

  row('hira-ma', 'Fila ま: ma, mi, mu, me, mo', ['ま', 'み', 'む', 'め', 'も'], [
    'Otra fila sin sorpresas de sonido. Fíjate en los lazos: ま, み y む tienen un lacito; め no.'
  ]);

  row('hira-ya', 'Fila や: ya, yu, yo', ['や', 'ゆ', 'よ'], [
    'Esta fila solo tiene tres caracteres (hace mucho existía también «ye», pero desapareció). La «y» japonesa es suave, como una «i» rápida: «ia», «iu», «io».'
  ], ['Fila や: solo 3 (ya, yu, yo). La y es suave, como «i».']);

  row('hira-ra', 'Fila ら: ra, ri, ru, re, ro', ['ら', 'り', 'る', 'れ', 'ろ'], [
    'La «r» japonesa siempre es suave, como la de «cara» o «pero», incluso al principio de la palabra. Nunca es la «rr» fuerte de «perro» o de «rosa».'
  ], ['La r japonesa siempre es suave (como en «cara»), también al inicio.']);

  row('hira-wa', 'Fila わ, を y la ん', ['わ', 'を', 'ん'], [
    'Llegamos al final del hiragana básico. を se pronuncia «o», igual que お, y casi solo se usa como partícula (lo verás más adelante).',
    'ん es el único carácter que es solo una consonante, sin vocal. Ocupa un tiempo completo, igual que cualquier otra sílaba.'
  ], ['を se lee «o» y casi solo es partícula.', 'ん es una «n» sola y dura un tiempo completo.']);

  L['hira-parecidos'] = {
    module: 'hiragana', kind: 'parecidos', script: 'hiragana',
    title: 'Caracteres parecidos',
    intro: [
      'Ya conoces los 46 caracteres básicos. Algunos se parecen bastante y es normal confundirlos al principio: le pasa a todo el mundo.',
      'Aquí los vas a ver lado a lado, con la clave para distinguirlos. Luego, una práctica corta solo con ellos.'
    ],
    notebook: ['Dibuja cada pareja lado a lado y marca con un círculo la parte que las diferencia.']
  };

  L['hira-tenten'] = {
    module: 'hiragana', kind: 'kana', script: 'hiragana',
    title: 'Tenten (゛): g, z, d, b',
    items: ['が', 'ぎ', 'ぐ', 'げ', 'ご', 'ざ', 'じ', 'ず', 'ぜ', 'ぞ', 'だ', 'ぢ', 'づ', 'で', 'ど', 'ば', 'び', 'ぶ', 'べ', 'ぼ'],
    sections: [{
      heading: 'Dos rayitas que cambian el sonido',
      paragraphs: [
        'No hay que aprender caracteres nuevos: se añaden dos rayitas arriba a la derecha, llamadas **tenten** (゛; en los libros también se llaman «dakuten»), y el sonido se vuelve más «sonoro»:',
        'か → が (k → g)  ·  さ → ざ (s → z)  ·  た → だ (t → d)  ·  は → ば (h → b)',
        'La «g» siempre es suave, como en «gato»: ぎ = «gui» y げ = «gue», nunca «ji» ni «je». Y la «z» japonesa vibra, como el zumbido de una abeja.',
        'じ y ぢ suenan igual («ji»), igual que ず y づ («zu»). Casi siempre se usan じ y ず; ぢ y づ aparecen en pocas palabras.'
      ]
    }],
    intro: [],
    notebook: ['Tenten (゛): k→g, s→z, t→d, h→b.', 'ぎ = gui, げ = gue (g suave).', 'じ = ぢ (ji) y ず = づ (zu): casi siempre se usan じ y ず.']
  };

  L['hira-maru'] = {
    module: 'hiragana', kind: 'kana', script: 'hiragana',
    title: 'Maru (゜): p',
    items: ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'],
    sections: [{
      heading: 'Un circulito para la «p»',
      paragraphs: [
        'Solo la fila は tiene una segunda variante: con un circulito arriba a la derecha, llamado **maru** (゜; en los libros, «handakuten»), la «h» se vuelve «p».',
        'は → ぱ (pa)  ·  ひ → ぴ (pi)  ·  ふ → ぷ (pu)  ·  へ → ぺ (pe)  ·  ほ → ぽ (po)',
        'Truco: el circulito es como una burbuja que hace «¡pop!».'
      ]
    }],
    intro: [],
    notebook: ['Maru (゜) solo en la fila は: h → p.', 'は ば ぱ = ha, ba, pa.']
  };

  L['hira-combi-1'] = {
    module: 'hiragana', kind: 'kana', script: 'hiragana',
    title: 'Combinaciones (1): kya, sha, cha, nya, hya',
    items: ['きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ', 'にゃ', 'にゅ', 'にょ', 'ひゃ', 'ひゅ', 'ひょ'],
    sections: [{
      heading: 'Dos caracteres, una sola sílaba',
      paragraphs: [
        'Cuando un carácter que termina en «i» (き, し, ち, に, ひ…) va seguido de una や, ゆ o よ **pequeña**, los dos se leen juntos como una sola sílaba:',
        'き + ゃ = きゃ (kya)  ·  し + ゅ = しゅ (shu)  ·  ち + ょ = ちょ (cho)',
        'El tamaño importa mucho. Compara: **びよういん** (biyōin, salón de belleza) y **びょういん** (byōin, hospital). Una ょ pequeña cambia todo.'
      ],
      pairs: [
        { a: { word: 'びよういん', meaning: 'salón de belleza' }, b: { word: 'びょういん', meaning: 'hospital' },
          note: 'La よ grande se lee aparte (bi-yo); la ょ pequeña se une a la sílaba anterior (byo).' }
      ]
    }],
    intro: [],
    notebook: ['Carácter en «i» + ゃゅょ pequeña = una sílaba.', 'きゃ kya · しゃ sha · ちゃ cha · にゃ nya · ひゃ hya', 'びよういん (salón de belleza) ≠ びょういん (hospital).']
  };

  L['hira-combi-2'] = {
    module: 'hiragana', kind: 'kana', script: 'hiragana',
    title: 'Combinaciones (2): mya, rya, gya, ja, bya, pya',
    items: ['みゃ', 'みゅ', 'みょ', 'りゃ', 'りゅ', 'りょ', 'ぎゃ', 'ぎゅ', 'ぎょ', 'じゃ', 'じゅ', 'じょ', 'びゃ', 'びゅ', 'びょ', 'ぴゃ', 'ぴゅ', 'ぴょ'],
    sections: [{
      heading: 'La misma idea, con más filas',
      paragraphs: [
        'Funciona igual con み, り y con los caracteres con tenten o maru: ぎゃ (gya), じゃ (ja), びゃ (bya), ぴゃ (pya).',
        'Fíjate en じゃ, じゅ, じょ: se escriben «ja», «ju», «jo», pero la «j» es la del inglés «jeans», no la jota española.'
      ]
    }],
    intro: [],
    notebook: ['みゃ mya · りゃ rya · ぎゃ gya · じゃ ja · びゃ bya · ぴゃ pya', 'じゃ = «ja» con j inglesa (jeans).']
  };

  L['hira-sokuon'] = {
    module: 'hiragana', kind: 'texto',
    title: 'La っ pequeña y las vocales largas',
    subtitle: 'Dos detalles pequeños que cambian el significado',
    sections: [
      {
        heading: 'La っ pequeña: una pausa',
        paragraphs: [
          'Una つ **pequeña** (っ) no se pronuncia «tsu». Indica una pausa cortita antes de la consonante siguiente, como si la consonante se «doblara». En romaji se escribe duplicando la consonante.',
          'Esa pausa dura lo mismo que una sílaba. Si te la saltas, puedes decir otra palabra:'
        ],
        pairs: [
          { a: { word: 'きて', meaning: '¡ven! (informal)' }, b: { word: 'きって', meaning: 'estampilla' },
            note: 'ki-te tiene dos tiempos; ki-(pausa)-te tiene tres.' },
          { a: { word: 'おと', meaning: 'sonido' }, b: { word: 'おっと', meaning: 'esposo' } }
        ],
        examples: [
          { word: 'がっこう', meaning: 'escuela' },
          { word: 'ざっし', meaning: 'revista' },
          { word: 'ちょっと', meaning: 'un poco' }
        ]
      },
      {
        heading: 'Vocales largas: dos tiempos en lugar de uno',
        paragraphs: [
          'Cuando una vocal se alarga, se sostiene el doble de tiempo. En hiragana se escribe añadiendo una vocal:',
          '**a** larga: + あ (おかあさん)  ·  **i** larga: + い (おにいさん)  ·  **u** larga: + う (くうき)',
          '**e** larga: casi siempre + い (せんせい, que suena «sensee»), a veces + え (おねえさん)',
          '**o** larga: casi siempre + う (おとうさん), a veces + お (とおい)',
          'En romaji se marca con una rayita encima (ō, ū) o duplicando la vocal (oo, uu). Al escribir en la app, escribe las dos vocales: «otousan».'
        ],
        pairs: [
          { a: { word: 'おばさん', meaning: 'tía, señora' }, b: { word: 'おばあさん', meaning: 'abuela, señora mayor' },
            note: 'Solo cambia el largo de la «a», pero son dos palabras distintas.' },
          { a: { word: 'ゆき', meaning: 'nieve' }, b: { word: 'ゆうき', meaning: 'valentía' } }
        ]
      }
    ],
    quiz: [
      { q: '¿Cómo se lee きって?', options: ['ki-tsu-te', 'kitte (con una pausa)', 'kite'], answer: 1,
        explain: 'La っ pequeña no suena «tsu»: es una pausa que dobla la consonante siguiente.' },
      { q: '¿Cuál significa «abuela»?', options: ['おばさん', 'おばあさん'], answer: 1,
        explain: 'おばあさん tiene la «a» larga (obāsan). おばさん es tía o señora.' },
      { q: '¿Cómo se alarga casi siempre la «o»?', options: ['Con う: おとうさん', 'Con あ: おとあさん', 'Con っ: おとっさん'], answer: 0,
        explain: 'La o larga casi siempre se escribe con う, aunque suena como una «o» sostenida.' }
    ],
    notebook: [
      'っ pequeña = pausa de un tiempo; la consonante se dobla: きって = kitte.',
      'きて (ven) ≠ きって (estampilla) · おと (sonido) ≠ おっと (esposo).',
      'Vocales largas = dos tiempos: a+あ, i+い, u+う, e+い (o え), o+う (o お).',
      'おばさん (tía) ≠ おばあさん (abuela) · ゆき (nieve) ≠ ゆうき (valentía).'
    ],
    // Al terminar esta lección, las palabras con っ ya se pueden practicar
    unlocksSymbols: ['っ']
  };

  L['hira-particulas'] = {
    module: 'hiragana', kind: 'texto',
    title: 'は, へ y を cuando son partículas',
    subtitle: 'Tres caracteres que a veces se leen distinto',
    sections: [
      {
        heading: '¿Qué es una partícula?',
        paragraphs: [
          'Las partículas son palabritas que van **después** de una palabra para decir qué papel cumple en la frase (algo así como nuestras preposiciones «a», «de», «en»). Las estudiarás a fondo en Gramática; por ahora, solo cómo se leen tres de ellas.'
        ]
      },
      {
        heading: 'は se lee «wa»',
        paragraphs: [
          'Cuando は es partícula (marca el tema de la frase), se lee **wa**. Dentro de una palabra normal sigue siendo «ha» (はな = hana).',
          'Por eso los saludos こんにちは y こんばんは terminan en «wa»: vienen de frases antiguas que usaban esa partícula.'
        ],
        examples: [
          { word: 'わたしは', romaji: 'watashi wa', meaning: 'yo (como tema: «en cuanto a mí…»)' },
          { word: 'こんにちは', meaning: 'hola, buenas tardes', romaji: 'konnichiwa' }
        ]
      },
      {
        heading: 'へ se lee «e»',
        paragraphs: [
          'Cuando へ indica hacia dónde se va, se lee **e**. En las palabras normales sigue siendo «he» (へや = heya).'
        ],
        examples: [
          { word: 'にほんへ', romaji: 'Nihon e', meaning: 'hacia Japón' }
        ]
      },
      {
        heading: 'を siempre se lee «o»',
        paragraphs: [
          'を marca la cosa sobre la que cae la acción (lo que se come, se lee, se bebe…). Se lee **o**, igual que お, y casi nunca aparece fuera de esta función.'
        ],
        examples: [
          { word: 'みずをのむ', romaji: 'mizu o nomu', meaning: 'beber agua' },
          { word: 'ほんをよむ', romaji: 'hon o yomu', meaning: 'leer un libro' }
        ]
      },
      {
        heading: 'Para escribirlas en la app',
        paragraphs: [
          'Con el teclado se escriben según cómo se ven, no según cómo suenan: «ha» para は, «he» para へ y «wo» para を. Así funciona también el teclado japonés en modo romaji, en el computador o el celular.'
        ]
      }
    ],
    quiz: [
      { q: 'En わたしは, ¿cómo se lee は?', options: ['ha', 'wa', 'ba'], answer: 1,
        explain: 'Aquí は es partícula de tema, así que se lee «wa».' },
      { q: '¿Cómo se lee la palabra はな (flor)?', options: ['wana', 'hana'], answer: 1,
        explain: 'Dentro de una palabra normal, は sigue siendo «ha».' },
      { q: 'En にほんへ, ¿cómo se lee へ?', options: ['he', 'e'], answer: 1,
        explain: 'Como partícula de dirección, へ se lee «e».' }
    ],
    notebook: [
      'Partícula は = wa (わたしは = watashi wa). En palabras normales: ha (はな).',
      'Partícula へ = e (にほんへ = Nihon e). En palabras normales: he (へや).',
      'を = o, siempre. Marca el objeto: みずをのむ = beber agua.',
      'こんにちは / こんばんは terminan en «wa».',
      'Al teclear: ha → は, he → へ, wo → を.'
    ]
  };

  L['hira-palabras'] = {
    module: 'hiragana', kind: 'lectura', script: 'hiragana',
    title: 'Tus primeras palabras',
    intro: [
      '¡Ya puedes leer japonés de verdad! Aquí vas a leer palabras completas escritas solo en hiragana.',
      'Lee cada palabra en voz alta, luego escúchala y compara. No importa si vas despacio: leer sílaba por sílaba es exactamente como se empieza.'
    ],
    count: 12,
    notebook: ['Copia las palabras que más te gustaron, con su lectura y su significado.']
  };
})(window.App = window.App || {});
