/*
 * lecciones-pronunciacion.js — Módulo de pronunciación para hispanohablantes.
 * Todas son lecciones de texto (ver el formato en lecciones-escritura.js).
 *
 * "speak" en un ejemplo es lo que se le da a la voz. Lo usamos con kanji
 * cuando dos palabras se escriben igual en kana y solo el kanji le indica a
 * la voz cuál de las dos es (por ejemplo はし «palillos» y はし «puente»).
 */
(function (App) {
  'use strict';
  App.data = App.data || {};
  var L = App.data.lessons = App.data.lessons || {};

  L['pron-vocales'] = {
    module: 'pronunciacion', kind: 'texto',
    title: 'Las cinco vocales',
    subtitle: 'Aquí juegas con ventaja',
    sections: [
      {
        heading: 'Casi iguales a las del español',
        paragraphs: [
          'El japonés tiene las mismas cinco vocales que el español: a, i, u, e, o. Muchas lenguas tienen más de diez, así que quien habla español parte con ventaja.',
          'Igual que en español, cada vocal suena siempre igual: no cambia según la palabra, como pasa en inglés.'
        ],
        examples: [
          { word: 'あい', meaning: 'amor' },
          { word: 'いえ', meaning: 'casa' },
          { word: 'うえ', meaning: 'arriba' },
          { word: 'あお', meaning: 'azul' }
        ]
      },
      {
        heading: 'La única diferencia: la «u»',
        paragraphs: [
          'La う japonesa se dice con los labios **relajados**, casi sin redondearlos ni sacarlos hacia adelante. Si dices «u» como en español no pasa nada grave, pero relajar los labios te hará sonar más natural.'
        ]
      },
      {
        heading: 'Cada kana dura lo mismo',
        paragraphs: [
          'En japonés cada kana ocupa el mismo tiempo, como los golpes de un metrónomo. Ese tiempo se llama **mora**. にほん tiene tres: ni-ho-n. とうきょう tiene cuatro: to-u-kyo-u (las combinaciones como きょ cuentan como uno).',
          'Si sientes ese ritmo parejo, las vocales largas, la っ y la ん te saldrán solas.'
        ],
        examples: [
          { word: 'にほん', meaning: 'Japón (3 tiempos: ni-ho-n)' },
          { word: 'とうきょう', meaning: 'Tokio (4 tiempos: to-u-kyo-u)', speak: '東京' }
        ]
      }
    ],
    quiz: [
      { q: '¿Cuántas vocales tiene el japonés?', options: ['Cinco, como el español', 'Siete', 'Doce'], answer: 0,
        explain: 'Las mismas cinco del español: a, i, u, e, o.' },
      { q: '¿Cuántos tiempos (moras) tiene にほん?', options: ['Dos', 'Tres'], answer: 1,
        explain: 'ni-ho-n: la ん también cuenta como un tiempo completo.' }
    ],
    notebook: [
      'Vocales: a, i, u, e, o, como en español.',
      'う: labios relajados, sin redondear.',
      'Cada kana dura un tiempo (mora): にほん = ni-ho-n (3).'
    ]
  };

  L['pron-u-muda'] = {
    module: 'pronunciacion', kind: 'texto',
    title: 'La «u» (y la «i») que casi no suenan',
    subtitle: 'Por qué です suena «des»',
    sections: [
      {
        heading: 'Vocales que se susurran',
        paragraphs: [
          'En el japonés de Tokio y en el estándar, la **u** y la **i** a veces casi desaparecen: se susurran. Pasa sobre todo cuando están entre consonantes «sordas» (las que se dicen sin que vibre la garganta: k, s, t, p, h, sh, ch, ts) o al final de la frase después de una de ellas.',
          'El ejemplo más famoso: です se escribe «desu», pero suena casi «des». Y ます suena «mas».'
        ],
        examples: [
          { word: 'です', meaning: 'es, soy (suena «des»)' },
          { word: 'ます', meaning: 'terminación amable de los verbos (suena «mas»)' },
          { word: 'すき', meaning: 'me gusta (suena casi «ski»)' },
          { word: 'ひと', meaning: 'persona (la i casi no se oye)' }
        ]
      },
      {
        heading: 'No te obsesiones',
        paragraphs: [
          'Si pronuncias la vocal completa, te van a entender perfectamente. Es un detalle que hace que suenes más natural, y se aprende sobre todo escuchando. Cuando oigas audios, presta atención a esas vocales que se esfuman.'
        ]
      }
    ],
    quiz: [
      { q: '¿Cómo suena normalmente です?', options: ['«de-su», con la u bien clara', '«des», con la u casi muda'], answer: 1,
        explain: 'La u final se susurra: suena casi «des».' }
    ],
    notebook: [
      'La u y la i se susurran entre consonantes sordas (k, s, t, p, h…) o al final.',
      'です ≈ «des» · ます ≈ «mas» · すき ≈ «ski».',
      'Si la pronuncias, igual te entienden.'
    ]
  };

  L['pron-largas'] = {
    module: 'pronunciacion', kind: 'texto',
    title: 'Vocales largas',
    subtitle: 'Un tiempo de más cambia la palabra',
    sections: [
      {
        heading: 'Sostener la vocal',
        paragraphs: [
          'En español da igual si dices una vocal un poco más larga o más corta. En japonés no: una vocal larga dura **dos tiempos** y forma otra palabra.',
          'Quien habla español tiende a acortarlas sin darse cuenta. Un buen ejercicio es dar una palmada por cada tiempo: おばあさん son cinco palmadas (o-ba-a-sa-n) y おばさん son cuatro.'
        ],
        pairs: [
          { a: { word: 'おばさん', meaning: 'tía; señora' }, b: { word: 'おばあさん', meaning: 'abuela; señora mayor' } },
          { a: { word: 'おじさん', meaning: 'tío; señor' }, b: { word: 'おじいさん', meaning: 'abuelo; señor mayor' } },
          { a: { word: 'ゆき', meaning: 'nieve' }, b: { word: 'ゆうき', meaning: 'valentía' } },
          { a: { word: 'ビル', meaning: 'edificio' }, b: { word: 'ビール', meaning: 'cerveza' } }
        ]
      },
      {
        heading: 'えい y おう',
        paragraphs: [
          'Dos detalles de escritura: えい casi siempre suena como una «e» larga (せんせい suena «sensee»), y おう suena como una «o» larga (おとうさん suena «otoosan»).'
        ],
        examples: [
          { word: 'せんせい', meaning: 'profesor, profesora (suena «sensee»)' },
          { word: 'おとうさん', meaning: 'papá (suena «otoosan»)' }
        ]
      }
    ],
    quiz: [
      { q: '¿Cuántos tiempos tiene おばあさん?', options: ['Cuatro', 'Cinco'], answer: 1,
        explain: 'o-ba-a-sa-n: la «a» larga cuenta doble.' },
      { q: '¿Cómo suena せんせい?', options: ['«sen-sei», con una i clara', '«sensee», con una e larga'], answer: 1,
        explain: 'えい suena casi siempre como una «e» larga.' }
    ],
    notebook: [
      'Vocal larga = 2 tiempos. Cambia el significado.',
      'おばさん (tía) / おばあさん (abuela) · おじさん (tío) / おじいさん (abuelo).',
      'えい suena «ee» (せんせい) · おう suena «oo» (おとうさん).',
      'Truco: una palmada por cada tiempo.'
    ]
  };

  L['pron-tsu-n'] = {
    module: 'pronunciacion', kind: 'texto',
    title: 'La pausa っ y la ん',
    subtitle: 'Dos sonidos que también cuentan como un tiempo',
    sections: [
      {
        heading: 'っ: un silencio con valor',
        paragraphs: [
          'La っ pequeña es un silencio cortito, como cuando contienes el aire justo antes de una consonante. Dura un tiempo completo. En español no existe, así que hay que practicarla a propósito.'
        ],
        pairs: [
          { a: { word: 'きて', meaning: '¡ven! (informal)' }, b: { word: 'きって', meaning: 'estampilla' } },
          { a: { word: 'さか', meaning: 'cuesta, subida' }, b: { word: 'さっか', meaning: 'escritor, escritora' } },
          { a: { word: 'おと', meaning: 'sonido' }, b: { word: 'おっと', meaning: 'esposo' } }
        ]
      },
      {
        heading: 'ん: una «n» que se adapta',
        paragraphs: [
          'La ん dura un tiempo completo y cambia un poco según lo que viene después: antes de p, b o m suena casi como «m» (さんぽ suena «sampo»); antes de k o g suena como la «n» de «tengo»; y al final de la palabra es una «n» suave, un poco nasal.',
          'Cuando a ん le sigue una vocal, no se unen: きんえん (prohibido fumar) es kin-en, y no «ki-nen».'
        ],
        examples: [
          { word: 'さんぽ', meaning: 'paseo (suena «sampo»)' },
          { word: 'げんき', meaning: 'con energía, sano' },
          { word: 'ほん', meaning: 'libro' }
        ],
        pairs: [
          { a: { word: 'きんえん', meaning: 'prohibido fumar (kin-en)' }, b: { word: 'きねん', meaning: 'conmemoración (ki-nen)' } }
        ]
      }
    ],
    quiz: [
      { q: '¿Qué significa きって?', options: ['¡Ven!', 'Estampilla'], answer: 1,
        explain: 'Con la pausa (っ) es «estampilla». Sin pausa, きて es «¡ven!».' },
      { q: 'En さんぽ, la ん suena casi como…', options: ['«m»', '«ñ»', 'no suena'], answer: 0,
        explain: 'Antes de p, b o m, la ん se pronuncia casi como «m».' }
    ],
    notebook: [
      'っ = silencio de un tiempo: きて (ven) / きって (estampilla).',
      'ん dura un tiempo. Antes de p, b, m suena «m»: さんぽ = «sampo».',
      'ん + vocal no se unen: きんえん (kin-en) ≠ きねん (ki-nen).'
    ]
  };

  L['pron-r'] = {
    module: 'pronunciacion', kind: 'texto',
    title: 'La r japonesa y otros sonidos',
    subtitle: 'Lo que no se lee como en español',
    sections: [
      {
        heading: 'La r: siempre suave',
        paragraphs: [
          'La «r» japonesa es un toque rápido de la lengua, muy parecido a la r de «cara» o «pero». A veces a los oídos hispanos les suena entre «r», «l» y «d».',
          'El error típico: en español la r del inicio de palabra es fuerte (como en «rosa»). En japonés **nunca** es fuerte: ラーメン empieza con una r suave.'
        ],
        examples: [
          { word: 'ラーメン', meaning: 'ramen' },
          { word: 'りんご', meaning: 'manzana' },
          { word: 'よる', meaning: 'noche' },
          { word: 'くるま', meaning: 'carro, auto' }
        ]
      },
      {
        heading: 'Otros sonidos a cuidar',
        paragraphs: [
          '**つ (tsu):** una t y una s muy juntas, como en «tsunami». No es «chu» ni «su».',
          '**ふ (fu):** se sopla suavemente entre los labios casi juntos, sin redondearlos ni tocar los dientes. Está entre «fu» y «ju».',
          '**し (shi):** como la «sh» del inglés. No es «si».',
          '**じ (ji):** como la j del inglés «jeans» o una «y» fuerte, nunca como la jota española.',
          '**ざ, ず, ぜ, ぞ (z):** la z japonesa vibra, como el zumbido de una abeja. No es «s».'
        ],
        examples: [
          { word: 'つくえ', meaning: 'escritorio' },
          { word: 'ふね', meaning: 'barco' },
          { word: 'じかん', meaning: 'tiempo (horas)' },
          { word: 'みず', meaning: 'agua' }
        ]
      }
    ],
    quiz: [
      { q: '¿Cómo suena la r de ラーメン?', options: ['Fuerte, como en «rosa»', 'Suave, como en «cara»'], answer: 1,
        explain: 'La r japonesa siempre es suave, también al inicio de la palabra.' },
      { q: '¿Cómo suena じ?', options: ['Como la jota española de «jamón»', 'Como la j inglesa de «jeans»'], answer: 1,
        explain: 'じ es la j inglesa o una «y» fuerte; nunca la jota española.' }
    ],
    notebook: [
      'r japonesa = siempre suave (cara), también al inicio: ラーメン.',
      'つ = ts · ふ = soplo sin morder el labio · し = sh · じ = j inglesa · z vibra.'
    ]
  };

  L['pron-acento'] = {
    module: 'pronunciacion', kind: 'texto',
    title: 'El acento tonal (solo una probadita)',
    subtitle: 'Alto y bajo en lugar de fuerte y suave',
    sections: [
      {
        heading: 'Subir y bajar el tono',
        paragraphs: [
          'En español marcamos una sílaba más **fuerte** (ca-SA). En japonés no se golpea ninguna sílaba: lo que cambia es el **tono**, que puede ser alto o bajo, como notas musicales.',
          'A veces dos palabras se escriben igual en kana y solo el tono las distingue. Escucha estas parejas (en el japonés de Tokio):'
        ],
        pairs: [
          { a: { word: 'はし', meaning: 'palillos (tono alto-bajo)', speak: '箸' }, b: { word: 'はし', meaning: 'puente (tono bajo-alto)', speak: '橋' } },
          { a: { word: 'あめ', meaning: 'lluvia (tono alto-bajo)', speak: '雨' }, b: { word: 'あめ', meaning: 'dulce, caramelo (tono bajo-alto)', speak: '飴' } }
        ]
      },
      {
        heading: 'Por ahora, tranquila',
        paragraphs: [
          'No hace falta estudiarlo ahora: el contexto casi siempre deja claro de qué hablas, y el tono cambia según la región de Japón. Lo importante es saber que existe y no pronunciar las sílabas con golpes fuertes. Lo irás absorbiendo al escuchar.'
        ]
      }
    ],
    quiz: [
      { q: '¿Qué cambia en el acento japonés?', options: ['La fuerza de la sílaba', 'El tono (alto o bajo)'], answer: 1,
        explain: 'El japonés usa tono alto y bajo, no golpes de fuerza.' }
    ],
    notebook: [
      'Acento japonés = tono alto/bajo, no fuerza.',
      'はし: palillos (alto-bajo) / puente (bajo-alto).',
      'あめ: lluvia (alto-bajo) / dulce (bajo-alto).',
      'No hay que estudiarlo todavía: se absorbe escuchando.'
    ]
  };

  L['pron-errores'] = {
    module: 'pronunciacion', kind: 'texto',
    title: 'Errores típicos de quien habla español',
    subtitle: 'Saberlos es la mitad del camino',
    sections: [
      {
        heading: 'Los más comunes',
        paragraphs: [
          '**Leer el romaji como español.** La h de «ha» sí suena (es «ja» suave), «ge» es «gue» y «ji» no es la jota. Por eso conviene dejar el romaji pronto.',
          '**Acortar las vocales largas.** おばあさん se vuelve おばさん. Cuenta los tiempos con palmadas.',
          '**Saltarse la っ.** きって se vuelve きて. Haz la pausa con intención.',
          '**La r fuerte al inicio.** ラーメン no empieza como «rosa».',
          '**La z como s.** みず no es «misu»: la z vibra.',
          '**Decir «si» y «tu».** し es «shi» y つ es «tsu».',
          '**Golpear una sílaba.** En japonés ninguna sílaba es más fuerte que las demás; el ritmo es parejo.',
          '**Pronunciar todas las vocales con fuerza.** La u de です se susurra.'
        ]
      },
      {
        heading: 'Cómo practicar sin estrés',
        paragraphs: [
          'Escucha una palabra, repítela en voz alta, y vuelve a escucharla para comparar. Cinco minutos al día de esto valen más que una hora de vez en cuando. Y recuerda: con un acento hispano te entienden muy bien en Japón. La meta es comunicarte, no sonar perfecta.'
        ],
        examples: [
          { word: 'おばあさん', meaning: 'abuela' },
          { word: 'きって', meaning: 'estampilla' },
          { word: 'みず', meaning: 'agua' },
          { word: 'です', meaning: 'es, soy' }
        ]
      }
    ],
    quiz: [
      { q: '¿Cuál de estos es un error típico?', options: ['Hacer la pausa de la っ', 'Acortar las vocales largas', 'Pronunciar la r suave'], answer: 1,
        explain: 'Acortar las vocales largas es de los más comunes: おばあさん termina sonando como おばさん.' },
      { q: '¿Cómo se pronuncia la «h» de は?', options: ['No suena, como en español', 'Como una «j» suave'], answer: 1,
        explain: 'En japonés la h sí suena: es un soplido, parecido a una «j» suave.' }
    ],
    notebook: [
      'Mis 8 alertas: h sí suena · vocales largas · pausa っ · r suave · z vibra · shi y tsu · sin golpes · u susurrada.',
      'Practicar: escuchar → repetir → comparar. Poco y seguido.'
    ]
  };
})(window.App = window.App || {});
