/*
 * n5-gramatica.js — Las lecciones de gramática (módulo «Gramática»).
 *
 * AGREGAR UNA LECCIÓN = escribirla aquí + añadir su id a la lista lessons del
 * módulo 'gramatica' en js/datos/camino.js (en el orden en que se abren).
 * Paso a paso en GUIA.md, «Fase 2: cómo agregar contenido».
 *
 * Campos de una lección (kind: 'gramatica'):
 *   title, short   título largo y corto (el corto sale en el repaso)
 *   subtitle       una frase
 *   explain        párrafos cortos (admiten **negrita**). Pocos: nada de muros de texto
 *   patterns       la estructura con colores: [{ es, parts: [[texto, papel, etiqueta?], …] }]
 *                  papeles: tema · part (partícula) · dato · fin (final cortés) · preg (pregunta)
 *   table          (opcional) una tabla pequeña: [[encabezados…], [fila…], …]
 *   examples       [{ s: frase en bloques, es: traducción, note? }]
 *   mistakes       errores típicos de hispanohablantes (admiten **negrita**)
 *   notebook       líneas para «Para tu cuaderno»
 *   practice       ejercicios escritos en bloques (formato en js/n5-ejercicios.js)
 *
 * Las palabras que necesita la lección se calculan SOLAS a partir de los
 * ejemplos y los ejercicios: si ella todavía no las aprendió, la lección se
 * las presenta primero y entran a su repaso. Así nunca se encuentra con una
 * palabra desconocida.
 */
