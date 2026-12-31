import test from 'node:test';
import assert from 'node:assert';
import { crearMazo } from '../js/cartas.js';
import { ORDEN, mazoCarrera } from '../js/carrera.js';

test('mazo inicial de carrera: tamaño justo y sin héroes', () => {
  for (const f of ORDEN) {
    const mazo = crearMazo(f, 'x', mazoCarrera(f));
    assert.equal(mazo.filter(c => !c.efecto).length, f === 'fiesta' ? 27 : 19);
    assert.equal(mazo.filter(c => c.efecto).length, 4);
    assert.ok(!mazo.some(c => c.heroe));
  }
});
