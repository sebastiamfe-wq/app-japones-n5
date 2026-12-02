# GUIA de 日本語の道 (para quien mantiene la app)

Esta guía es para ti: explica cómo está hecha la app, cómo cambiar cosas y cómo publicarla.

---

## 1. Qué hace la app y cómo está organizada

Es una app web (HTML + CSS + JavaScript puro, sin librerías) para aprender japonés nivel N5. La **Fase 1** cubre:

- Bienvenida, prueba inicial opcional de hiragana, tiempo diario y meta semanal.
- El **camino** a N5: Escritura → Hiragana → Katakana → Pronunciación → (fases futuras, marcadas «Próximamente»).
- Lecciones de kana (sonido, trazos animados, truco, palabra de ejemplo, confusiones) y lecciones de texto.
- Práctica con 6 tipos de ejercicio y **repaso espaciado** (SRS).
- **Hoy te toca**: el plan del día según el tiempo elegido.
- **Libreta**: sellos, metas semanales y estadísticas que solo suman.
- Hojas para imprimir, bloque «Para tu cuaderno», exportar/importar progreso, ajustes y ayuda.
- Funciona con doble clic (`file://`) y como **PWA** instalable sin internet (con servidor).

La idea general: **los datos (contenido) están separados de la lógica**. Para corregir un carácter o una lección casi nunca hay que tocar la lógica.

Todo el código vive en un objeto global `App` (por ejemplo `App.romaji`, `App.srs`, `App.progress`). Cada archivo añade su parte con este patrón:

```js
(function (App) {
  // ... código del archivo ...
  App.algo = { ... };
})(window.App = window.App || {});
```

Usamos `<script>` normales en orden (no módulos ES) porque los módulos no funcionan al abrir con doble clic.

## 2. Mapa de archivos

```
index.html                 La página. Carga los CSS y los scripts EN ORDEN.
manifest.json              Datos para instalar la app (nombre, íconos, colores).
sw.js                      Service worker: modo sin internet y actualizaciones.
GUIA.md / README.md        Documentación.

css/
  base.css                 Colores (variables), letra, estructura, modo oscuro.
  componentes.css          Botones, ejercicios, visor de trazos, sellos, diálogos.
  pantallas.css            Detalles de cada pantalla.
  imprimir.css             Solo al imprimir.

fonts/                     Noto Sans JP (subconjunto) + OFL.txt (licencia).
assets/kanjivg/            SVG originales de KanjiVG + COPYING (licencia).
assets/iconos/             Íconos de la app.

js/config.js               ★ Nombre de la app, versión y versión del formato de datos.
js/fechas.js               Ayudas para fechas ("2026-12-01").
js/romaji.js               Convertidor romaji ↔ kana.
js/srs.js                  Motor de repaso espaciado (genérico).
js/progreso.js             Guardar, cargar, validar, exportar e importar.
js/kana.js                 Índice de kana y palabras (búsquedas rápidas).
js/avance.js               Reglas del camino: qué está abierto/dominado.
js/ui.js                   Herramientas de interfaz (h(), íconos, avisos, diálogos).
js/voz.js                  Audio con la voz del navegador.
js/trazos-vista.js         Dibuja y anima el orden de trazos.
js/sellos-svg.js           Dibuja los sellos.
js/logros.js               Sellos, metas semanales.
js/ejercicios.js           Tipos de ejercicio y reproductor de sesiones.
js/app.js                  Arranque, rutas (#/hoy, #/camino…), tiempo de estudio, service worker.

js/datos/                  ★ CONTENIDO (lo que más vas a editar)
  kana-hiragana.js         Todos los hiragana: romaji, truco, ejemplo, confusiones.
  kana-katakana.js         Todos los katakana.
  trazos.js                Orden de trazos (GENERADO, no editar a mano).
  palabras.js              Palabras para leer y dictado.
  camino.js                Módulos del camino y su orden.
  lecciones-*.js           Lecciones de cada módulo.
  sellos.js                Sellos de la libreta.

js/pantallas/              Una pantalla por archivo (hoy, camino, leccion, practica,
                           libreta, ajustes, imprimir, ayuda, bienvenida) + comunes.js.

pruebas/
  pruebas.html             Pruebas en el navegador.
  pruebas.js               Las pruebas.
  ejecutar-node.js         Pruebas en la terminal: node pruebas/ejecutar-node.js

herramientas/              Scripts de Node que se ejecutan a mano:
  generar-trazos.js        KanjiVG (SVG) → js/datos/trazos.js
  descargar-fuente.js      Descarga la fuente recortada a los caracteres usados.
  generar-iconos.js        Crea los íconos SVG.
```

