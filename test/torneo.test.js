import test from 'node:test';
import assert from 'node:assert/strict';
import { CUPOS, crearTorneo, anotarDuelo, miCruce } from '../js/torneo.js';

test('ganando todos tus duelos quedas campeón', () => {
  for (const cupos of CUPOS) {
    const t = crearTorneo(cupos, 'mitos');
    while (miCruce(t)) anotarDuelo(t, true);
    assert.equal(t.campeon.nombre, 'Tú');
    assert.equal(t.rondas.length, Math.log2(cupos));
  }
});

test('si pierdes, las IA terminan el torneo', () => {
  const t = anotarDuelo(crearTorneo(8, 'fiesta'), false);
  assert.ok(t.campeon && !t.campeon.tuyo);
  assert.equal(t.rondas.length, 3);
});
