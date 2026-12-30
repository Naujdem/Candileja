import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo, contarMazo, MIN_UNIDADES } from '../js/cartas.js';
import { crearPartida } from '../js/motor.js';
import { accionMazo, mazoGuardado, resumenMazo } from '../js/mazo.js';

test('las cartas quitadas no salen en la partida', () => {
  const p = crearPartida(['mitos', 'fiesta'], Math.random, [{ 'Brujas': 2, 'Neblina': 1 }]);
  const nombres = j => [...p.jugadores[j].mazo, ...p.jugadores[j].mano].map(c => c.nombre);
  assert.equal(nombres(0).length, 29);
  assert.equal(nombres(0).filter(n => n === 'Brujas').length, 1);
  assert.ok(!nombres(0).includes('Neblina'));
  assert.equal(nombres(1).length, 40);
});

test('un mazo guardado por debajo del mínimo se ignora', () => {
  const quitadas = { 'Brujas': 3, 'Duendes': 3, 'El Guando': 1 };
  assert.ok(!contarMazo('mitos', quitadas).valido);
  assert.equal(crearMazo('mitos', 'a', quitadas).length, 32);
});

test('tocar quita copias de una en una, respeta el mínimo y luego las devuelve', () => {
  const cuantas = () => contarMazo('mitos', mazoGuardado('mitos')).unidades;
  const tocar = v => accionMazo('copias', v);
  for (const v of ['Brujas', 'Brujas', 'Brujas', 'Duendes', 'Duendes', 'Duendes']) tocar(v);
  assert.equal(cuantas(), MIN_UNIDADES);
  tocar('El Guando'); // está completa y no se puede quitar
  assert.equal(cuantas(), MIN_UNIDADES);
  tocar('Brujas'); // vuelven todas
  assert.equal(cuantas(), MIN_UNIDADES + 3);
});

test('el resumen cuenta por fila y héroes, sin las cartas quitadas', () => {
  const completo = resumenMazo('mitos');
  assert.equal(completo.heroes, 3);
  const sin = resumenMazo('mitos', { 'Brujas': 3, 'El Poira': 1 });
  assert.equal(sin.D, completo.D - 4);
  assert.equal(sin.C, completo.C - 1); // El Poira es C/D
});