## 3. Cómo funcionan las piezas importantes

### Repaso espaciado (js/srs.js)

Es un sistema de **cajas (tipo Leitner)**. Cada carácter es una "tarjeta" con una **etapa** (0 a 8):

| etapa      | 0   | 1  | 2  | 3  | 4   | 5   | 6   | 7    | 8    |
|------------|-----|----|----|----|-----|-----|-----|------|------|
| vuelve en  | hoy | 1d | 3d | 7d | 14d | 30d | 60d | 120d | 240d |

- Acierta una tarjeta que **tocaba** → sube una etapa y vuelve más tarde.
- Acierta **antes de tiempo** (practicando por gusto) → se anota, pero no sube: lo que prueba la memoria es recordar después de días.
- Falla → baja 1 etapa y vuelve hoy mismo (no vuelve a cero).
- **Dominado** = acertado en **3 días distintos** y etapa ≥ 3. Una vez dominado, se queda así (sin castigos).

El motor es **genérico**: trabaja con ids de texto (`kana:あ`). En la Fase 2 sirve tal cual para `vocab:ねこ` o `kanji:日`.

### Convertidor de romaji (js/romaji.js)

Recorre el texto de izquierda a derecha y en cada posición busca la sílaba **más larga** de la tabla (4, 3, 2, 1 letras). Casos especiales:

- `n`: `n'` → ん; `nn` → ん; `n` + consonante → ん (`shinbun`). `nn` + vocal: la segunda n empieza sílaba (`konnichiwa` → こんにちわ, `onna` → おんな).
- Consonante doble → っ (`kitte` → きって); `tch` → っち (`matcha`).
- Mientras se escribe, una `n` final queda como letra (puede ser «na»); al **comprobar** se convierte en ん.
- `-` → ー. Para katakana se convierte el resultado sumando 0x60 a cada código Unicode.

También hay `toHepburn()` (kana → romaji con macrones: きょう → kyō) para mostrar lecturas, y `checkReading()`, que dice si una respuesta es correcta, «casi» (solo falla una vocal larga o la っ) o incorrecta.

### Guardado del progreso (js/progreso.js)

- Todo el progreso es **un objeto** guardado en `localStorage` con la clave `nihongo-no-michi:progreso`. Cada acceso va en `try/catch`.
- Lleva `formatVersion`. Si en el futuro cambias la forma de los datos: sube `dataVersion` en `config.js` y añade un paso en `migrate()`.
- Todo lo que se carga (también los archivos importados) pasa por `sanitize()`, que copia campo por campo comprobando tipos, rangos y fechas. Un archivo dañado no rompe la app.
- Ojo: el progreso de `file://` (doble clic) y el de `http://localhost` o GitHub Pages son **distintos** (cada dirección tiene su propio almacenamiento).

### Seguridad

Ningún texto se pone con `innerHTML`: todo pasa por `h()` / `textContent` (ver `js/ui.js`). La negrita de las lecciones (`**así**`) se convierte con `App.ui.rich()`, que crea nodos, no HTML.

## 4. Cómo agregar o corregir contenido

Después de cualquier cambio: `node pruebas/ejecutar-node.js` (o abre `pruebas/pruebas.html`).

**Corregir un carácter**: busca la línea en `js/datos/kana-hiragana.js` o `kana-katakana.js` y cambia `mnemonic`, `sound` o `example`. La lectura del ejemplo en romaji se calcula sola; si es especial (partículas), añade `romaji: '...'`.

