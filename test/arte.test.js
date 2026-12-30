import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { crearMazo } from '../js/cartas.js';
import { dibujo } from '../js/arte.js';

test('todas las cartas tienen su dibujo', () => {
  for (const c of [...crearMazo('mitos', 'm'), ...crearMazo('fiesta', 'f')]) {
    assert.ok(dibujo(c.nombre) && existsSync(dibujo(c.nombre)), c.nombre);
  }
});
