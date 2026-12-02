/*
 * srs.js — Motor de repaso espaciado (SRS), genérico.
 *
 * "Genérico" quiere decir que no sabe nada de kana: trabaja con "tarjetas"
 * que tienen un identificador de texto. Hoy los identificadores son
 * "kana:あ", "kana:カ"... y en la Fase 2 podrán ser "vocab:ねこ" o
 * "kanji:日" sin cambiar este archivo.
 *
 * ¿CÓMO FUNCIONA EL ALGORITMO? (sistema de cajas tipo Leitner)
 * Cada tarjeta está en una "etapa" (0 a 8). Cada etapa tiene un intervalo:
 *
 *   etapa:     0   1   2   3   4    5    6    7    8
 *   vuelve en: hoy 1d  3d  7d  14d  30d  60d  120d 240d
 *
 * - Si aciertas una tarjeta que TOCABA repasar, sube una etapa y vuelve
 *   más tarde (por eso cada vez la ves menos: justo antes de olvidarla).
 * - Si la aciertas antes de tiempo (practicando por gusto), se anota el
 *   acierto, pero no sube de etapa: subir requiere que pase el tiempo,
 *   porque lo que demuestra memoria es recordar DESPUÉS de unos días.
 * - Si fallas, baja una etapa (nunca por debajo de 0) y vuelve HOY,
 *   para practicarla otra vez en la misma sesión. No vuelve a cero:
 *   un fallo no borra todo lo aprendido.
 *
 * "DOMINADO": una tarjeta se considera dominada cuando se acertó en al
 * menos 3 días distintos y llegó a la etapa 3 (es decir, ya aguantó una
 * espera de varios días). Una vez dominada se queda así (no se "pierde"),
 * aunque siga apareciendo en los repasos para mantenerla fresca.
 */
(function (App) {
  'use strict';

  var INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120, 240];
  var MAX_STAGE = INTERVALS.length - 1;
  var MASTERY_DAYS = 3;
  var MASTERY_STAGE = 3;
  var KEEP_DAYS = 12; // cuántos días de acierto guardamos como máximo

  // Tarjeta nueva: etapa 0 y le toca hoy.
  function newCard(today) {
    return {
      stage: 0,
      due: today,
      correctDays: [],
      reps: 0,
      lapses: 0,
      addedAt: today,
      lastSeen: null,
      masteredAt: null
    };
  }

  /**
   * Registra una respuesta y devuelve la tarjeta actualizada (una copia).
   * @param {object} card    tarjeta (o null si es nueva)
   * @param {boolean} correct si acertó
   * @param {string} today   día "AAAA-MM-DD"
   */
  function review(card, correct, today) {
    var c = card ? JSON.parse(JSON.stringify(card)) : newCard(today);
    var wasDue = c.due <= today;
    c.reps += 1;
    c.lastSeen = today;

    if (correct) {
      if (wasDue) {
        c.stage = Math.min(c.stage + 1, MAX_STAGE);
        c.due = App.dates.addDays(today, INTERVALS[c.stage]);
      }
      if (c.correctDays.indexOf(today) === -1) {
        c.correctDays.push(today);
        if (c.correctDays.length > KEEP_DAYS) c.correctDays.shift();
      }
    } else {
      c.lapses += 1;
      c.stage = Math.max(0, c.stage - 1);
      c.due = today;
    }

    if (!c.masteredAt && c.correctDays.length >= MASTERY_DAYS && c.stage >= MASTERY_STAGE) {
      c.masteredAt = today;
    }
    return c;
  }

  /**
   * Marca una tarjeta como "ya conocida" (por ejemplo, tras la prueba inicial):
   * cuenta como un primer acierto y vuelve mañana para confirmarlo.
   */
  function markKnown(card, today) {
    var c = card ? JSON.parse(JSON.stringify(card)) : newCard(today);
    if (c.stage < 1) {
      c.stage = 1;
      c.due = App.dates.addDays(today, INTERVALS[1]);
    }
    if (c.correctDays.indexOf(today) === -1) c.correctDays.push(today);
    c.lastSeen = today;
    return c;
  }

  function isMastered(card) { return !!(card && card.masteredAt); }

  function isDue(card, today) { return !!card && card.due <= today; }

  /**
   * Devuelve los identificadores que tocan hoy, primero los más atrasados y,
   * entre iguales, los de etapa más baja (los más frágiles).
   * @param {object} cards  { id: tarjeta }
   * @param {string} prefix opcional, por ejemplo "kana:" para filtrar
   */
  function dueIds(cards, today, prefix) {
    return Object.keys(cards)
      .filter(function (id) { return (!prefix || id.indexOf(prefix) === 0) && isDue(cards[id], today); })
      .sort(function (a, b) {
        if (cards[a].due !== cards[b].due) return cards[a].due < cards[b].due ? -1 : 1;
        return cards[a].stage - cards[b].stage;
      });
  }

  App.srs = {
    INTERVALS: INTERVALS,
    MASTERY_DAYS: MASTERY_DAYS,
    MASTERY_STAGE: MASTERY_STAGE,
    MAX_STAGE: MAX_STAGE,
    newCard: newCard,
    review: review,
    markKnown: markKnown,
    isMastered: isMastered,
    isDue: isDue,
    dueIds: dueIds
  };
})(window.App = window.App || {});