**Agregar una palabra**: añade una línea en `js/datos/palabras.js`:
```js
{ word: 'さかな', meaning: 'pescado' },
```
La app solo la pide cuando ella ya conoce todos sus kana.

**Agregar una lección**: escríbela en el `lecciones-*.js` del módulo (los tipos y campos están explicados al inicio de `lecciones-hiragana.js` y `lecciones-escritura.js`) y añade su id a la lista `lessons` del módulo en `js/datos/camino.js`.

**Agregar un sello**: añade un objeto en `js/datos/sellos.js` (estilo, texto, dibujo y condición `when`; están explicados arriba en el archivo).

**Agregar un archivo nuevo** (.js o .css): añádelo a `index.html` (en orden) **y** a la lista `ASSETS` de `sw.js`. La prueba de Node avisa si se te olvida.

**Caracteres nuevos con trazos** (por ejemplo kanji): descarga sus SVG de KanjiVG a `assets/kanjivg/` (nombre = código Unicode en hex de 5 cifras, p. ej. `065e5.svg` para 日), ajusta la lista en `herramientas/generar-trazos.js` y ejecuta `node herramientas/generar-trazos.js`.

**Kanji nuevos en los textos**: ejecuta `node herramientas/descargar-fuente.js` para que la fuente los incluya (si no, se ven con la fuente del sistema).

**Cambiar el nombre de la app**: en `js/config.js` (`name`). Cambia también, a mano, el `<title>` de `index.html`, la marca de la cabecera en `index.html` y `manifest.json`.

## 5. Cómo probarla en tu PC

**Con doble clic**: abre `index.html`. Funciona todo menos el modo sin internet (el service worker necesita servidor).

**Con servidor local** (para probar la instalación y el modo sin internet):
```bash
cd ~/Projects/japones-n5
python -m http.server 8000
```
Abre `http://localhost:8000`. Para probar sin internet: en Chrome, F12 → pestaña *Application* → *Service workers* (debe estar «activated») → pestaña *Network* → marca *Offline* y recarga.

**Pruebas**: `node pruebas/ejecutar-node.js` o `http://localhost:8000/pruebas/pruebas.html`.

**Ver en tamaño celular**: F12 → ícono de celular (Toggle device toolbar).

## 6. Publicarla en GitHub Pages

1. Crea un repositorio en GitHub y sube **todo el contenido** de la carpeta (index.html debe quedar en la raíz del repositorio).
2. En el repositorio: *Settings* → *Pages* → *Source: Deploy from a branch* → rama `main`, carpeta `/ (root)` → *Save*.
3. En uno o dos minutos estará en `https://TU-USUARIO.github.io/NOMBRE-REPO/`.
4. Tu hermana la abre en el celular y la instala (Más → Ayuda → «Instalar la app» lo explica: Chrome ⋮ → «Instalar aplicación»; iPhone: Compartir → «Agregar a inicio»).

> ⚠️ **No pongas datos personales en el código** (nombres, correos, teléfonos, fotos): el repositorio y la página van a ser **públicos**. El progreso de ella vive en su celular, no en GitHub.

Todas las rutas son relativas, así que funciona dentro de la subcarpeta `/NOMBRE-REPO/`.

## 7. Publicar actualizaciones sin que pierda su progreso

1. Haz tus cambios y corre las pruebas.
2. **Sube la versión** en `js/config.js`: `version: '1.0.0'` → `'1.0.1'` (cualquier cambio sirve; usa 1.0.1, 1.0.2… para arreglos y 1.1.0 para cosas nuevas).
3. Sube los archivos a GitHub.
4. Cuando ella abra la app, el service worker descarga la versión nueva y aparece **«Hay una versión nueva. Toca para actualizar»**. Al tocarlo, se recarga con la nueva.

Su progreso está en `localStorage`, que las actualizaciones no tocan. Solo si cambias la **forma** de los datos guardados debes subir `dataVersion` y escribir la migración (sección 3). Antes de cambios grandes, pídele que exporte su progreso por si acaso.

Si olvidas subir la versión, el service worker seguirá entregando la versión vieja guardada.

