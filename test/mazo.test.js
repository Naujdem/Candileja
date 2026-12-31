import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo, contarMazo, MIN_UNIDADES, minUnidades } from '../js/cartas.js';
import { crearPartida } from '../js/motor.js';
import { accionMazo, mazoGuardado, resumenMazo, liderGuardado } from '../js/mazo.js';

test('las cartas quitadas no salen en la partida', () => {
  const p = crearPartida(['mitos', 'fiesta'], Math.random, [{ 'Brujas': 2, 'Neblina': 1 }]);
  const nombres = j => [...p.jugadores[j].mazo, ...p.jugadores[j].mano].map(c => c.nombre);
  assert.equal(nombres(0).length, 31);
  assert.equal(nombres(0).filter(n => n === 'Brujas').length, 1);
  assert.ok(!nombres(0).includes('Neblina'));
  assert.equal(nombres(1).length, 42);
});

test('un mazo guardado por debajo del mínimo se ignora', () => {
  const quitadas = { 'Brujas': 3, 'Duendes': 3, 'El Guando': 1 };
  assert.ok(!contarMazo('mitos', quitadas).valido);
  assert.equal(crearMazo('mitos', 'a', quitadas).length, 34);
});

test('cada toque mueve una copia y respeta el mínimo de unidades', () => {
  const cuantas = () => contarMazo('mitos', mazoGuardado('mitos')).unidades;
  for (const v of ['Brujas', 'Brujas', 'Brujas', 'Duendes', 'Duendes', 'Duendes']) accionMazo('quitar', v);
  assert.equal(cuantas(), MIN_UNIDADES);
  accionMazo('quitar', 'El Guando'); // ya está en el mínimo
  assert.equal(cuantas(), MIN_UNIDADES);
  accionMazo('poner', 'Brujas');
  assert.equal(cuantas(), MIN_UNIDADES + 1);
});

test('el líder cambia al tocarlo y queda guardado', () => {
  const primero = liderGuardado('mitos');
  accionMazo('lidermazo');
  assert.notEqual(liderGuardado('mitos'), primero);
});

test('el resumen cuenta por fila y héroes, sin las cartas quitadas', () => {
  const completo = resumenMazo('mitos');
  assert.equal(completo.heroes, 3);
  const sin = resumenMazo('mitos', { 'Brujas': 3, 'El Hombre Caimán': 1 });
  assert.equal(sin.D, completo.D - 3);
  assert.equal(sin.C, completo.C - 1); // El Hombre Caimán es C
});

test('Fiesta exige 30 unidades; las demás, 23', () => {
  assert.equal(minUnidades('fiesta'), 31);
  assert.equal(minUnidades('mitos'), MIN_UNIDADES);
  assert.equal(contarMazo('fiesta', { Arepas: 3 }).valido, false);
  assert.equal(contarMazo('fiesta', { Achiras: 2 }).valido, true);
});
