import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, fuerzaDe } from '../js/motor.js';
import { catalogo, contarMazo, lideresDe } from '../js/cartas.js';
import { cambiarIA, jugarIA } from '../js/ia.js';

const carta = (nombre, faccion = 'resistencia', id = nombre) => ({ id, ...catalogo(faccion).find(c => c.nombre === nombre) });

test('Emboscada suma 4 solo mientras el rival tenga más cartas en la fila', () => {
  const p = crearPartida(['resistencia', 'mitos']);
  const c = carta('Flecheros Yariguíes');
  p.jugadores[0].filas.D.push(c);
  assert.equal(fuerzaDe(p, 0, 'D', c), 3);
  p.jugadores[1].filas.D.push(carta('Brujas', 'mitos', 'a'), carta('Brujas', 'mitos', 'b'));
  assert.equal(fuerzaDe(p, 0, 'D', c), 7);
  p.climas.push('D');
  assert.equal(fuerzaDe(p, 0, 'D', c), 5);
});

test('Resistencia: la reserva queda fuera del mazo base y hay tres líderes', () => {
  assert.equal(contarMazo('resistencia').total, 33);
  assert.equal(lideresDe('resistencia').length, 3);
});

test('partidas con toda la reserva de Resistencia terminan', () => {
  const todas = Object.fromEntries(catalogo('resistencia').filter(c => c.reserva).map(c => [c.nombre, 0]));
  for (let k = 0; k < 20; k++) {
    const p = crearPartida(['resistencia', 'mitos'], Math.random, [todas]);
    cambiarIA(p, 0); cambiarIA(p, 1);
    for (let n = 0; n < 200 && p.fase !== 'fin'; n++) jugarIA(p, p.turno);
    assert.equal(p.fase, 'fin');
  }
});
