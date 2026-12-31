import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { catalogo, FACCIONES, LIDERES } from '../js/cartas.js';
import { dibujo } from '../js/arte.js';

const sw = readFileSync('sw.js', 'utf8');
const revisar = n => assert.ok(dibujo(n) && existsSync(dibujo(n)) && sw.includes(`'${dibujo(n)}'`), n);

test('todas las cartas tienen su dibujo, guardado para jugar sin datos', () => {
  for (const f of Object.keys(FACCIONES)) catalogo(f).forEach(c => revisar(c.nombre));
});

test('todos los líderes tienen su dibujo', () => {
  Object.keys(LIDERES).forEach(revisar);
});

test('el Espanto de Aparición tiene su dibujo', () => revisar('Espanto'));
