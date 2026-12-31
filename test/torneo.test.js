import test from 'node:test';
import assert from 'node:assert/strict';
import { CUPOS, crearTorneo, anotarDuelo, anotarCruce, miCruce } from '../js/torneo.js';

test('el torneo termina con cualquier número de personas', () => {
  for (const cupos of CUPOS) for (let n = 1; n <= cupos; n++) {
    const t = crearTorneo(cupos, Array(n).fill('mitos'));
    assert.equal(t.rondas[0].flatMap(c => [c.a, c.b]).filter(x => x.humano).length, n);
    for (let k = 0; miCruce(t) && k < cupos; k++) anotarDuelo(t, miCruce(t).a);
    assert.ok(t.campeon);
  }
});

test('con 3 personas, dos se enfrentan y la otra juega contra la IA', () => {
  const [x, y] = crearTorneo(4, ['mitos', 'fiesta', 'legado']).rondas[0];
  assert.ok(x.a.humano && x.b.humano && y.a.humano && !y.b.humano);
});

test('si pierdes, las IA terminan el torneo', () => {
  const t = crearTorneo(8, ['fiesta']);
  anotarDuelo(t, miCruce(t).b);
  assert.ok(t.campeon && !t.campeon.humano);
});

test('a distancia se pueden anotar los cruces en cualquier orden', () => {
  const t = crearTorneo(8, Array(8).fill('mitos'));
  while (!t.campeon) anotarCruce(t, t.rondas.at(-1).findLastIndex(c => !c.ganador), 1);
  assert.equal(t.rondas.length, 3);
});
