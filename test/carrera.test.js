import test from 'node:test';
import assert from 'node:assert';
import { crearMazo } from '../js/cartas.js';
import { ORDEN, mazoCarrera, cartasGanadas } from '../js/carrera.js';

test('mazo inicial de carrera: tamaño justo y sin héroes', () => {
  for (const f of ORDEN) {
    const mazo = crearMazo(f, 'x', mazoCarrera(f));
    assert.equal(mazo.filter(c => !c.efecto).length, f === 'fiesta' ? 27 : 19);
    assert.equal(mazo.filter(c => c.efecto).length, 4);
    assert.ok(!mazo.some(c => c.heroe));
  }
});

test('los premios del territorio entran al mazo', () => {
  for (const f of ORDEN) {
    const ganadas = cartasGanadas(f, 5);
    assert.equal(ganadas.length, 4);
    assert.ok(ganadas.every(Boolean));
    const antes = crearMazo(f, 'x', mazoCarrera(f));
    const despues = crearMazo(f, 'x', mazoCarrera(f, 0, ganadas));
    assert.equal(despues.length, antes.length + 4);
    assert.equal(despues.filter(c => c.heroe).length, 1);
  }
});
