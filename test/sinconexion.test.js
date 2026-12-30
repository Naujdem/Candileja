import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('todos los archivos del juego quedan guardados para jugar sin datos', () => {
  const sw = readFileSync('sw.js', 'utf8');
  for (const carpeta of ['css', 'js', 'arte']) {
    for (const f of readdirSync(carpeta)) assert.ok(sw.includes(`'${carpeta}/${f}'`), `falta ${carpeta}/${f} en sw.js`);
  }
});
