# 日本語の道 · Nihongo no Michi

App web para aprender japonés nivel **N5** desde cero, paso a paso y sin presión.
Fase 1: escritura japonesa, hiragana, katakana y pronunciación.
Versión 1.1: el **Dōjō** (道場), práctica libre por temas, aparte del camino.
Versión 1.2: cuatro pestañas (Camino, Dōjō, Libreta, Más), «Practicar» en cada lección, repaso discreto, meta diaria opcional e instalación como app en Android.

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
- Textos, trucos para recordar, ejercicios y sellos: originales de este proyecto.
