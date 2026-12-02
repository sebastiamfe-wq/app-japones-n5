/*
 * dojo-temas-n5.js — Temas del Dōjō de la Fase 2: partículas y gramática.
 *
 * Se suman a la lista de dojo-temas.js (mismo formato, ver ese archivo y
 * GUIA.md). La diferencia: los ejercicios se escriben con FRASES EN BLOQUES
 * en content.items (formato en js/n5-ejercicios.js) y se usan con el
 * generador 'oraciones'. Así:
 *   - cada ejercicio sale con furigana y audio,
 *   - solo aparece si ella ya conoce TODAS sus palabras (están en su repaso),
 *   - las pruebas comprueban que cada bloque es una palabra de la lista o una
 *     partícula válida.
 * En la ficha, los ejemplos pueden llevar s (frase en bloques) en vez de jp.
 * Cada tema se abre al terminar la lección de gramática que lo enseña.
 */
(function (App) {
  'use strict';
  App.data = App.data || {};
  var topics = App.data.dojoTopics = App.data.dojoTopics || [];

  topics.push(
    // =================================================================
    // は: el tema de la frase
    // =================================================================
    {
      id: 'part-wa',
      title: 'は: el tema de la frase',
      jp: 'は',
      summary: 'Decir de qué o de quién hablas, afirmar, negar y preguntar.',
      unlock: { lesson: 'gram-desu' },
      sheet: {
        rules: [
          '**A は B です** = A es B. は marca el tema y se lee **«wa»**.',
          'Negar: **じゃありません**. Preguntar: **か** al final.',
          'Si ya se sabe de quién hablas, el tema se omite.'
        ],
        examples: [
          { s: 'watashi は gakusei です。', text: 'Soy estudiante.' },
          { s: '*田中 san は sensei じゃありません。', text: 'Tanaka no es profesor.' },
          { s: 'kore は nan です か。', text: '¿Qué es esto?' }
        ],
        mistakes: [
          'Leer la partícula は como «ha»: suena «wa».',
          'Poner です en medio de la frase: va al final.',
          'Ponerle さん a tu propio nombre.'
        ]
      },
      content: {
        items: [
          { type: 'completar', s: 'watashi [は] *アナ です。', options: ['は', 'の', 'か'], es: 'Soy Ana.', explain: 'El tema (yo) va con は.' },
          { type: 'completar', s: 'chichi [は] isha です。', options: ['は', 'の', 'か'], es: 'Mi papá es médico.', explain: '父は: «en cuanto a mi papá…».' },
          { type: 'completar', s: 'ani は kaishain [じゃありません]。', options: ['じゃありません', 'です', 'か'], es: 'Mi hermano mayor no es empleado de una empresa.',
            explain: '«No es» = じゃありません.' },
          { type: 'completar', s: '*マリア san は ryuugakusei です [か]。', options: ['か', 'は', 'の'], es: '¿María es estudiante de intercambio?',
            explain: 'La か final hace la pregunta.' },
          { type: 'error', s: 'haha {は|か} sensei です。', es: 'Mi mamá es profesora.', explain: 'El tema va con は; か es para preguntar, al final.' },
          { type: 'error', s: 'watashi は isha {じゃありません|です}。', es: 'No soy médica.', explain: 'Para negar: じゃありません.' },
          { type: 'error', s: '*田中 san は gakusei です {か|は}。', es: '¿Tanaka es estudiante?', explain: 'La pregunta termina en か.' },
          { type: 'ordenar', s: 'otouto は gakusei です。', es: 'Mi hermano menor es estudiante.' },
          { type: 'ordenar', s: 'ane は sensei じゃありません。', es: 'Mi hermana mayor no es profesora.' },
          { type: 'ordenar', s: 'kore は saifu です か。', es: '¿Esto es una billetera?' },
          { type: 'elegir', prompt: '¿Cuál significa «Mi papá no es profesor»?',
            options: ['chichi は sensei じゃありません。', 'chichi は sensei です。', 'chichi は sensei です か。'], answer: 0,
            explain: 'じゃありません = no es.' },
          { type: 'elegir', s: 'okaasan は sensei です か。', prompt: 'Su mamá no es profesora, es médica. ¿Qué responde?',
            options: ['iie、 isha です。', 'hai、 isha です。', 'iie、 sensei です。'], answer: 0,
            explain: 'いいえ (no) y luego lo que sí es: 医者です.' }
        ]
      },
      use: [{ gen: 'oraciones' }]
    },

    // =================================================================
    // の: de quién es, de qué tipo
    // =================================================================
    {
      id: 'part-no',
      title: 'の: «mi», «de», «el de…»',
      jp: 'の',
      summary: 'De quién es algo, de qué tipo, de dónde.',
      unlock: { lesson: 'gram-no' },
      sheet: {
        rules: [
          '**A の B** = el B de A: primero el dueño o el tipo, después la cosa.',
          '私の = mi · 田中さんの = de Tanaka · だれの = ¿de quién?',
          'Si ya se sabe la cosa, se quita: 田中さんのです.'
        ],
        examples: [
          { s: 'watashi の saifu', text: 'mi billetera' },
          { s: 'nihon go の sensei', text: 'profesora de japonés' },
          { s: 'sore は dare の saifu です か。', text: '¿De quién es esa billetera?' }
        ],
        mistakes: [
          'Usar el orden del español: 財布の私 ✗ → 私の財布.',
          'Olvidar の entre dos palabras: 私財布 ✗.'
        ]
      },
      content: {
        items: [
          { type: 'completar', s: 'watashi [の] namae は *アナ です。', options: ['の', 'は', 'か'], es: 'Mi nombre es Ana.', explain: '私の名前 = mi nombre.' },
          { type: 'completar', s: '*田中 san は eigo [の] sensei です。', options: ['の', 'は', 'も'], es: 'Tanaka es profesor de inglés.',
            explain: '英語の先生 = profesor de inglés.' },
          { type: 'completar', s: 'kore は *田中 san [の] です。', options: ['の', 'は', 'か'], es: 'Esto es de Tanaka.',
            explain: '田中さんの = de Tanaka (la cosa se omite).' },
          { type: 'completar', s: 'sore は [dare] の saifu です か。', options: ['dare', 'doko', 'ikura'], es: '¿De quién es esa billetera?',
            explain: 'だれの = ¿de quién?' },
          { type: 'error', s: 'kore は kaisha {の|は} denwa bangou です。', es: 'Este es el número de teléfono de la empresa.',
            explain: 'El teléfono «de» la empresa: 会社の電話番号.' },
          { type: 'error', s: '*アナ san は watashi {の|も} tomodachi です。', es: 'Ana es mi amiga.', explain: '私の友達 = mi amiga.' },
          { type: 'ordenar', s: 'kore は watashi の saifu です。', es: 'Esta es mi billetera.' },
          { type: 'ordenar', s: '*山田 san は nihon go の sensei です。', es: 'Yamada es profesor de japonés.' },
          { type: 'ordenar', s: 'chichi の kaisha は *東京 です。', es: 'La empresa de mi papá está en Tokio.' },
          { type: 'elegir', prompt: '¿Cómo se dice «el amigo de mi hermano mayor»?',
            options: ['ani の tomodachi', 'tomodachi の ani', 'ani は tomodachi'], answer: 0,
            explain: 'Primero de quién es (兄), luego の, luego la persona (友達).' },
          { type: 'elegir', prompt: '¿Cómo se dice «profesora de universidad»?',
            options: ['daigaku の sensei', 'sensei の daigaku', 'daigaku は sensei'], answer: 0,
            explain: 'El tipo (大学) va primero: 大学の先生.' }
        ]
      },
      use: [{ gen: 'oraciones' }]
    },

    // =================================================================
    // も: también, tampoco
    // =================================================================
    {
      id: 'part-mo',
      title: 'も: también y tampoco',
      jp: 'も',
      summary: 'Decir que algo es igual: «yo también», «yo tampoco».',
      unlock: { lesson: 'gram-mo' },
      sheet: {
        rules: [
          '**も** = también. Va en el lugar de は (nunca はも).',
          'Con una frase negativa, も = **tampoco**.',
          'A も B も = A y B (los dos).'
        ],
        examples: [
          { s: 'watashi も gakusei です。', text: 'Yo también soy estudiante.' },
          { s: 'watashi も isha じゃありません。', text: 'Yo tampoco soy médica.' },
          { s: 'kyou も ashita も yasumi です。', text: 'Hoy y mañana tengo el día libre.' }
        ],
        mistakes: [
          'Decir はも ✗: も reemplaza a は.',
          'Poner も al final de la frase, como «también» en español.'
        ]
      },
      content: {
        items: [
          { type: 'completar', s: 'ani は kaishain です。 ane [も] kaishain です。', options: ['も', 'の', 'か'],
            es: 'Mi hermano mayor es empleado de una empresa. Mi hermana mayor también.', explain: 'Mi hermana «también»: も.' },
          { type: 'completar', s: 'chichi [も] sensei じゃありません。', options: ['も', 'の', 'か'], es: 'Mi papá tampoco es profesor.',
            explain: 'も + negativo = tampoco.' },
          { type: 'completar', s: 'watashi [も] gaikokujin です。', options: ['も', 'の', 'か'], es: 'Yo también soy extranjera.',
            explain: 'も = también, en el lugar de は.' },
          { type: 'error', s: '*マリア san {も|の} ryuugakusei です。', es: 'María también es estudiante de intercambio.',
            explain: '«También» = も.' },
          { type: 'error', s: 'otouto {も|か} gakusei じゃありません。', es: 'Mi hermano menor tampoco es estudiante.',
            explain: '«Tampoco» = も + negativo.' },
          { type: 'ordenar', s: 'haha も sensei です。', es: 'Mi mamá también es profesora.' },
          { type: 'ordenar', s: 'watashi も *コロンビア jin です。', es: 'Yo también soy colombiana.' },
          { type: 'ordenar', s: 'chichi も haha も isha です。', es: 'Mi papá y mi mamá son médicos.' },
          { type: 'elegir', prompt: '¿Cuál significa «Yo tampoco soy estudiante»?',
            options: ['watashi も gakusei じゃありません。', 'watashi も gakusei です。', 'watashi は gakusei です。'], answer: 0,
            explain: 'Tampoco = も + じゃありません.' },
          { type: 'elegir', prompt: 'Tu amiga dice: «Soy colombiana». Tú también lo eres. ¿Qué dices?',
            options: ['watashi も *コロンビア jin です。', 'watashi は *コロンビア jin です か。', 'watashi の *コロンビア jin です。'], answer: 0,
            explain: '私も = yo también.' }
        ]
      },
      use: [{ gen: 'oraciones' }]
    },

    // =================================================================
    // か: preguntar
    // =================================================================
    {
      id: 'part-ka',
      title: 'か: hacer preguntas',
      jp: 'か',
      summary: 'Preguntas de sí o no y con だれ, 何, どこ, いくら…',
      unlock: { lesson: 'gram-desu' },
      sheet: {
        rules: [
          'Para preguntar, se añade **か** al final. No hacen falta los signos «¿?».',
          'Con palabras para preguntar: **だれ** (quién), **何** (qué), **どこ** (dónde), **いくら** (cuánto cuesta)… + ですか.',
          'Respuesta: はい / いいえ, o directamente el dato que te piden.'
        ],
        examples: [
          { s: '*田中 san は sensei です か。', text: '¿Tanaka es profesor?' },
          { s: 'ano hito は dare です か。', text: '¿Quién es esa persona?' },
          { s: 'kore は ikura です か。', text: '¿Cuánto cuesta esto?' }
        ],
        mistakes: [
          'Olvidar か: sin ella, la frase es una afirmación.',
          'Poner か al principio, como «¿» en español: va al final.'
        ]
      },
      content: {
        items: [
          { type: 'completar', s: '*アナ san は gakusei です [か]。', options: ['か', 'は', 'の'], es: '¿Ana es estudiante?', explain: 'か al final = pregunta.' },
          { type: 'completar', s: 'kore は [nan] です か。', options: ['nan', 'dare', 'doko'], es: '¿Qué es esto?', explain: '何 (なん) = qué.' },
          { type: 'completar', s: 'ano hito は [dare] です か。', options: ['dare', 'nan', 'ikura'], es: '¿Quién es esa persona?', explain: 'だれ = quién.' },
          { type: 'completar', s: 'ginkou は [doko] です か。', options: ['doko', 'dare', 'nan'], es: '¿Dónde está el banco?', explain: 'どこ = dónde.' },
          { type: 'completar', s: 'sono tokei は [ikura] です か。', options: ['ikura', 'dare', 'doko'], es: '¿Cuánto cuesta ese reloj?',
            explain: 'いくら = cuánto cuesta.' },
          { type: 'error', s: '*アナ san は isha です {か|は}。', es: '¿Ana es médica?', explain: 'La pregunta se cierra con か.' },
          { type: 'error', s: 'o kuni は {dochira|dare} です か。', es: '¿De qué país es usted?', explain: 'Para un lugar o país: どちら (o どこ). だれ es «quién».' },
          { type: 'ordenar', s: 'o namae は nan です か。', es: '¿Cómo se llama?' },
          { type: 'ordenar', s: 'ginkou は doko です か。', es: '¿Dónde está el banco?' },
          { type: 'elegir', s: 'kore は nan です か。', prompt: '¿Qué le responderías?',
            options: ['tokei です。', 'hai、 tokei です。', 'iie、 tokei です。'], answer: 0,
            explain: 'Te preguntan «qué»: no se responde con はい o いいえ, sino con el dato.' },
          { type: 'elegir', prompt: '¿Cómo preguntas «¿Tanaka es médico?»',
            options: ['*田中 san は isha です か。', 'か *田中 san は isha です。', '*田中 san は isha です。'], answer: 0,
            explain: 'か va al final.' }
        ]
      },
      use: [{ gen: 'oraciones' }]
    },

    // =================================================================
    // から / まで
    // =================================================================
    {
      id: 'kara-made',
      title: 'から y まで: desde, hasta',
      jp: 'から・まで',
      summary: 'Horarios: de 9 a 5, de lunes a viernes.',
      unlock: { lesson: 'gram-jikan' },
      sheet: {
        rules: [
          '**から** = desde · **まで** = hasta.',
          'Van **después** de la hora o del día: 9時から5時まで.',
          'Pueden ir solas: 9時からです = es desde las 9.'
        ],
        examples: [
          { s: 'ginkou は #9:ji から #3:ji まで です。', text: 'El banco abre de 9 a 3.' },
          { s: 'shigoto は getsuyoubi から kinyoubi まで です。', text: 'Trabajo de lunes a viernes.' },
          { s: 'yasumi は #8:nichi から です。', text: 'Las vacaciones empiezan el 8.' }
        ],
        mistakes: [
          'Usar el orden del español (から9時 ✗): から va después.',
          'Confundir から (desde, el inicio) con まで (hasta, el final).'
        ]
      },
      content: {
        items: [
          { type: 'completar', s: 'shigoto は #9:ji [から] です。', options: ['から', 'まで', 'の'], es: 'El trabajo empieza a las 9.', explain: 'Desde = から.' },
          { type: 'completar', s: 'shigoto は #6:ji [まで] です。', options: ['まで', 'から', 'の'], es: 'El trabajo es hasta las 6.', explain: 'Hasta = まで.' },
          { type: 'completar', s: 'yasumi は doyoubi [から] nichiyoubi まで です。', options: ['から', 'まで', 'も'], es: 'El descanso es de sábado a domingo.',
            explain: 'El primer día va con から.' },
          { type: 'completar', s: 'ginkou は gozen #9:ji から gogo #3:ji [まで] です。', options: ['まで', 'から', 'の'], es: 'El banco abre de 9 a. m. a 3 p. m.',
            explain: 'El final va con まで.' },
          { type: 'error', s: 'hiru yasumi は #12:ji から #1:ji {まで|から} です。', es: 'La pausa del almuerzo es de 12 a 1.',
            explain: 'El final va con まで.' },
          { type: 'error', s: 'yasumi は #5:gatsu #3:nichi {から|まで} #5:nichi まで です。', es: 'Las vacaciones son del 3 al 5 de mayo.',
            explain: 'El inicio va con から.' },
          { type: 'ordenar', s: 'shigoto は #9:ji から #5:ji まで です。', es: 'Trabajo de 9 a 5.' },
          { type: 'ordenar', s: 'yasumi は raishuu の getsuyoubi まで です。', es: 'Las vacaciones son hasta el lunes de la próxima semana.' },
          { type: 'elegir', prompt: '¿Cómo preguntas «¿Hasta qué hora es?»',
            options: ['nanji まで です か。', 'nanji から です か。', 'nanji です か。'], answer: 0,
            explain: 'Hasta = まで.' },
          { type: 'elegir', prompt: '¿Cuál significa «Trabajo de lunes a viernes»?',
            options: ['shigoto は getsuyoubi から kinyoubi まで です。', 'shigoto は kinyoubi から getsuyoubi まで です。', 'shigoto は getsuyoubi まで kinyoubi から です。'], answer: 0,
            explain: 'Lunes (月曜日) con から, viernes (金曜日) con まで.' }
        ]
      },
      use: [{ gen: 'oraciones' }]
    }
  );
})(window.App = window.App || {});
