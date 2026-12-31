import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio, jugarCarta } from '../js/motor.js';
import { catalogo, contarMazo, lideresDe } from '../js/cartas.js';

const carta = (nombre, faccion = 'fiesta') => ({ id: `t-${nombre}`, ...catalogo(faccion).find(c => c.nombre === nombre) });
function partida() {
  const p = crearPartida(['fiesta', 'mitos'], () => 0.5);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  p.turno = 0;
  return p;
}
function jugarTendero(p) {
  const c = carta('El Tendero');
  p.jugadores[0].mano.push(c);
  const antes = p.jugadores[0].mano.length;
  assert.ok(jugarCarta(p, 0, c.id, { fila: 'C' }));
  return p.jugadores[0].mano.length - antes;
}

test('Ñapa roba 1 carta si vas perdiendo', () => {
  const p = partida();
  p.jugadores[1].filas.C.push(carta('El Mohán', 'mitos'));
  assert.equal(jugarTendero(p), 0); // sale 1 y entra 1
});

test('Ñapa no roba si vas ganando o empatas', () => {
  assert.equal(jugarTendero(partida()), -1);
});

test('Fiesta: la reserva queda fuera del mazo base y hay tres líderes', () => {
  assert.equal(contarMazo('fiesta').total, contarMazo('fiesta', { 'El Tendero': 1 }).total);
  assert.equal(lideresDe('fiesta').length, 3);
});
