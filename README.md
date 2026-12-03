# 日本語の道 · Nihongo no Michi

App web para aprender japonés nivel **N5** desde cero, paso a paso y sin presión.
Fase 1: escritura japonesa, hiragana, katakana y pronunciación.
Versión 1.1: el **Dōjō** (道場), práctica libre por temas, aparte del camino.
Versión 1.2: cuatro pestañas (Camino, Dōjō, Libreta, Más), «Practicar» en cada lección, repaso discreto, meta diaria opcional e instalación como app en Android.
Versión 1.3 (Fase 2A): vocabulario por situaciones con furigana, gramática en orden, diálogos con juego de roles, shadowing con grabación (que no se guarda), temas de partículas en el Dōjō y un modo de prueba (`?dev=1`).
Versión 1.4: arreglo del bloqueo al terminar Hiragana, modo administrador escondido (para reconstruir el progreso), copias de seguridad automáticas con pantalla para restaurarlas y recordatorio mensual de exportar.

- Funciona abriendo `index.html` con doble clic, o publicada (GitHub Pages) como app instalable que funciona sin internet.
- HTML, CSS y JavaScript puro, sin librerías ni CDNs.
- Pruebas: `node pruebas/ejecutar-node.js` o abre `pruebas/pruebas.html`.

La guía completa para mantenerla está en **[GUIA.md](GUIA.md)**.

## Créditos y licencias

- **Orden de trazos**: [KanjiVG](https://kanjivg.tagaini.net), © Ulrich Apel y colaboradores, licencia
  [Creative Commons Atribución-CompartirIgual 3.0 (CC BY-SA 3.0)](https://creativecommons.org/licenses/by-sa/3.0/).
  Los SVG originales están en `assets/kanjivg/` junto con su licencia (`COPYING`); `js/datos/trazos.js` es una
  conversión de esos datos y se distribuye bajo la misma licencia CC BY-SA 3.0.
- **Fuente**: Noto Sans JP (subconjunto), licencia SIL Open Font License 1.1 (`fonts/OFL.txt`).
- **Audio**: voz del sistema (Web Speech API); no se incluyen grabaciones.
- **Vocabulario**: lecturas y tipos comprobados con [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html), © Electronic Dictionary
  Research and Development Group (EDRDG), licencia [CC BY-SA 4.0](https://www.edrdg.org/edrdg/licence.html).
  `pruebas/jmdict-n5.js` contiene datos derivados de JMdict y se distribuye bajo la misma licencia.
- **Lista N5 de referencia**: listas JLPT de Jonathan Waller, [tanos.co.uk](https://www.tanos.co.uk/jlpt/), licencia
  Creative Commons BY (copia usada: [open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks)).
- Textos, significados en español, frases de ejemplo, diálogos, explicaciones, trucos para recordar, ejercicios y sellos:
  originales de este proyecto.
