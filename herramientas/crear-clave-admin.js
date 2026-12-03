/*
 * crear-clave-admin.js — Crea (o cambia) la clave del modo administrador.
 *
 * Uso, desde la carpeta del proyecto:
 *     node herramientas/crear-clave-admin.js
 *
 * Te pide la clave dos veces SIN mostrarla mientras escribes, genera una
 * «sal» aleatoria y calcula PBKDF2-SHA-256 (600 000 iteraciones). Escribe
 * js/admin-config.js con la sal y el resultado. LA CLAVE NO SE GUARDA en
 * ningún lado: ni en el archivo, ni en el repositorio, ni en la terminal.
 *
 * Para cambiar la clave, vuelve a ejecutarlo: reemplaza el archivo.
 * Para quitar el modo admin, borra js/admin-config.js.
 *
 * Recuerda: es un candado contra accidentes, no seguridad real (ver
 * js/admin.js y la GUIA). Aun así, usa una clave larga (una frase de varias
 * palabras es ideal): el archivo es público y alguien podría probar claves
 * contra él en su propio computador.
 */
'use strict';
var crypto = require('crypto');
var fs = require('fs');
var path = require('path');

var ITERATIONS = 600000;   // recomendación actual (OWASP) para PBKDF2-SHA-256
var MIN_LENGTH = 10;
var OUT = path.join(__dirname, '..', 'js', 'admin-config.js');

/** Lo mismo que App.admin.derive() en el navegador: PBKDF2-SHA-256, 32 bytes, base64. */
function derive(password, saltB64, iterations) {
  return crypto.pbkdf2Sync(Buffer.from(String(password).normalize('NFC'), 'utf8'), Buffer.from(saltB64, 'base64'), iterations, 32, 'sha256').toString('base64');
}

function configText(saltB64, hashB64, iterations) {
  return [
    '/*',
    ' * admin-config.js — GENERADO por herramientas/crear-clave-admin.js. No lo edites a mano.',
    ' *',
    ' * Aquí NO está la clave: solo una sal aleatoria y el resultado de PBKDF2-SHA-256.',
    ' * Comprobar una clave exige repetir el cálculo, que es lento a propósito.',
    ' * Para cambiar la clave, vuelve a ejecutar el script. Para quitar el modo admin, borra este archivo.',
    ' * Creado: ' + new Date().toISOString().slice(0, 10),
    ' */',
    'self.APP_ADMIN = {',
    "  algorithm: 'PBKDF2-SHA-256',",
    '  iterations: ' + iterations + ',',
    "  salt: '" + saltB64 + "',",
    "  hash: '" + hashB64 + "'",
    '};',
    ''
  ].join('\n');
}

/** Pide un texto sin mostrar lo que se escribe (ni asteriscos). */
function askHidden(question) {
  return new Promise(function (resolve, reject) {
    var stdin = process.stdin;
    if (!stdin.isTTY) { reject(new Error('Ejecuta el script en una terminal (no con la entrada redirigida).')); return; }
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    var value = '';
    function done(err) {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener('data', onData);
      process.stdout.write('\n');
      if (err) reject(err); else resolve(value);
    }
    function onData(chunk) {
      for (var i = 0; i < chunk.length; i++) {
        var c = chunk[i];
        if (c === '\u001b') {
          // Tecla especial (flechas, Supr, Inicio…): ESC [ … letra o ~. Se ignora entera.
          i++;
          if (chunk[i] === '[' || chunk[i] === 'O') { i++; while (i < chunk.length && !/[A-Za-z~]/.test(chunk[i])) i++; }
          continue;
        }
        if (c === '\r' || c === '\n') { done(); return; }
        if (c === '\u0003') { done(new Error('Cancelado.')); return; }          // Ctrl+C
        if (c === '\u0004') { done(new Error('Cancelado.')); return; }          // Ctrl+D
        if (c === '\u007f' || c === '\b') { value = Array.from(value).slice(0, -1).join(''); continue; } // borrar
        if (c < ' ') continue;                                                  // otras teclas de control
        value += c;
      }
    }
    stdin.on('data', onData);
  });
}

function main() {
  console.log('Clave del modo administrador de 日本語の道');
  console.log('Lo que escribas NO se verá en pantalla. Mínimo ' + MIN_LENGTH + ' caracteres; una frase larga es ideal.\n');
  var first;
  askHidden('Clave: ').then(function (a) {
    first = a;
    if (Array.from(first).length < MIN_LENGTH) throw new Error('La clave es muy corta (mínimo ' + MIN_LENGTH + ' caracteres). No se cambió nada.');
    return askHidden('Repite la clave: ');
  }).then(function (b) {
    if (b !== first) throw new Error('Las dos claves no coinciden. No se cambió nada.');
    console.log('Calculando (puede tardar unos segundos)…');
    var salt = crypto.randomBytes(16).toString('base64');
    var hash = derive(first, salt, ITERATIONS);
    first = null;
    var existed = fs.existsSync(OUT);
    fs.writeFileSync(OUT, configText(salt, hash, ITERATIONS));
    console.log((existed ? 'Clave cambiada' : 'Clave creada') + ': se escribió js/admin-config.js (sin la clave, solo la sal y el hash).');
    console.log('Ahora: sube la versión en js/config.js y publica (sube también js/admin-config.js).');
  }).catch(function (e) {
    console.error('\n' + e.message);
    process.exitCode = 1;
  });
}

module.exports = { derive: derive, configText: configText, ITERATIONS: ITERATIONS };
if (require.main === module) main();
