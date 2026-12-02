/*
 * n5-situaciones.js — Las situaciones del vocabulario, sus temas y sus
 * frases útiles. También la lista de nombres propios que pueden aparecer en
 * las frases (personas, países, ciudades).
 *
 * AGREGAR UNA SITUACIÓN O UN TEMA = AGREGAR DATOS AQUÍ (paso a paso en
 * GUIA.md, «Fase 2: cómo agregar contenido»).
 *
 * Cada situación:
 *   id       identificador (minúsculas y guiones)
 *   title    nombre en español
 *   jp/kana  nombre en japonés y su lectura (se muestra con furigana)
 *   summary  una frase
 *   soon     true = todavía sin contenido («Próximamente»). Quítalo cuando
 *            tenga temas y palabras.
 *   topics   [{ id, title }] los temas. Las palabras dicen en qué tema están
 *            con topics: ['situacion/tema'] (en n5-palabras.js).
 *   phrases  frases útiles, que se dicen tal cual:
 *            { s: frase en bloques, es: traducción, when: cuándo usarla }
 *            (las frases se escriben igual que los ejemplos: ver js/n5.js)
 */
(function (App) {
  'use strict';
  App.data = App.data || {};

  App.data.situations = [
    {
      id: 'presentarse', title: 'Presentarse', jp: '自己紹介', kana: 'じこしょうかい',
      summary: 'Saludar, decir quién eres, de dónde vienes y a qué te dedicas.',
      topics: [
        { id: 'saludos', title: 'Saludos y cortesía' },
        { id: 'personas', title: 'Personas' },
        { id: 'origen', title: 'Países e idiomas' },
        { id: 'ocupacion', title: 'Estudio y trabajo' }
      ],
      phrases: [
        { s: 'hajimemashite 。', es: 'Mucho gusto.',
          when: 'La primera vez que conoces a alguien, antes de decir tu nombre. Solo se dice una vez con cada persona.' },
        { s: 'watashi は *アナ です 。', es: 'Soy Ana.',
          when: 'Para decir tu nombre: cambia アナ por el tuyo. Nunca le pongas さん a tu propio nombre.' },
        { s: '*コロンビア から kuru:mashita 。', es: 'Vengo de Colombia.',
          when: 'Para decir de dónde eres. Es la forma más común al presentarse.' },
        { s: 'douzo yoroshiku 。', es: 'Encantada; cuento con usted.',
          when: 'Al terminar de presentarte. En el trabajo se dice siempre: es pedir una buena relación desde ahora.' },
        { s: 'ohayougozaimasu 。', es: 'Buenos días.',
          when: 'Por la mañana. En muchos trabajos se dice al llegar aunque ya no sea de mañana (por ejemplo, al empezar un turno de tarde).' },
        { s: 'shitsureishimasu 。', es: 'Con permiso.',
          when: 'Al entrar o salir de una oficina o de una reunión, y al colgar el teléfono.' },
        { s: 'sumimasen 。', es: 'Disculpe. / Perdón.',
          when: 'Para llamar la atención de alguien, pedir perdón por algo pequeño o agradecer que alguien se tome una molestia.' },
        { s: 'nihon go が sukoshi wakaru:masu 。', es: 'Entiendo un poco de japonés.',
          when: 'Para avisar que hablas un poco de japonés. La gente suele hablarte más despacio.' },
        { s: 'yukkuri onegaishimasu 。', es: 'Más despacio, por favor.',
          when: 'Si te hablan muy rápido. Es amable y se usa mucho.' }
      ]
    },
    {
      id: 'familia', title: 'La familia', jp: '家族', kana: 'かぞく',
      summary: 'Hablar de tu familia y preguntar por la de otras personas.',
      topics: [
        { id: 'mia', title: 'Tu familia (al hablar con otros)' },
        { id: 'otros', title: 'La familia de otras personas' },
        { id: 'cuantos', title: 'Cuántos son y qué edad tienen' }
      ],
      phrases: [
        { s: 'go-honor kazoku は nannin です か 。', es: '¿Cuántos son en su familia?',
          when: 'Para preguntar con cortesía por la familia de alguien.' },
        { s: 'kazoku は #4:nin です 。', es: 'Somos cuatro en mi familia.',
          when: 'Para contar cuántos son en tu familia (contándote a ti).' },
        { s: 'go-honor kyoudai は iru:masu か 。', es: '¿Tiene hermanos?',
          when: 'Para preguntar si alguien tiene hermanos.' },
        { s: 'okaasan は o genki です か 。', es: '¿Su mamá está bien?',
          when: 'Para preguntar con cariño por un familiar de otra persona.' }
      ]
    },
    {
      id: 'numeros', title: 'Números y dinero', jp: '数字とお金', kana: 'すうじとおかね',
      summary: 'Contar, preguntar precios y pagar.',
      topics: [
        { id: 'numeros', title: 'Los números' },
        { id: 'cosas', title: 'Contar cosas (一つ, 二つ…)' },
        { id: 'dinero', title: 'Dinero y precios' },
        { id: 'senalar', title: 'Esto, eso, aquello' }
      ],
      phrases: [
        { s: 'kore は ikura です か 。', es: '¿Cuánto cuesta esto?',
          when: 'Para preguntar un precio señalando algo que está cerca de ti.' },
        { s: 'zenbu で ikura です か 。', es: '¿Cuánto es todo?',
          when: 'Al pagar varias cosas juntas.' },
        { s: 'kore を hitotsu onegaishimasu 。', es: 'Uno de estos, por favor.',
          when: 'Para pedir una unidad de algo, señalándolo.' },
        { s: 'denwa bangou は nanban です か 。', es: '¿Cuál es su número de teléfono?',
          when: 'Para pedir un número de teléfono.' }
      ]
    },
    {
      id: 'hora', title: 'La hora y las fechas', jp: '時間と日付', kana: 'じかんとひづけ',
      summary: 'Decir la hora, los días de la semana, las fechas y los horarios.',
      topics: [
        { id: 'hora', title: 'La hora' },
        { id: 'dia', title: 'Partes del día' },
        { id: 'semana', title: 'Días y semanas' },
        { id: 'fechas', title: 'Meses, fechas y años' }
      ],
      phrases: [
        { s: 'sumimasen 、 ima nanji です か 。', es: 'Disculpe, ¿qué hora es?',
          when: 'Para preguntar la hora a alguien que no conoces.' },
        { s: 'nanji から です か 。', es: '¿Desde qué hora es? / ¿A qué hora empieza?',
          when: 'Para preguntar a qué hora empieza algo (una clase, el trabajo, una tienda).' },
        { s: 'nanji まで です か 。', es: '¿Hasta qué hora es?',
          when: 'Para preguntar a qué hora termina o cierra algo.' },
        { s: 'yasumi は nanyoubi です か 。', es: '¿Qué día es el descanso?',
          when: 'Para preguntar qué día no se trabaja o qué día cierra un lugar.' },
        { s: 'tanjoubi は itsu です か 。', es: '¿Cuándo es tu cumpleaños?',
          when: 'Para preguntar la fecha de un cumpleaños.' }
      ]
    },

    // ----- Próximos lotes: se ven en la lista como «Próximamente» -----
    { id: 'comida', title: 'Comida y restaurante', jp: '食べ物とレストラン', kana: 'たべものとレストラン', soon: true,
      summary: 'Pedir en un restaurante, la comida y las bebidas.', topics: [] },
    { id: 'compras', title: 'Compras', jp: '買い物', kana: 'かいもの', soon: true,
      summary: 'Tiendas, ropa, colores y tamaños.', topics: [] },
    { id: 'transporte', title: 'Transporte y direcciones', jp: '電車と道', kana: 'でんしゃとみち', soon: true,
      summary: 'Trenes, buses y cómo llegar a un lugar.', topics: [] },
    { id: 'casa', title: 'La casa', jp: '家', kana: 'いえ', soon: true,
      summary: 'Las partes de la casa y las cosas de todos los días.', topics: [] },
    { id: 'estudio-trabajo', title: 'Estudio y trabajo', jp: '勉強と仕事', kana: 'べんきょうとしごと', soon: true,
      summary: 'La escuela, la oficina y lo que se hace en ellas.', topics: [] },
    { id: 'clima', title: 'El clima', jp: '天気', kana: 'てんき', soon: true,
      summary: 'El tiempo, las estaciones y la temperatura.', topics: [] },
    { id: 'salud', title: 'Salud básica', jp: '体と病気', kana: 'からだとびょうき', soon: true,
      summary: 'El cuerpo y cómo decir que algo te duele.', topics: [] },
    { id: 'tiempo-libre', title: 'Tiempo libre', jp: '休みの日', kana: 'やすみのひ', soon: true,
      summary: 'Pasatiempos, deportes y planes.', topics: [] }
  ];

  /*
   * Nombres propios que pueden aparecer en las frases (con *: *田中).
   * No son vocabulario para aprender: por eso van aparte. Solo nombres
   * inventados o lugares; nunca datos de personas reales.
   */
  App.data.names = [
    { jp: '田中', kana: 'たなか', es: 'Tanaka (apellido)' },
    { jp: '山田', kana: 'やまだ', es: 'Yamada (apellido)' },
    { jp: 'アナ', kana: 'アナ', es: 'Ana (nombre)' },
    { jp: 'マリア', kana: 'マリア', es: 'María (nombre)' },
    { jp: 'コロンビア', kana: 'コロンビア', es: 'Colombia' },
    { jp: 'スペイン', kana: 'スペイン', es: 'España' },
    { jp: 'メキシコ', kana: 'メキシコ', es: 'México' },
    { jp: '東京', kana: 'とうきょう', es: 'Tokio' },
    { jp: 'ボゴタ', kana: 'ボゴタ', es: 'Bogotá' }
  ];
})(window.App = window.App || {});
