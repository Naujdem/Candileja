import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, fuerzaDe } from '../js/motor.js';
import { catalogo, contarMazo, lideresDe } from '../js/cartas.js';
import { cambiarIA, jugarIA } from '../js/ia.js';

test('el clima no afecta a una carta Aclimatada', () => {
  const p = crearPartida(['naturaleza', 'mitos']);
  const c = { id: 'v', ...catalogo('naturaleza').find(x => x.nombre === 'Venado de Páramo') };
  p.jugadores[0].filas.C.push(c);
  p.climas.push('C');
  assert.equal(fuerzaDe(p, 0, 'C', c), 3);
});

test('Naturaleza: la reserva queda fuera del mazo base y hay tres líderes', () => {
  assert.equal(contarMazo('naturaleza').total, 33);
  assert.equal(lideresDe('naturaleza').length, 3);
});

test('partidas con toda la reserva de Naturaleza terminan', () => {
  const todas = Object.fromEntries(catalogo('naturaleza').filter(c => c.reserva).map(c => [c.nombre, 0]));
  for (let k = 0; k < 20; k++) {
    const p = crearPartida(['naturaleza', 'mitos'], Math.random, [todas]);
    cambiarIA(p, 0); cambiarIA(p, 1);
    for (let n = 0; n < 200 && p.fase !== 'fin'; n++) jugarIA(p, p.turno);
    assert.equal(p.fase, 'fin');
  }
});