(function (App) {
  'use strict';
  App.data = App.data || {};
  var L = App.data.lessons = App.data.lessons || {};

  // =================================================================
  // 1. A は B です
  // =================================================================
  L['gram-desu'] = {
    module: 'gramatica', kind: 'gramatica',
    title: 'A は B です: decir qué o quién es algo', short: 'AはBです',
    subtitle: 'La frase más útil para presentarte.',
    explain: [
      'Para decir qué o quién es algo se usa **A は B です**: «A es B».',
      '**は** marca el tema: de qué o de quién vas a hablar. Como partícula se pronuncia **«wa»**, aunque se escribe は.',
      '**です** va siempre al final y hace la frase cortés. No cambia: sirve para «soy», «eres», «es», «somos» y «son».',
      'Para negar, です cambia a **じゃありません** («no es»). En situaciones muy formales se dice ではありません.',
      'Para preguntar se añade **か** al final. Esa か ya es la pregunta: no hacen falta signos «¿?». Al decirla, la voz sube un poco.',
      'Si ya se sabe de quién hablas, el tema se omite: en vez de repetir 私は, basta con 学生です.'
    ],
    patterns: [
      { es: 'A es B', parts: [['A', 'tema'], ['は', 'part'], ['B', 'dato'], ['です', 'fin']] },
      { es: 'A no es B', parts: [['A', 'tema'], ['は', 'part'], ['B', 'dato'], ['じゃありません', 'fin']] },
      { es: '¿A es B?', parts: [['A', 'tema'], ['は', 'part'], ['B', 'dato'], ['です', 'fin'], ['か', 'preg']] }
    ],
    examples: [
      { s: 'watashi は *アナ です。', es: 'Soy Ana.' },
      { s: 'watashi は gakusei です。', es: 'Soy estudiante.' },
      { s: '*田中 san は sensei です。', es: 'Tanaka es profesor.' },
      { s: 'watashi は sensei じゃありません。', es: 'No soy profesora.' },
      { s: '*田中 san は isha です か。', es: '¿Tanaka es médico?' },
      { s: 'hai、 isha です。', es: 'Sí, es médico.', note: 'Se omite «田中さんは»: ya se sabe de quién hablamos.' },
      { s: 'iie、 isha じゃありません。 kaishain です。', es: 'No, no es médico. Es empleado de una empresa.' },
      { s: 'watashi は *コロンビア jin です。', es: 'Soy colombiana.' }
    ],
    mistakes: [
      'Leer la partícula は como «ha». Como partícula siempre suena **«wa»**.',
      'Poner です en medio, como «soy» en español (私はです学生 ✗). **です va siempre al final.**',
      'Repetir 私は en cada frase. En japonés suena raro: si ya se entiende, se omite.',
      'Usar あなた para hablarle a alguien. Suena distante: es mejor su nombre con さん (田中さんは学生ですか).',
      'Ponerle さん a tu propio nombre (アナさんです ✗). さん es solo para los demás.',
      'Buscar distintas formas de «ser»: です no cambia con la persona ni con el número.'
    ],
    notebook: [
      'A は B です = A es B. (は se lee «wa».)',
      'A は B じゃありません = A no es B.',
      'A は B ですか = ¿A es B? → はい、B です / いいえ、B じゃありません.',
      'Si ya se sabe de quién hablas, quita «A は».',
      'さん: solo para los demás, nunca para mí.'
    ],
    practice: [
      { type: 'completar', s: 'watashi [は] gakusei です。', options: ['は', 'か', 'です'], es: 'Soy estudiante.',
        explain: 'は marca el tema (de quién hablas) y se lee «wa».' },
      { type: 'completar', s: '*田中 san は sensei [です]。', options: ['です', 'は', 'か'], es: 'Tanaka es profesor.',
        explain: 'です va al final y hace la frase cortés.' },
      { type: 'completar', s: '*田中 san は isha です [か]。', options: ['か', 'は', 'です'], es: '¿Tanaka es médico?',
        explain: 'か al final convierte la frase en pregunta.' },
      { type: 'completar', s: 'watashi は isha [じゃありません]。', options: ['じゃありません', 'です', 'か'], es: 'No soy médica.',
        explain: 'Para negar, です cambia a じゃありません.' },
      { type: 'elegir', prompt: '¿Cuál significa «No soy estudiante»?',
        options: ['watashi は gakusei じゃありません。', 'watashi は gakusei です。', 'watashi は gakusei です か。'], answer: 0,
        explain: 'じゃありません es la negación: «no soy».' },
      { type: 'elegir', s: '*田中 san は sensei です か。', prompt: 'Te preguntan esto. ¿Cómo respondes «Sí, es profesor»?',
        options: ['hai、 sensei です。', 'iie、 sensei です。', 'hai、 sensei じゃありません。'], answer: 0,
        explain: 'はい + la frase afirmativa. Se omite «田中さんは» porque ya se sabe de quién hablas.' },
      { type: 'ordenar', s: 'watashi は *コロンビア jin です。', es: 'Soy colombiana.' },
      { type: 'ordenar', s: '*マリア san は ryuugakusei です か。', es: '¿María es estudiante de intercambio?' },
      { type: 'error', s: '*田中 san は isha {じゃありません|です}。', es: 'Tanaka no es médico.',
        explain: 'Para decir que «no es», se usa じゃありません.' },
      { type: 'error', s: 'watashi {は|か} gakusei です。', es: 'Soy estudiante.',
        explain: 'El tema va con は. か va al final, para preguntar.' }
    ]
  };

  // =================================================================
  // 2. の
  // =================================================================
  L['gram-no'] = {
    module: 'gramatica', kind: 'gramatica',
    title: 'の: «mi», «de», «el de…»', short: 'の',
    subtitle: 'Para decir de quién es algo o de qué tipo es.',
    explain: [
      '**A の B** une dos palabras: «el B de A». Ojo: **el orden es al revés** que en español. Primero va el dueño (o el tipo) y después la cosa.',
      'Sirve para decir **de quién es** algo: 私の財布 = mi billetera. No hay una palabra aparte para «mi»: es 私の.',
      'También dice **de qué tipo** o **de dónde** es: 日本語の先生 = profesora de japonés; 会社の電話 = el teléfono de la empresa.',
      'Si ya se sabe de qué cosa hablas, la segunda palabra se quita: これは田中さんのです = esto es de Tanaka.'
    ],
    patterns: [
      { es: 'el B de A', parts: [['A', 'tema', 'el dueño o el tipo'], ['の', 'part'], ['B', 'dato', 'la cosa']] },
      { es: 'mi billetera', parts: [['私', 'tema', 'yo'], ['の', 'part'], ['財布', 'dato', 'billetera']] }
    ],
    examples: [
      { s: 'watashi の namae は *アナ です。', es: 'Mi nombre es Ana.' },
      { s: 'kore は watashi の saifu です。', es: 'Esta es mi billetera.' },
      { s: '*田中 san は nihon go の sensei です。', es: 'Tanaka es profesor de japonés.' },
      { s: '*アナ san は watashi の tomodachi です。', es: 'Ana es mi amiga.' },
      { s: 'kore は kaisha の denwa bangou です。', es: 'Este es el número de teléfono de la empresa.' },
      { s: 'sore は dare の saifu です か。', es: '¿De quién es esa billetera?' },
      { s: '*田中 san の です。', es: 'Es de Tanaka.', note: 'Se quita «財布»: ya se sabe de qué hablamos.' }
    ],
    mistakes: [
      'Usar el orden del español: 財布の私 ✗ («la billetera de yo»). Primero el dueño: **私の財布**.',
      'Olvidar の entre dos palabras: 私財布 ✗. Entre dos sustantivos casi siempre va の, salvo en palabras compuestas: 日本語, 電話番号, 会社員 (no 日本の語).',
      'Buscar palabras para «mi», «tu», «su»: en japonés son 私の, 田中さんの…',
      'Para tu nacionalidad lo normal es **コロンビア人です** (con 人), no コロンビアのです.'
    ],
    notebook: [
      'A の B = el B de A (al revés que en español).',
      '私の = mi · 田中さんの = de Tanaka · だれの = ¿de quién?',
      '日本語の先生 = profesora de japonés.',
      'これは田中さんのです = esto es de Tanaka.'
    ],
    practice: [
      { type: 'completar', s: 'kore は watashi [の] saifu です。', options: ['の', 'は', 'か'], es: 'Esta es mi billetera.',
        explain: 'Entre 私 y 財布 va の: «mi billetera».' },
      { type: 'completar', s: '*田中 san は nihon go [の] sensei です。', options: ['の', 'は', 'か'], es: 'Tanaka es profesor de japonés.',
        explain: '日本語の先生: profesor «de japonés».' },
      { type: 'completar', s: 'kore は [dare] の saifu です か。', options: ['dare', 'doko', 'ikura'], es: '¿De quién es esta billetera?',
        explain: 'だれの = ¿de quién?' },
      { type: 'elegir', prompt: '¿Cómo se dice «mi amiga»?',
        options: ['watashi の tomodachi', 'tomodachi の watashi', 'watashi は tomodachi'], answer: 0,
        explain: 'Primero el dueño (私), luego の, luego la cosa (友達).' },
      { type: 'elegir', prompt: '¿Cómo se dice «el teléfono de la empresa»?',
        options: ['kaisha の denwa', 'denwa の kaisha', 'kaisha は denwa'], answer: 0,
        explain: 'La empresa (会社) va primero: 会社の電話.' },
      { type: 'ordenar', s: 'watashi の namae は *アナ です。', es: 'Mi nombre es Ana.' },
      { type: 'ordenar', s: 'sore は dare の saifu です か。', es: '¿De quién es esa billetera?' },
      { type: 'error', s: 'kore は watashi {の|は} saifu です。', es: 'Esta es mi billetera.',
        explain: 'Entre 私 y 財布 va の (de quién es), no は.' },
      { type: 'error', s: 'sono saifu は *田中 san {の|か} です。', es: 'Esa billetera es de Tanaka.',
        explain: '田中さんの = «de Tanaka». La palabra 財布 se omite porque ya se sabe.' }
    ]
  };

  // =================================================================
  // 3. も
  // =================================================================
  L['gram-mo'] = {
    module: 'gramatica', kind: 'gramatica',
    title: 'も: también (y tampoco)', short: 'も',
    subtitle: 'Para decir que algo es igual en otra persona o cosa.',
    explain: [
      '**も** significa «también» y **ocupa el lugar de は**: 私は学生です → 私も学生です (yo también soy estudiante).',
      'Va justo después de la palabra que «también» es. Nunca se dice はも. (También reemplaza a が y a を: 兄弟もいます = también tengo hermanos.)',
      'Con una frase negativa, も significa **«tampoco»**: 私も先生じゃありません = yo tampoco soy profesora.',
      'Para decir «A y B», los dos, se repite: 今日も明日も休みです = hoy y mañana tengo el día libre.'
    ],
    patterns: [
      { es: 'A también es B', parts: [['A', 'tema'], ['も', 'part', 'también'], ['B', 'dato'], ['です', 'fin']] },
      { es: 'A tampoco es B', parts: [['A', 'tema'], ['も', 'part', 'tampoco'], ['B', 'dato'], ['じゃありません', 'fin']] },
      { es: 'A y B (los dos) son C', parts: [['A', 'tema'], ['も', 'part'], ['B', 'tema'], ['も', 'part'], ['C', 'dato'], ['です', 'fin']] }
    ],
    examples: [
      { s: '*アナ san は gakusei です。 watashi も gakusei です。', es: 'Ana es estudiante. Yo también soy estudiante.' },
      { s: 'watashi も *コロンビア jin です。', es: 'Yo también soy colombiana.' },
      { s: '*田中 san も kaishain です か。', es: '¿Tanaka también es empleado de una empresa?' },
      { s: 'hai、 *田中 san も kaishain です。', es: 'Sí, Tanaka también.' },
      { s: 'watashi も sensei じゃありません。', es: 'Yo tampoco soy profesora.' },
      { s: 'kyou も ashita も yasumi です。', es: 'Hoy y mañana tengo el día libre.' }
    ],
    mistakes: [
      'Decir はも o もは ✗: も ocupa el lugar de は.',
      'Poner «también» al final, como en español (私は学生ですも ✗). も va pegada a la palabra.',
      'Buscar otra palabra para «tampoco»: es **も + frase negativa**.'
    ],
    notebook: [
      'A も B です = A también es B (も en lugar de は).',
      'A も B じゃありません = A tampoco es B.',
      'A も B も C です = A y B son C (los dos).'
    ],
    practice: [
      { type: 'completar', s: 'watashi [も] gakusei です。', options: ['も', 'の', 'か'], es: 'Yo también soy estudiante.',
        explain: 'も = también. Va en el lugar de は.' },
      { type: 'completar', s: 'watashi [も] sensei じゃありません。', options: ['も', 'の', 'か'], es: 'Yo tampoco soy profesora.',
        explain: 'Con una frase negativa, も significa «tampoco».' },
      { type: 'completar', s: '*アナ san は *コロンビア jin です。 *マリア san [も] *コロンビア jin です。', options: ['も', 'の', 'か'],
        es: 'Ana es colombiana. María también es colombiana.', explain: 'María «también»: も.' },
      { type: 'error', s: 'watashi {も|の} kaishain です。', es: 'Yo también soy empleada de una empresa.',
        explain: '«También» es も. の une dos palabras (私の = mi).' },
      { type: 'elegir', prompt: '¿Cuál significa «Tanaka tampoco es médico»?',
        options: ['*田中 san も isha じゃありません。', '*田中 san も isha です。', '*田中 san は isha です。'], answer: 0,
        explain: 'Tampoco = も + じゃありません.' },
      { type: 'elegir', s: '*田中 san も kaishain です か。', prompt: 'Tanaka sí es empleado de una empresa. ¿Qué respondes?',
        options: ['hai、 *田中 san も kaishain です。', 'hai、 *田中 san は kaishain じゃありません。', 'iie、 *田中 san も kaishain です。'], answer: 0,
        explain: 'はい + la misma frase con も.' },
      { type: 'ordenar', s: 'watashi も *コロンビア jin です。', es: 'Yo también soy colombiana.' },
      { type: 'ordenar', s: 'kyou も ashita も yasumi です。', es: 'Hoy y mañana tengo el día libre.' }
    ]
  };

  // =================================================================
  // 4. これ / この / ここ
  // =================================================================
  L['gram-kosoado'] = {
    module: 'gramatica', kind: 'gramatica',
    title: 'これ, この, ここ: esto, este, aquí', short: 'これ・この・ここ',
    subtitle: 'Para señalar cosas y lugares.',
    explain: [
      'Hay cuatro grupos que empiezan igual: **こ** = cerca de mí, **そ** = cerca de quien escucha, **あ** = lejos de los dos, **ど** = para preguntar.',
      '**これ / それ / あれ / どれ** van solas: これは何ですか = ¿qué es esto?',
      '**この / その / あの / どの** van siempre con una palabra detrás: この時計 = este reloj.',
      '**ここ / そこ / あそこ / どこ** son lugares: 銀行はあそこです = el banco está allá.',
      'Ojo: それ es lo que está cerca de **la otra persona**. Si ella tiene algo en la mano, para ella es これ y para ti es それ.'
    ],
    table: [
      ['', 'sola', '+ palabra', 'lugar'],
      ['こ · cerca de mí', 'これ', 'この', 'ここ'],
      ['そ · cerca de ti', 'それ', 'その', 'そこ'],
      ['あ · lejos de los dos', 'あれ', 'あの', 'あそこ'],
      ['ど · para preguntar', 'どれ', 'どの', 'どこ']
    ],
    patterns: [
      { es: '¿Qué es esto?', parts: [['これ', 'tema', 'esto'], ['は', 'part'], ['何', 'dato'], ['です', 'fin'], ['か', 'preg']] },
      { es: '¿Cuánto cuesta este reloj?', parts: [['この時計', 'tema', 'este + reloj'], ['は', 'part'], ['いくら', 'dato'], ['です', 'fin'], ['か', 'preg']] },
      { es: 'El banco está allá', parts: [['銀行', 'tema'], ['は', 'part'], ['あそこ', 'dato', 'allá'], ['です', 'fin']] }
    ],
    examples: [
      { s: 'kore は nan です か。', es: '¿Qué es esto?' },
      { s: 'sore は tokei です。', es: 'Eso es un reloj.' },
      { s: 'kono tokei は ikura です か。', es: '¿Cuánto cuesta este reloj?' },
      { s: 'are は ginkou です。', es: 'Aquello es un banco.' },
      { s: 'koko は watashi の kaisha です。', es: 'Esta es mi empresa. (Aquí es mi empresa.)' },
      { s: 'ginkou は asoko です。', es: 'El banco está allá.' },
      { s: 'saifu は dore です か。', es: '¿Cuál es la billetera?' },
      { s: 'ano hito は dare です か。', es: '¿Quién es aquella persona?' }
    ],
    mistakes: [
      'Usar この sola: この は時計です ✗. この siempre necesita una palabra detrás: **この時計**.',
      'Poner これ delante de una palabra: これ時計 ✗ → **この時計**.',
      'Confundir それ y あれ: それ está cerca de quien escucha; あれ, lejos de los dos.',
      'Preguntar por un lugar con どれ: どれ = ¿cuál?; **どこ = ¿dónde?**'
    ],
    notebook: [
      'これ・それ・あれ・どれ = esto, eso, aquello, ¿cuál? (van solas).',
      'この・その・あの・どの + cosa = este, ese, aquel, ¿cuál?',
      'ここ・そこ・あそこ・どこ = aquí, ahí, allá, ¿dónde?',
      'こ = cerca de mí · そ = cerca de ti · あ = lejos de los dos · ど = pregunta.'
    ],
    practice: [
      { type: 'completar', s: '[kono] tokei は ikura です か。', options: ['kono', 'kore', 'koko'], es: '¿Cuánto cuesta este reloj?',
        explain: 'Delante de una palabra (時計) va この.' },
      { type: 'completar', s: '[kore] は nan です か。', options: ['kore', 'kono', 'koko'], es: '¿Qué es esto?',
        explain: 'これ va sola: «esto».' },
      { type: 'completar', s: 'ginkou は [asoko] です。', options: ['asoko', 'dore', 'ano'], es: 'El banco está allá.',
        explain: 'Para un lugar: ここ, そこ, あそこ.' },
      { type: 'completar', s: 'saifu は [dore] です か。', options: ['dore', 'dono', 'doko'], es: '¿Cuál es la billetera?',
        explain: 'どれ = ¿cuál? (entre varias cosas), y va sola.' },
      { type: 'error', s: '{kono|kore} tokei は takai です。', es: 'Este reloj es caro.',
        explain: 'これ va sola; delante de 時計 se usa この.' },
      { type: 'error', s: '*田中 san は {doko|dore} です か。', es: '¿Dónde está Tanaka?',
        explain: 'Para preguntar por un lugar: どこ. どれ es «¿cuál?».' },
      { type: 'elegir', prompt: 'La vendedora tiene un reloj en la mano, cerca de ella. ¿Cómo le preguntas el precio?',
        options: ['sono tokei は ikura です か。', 'kono tokei は ikura です か。', 'ano tokei は ikura です か。'], answer: 0,
        explain: 'Está cerca de ella (de quien escucha): その.' },
      { type: 'ordenar', s: 'kono tokei は ikura です か。', es: '¿Cuánto cuesta este reloj?' },
      { type: 'ordenar', s: 'ano hito は dare です か。', es: '¿Quién es aquella persona?' }
    ]
  };

  // =================================================================
  // 5. Números, edades y precios
  // =================================================================
  L['gram-numeros'] = {
    module: 'gramatica', kind: 'gramatica',
    title: 'Números, edades (〜歳) y precios (〜円)', short: 'Números y precios',
    subtitle: 'Para preguntar cuánto cuesta algo y decir tu edad.',
    explain: [
      'Los números se arman por partes: 十一 (11) = 十 + 一; 二十 (20) = 二 + 十; 三百 (300) = 三 + 百.',
      'Después de 千 (mil) viene **万 (diez mil)**: 10 000 = 一万 (いちまん); 20 000 = 二万.',
      'Algunos sonidos cambian: 300 = さん**び**ゃく, 600 = ろ**っぴ**ゃく, 800 = は**っぴ**ゃく, 3000 = さん**ぜ**ん, 8000 = は**っせ**ん.',
      'Precios: número + **円** (えん). Para preguntar: **いくら**ですか.',
      'Edad: número + **歳** (さい). Cambian 1歳 (いっさい), 8歳 (はっさい), 10歳 (じゅっさい) y **20歳 = はたち**. Para preguntar con cortesía: **おいくつ**ですか.',
      'En Japón los precios y las edades se escriben con números normales: 500円, 25歳.'
    ],
    patterns: [
      { es: 'Esto cuesta 500 yenes', parts: [['これ', 'tema'], ['は', 'part'], ['500円', 'dato', 'número + 円'], ['です', 'fin']] },
      { es: 'Tengo 25 años', parts: [['私', 'tema'], ['は', 'part'], ['25歳', 'dato', 'número + 歳'], ['です', 'fin']] }
    ],
    examples: [
      { s: 'kore は #300:en です。', es: 'Esto cuesta 300 yenes.' },
      { s: 'sore は #1800:en です。', es: 'Eso cuesta 1800 yenes.' },
      { s: 'kono saifu は #4000:en です。', es: 'Esta billetera cuesta 4000 yenes.' },
      { s: 'zenbu で ikura です か。', es: '¿Cuánto es todo?' },
      { s: '#10000:en です。', es: 'Son 10 000 yenes.' },
      { s: 'watashi は #25:sai です。', es: 'Tengo 25 años.' },
      { s: 'imouto は #18:sai です。', es: 'Mi hermana menor tiene 18 años.' },
      { s: 'o ikutsu です か。', es: '¿Cuántos años tiene? (cortés)' },
      { s: '#20:sai です。', es: 'Tengo 20 años.', note: '20 años tiene nombre propio: はたち.' }
    ],
    mistakes: [
      '10 000 no es 十千 ✗: es **一万** (いちまん). 100 000 es 十万.',
      'Decir ろくひゃく para 600: es **ろっぴゃく**. Lo mismo con 300 (さんびゃく) y 800 (はっぴゃく).',
      '20 años se dice normalmente **はたち**. にじゅっさい también es correcto y suena más formal (trámites, entrevistas).',
      'Leer 4 y 7 como し y しち en precios y edades: lo normal es **よん** y **なな** (400円 = よんひゃくえん).',
      'Preguntarle la edad a un adulto con 何歳ですか: suena directo. Mejor **おいくつですか**.'
    ],
    notebook: [
      'Números: 十一 = 11 · 二十 = 20 · 百 = 100 · 千 = 1000 · 一万 = 10 000.',
      'Cambian: 300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく · 3000 さんぜん · 8000 はっせん.',
      'Precio: 〜円 · ¿cuánto cuesta? いくらですか.',
      'Edad: 〜歳 · 1 いっさい · 8 はっさい · 10 じゅっさい · 20 はたち · ¿cuántos años? おいくつですか.'
    ],
    practice: [
      { type: 'lectura', s: '#600:en', es: '600 yenes', options: ['ろっぴゃくえん', 'ろくひゃくえん', 'ろっぴゃくねん'],
        explain: '600 = ろっぴゃく: el sonido cambia.' },
      { type: 'lectura', s: '#300:en', es: '300 yenes', options: ['さんびゃくえん', 'さんひゃくえん', 'さんぴゃくえん'],
        explain: '300 = さんびゃく.' },
      { type: 'lectura', s: '#8000:en', es: '8000 yenes', options: ['はっせんえん', 'はちせんえん', 'はっぜんえん'],
        explain: '8000 = はっせん.' },
      { type: 'lectura', s: '#10000:en', es: '10 000 yenes', options: ['いちまんえん', 'じゅっせんえん', 'いっせんえん'],
        explain: '10 000 = 一万 (いちまん).' },
      { type: 'lectura', s: '#20:sai', es: '20 años', options: ['はたち', 'はつか', 'ふたさい'],
        explain: '20 años: はたち. (はつか es el día 20 del mes.)' },
      { type: 'lectura', s: '#8:sai', es: '8 años', options: ['はっさい', 'はっつさい', 'やっさい'],
        explain: '8歳 = はっさい.' },
      { type: 'escribir', s: '#500:en', es: '500 yenes', explain: '500 = ごひゃく, y luego えん.' },
      { type: 'escribir', s: '#25:sai', es: '25 años', explain: '25 = にじゅうご, y luego さい.' },
      { type: 'escribir', s: '#1500:en', es: '1500 yenes', explain: '1500 = せん + ごひゃく, y luego えん.' },
      { type: 'elegir', prompt: '¿Cómo preguntas el precio de algo que tienes en la mano?',
        options: ['kore は ikura です か。', 'kore は nansai です か。', 'kore は nanji です か。'], answer: 0,
        explain: 'いくら pregunta el precio. 何歳 pregunta la edad; 何時, la hora.' }
    ]
  };

  // =================================================================
  // 6. La hora, los días y から〜まで
  // =================================================================
  L['gram-jikan'] = {
    module: 'gramatica', kind: 'gramatica',
    title: 'La hora, los días y から〜まで', short: 'La hora y から〜まで',
    subtitle: 'Para decir la hora y los horarios: de 9 a 5, de lunes a viernes.',
    explain: [
      'La hora es número + **時** (じ) y los minutos, número + **分** (ふん o ぷん): 3時15分 = las tres y quince.',
      '**半** (はん) = y media: 4時半. **午前** (a. m.) y **午後** (p. m.) van **antes** de la hora: 午後3時.',
      'Cambian: 4時 = **よ**じ, 7時 = **しち**じ (también ななじ), 9時 = **く**じ. En los minutos: 1分 いっぷん, 3分 さんぷん, 4分 よんぷん, 6分 ろっぷん, 8分 はっぷん, 10分 じゅっぷん.',
      'Los días de la semana terminan en **曜日** (ようび): 月曜日 (lunes) … 日曜日 (domingo). ¿Qué día es? = 何曜日ですか.',
      '**から** = desde y **まで** = hasta. Van **después** de la hora o del día: 9時から5時まで = de 9 a 5.'
    ],
    patterns: [
      { es: 'Es de 9 a 5', parts: [['9時', 'dato', 'hora'], ['から', 'part', 'desde'], ['5時', 'dato', 'hora'], ['まで', 'part', 'hasta'], ['です', 'fin']] },
      { es: 'Son las 3:30 de la tarde', parts: [['午後', 'tema', 'a. m. / p. m.'], ['3時', 'dato', 'hora'], ['半', 'dato', 'y media'], ['です', 'fin']] }
    ],
    examples: [
      { s: 'ima、 #3:ji です。', es: 'Son las tres.' },
      { s: 'ima、 #7:ji han です。', es: 'Son las siete y media.' },
      { s: 'ima、 gogo #4:ji #15:fun です。', es: 'Son las cuatro y quince de la tarde.' },
      { s: 'ginkou は #9:ji から #3:ji まで です。', es: 'El banco abre de 9 a 3.' },
      { s: 'shigoto は getsuyoubi から kinyoubi まで です。', es: 'Trabajo de lunes a viernes.' },
      { s: 'kyou は nanyoubi です か。', es: '¿Qué día es hoy?' },
      { s: 'suiyoubi です。', es: 'Es miércoles.' },
      { s: 'hiru yasumi は #12:ji から #1:ji まで です。', es: 'La pausa del almuerzo es de 12 a 1.' }
    ],
    mistakes: [
      'Decir よんじ o きゅうじ ✗: son **よじ** y **くじ**. 7時 es **しちじ** (al hablar también se oye ななじ, para no confundirlo con いちじ).',
      'Poner 午後 después de la hora: 3時午後 ✗. Va antes: **午後3時**.',
      'Usar el orden del español en «de 9 a 5»: から y まで van **después**: 9時から5時まで.',
      'Poner «y» entre la hora y los minutos: no hace falta, 3時15分.',
      'Decir じゅうふん para 10 minutos: es **じゅっぷん**.'
    ],
    notebook: [
      '〜時 (じ): 4時 よじ · 7時 しちじ · 9時 くじ.',
      '〜分 (ふん/ぷん): 1 いっぷん · 3 さんぷん · 6 ろっぷん · 8 はっぷん · 10 じゅっぷん.',
      '半 = y media · 午前 = a. m. · 午後 = p. m. (van antes de la hora).',
      'Días: 月 火 水 木 金 土 日 + 曜日.',
      'A から B まで = de A a B.'
    ],
    practice: [
      { type: 'lectura', s: '#4:ji', es: 'las 4', options: ['よじ', 'よんじ', 'しじ'], explain: '4時 = よじ.' },
      { type: 'lectura', s: '#9:ji', es: 'las 9', options: ['くじ', 'きゅうじ', 'くうじ'], explain: '9時 = くじ.' },
      { type: 'lectura', s: '#10:fun', es: '10 minutos', options: ['じゅっぷん', 'じゅうふん', 'じゅっふん'], explain: '10分 = じゅっぷん.' },
      { type: 'lectura', s: '#7:ji han', es: 'las 7 y media', options: ['しちじはん', 'ななつじはん', 'しちじはんぶん'],
        explain: '7時 = しちじ (al hablar también se oye ななじ), y 半 = «y media».' },
      { type: 'escribir', s: '#3:ji #15:fun', es: 'las 3 y 15', explain: '3時 = さんじ y 15分 = じゅうごふん.' },
      { type: 'completar', s: 'ginkou は #9:ji [から] #3:ji まで です。', options: ['から', 'まで', 'の'], es: 'El banco abre de 9 a 3.',
        explain: 'から = desde: va después de la hora en que empieza.' },
      { type: 'completar', s: 'shigoto は getsuyoubi から kinyoubi [まで] です。', options: ['まで', 'から', 'の'], es: 'Trabajo de lunes a viernes.',
        explain: 'まで = hasta: va después del día en que termina.' },
      { type: 'error', s: 'shigoto は #9:ji {から|まで} #5:ji まで です。', es: 'Trabajo de 9 a 5.',
        explain: 'El inicio va con から; el final, con まで.' },
      { type: 'ordenar', s: 'ginkou は #9:ji から #3:ji まで です。', es: 'El banco abre de 9 a 3.' },
      { type: 'elegir', prompt: '¿Cómo preguntas qué día es hoy?',
        options: ['kyou は nanyoubi です か。', 'kyou は nanji です か。', 'kyou は ikura です か。'], answer: 0,
        explain: '何曜日 = ¿qué día de la semana? 何時 pregunta la hora.' }
    ]
  };
})(window.App = window.App || {});