## 8. Qué preparar para la Fase 2 (vocabulario y siguientes)

- En `js/datos/camino.js`, quita `soon: true` del módulo y añade sus lecciones.
- El SRS ya sirve: usa ids como `vocab:たべる`. `App.srs.dueIds(cards, hoy, 'vocab:')` filtra por tipo.
- Nuevo tipo de lección: añade un `kind` en `js/pantallas/leccion.js` (función `buildSteps`) y, si hace falta, nuevos tipos de ejercicio en `js/ejercicios.js` (objeto `RENDER`).
- Si guardas datos nuevos (por ejemplo vocabulario propio), súbelo a `dataVersion: 2` y añade la migración en `progreso.js` + la validación en `sanitize()`.
- Ejecuta `descargar-fuente.js` cuando haya kanji nuevos, y `generar-trazos.js` para los trazos de kanji.
- Audio: la voz del navegador sirve; si quieres grabaciones reales, habría que añadir archivos de audio (y a `sw.js`).
- Sincronización automática con cuentas: fase futura (necesitará un servidor).

---

## Decisiones importantes tomadas

- **Algoritmo de repaso**: cajas tipo Leitner con intervalos fijos (más simple de entender que SM-2 y suficiente para kana). Fallar baja 1 etapa, no reinicia (más amable; un error no borra lo aprendido).
- **«Dominado»**: 3 días distintos de acierto + etapa 3. Es permanente (nunca se pierde).
- **Desbloqueo de módulos**: hay que terminar sus lecciones **y** dominar el 90 % de sus caracteres (no el 100 %, para que un carácter rebelde no bloquee todo). Las lecciones dentro de un módulo se abren al terminar la anterior.
- **Combinaciones (きゃ…) en el SRS**: son tarjetas propias; también cuentan para dominar el módulo.
- **Partículas al teclear**: se escriben como se ven (ha, he, wo), igual que en un teclado japonés real.
- **Romaji**: se puede poner en «siempre», «tocar para ver» o «nunca», separado para hiragana y katakana. La app propone esconderlo al dominar el 80 % y quitarlo al 95 %.
- **Días de estudio**: cuenta un día si respondió algo o estudió al menos 1 minuto. El tiempo solo se suma con la app visible y con actividad en los últimos 2 minutos.
- **Semana**: empieza el lunes. Si una meta no se cumple, pasa al historial sin ningún mensaje.
- **Fuente**: subconjunto de Noto Sans JP (~65 KB por peso) descargado de Google Fonts con los caracteres que usa la app.
- **Ejercicios sin voz**: si el dispositivo no tiene voz japonesa, «oír y elegir» muestra el romaji y el dictado muestra la lectura; nada se rompe.
- **Prueba inicial**: lo acertado queda en etapa 1 (vuelve mañana para confirmarlo). Las filas acertadas completas se marcan como lecciones terminadas.
- **Revisión del contenido (Fase 1)**: un revisor independiente comprobó el japonés, la claridad y la ausencia de presión. Se corrigieron: la explicación de ふ (labios casi juntos, sin redondear), datos de la fila や, varios textos y significados (すき, いくら, コンビニ), la corrección de lecturas (ahora acepta «konnichiwa», «otoosan», «pātī», «hanaji»…), opciones repetidas o que suenan igual (お/を, じ/ぢ) en los ejercicios, y el dictado ya no pide palabras imposibles de distinguir de oído (ぢ/づ, partículas, sonidos extranjeros). Un fallo ahora baja solo 1 etapa del repaso.
- **Se mantuvo a propósito**: Pronunciación va después de Katakana (así lo pediste en el plan; si prefieres abrirla antes, cambia `requires: 'katakana'` por `'hiragana'` en `js/datos/camino.js`). También se mantuvo el vocabulario colombiano (cauchera, esfero, tiquete, banano, computador).
- **Audio sin verificar**: este equipo no tiene voz japonesa, así que la pronunciación de cada kana suelto con la voz del celular no se pudo escuchar. Si alguno suena raro, añade `speak: 'palabra'` a ese carácter en `kana-*.js`.
