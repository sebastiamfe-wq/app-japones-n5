/*
 * n5-dialogos.js — Diálogos cortos de situaciones reales.
 *
 * AGREGAR UN DIÁLOGO = AGREGAR UN OBJETO AQUÍ (paso a paso en GUIA.md).
 *
 * Cada diálogo:
 *   id         identificador (minúsculas y guiones)
 *   title      nombre;  summary: la situación en una frase
 *   situation  la situación del vocabulario donde aparece (n5-situaciones.js)
 *   requires   lecciones de gramática que usa: el diálogo se abre cuando ella
 *              las termina (así solo usa gramática que ya vio)
 *   roles      { a: 'quién es la otra persona', b: 'Tú' }
 *   lines      las frases, en orden:
 *     { who: 'a', s: frase en bloques, es: traducción }            la app habla
 *     { who: 'b', s, es, wrong: [{ s, why }, …] }                 le toca a ella
 *       wrong = respuestas equivocadas para el juego de roles, con la
 *       explicación de por qué no sirven (al menos dos).
 *     note (opcional): un comentario corto sobre esa frase.
 *
 * Las palabras que ella todavía no conoce se le presentan antes de empezar
 * (y entran a su repaso). Las pruebas comprueban cada bloque de cada frase.
 */
(function (App) {
  'use strict';
  App.data = App.data || {};

  App.data.dialogs = [
    {
      id: 'presentarse-trabajo',
      title: 'Presentarse en el trabajo',
      summary: 'Tu primer día: conoces a Tanaka, un compañero.',
      situation: 'presentarse',
      requires: ['gram-desu', 'gram-no', 'gram-mo'],
      roles: { a: 'Tanaka, tu compañero de trabajo', b: 'Tú (Ana)' },
      lines: [
        { who: 'a', s: 'ohayougozaimasu。', es: 'Buenos días.' },
        { who: 'b', s: 'ohayougozaimasu。 hajimemashite。 *アナ です。 douzo yoroshiku。', es: 'Buenos días. Mucho gusto. Soy Ana. Encantada.',
          wrong: [
            { s: 'konbanwa。 hajimemashite。 *アナ です。 douzo yoroshiku。', why: 'こんばんは es para saludar de noche. Aquí es por la mañana.' },
            { s: 'ohayougozaimasu。 hajimemashite。 *アナ san です。 douzo yoroshiku。', why: 'さん nunca va con tu propio nombre.' }
          ] },
        { who: 'a', s: '*田中 です。 yoroshiku。 o kuni は dochira です か。', es: 'Soy Tanaka. Mucho gusto. ¿De qué país es usted?',
          note: 'お国はどちらですか es una forma cortés de preguntar de dónde eres.' },
        { who: 'b', s: '*コロンビア です。', es: 'De Colombia.',
          wrong: [
            { s: '*コロンビア go です。', why: '語 es el idioma. Te preguntaron el país.' },
            { s: 'hai、 sou です。', why: 'Te preguntaron «¿de dónde?», no algo de sí o no.' }
          ] },
        { who: 'a', s: 'sou です か。 watashi の tomodachi も *コロンビア jin です よ。', es: '¿Ah, sí? Un amigo mío también es colombiano.',
          note: 'よ al final: «te cuento».' },
        { who: 'b', s: 'hontou です か。', es: '¿De verdad?',
          wrong: [
            { s: 'hajimemashite。', why: 'はじめまして se dice solo al conocerse, al principio.' },
            { s: 'sayounara。', why: 'Es una despedida: la conversación sigue.' }
          ] }
      ]
    },
    {
      id: 'hora-precio',
      title: 'Preguntar un precio y la hora',
      summary: 'En una tienda: preguntas cuánto cuestan dos relojes y hasta qué hora abren.',
      situation: 'numeros',
      requires: ['gram-desu', 'gram-kosoado', 'gram-numeros', 'gram-jikan'],
      roles: { a: 'La vendedora', b: 'Tú' },
      lines: [
        { who: 'b', s: 'sumimasen。 kono tokei は ikura です か。', es: 'Disculpe. ¿Cuánto cuesta este reloj?',
          wrong: [
            { s: 'sumimasen。 kono tokei は nanji です か。', why: '何時 pregunta la hora, no el precio.' },
            { s: 'sumimasen。 kore tokei は ikura です か。', why: 'Delante de una palabra (時計) va この, no これ.' }
          ] },
        { who: 'a', s: 'sore は #8000:en です。', es: 'Ese cuesta 8000 yenes.',
          note: 'El reloj está cerca de ti, así que ella dice それ.' },
        { who: 'b', s: 'jaa、 ano tokei は ikura です か。', es: 'Entonces, ¿cuánto cuesta aquel reloj?',
          wrong: [
            { s: 'jaa、 ano tokei は dare です か。', why: 'だれ pregunta por una persona.' },
            { s: 'jaa、 are tokei は ikura です か。', why: 'Delante de una palabra va あの, no あれ.' }
          ] },
        { who: 'a', s: 'are は #3500:en です。', es: 'Aquel cuesta 3500 yenes.' },
        { who: 'b', s: 'jaa、 are、 onegaishimasu。', es: 'Entonces, aquel, por favor.',
          wrong: [
            { s: 'jaa、 are は nan です か。', why: 'Ya sabes qué es: quieres comprarlo.' },
            { s: 'sayounara。', why: 'Todavía no terminaste: falta pedir el reloj.' }
          ] },
        { who: 'a', s: 'hai。 arigatougozaimasu。', es: 'Claro. Muchas gracias.' },
        { who: 'b', s: 'sumimasen、 koko は nanji まで です か。', es: 'Disculpe, ¿hasta qué hora está abierto aquí?',
          wrong: [
            { s: 'sumimasen、 koko は nanji から です か。', why: 'から es «desde». Quieres saber hasta qué hora: まで.' },
            { s: 'sumimasen、 koko は ikura です か。', why: 'いくら pregunta un precio.' }
          ] },
        { who: 'a', s: 'yoru #8:ji まで です。', es: 'Hasta las 8 de la noche.' },
        { who: 'b', s: 'sou です か。 arigatougozaimasu。', es: 'Ah, ya veo. Muchas gracias.',
          wrong: [
            { s: 'hajimemashite。', why: 'Es para cuando conoces a alguien.' },
            { s: 'konbanwa。', why: 'Es un saludo para empezar, no para terminar.' }
          ] }
      ]
    }
  ];
})(window.App = window.App || {});
