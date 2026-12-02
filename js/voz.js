/*
 * voz.js — Audio con la voz del navegador (Web Speech API).
 *
 * No usamos archivos de audio: le pedimos al sistema que lea el texto con
 * una voz japonesa (ja-JP). Ventaja: no pesa nada y funciona sin internet.
 * Inconveniente: depende de que el dispositivo tenga instalada una voz
 * japonesa. Si no la tiene, la app sigue funcionando y explica cómo
 * instalarla (pantalla Ayuda → Audio).
 *
 * Las voces se cargan "tarde" en algunos navegadores (Chrome las anuncia con
 * el evento voiceschanged), por eso las buscamos varias veces.
 */
(function (App) {
  'use strict';

  var synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  var voice = null;
  var listeners = [];
  var checked = false;

  function findVoice() {
    if (!synth) return null;
    var voices = synth.getVoices() || [];
    var ja = voices.filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    // Preferimos voces locales (funcionan sin internet)
    ja.sort(function (a, b) { return (b.localService ? 1 : 0) - (a.localService ? 1 : 0); });
    return ja[0] || null;
  }

  function refresh() {
    var found = findVoice();
    var changed = (!!found) !== (!!voice);
    voice = found;
    if (synth && synth.getVoices().length) checked = true;
    if (changed || checked) listeners.forEach(function (fn) { fn(status()); });
  }

  /** 'sin-soporte' | 'buscando' | 'sin-voz' | 'lista' */
  function status() {
    if (!synth) return 'sin-soporte';
    if (voice) return 'lista';
    return checked ? 'sin-voz' : 'buscando';
  }

  function onStatus(fn) { listeners.push(fn); }

  function init() {
    if (!synth) return;
    refresh();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', refresh);
    else synth.onvoiceschanged = refresh;
    // Algunos navegadores nunca lanzan el evento: revisamos un par de veces
    setTimeout(refresh, 600);
    setTimeout(function () { checked = true; refresh(); }, 2500);
  }

  /**
   * Lee un texto en japonés. Devuelve false si no hay voz japonesa.
   * @param {string} text
   * @param {object} options { rate }
   */
  function speak(text, options) {
    if (!synth || !text) return false;
    if (!voice) voice = findVoice();
    if (!voice) return false;
    try {
      synth.cancel(); // corta lo que estuviera sonando
      var u = new SpeechSynthesisUtterance(String(text));
      u.voice = voice;
      u.lang = voice.lang || 'ja-JP';
      u.rate = (options && options.rate) || App.progress.state.settings.voiceRate || 0.85;
      if (options && options.pitch) u.pitch = options.pitch;
      if (options && typeof options.onend === 'function') {
        // Algunos navegadores no avisan el final: se llama una sola vez
        var done = false;
        var finish = function () { if (!done) { done = true; options.onend(); } };
        u.onend = finish;
        u.onerror = finish;
      }
      synth.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  // Qué decir para un kana: el campo "speak" si existe, si no el propio kana
  function textForKana(item) { return item.speak || item.kana; }

  /**
   * Lee varias frases seguidas (para «Escuchar todo» en los diálogos).
   * items: [{ text, pitch? }]. onEach(i) avisa cuál suena. Devuelve false sin voz.
   */
  var seqToken = 0;
  function speakSequence(items, onEach, onDone) {
    if (!synth || !findVoice()) return false;
    var token = ++seqToken;
    var i = 0;
    (function next() {
      if (token !== seqToken) return;
      if (i >= items.length) { if (onDone) onDone(); return; }
      if (onEach) onEach(i);
      var item = items[i++];
      speak(item.text, { pitch: item.pitch, onend: function () { setTimeout(next, 350); } });
    })();
    return true;
  }

  function stop() {
    seqToken++;
    try { if (synth) synth.cancel(); } catch (e) { /* nada */ }
  }

  App.voice = { init: init, speak: speak, speakSequence: speakSequence, stop: stop, status: status, onStatus: onStatus, textForKana: textForKana };
})(window.App = window.App || {});
