/*
 * dojo-temas.js — Los temas del Dōjō (道場, práctica libre).
 *
 * AGREGAR UN TEMA = AGREGAR UN OBJETO A ESTA LISTA (no hace falta tocar la
 * lógica). El paso a paso está en GUIA.md, «Cómo agregar un tema al Dōjō».
 *
 * Cada tema tiene:
 *   id        identificador único (sin espacios)
 *   title     nombre visible
 *   jp        (opcional) texto en japonés para la tarjeta del tema
 *   summary   una frase que dice qué se practica
 *   unlock    cuándo se abre: { lesson: 'id' } (terminar esa lección),
 *             { lessons: ['a', 'b'] } (todas) o { module: 'id' } (dominarlo).
 *             El texto «Se abre cuando termines…» se escribe solo; si
 *             quieres otro, pon lockedText: '…'.
 *   sheet     la ficha resumen (también se imprime «Para tu cuaderno»):
 *               rules     reglas clave (admite **negrita**)
 *               examples  [{ jp, text }] ejemplos cortos
 *               mistakes  errores comunes
 *   content   el material que usan los generadores (ver abajo)
 *   use       lista de generadores con sus tipos de ejercicio:
 *               [{ gen: 'confusiones', types: ['elegir', 'papel'] }, …]
 *   items     (opcional) ejercicios escritos a mano, ya completos. Es lo
 *             más fácil para temas de gramática (Fase 2). Formato de cada
 *             tipo: ver el comentario al inicio de js/motor.js.
 *
 * GENERADORES (js/motor.js) y el contenido que leen:
 *   confusiones   content.groups: [{ chars, marks: { carácter: rasgo }, tip }]
 *   gemelos       (nada: usa hiragana y katakana básicos) content.lookalikes
 *   marcas        content.pairs (pares mínimos con y sin tenten, opcional)
 *   combinaciones content.pairs (pares mínimos con ゃゅょ grande/pequeña)
 *   paresOido     content.pairs: [{ a: {jp, meaning}, b: {jp, meaning}, explain }]
 *   extranjeros   (nada: usa los sonidos extranjeros del katakana)
 *   resaltadas    content.sentences: [{ text: 'わたし[は] …', reading, translation, explain }]
 *   palabras      content.scripts: ['hiragana', 'katakana'] (lee palabras de palabras.js)
 *   dictado       (nada: usa palabras.js)
 *
 * Todo el contenido se FILTRA según lo que ella ya aprendió: un ejercicio
 * solo aparece si conoce todos sus caracteres. Las pruebas revisan que los
 * pares mínimos y las frases estén bien formados.
 */
