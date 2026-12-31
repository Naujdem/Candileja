import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, fuerzaDe } from '../js/motor.js';
import { catalogo, contarMazo, lideresDe } from '../js/cartas.js';
import { cambiarIA, jugarIA } from '../js/ia.js';

test('Posteridad suma 3 por cada ronda ya jugada, también con clima', () => {
  const p = crearPartida(['legado', 'mitos']);
  const c = { id: 's', ...catalogo('legado').find(x => x.nombre === 'José Asunción Silva') };
  p.jugadores[0].filas.D.push(c);
  assert.equal(fuerzaDe(p, 0, 'D', c), 3);
  p.historial.push({}, {});
  assert.equal(fuerzaDe(p, 0, 'D', c), 9);
  p.climas.push('D');
  assert.equal(fuerzaDe(p, 0, 'D', c), 7);
});

test('Legado: la reserva queda fuera del mazo base y hay tres líderes', () => {
  assert.equal(contarMazo('legado').total, 33);
  assert.equal(lideresDe('legado').length, 3);
});

test('partidas con toda la reserva de Legado terminan', () => {
  const todas = Object.fromEntries(catalogo('legado').filter(c => c.reserva).map(c => [c.nombre, 0]));
  for (let k = 0; k < 20; k++) {
    const p = crearPartida(['legado', 'mitos'], Math.random, [todas]);
    cambiarIA(p, 0); cambiarIA(p, 1);
    for (let n = 0; n < 200 && p.fase !== 'fin'; n++) jugarIA(p, p.turno);
    assert.equal(p.fase, 'fin');
  }
});
