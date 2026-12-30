import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { crearMazo, LIDERES } from '../js/cartas.js';
import { dibujo } from '../js/arte.js';

const sinDibujo = ['La Bruja Mayor', 'Acordeón', 'Caja Vallenata', 'Guacharaca', 'Marimba de Chonta', 'Cununos', 'Las Gaitas', 'Achiras'];

test('todas las cartas tienen su dibujo', () => {
  for (const c of [...crearMazo('mitos', 'm'), ...crearMazo('fiesta', 'f')]) {
    if (sinDibujo.includes(c.nombre)) continue;
    assert.ok(dibujo(c.nombre) && existsSync(dibujo(c.nombre)), c.nombre);
  }
});

test('los líderes tienen su dibujo (nuevas facciones: pendiente)', () => {
  for (const n of Object.keys(LIDERES).filter(n => ['mitos', 'fiesta'].includes(LIDERES[n].faccion) && !sinDibujo.includes(n))) assert.ok(dibujo(n) && existsSync(dibujo(n)), n);
});