(function (App) {
  'use strict';
  App.data = App.data || {};

  App.data.dojoTopics = [
    // =================================================================
    // 1. Hiragana que se confunden
    // =================================================================
    {
      id: 'hira-confusos',
      title: 'Hiragana que se confunden',
      jp: 'ぬ・め',
      summary: 'さ/ち, ぬ/め, る/ろ, わ/れ/ね… el detalle que los separa.',
      unlock: { lesson: 'hira-parecidos' },
      sheet: {
        rules: [
          'Casi siempre la diferencia está en **un solo detalle**: un lazo, una raya de más o hacia dónde se abre una curva.',
          'Mira primero **el final del último trazo**: ahí están los lazos (ぬ, る, ね).',
          'Cuenta las **rayas horizontales** de arriba: き tiene dos, さ una; ほ tiene una más que は.'
        ],
        examples: [
          { jp: 'ぬ / め', text: 'ぬ termina con un lazo; め no.' },
          { jp: 'る / ろ', text: 'る termina con un lazo; ろ no.' },
          { jp: 'わ / れ / ね', text: 'わ termina redonda; れ, con una patadita hacia afuera; ね, con un lazo.' },
          { jp: 'さ / ち', text: 'さ se abre como una «c»; ち tiene barriga, como un 5.' },
          { jp: 'き / さ', text: 'き tiene dos rayas arriba; さ, solo una.' },
          { jp: 'は / ほ', text: 'ほ tiene una raya más arriba, como un techo.' },
          { jp: 'い / り', text: 'En り el trazo de la derecha baja largo; en い el largo es el de la izquierda.' }
        ],
        mistakes: [
          'Leer めがね como «nugane»: el lazo va en ぬ, no en め.',
          'Escribir ち al revés (como さ): la barriga de ち mira a la derecha, como el 5.'
        ]
      },
      content: {
        groups: [
          { chars: ['ぬ', 'め'], tip: 'ぬ termina con un lazo; め no.',
            marks: { 'ぬ': 'termina con un lazo abajo a la derecha', 'め': 'termina sin lazo, con una curva abierta' } },
          { chars: ['る', 'ろ'], tip: 'る termina con un lazo; ろ no.',
            marks: { 'る': 'termina con un lazo abajo', 'ろ': 'termina abierta, sin lazo' } },
          { chars: ['わ', 'れ', 'ね'], tip: 'わ termina redonda; れ, con una patadita hacia afuera; ね, con un lazo.',
            marks: { 'わ': 'termina en una curva redonda, sin lazo ni patadita', 'れ': 'termina con una patadita hacia afuera, a la derecha', 'ね': 'termina con un lazo (la cola del gato)' } },
          { chars: ['さ', 'ち'], tip: 'さ se abre como una «c»; ち tiene barriga, como un 5.',
            marks: { 'さ': 'tiene la curva de abajo abierta hacia la derecha, como una «c»', 'ち': 'tiene la curva de abajo abierta hacia la izquierda: la barriga mira a la derecha, como un 5' } },
          { chars: ['き', 'さ'], tip: 'き tiene dos rayas horizontales arriba; さ, solo una.',
            marks: { 'き': 'tiene dos rayas horizontales arriba', 'さ': 'tiene una sola raya horizontal arriba' } },
          { chars: ['は', 'ほ'], tip: 'ほ tiene una raya más arriba que la cierra como un techo; は está abierta.',
            marks: { 'は': 'a la derecha tiene una sola raya horizontal', 'ほ': 'a la derecha tiene dos rayas horizontales: la de arriba es un techo' } },
          { chars: ['い', 'り'], tip: 'En り el trazo de la derecha baja largo, como un río; en い el trazo largo es el de la izquierda y ninguno baja mucho.',
            marks: { 'い': 'tiene el trazo de la izquierda más largo que el de la derecha, y ninguno baja mucho', 'り': 'tiene el trazo de la derecha mucho más largo, bajando' } },
          { chars: ['あ', 'お'], tip: 'お tiene un puntito arriba a la derecha; あ no.',
            marks: { 'あ': 'no tiene puntito, y su curva cruza el palo', 'お': 'tiene un puntito arriba a la derecha' } }
        ]
      },
      use: [{ gen: 'confusiones', types: ['elegir', 'reconocer', 'completar', 'error', 'papel'] }]
    },

    // =================================================================
    // 2. Katakana que se confunden
    // =================================================================
    {
      id: 'kata-confusos',
      title: 'Katakana que se confunden',
      jp: 'シ・ツ',
      summary: 'シ/ツ, ソ/ン, ク/ケ/タ, ウ/ワ/フ, ノ/メ… mira la dirección de cada trazo.',
      unlock: { lesson: 'kata-parecidos' },
      sheet: {
        rules: [
          'En katakana importa **hacia dónde va cada trazo**: シ y ン suben desde abajo; ツ y ソ caen desde arriba.',
          'Mira **dónde están las rayitas**: a la izquierda (シ, ン) o arriba (ツ, ソ).',
          'Cuenta **cuántos trazos** tiene: ノ tiene uno; メ, dos; フ, uno; ウ, tres.'
        ],
        examples: [
          { jp: 'シ / ツ', text: 'シ: rayitas a la izquierda, el trazo largo sube. ツ: rayitas arriba, el trazo largo cae.' },
          { jp: 'ソ / ン', text: 'ソ: la rayita arriba, el trazo largo cae. ン: la rayita a la izquierda, el trazo largo sube.' },
          { jp: 'ク / ケ / タ', text: 'タ es ク con una rayita por dentro. ケ tiene la raya de arriba recta y un trazo aparte.' },
          { jp: 'ウ / ワ / フ', text: 'ウ es ワ con sombrero; フ es un solo trazo, sin el palito de la izquierda.' },
          { jp: 'ノ / メ', text: 'メ es ノ con otro trazo que lo cruza.' }
        ],
        mistakes: [
          'Leer ツナ (atún) como «shina»: en ツ las rayitas están arriba.',
          'Escribir ン y ソ con el trazo largo en la dirección contraria: cambia la inclinación y se lee como la otra.'
        ]
      },
      content: {
        groups: [
          { chars: ['シ', 'ツ'], tip: 'シ: rayitas a la izquierda y el trazo largo sube. ツ: rayitas arriba y el trazo largo cae.',
            marks: { 'シ': 'tiene las rayitas a la izquierda y el trazo largo sube desde abajo', 'ツ': 'tiene las rayitas arriba y el trazo largo cae desde arriba' } },
          { chars: ['ソ', 'ン'], tip: 'ソ: la rayita está arriba y el trazo largo cae. ン: la rayita está a la izquierda y el trazo largo sube.',
            marks: { 'ソ': 'tiene la rayita arriba y el trazo largo cae desde arriba', 'ン': 'tiene la rayita a la izquierda y el trazo largo sube desde abajo' } },
          { chars: ['ク', 'ケ', 'タ'], tip: 'ク tiene dos trazos y nada por dentro; タ es ク con una rayita por dentro; ケ tiene la raya de arriba recta y un tercer trazo que baja de su mitad.',
            marks: { 'ク': 'tiene dos trazos y nada por dentro', 'ケ': 'tiene la raya de arriba recta (no se dobla) y un trazo aparte que baja de su mitad', 'タ': 'es como ク, pero con una rayita por dentro' } },
          { chars: ['ウ', 'ワ', 'フ'], tip: 'ウ tiene un palito arriba (sombrero); ワ no tiene sombrero pero sí un palito a la izquierda; フ es un solo trazo.',
            marks: { 'ウ': 'tiene un palito arriba, como un sombrero', 'ワ': 'no tiene sombrero, pero sí un palito a la izquierda', 'フ': 'es un solo trazo, sin nada más' } },
          { chars: ['ノ', 'メ'], tip: 'ノ es un solo trazo; メ es ノ con otro trazo corto que lo cruza.',
            marks: { 'ノ': 'es un solo trazo', 'メ': 'tiene un segundo trazo corto que cruza el primero' } },
          { chars: ['チ', 'テ'], tip: 'テ tiene dos rayas rectas arriba y el palo sale de la de abajo; チ empieza con una rayita inclinada y su palo cruza la raya.',
            marks: { 'チ': 'empieza con una rayita inclinada y su palo cruza la raya horizontal', 'テ': 'tiene dos rayas rectas paralelas y el palo sale de la de abajo' } },
          { chars: ['ス', 'ヌ'], tip: 'En ヌ el segundo trazo cruza el primero, como un nudo; en ス el segundo trazo es cortito y no cruza.',
            marks: { 'ス': 'tiene un segundo trazo cortito que no cruza nada', 'ヌ': 'tiene un segundo trazo que cruza el primero, como un nudo' } },
          { chars: ['コ', 'ユ'], tip: 'En ユ la raya de abajo es más larga y sobresale a la derecha; コ es una cajita abierta a la izquierda.',
            marks: { 'コ': 'tiene la raya de abajo justo hasta la esquina: una cajita abierta a la izquierda', 'ユ': 'tiene la raya de abajo más larga, que sobresale hacia la derecha' } },
          { chars: ['ル', 'レ'], tip: 'ル tiene dos trazos (como dos piernas); レ es uno solo que baja y sube.',
            marks: { 'ル': 'tiene dos trazos, como dos piernas', 'レ': 'es un solo trazo que baja y sube hacia la derecha' } }
        ]
      },
      use: [{ gen: 'confusiones', types: ['elegir', 'reconocer', 'completar', 'error', 'papel'] }]
    },

    // =================================================================
    // 3. El mismo sonido en hiragana y katakana
    // =================================================================
    {
      id: 'hira-kata',
      title: 'El mismo sonido en hiragana y katakana',
      jp: 'か・カ',
      summary: 'か ↔ カ, し ↔ シ… pasar de un sistema al otro sin dudar.',
      unlock: { lesson: 'kata-wa' },
      sheet: {
        rules: [
          'Cada sonido tiene **dos formas**: una en hiragana y otra en katakana. か y カ se leen igual: «ka».',
          'El katakana es más **recto y anguloso**; el hiragana, más **redondo**.',
          'Algunas parejas se parecen mucho y ayudan a recordar: か/カ, き/キ, へ/ヘ, も/モ, や/ヤ, り/リ, せ/セ.'
        ],
        examples: [
          { jp: 'か ↔ カ', text: 'ka' },
          { jp: 'し ↔ シ', text: 'shi' },
          { jp: 'つ ↔ ツ', text: 'tsu' },
          { jp: 'ん ↔ ン', text: 'n' },
          { jp: 'ねこ ↔ ネコ', text: 'la misma palabra (gato), escrita en los dos sistemas' }
        ],
        mistakes: [
          'Mezclar los dos sistemas en una palabra: コーヒー se escribe toda en katakana, no コーひー.',
          'Pensar que シ es し «con otra cara»: se parecen solo un poco; aprende cada una por su lado.'
        ]
      },
      content: {
        // Parejas que se ven casi iguales: no se usan para «encontrar el error»
        lookalikes: ['へ', 'ヘ']
      },
      use: [{ gen: 'gemelos', types: ['elegir', 'error', 'papel'] }]
    },

    // =================================================================
    // 4. Tenten y maru
    // =================================================================
    {
      id: 'tenten-maru',
      title: 'Tenten y maru',
      jp: 'が・ぱ',
      summary: 'Las dos rayitas (゛) y el circulito (゜) que cambian el sonido.',
      unlock: { lesson: 'hira-maru' },
      sheet: {
        rules: [
          'El **tenten** (゛, dos rayitas) cambia la consonante: k→g, s→z, t→d, h→b. か→が, さ→ざ, た→だ, は→ば.',
          'El **maru** (゜, un circulito) solo va en la fila は y la vuelve «p»: は→ぱ, ひ→ぴ, ふ→ぷ.',
          'じ y ぢ suenan igual («ji»); ず y づ también («zu»). Casi siempre se usan じ y ず.',
          'Funciona igual en katakana: カ→ガ, ハ→バ y ハ→パ.'
        ],
        examples: [
          { jp: 'かき / かぎ', text: 'caqui / llave' },
          { jp: 'てんき / でんき', text: 'el clima / la electricidad' },
          { jp: 'ふた / ぶた', text: 'tapa / cerdo' },
          { jp: 'パン', text: 'pan (con maru: «pa»)' }
        ],
        mistakes: [
          'Confundir ば (b) con ぱ (p): rayitas = b, circulito = p.',
          'Olvidar el tenten al escribir: かぎ (llave) sin tenten es かき (caqui).'
        ]
      },
      content: {
        pairs: [
          { a: { jp: 'かき', meaning: 'caqui (la fruta)' }, b: { jp: 'かぎ', meaning: 'llave' },
            explain: 'かぎ lleva tenten en ぎ: suena «gi», no «ki».' },
          { a: { jp: 'てんき', meaning: 'el clima' }, b: { jp: 'でんき', meaning: 'la electricidad, la luz' },
            explain: 'でんき empieza con で (tenten): «de», no «te».' },
          { a: { jp: 'ふた', meaning: 'tapa' }, b: { jp: 'ぶた', meaning: 'cerdo' },
            explain: 'ぶた empieza con ぶ (tenten): «bu», con los labios cerrados al empezar.' },
          { a: { jp: 'さる', meaning: 'mono' }, b: { jp: 'ざる', meaning: 'colador (canasta de bambú)' },
            explain: 'ざる empieza con ざ (tenten): «za», que zumba como una abeja; さる empieza con «sa».' }
        ]
      },
      use: [
        { gen: 'marcas', types: ['reconocer', 'elegir', 'completar', 'error'] },
        { gen: 'paresOido', types: ['oido'] }
      ]
    },

    // =================================================================
    // 5. Combinaciones
    // =================================================================
    {
      id: 'combinaciones',
      title: 'Combinaciones',
      jp: 'きゃ・しゅ',
      summary: 'きゃ, しゅ, ちょ…: la ゃ, ゅ, ょ pequeña que se pega a la sílaba.',
      unlock: { lesson: 'hira-combi-2' },
      sheet: {
        rules: [
          'Un carácter de la columna «i» (き, し, ち, に, ひ, み, り…) + **ゃ, ゅ o ょ pequeña** forman **una sola sílaba**: き + ゃ = きゃ «kya».',
          'Si la ゃ, ゅ, ょ es **grande**, son dos sílabas: きや = «ki-ya».',
          'Con し, ち y じ la «y» no se oye: しゃ = «sha», ちょ = «cho», じゅ = «ju».',
          'En katakana es igual: キャ, シュ, チョ.'
        ],
        examples: [
          { jp: 'きょう', text: 'kyō · hoy' },
          { jp: 'しゃしん', text: 'shashin · foto' },
          { jp: 'びょういん / びよういん', text: 'hospital / peluquería: la ょ pequeña cambia todo' }
        ],
        mistakes: [
          'Leer きょ como «ki-yo»: si la ょ es pequeña, va de un solo golpe.',
          'Escribir la ゃ, ゅ, ょ del mismo tamaño que las demás.'
        ]
      },
      content: {
        pairs: [
          { a: { jp: 'びょういん', meaning: 'hospital' }, b: { jp: 'びよういん', meaning: 'peluquería, salón de belleza' },
            explain: 'En びょういん la ょ es pequeña: «byō» de un solo golpe. En びよういん la よ es grande: «bi-yō», una sílaba más.' },
          { a: { jp: 'じゅう', meaning: 'diez' }, b: { jp: 'じゆう', meaning: 'libertad' },
            explain: 'En じゅう la ゅ es pequeña: «jū» de un golpe. En じゆう la ゆ es grande: «ji-yū», tres tiempos.' }
        ]
      },
      use: [
        { gen: 'combinaciones', types: ['reconocer', 'elegir', 'ordenar', 'completar', 'error'] },
        { gen: 'paresOido', types: ['oido'] }
      ]
    },

    // =================================================================
    // 6. La っ pequeña y las vocales largas, de oído
    // =================================================================
    {
      id: 'tsu-largas',
      title: 'La っ pequeña y las vocales largas, de oído',
      jp: 'きって',
      summary: 'Pares de palabras que solo cambian por una pausa o una vocal larga. Escucha y elige.',
      unlock: { lesson: 'hira-sokuon' },
      sheet: {
        rules: [
          'La **っ pequeña** es una pausa cortita, del tamaño de una sílaba, antes de la consonante que sigue: きって = ki·(pausa)·te.',
          'Una **vocal larga** dura el doble: おばあさん = o·ba·a·san. En hiragana se escribe con una vocal de más (la o larga casi siempre con う: こうこう; la e larga a menudo con い: せんせい); en katakana, con ー.',
          'Cambian el significado: おばさん y おばあさん no son la misma persona.',
          'Truco: da palmadas por cada tiempo. きて son 2 palmadas; きって, 3.'
        ],
        examples: [
          { jp: 'きて / きって', text: '¡ven! / estampilla' },
          { jp: 'おばさん / おばあさん', text: 'tía / abuela' },
          { jp: 'ここ / こうこう', text: 'aquí / colegio (bachillerato)' },
          { jp: 'ビル / ビール', text: 'edificio / cerveza' }
        ],
        mistakes: [
          'Decir おばさん (tía) cuando quieres decir おばあさん (abuela).',
          'Leer la っ como «tsu»: es una pausa, no se pronuncia.'
        ]
      },
      content: {
        pairs: [
          { a: { jp: 'きて', meaning: '¡ven!' }, b: { jp: 'きって', meaning: 'estampilla' },
            explain: 'きって tiene una pausa cortita (la っ) antes de «te»: ki·(pausa)·te, tres tiempos. きて va de corrido: ki·te, dos tiempos.' },
          { a: { jp: 'おばさん', meaning: 'tía, señora' }, b: { jp: 'おばあさん', meaning: 'abuela, señora mayor' },
            explain: 'En おばあさん la «a» dura el doble: o·ba·a·san. En おばさん es corta: o·ba·san.' },
          { a: { jp: 'おじさん', meaning: 'tío, señor' }, b: { jp: 'おじいさん', meaning: 'abuelo, señor mayor' },
            explain: 'En おじいさん la «i» dura el doble: o·ji·i·san. En おじさん es corta: o·ji·san.' },
          { a: { jp: 'ここ', meaning: 'aquí' }, b: { jp: 'こうこう', meaning: 'colegio (bachillerato)' },
            explain: 'En こうこう las dos «o» son largas: kō·kō, cuatro tiempos. ここ son solo dos: ko·ko.' },
          { a: { jp: 'さか', meaning: 'cuesta, subida' }, b: { jp: 'さっか', meaning: 'escritor, escritora' },
            explain: 'さっか tiene una pausa (la っ) antes de «ka»: sa·(pausa)·ka. さか va de corrido: sa·ka.' },
          { a: { jp: 'おと', meaning: 'sonido' }, b: { jp: 'おっと', meaning: 'esposo' },
            explain: 'おっと tiene una pausa (la っ) antes de «to»: o·(pausa)·to. おと va de corrido: o·to.' },
          { a: { jp: 'ゆき', meaning: 'nieve' }, b: { jp: 'ゆうき', meaning: 'valentía' },
            explain: 'En ゆうき la «u» dura el doble: yū·ki. En ゆき es corta: yu·ki.' },
          { a: { jp: 'とり', meaning: 'pájaro' }, b: { jp: 'とおり', meaning: 'calle, avenida' },
            explain: 'En とおり la «o» dura el doble: tō·ri. En とり es corta: to·ri.' },
          { a: { jp: 'いえ', meaning: 'casa' }, b: { jp: 'いいえ', meaning: 'no' },
            explain: 'En いいえ la «i» dura el doble: i·i·e. En いえ es corta: i·e.' },
          { a: { jp: 'ビル', meaning: 'edificio' }, b: { jp: 'ビール', meaning: 'cerveza' },
            explain: 'En ビール la ー alarga la «i»: bī·ru. En ビル es corta: bi·ru.' }
        ]
      },
      use: [{ gen: 'paresOido', types: ['oido', 'elegir', 'reconocer'] }]
    },

    // =================================================================
    // 7. Sonidos extranjeros en katakana
    // =================================================================
    {
      id: 'extranjeros',
      title: 'Sonidos extranjeros en katakana',
      jp: 'ティ・ファ',
      summary: 'ティ, ファ, ウィ…: las vocales pequeñas que crean sonidos nuevos.',
      unlock: { lesson: 'kata-extranjeros' },
      sheet: {
        rules: [
          'Para sonidos que el japonés no tenía, se usa un katakana + una **vocal pequeña** (ァ ィ ゥ ェ ォ): フ + ァ = ファ «fa».',
          'Con la vocal **grande** serían dos sílabas: フア = «fu-a».',
          'Al teclear: ティ = «thi», ディ = «dhi», トゥ = «twu», ウォ = «who».'
        ],
        examples: [
          { jp: 'パーティー', text: 'pātī · fiesta' },
          { jp: 'カフェ', text: 'kafe · café (el lugar)' },
          { jp: 'ハロウィン', text: 'harowin · Halloween' }
        ],
        mistakes: [
          'Escribir la vocal pequeña del mismo tamaño: パーテイー en vez de パーティー.',
          'Leer ティ como «chi»: es «ti», como en español.'
        ]
      },
      content: {
        // Palabras que también se escriben con la vocal grande: no sirven para «encontrar el error»
        errorExclude: ['ハロウィン']
      },
      use: [{ gen: 'extranjeros', types: ['reconocer', 'elegir', 'error', 'ordenar'] }]
    },

    // =================================================================
    // 8. Cómo se leen は, へ y を
    // =================================================================
    {
      id: 'ha-he-wo',
      title: 'Cómo se leen は, へ y を',
      jp: 'は・へ・を',
      summary: 'Cuándo son parte de una palabra y cuándo son partículas.',
      unlock: { lesson: 'hira-particulas' },
      sheet: {
        rules: [
          'Dentro de una palabra se leen normal: は = «ha» (はな), へ = «he» (へや).',
          'Como **partículas** (van justo después de una palabra): は se lee «**wa**» y へ se lee «**e**».',
          'を siempre se lee «**o**». Casi solo se usa como partícula.',
          'En frases escritas solo en hiragana se suele dejar un **espacio** después de las partículas, como en los libros para niños.',
          'Al escribirlas se usan は, へ y を, aunque suenen «wa», «e» y «o».'
        ],
        examples: [
          { jp: 'わたしは がくせいです。', text: 'watashi wa gakusei desu · Yo soy estudiante.' },
          { jp: 'がっこうへ いきます。', text: 'gakkō e ikimasu · Voy al colegio.' },
          { jp: 'ほんを よみます。', text: 'hon o yomimasu · Leo un libro.' },
          { jp: 'ははは げんきです。', text: 'haha wa genki desu · Mi mamá está bien. (はは = ha·ha; la tercera は es partícula: wa)' }
        ],
        mistakes: [
          'Escribir わたしわ: la partícula se escribe は aunque suene «wa».',
          'Leer はな como «wana»: dentro de una palabra, は es «ha».',
          'Escribir ほんお: la partícula se escribe を.'
        ]
      },
      content: {
        // [ ] marca el carácter que hay que leer. reading: cómo se lee ESE carácter.
        sentences: [
          { text: 'わたし[は] がくせいです。', reading: 'wa', translation: 'Yo soy estudiante.',
            explain: 'は va justo después de わたし (yo) y marca de quién se habla: es partícula y se lee «wa».' },
          { text: 'これ[は] ほんです。', reading: 'wa', translation: 'Esto es un libro.',
            explain: 'は va después de これ (esto): es partícula, se lee «wa».' },
          { text: 'きょう[は] あついです。', reading: 'wa', translation: 'Hoy hace calor.',
            explain: 'は va después de きょう (hoy) y marca el tema: es partícula, se lee «wa».' },
          { text: 'にほんご[は] たのしいです。', reading: 'wa', translation: 'El japonés es divertido.',
            explain: 'は va después de にほんご (japonés): es partícula, se lee «wa».' },
          { text: 'はは[は] げんきです。', reading: 'wa', translation: 'Mi mamá está bien.',
            explain: 'はは (mamá) es la palabra; la tercera は va después y es partícula: se lee «wa».' },
          { text: '[は]はは げんきです。', reading: 'ha', translation: 'Mi mamá está bien.',
            explain: 'Esta は es el comienzo de la palabra はは (mamá): se lee «ha». Solo la tercera は es partícula.' },
          { text: '[は]なが きれいです。', reading: 'ha', translation: 'Las flores están bonitas.',
            explain: 'は es parte de la palabra はな (flor): se lee «ha».' },
          { text: '[は]るが すきです。', reading: 'ha', translation: 'Me gusta la primavera.',
            explain: 'は es parte de la palabra はる (primavera): se lee «ha».' },
          { text: '[は]しで たべます。', reading: 'ha', translation: 'Como con palillos.',
            explain: 'は es parte de la palabra はし (palillos): se lee «ha».' },
          { text: '[は]い、そうです。', reading: 'ha', translation: 'Sí, así es.',
            explain: 'は es parte de la palabra はい (sí): se lee «ha».' },
          { text: 'こんにち[は]。', reading: 'wa', translation: 'Hola. / Buenas tardes.',
            explain: 'こんにちは es especial: viene de una frase antigua con la partícula は, por eso termina en «wa».' },
          { text: 'がっこう[へ] いきます。', reading: 'e', translation: 'Voy al colegio.',
            explain: 'へ va después de がっこう (colegio) y dice hacia dónde se va: es partícula, se lee «e».' },
          { text: 'にほん[へ] いきたいです。', reading: 'e', translation: 'Quiero ir a Japón.',
            explain: 'へ va después de にほん (Japón) y marca el destino: es partícula, se lee «e».' },
          { text: 'うち[へ] かえります。', reading: 'e', translation: 'Vuelvo a casa.',
            explain: 'へ va después de うち (casa) y marca el destino: es partícula, se lee «e».' },
          { text: 'どこ[へ] いきますか。', reading: 'e', translation: '¿A dónde vas?',
            explain: 'へ va después de どこ (dónde) y pregunta el destino: es partícula, se lee «e».' },
          { text: '[へ]やが ひろいです。', reading: 'he', translation: 'La habitación es amplia.',
            explain: 'へ es parte de la palabra へや (habitación): se lee «he».' },
          { text: '[へ]びが こわいです。', reading: 'he', translation: 'Me dan miedo las serpientes.',
            explain: 'へ es parte de la palabra へび (serpiente): se lee «he».' },
          { text: 'うたが [へ]たです。', reading: 'he', translation: 'Canto mal. (No soy buena para cantar.)',
            explain: 'へ es parte de la palabra へた (malo para algo): se lee «he».' },
          { text: 'ほん[を] よみます。', reading: 'o', translation: 'Leo un libro.',
            explain: 'を marca lo que se lee (ほん, libro). Siempre se lee «o»; solo se teclea «wo».' },
          { text: 'みず[を] のみます。', reading: 'o', translation: 'Bebo agua.',
            explain: 'を marca lo que se bebe (みず, agua). Siempre se lee «o».' },
          { text: 'すし[を] たべます。', reading: 'o', translation: 'Como sushi.',
            explain: 'を marca lo que se come (すし). Siempre se lee «o».' },
          { text: 'おんがく[を] ききます。', reading: 'o', translation: 'Escucho música.',
            explain: 'を marca lo que se escucha (おんがく, música). Siempre se lee «o».' },
          { text: 'てがみ[を] かきます。', reading: 'o', translation: 'Escribo una carta.',
            explain: 'を marca lo que se escribe (てがみ, carta). Siempre se lee «o».' }
        ]
      },
      use: [{ gen: 'resaltadas', types: ['elegir', 'completar', 'error'] }]
    },

    // =================================================================
    // 9. Lectura de palabras mezcladas
    // =================================================================
    {
      id: 'lectura-mezclada',
      title: 'Lectura de palabras mezcladas',
      jp: 'ひら・カタ',
      summary: 'Palabras y frases cortas que saltan del hiragana al katakana.',
      unlock: { lesson: 'kata-wa' },
      sheet: {
        rules: [
          'En un texto real, el hiragana y el katakana van **mezclados**: el katakana suele marcar palabras extranjeras.',
          'Al leer, **cambia de «chip»** en cada palabra: mira si es redondita (hiragana) o recta (katakana).',
          'En katakana, la ー alarga la vocal: コーヒー = kōhī.'
        ],
        examples: [
          { jp: 'コロンビアの コーヒー', text: 'Koronbia no kōhī · café de Colombia' },
          { jp: 'あかい シャツ', text: 'akai shatsu · una camisa roja' },
          { jp: 'わたしの カメラ', text: 'watashi no kamera · mi cámara' }
        ],
        mistakes: [
          'Leer el katakana con las formas del hiragana: シ no es し, aunque los dos sean «shi».',
          'Olvidar la ー: ケーキ es «kēki», no «keki».'
        ]
      },
      content: { scripts: ['hiragana', 'katakana'] },
      use: [{ gen: 'palabras', types: ['reconocer'] }],
      items: [
        { type: 'reconocer', show: 'コーヒーと ケーキ', reading: 'kōhī to kēki', meaning: 'café y torta' },
        { type: 'reconocer', show: 'わたしの カメラ', reading: 'watashi no kamera', meaning: 'mi cámara' },
        { type: 'reconocer', show: 'あかい シャツ', reading: 'akai shatsu', meaning: 'una camisa roja' },
        { type: 'reconocer', show: 'ちいさい テレビ', reading: 'chiisai terebi', meaning: 'un televisor pequeño' },
        { type: 'reconocer', show: 'コロンビアの コーヒー', reading: 'Koronbia no kōhī', meaning: 'café de Colombia' },
        { type: 'reconocer', show: 'にほんの アニメ', reading: 'Nihon no anime', meaning: 'anime de Japón' },
        { type: 'reconocer', show: 'あたらしい ノート', reading: 'atarashii nōto', meaning: 'un cuaderno nuevo' },
        { type: 'reconocer', show: 'おいしい パン', reading: 'oishii pan', meaning: 'pan delicioso' },
        { type: 'reconocer', show: 'バスと タクシー', reading: 'basu to takushī', meaning: 'el bus y el taxi' },
        { type: 'ordenar', blocks: ['コロンビア', 'の', 'コーヒー'], meaning: 'café de Colombia', joiner: '',
          explain: 'En japonés lo que describe va antes: «Colombia の café» = café de Colombia.' },
        { type: 'ordenar', blocks: ['わたし', 'の', 'カメラ'], meaning: 'mi cámara', joiner: '',
          explain: 'わたしの = mi, de mí. Va antes de la cosa: わたしの カメラ.' },
        { type: 'ordenar', blocks: ['にほん', 'の', 'アニメ'], meaning: 'anime de Japón', joiner: '',
          explain: 'Lo que describe va antes: にほんの アニメ = anime de Japón.' }
      ]
    },

    // =================================================================
    // 10. Dictado
    // =================================================================
    {
      id: 'dictado',
      title: 'Dictado',
      jp: 'かきとり',
      summary: 'Oír una palabra y escribirla: con el teclado o en tu cuaderno.',
      unlock: { lesson: 'hira-palabras' },
      sheet: {
        rules: [
          'Escucha la palabra entera una vez y luego **sílaba por sílaba**. Puedes repetir el audio las veces que quieras.',
          'Cuenta los **tiempos** con los dedos: así notas la っ y las vocales largas.',
          'Al teclear en romaji se convierte solo: «kitte» → きって, «ko-hi-» → コーヒー.',
          'Si es una palabra extranjera, va en katakana.'
        ],
        examples: [
          { jp: 'ねこ', text: 'neko → ね・こ (2 tiempos)' },
          { jp: 'きって', text: 'kitte → き・っ・て (3 tiempos)' },
          { jp: 'コーヒー', text: 'kōhī → コ・ー・ヒ・ー (4 tiempos)' }
        ],
        mistakes: [
          'Olvidar la ー de las palabras en katakana.',
          'Escribir つ grande cuando se oye una pausa: la pausa es la っ pequeña.'
        ]
      },
      content: {},
      use: [{ gen: 'dictado', types: ['dictado', 'papel'] }]
    }
  ];
})(window.App = window.App || {});
