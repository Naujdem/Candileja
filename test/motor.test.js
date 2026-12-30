import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo } from '../js/cartas.js';
import { crearPartida, cambiarCarta, confirmarCambio, jugarCarta, pasar } from '../js/motor.js';

function lista() {
  const p = crearPartida();
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  return p;
}
const jugarPrimera = p => jugarCarta(p, p.turno, p.jugadores[p.turno].mano[0].id, p.jugadores[p.turno].mano[0].filas[0]);

test('cada facción tiene 24 cartas', () => {
  assert.equal(crearMazo('mitos', 'a').length, 24);
  assert.equal(crearMazo('fiesta', 'b').length, 24);
});

test('solo se pueden cambiar 2 cartas y no vuelve la misma', () => {
  const p = crearPartida();
  for (let i = 0; i < 2; i++) {
    const id = p.jugadores[0].mano[0].id;
    assert.ok(cambiarCarta(p, 0, id));
    assert.notEqual(p.jugadores[0].mano[0].id, id);
  }
  assert.ok(!cambiarCarta(p, 0, p.jugadores[0].mano[0].id));
  assert.equal(p.jugadores[0].mano.length + p.jugadores[0].mazo.length, 24);
});

test('turnos: se alternan y quien pasa no vuelve a jugar', () => {
  const p = lista();
  const a = p.turno;
  jugarPrimera(p);
  assert.equal(p.turno, 1 - a);
  pasar(p, 1 - a);
  assert.equal(p.turno, a);
  jugarPrimera(p);
  assert.equal(p.turno, a);
  assert.ok(!pasar(p, 1 - a));
});

test('dos rondas ganadas terminan la partida', () => {
  const p = lista();
  const a = p.turno;
  for (let r = 0; r < 2; r++) {
    if (p.turno !== a) pasar(p, p.turno);
    jugarPrimera(p);
    if (p.turno !== a) pasar(p, p.turno);
    pasar(p, a);
  }
  assert.equal(p.fase, 'fin');
  assert.equal(p.ganador, a);
});

test('dos empates terminan en empate', () => {
  const p = lista();
  for (let i = 0; i < 4; i++) pasar(p, p.turno);
  assert.equal(p.fase, 'fin');
  assert.equal(p.ganador, null);
});

test('1000 partidas al azar siempre terminan sin perder cartas', () => {
  for (let n = 0; n < 1000; n++) {
    const p = lista();
    for (let paso = 0; p.fase === 'juego' && paso < 100; paso++) {
      if (Math.random() < 0.2) pasar(p, p.turno); else jugarPrimera(p);
    }
    assert.equal(p.fase, 'fin');
    for (const j of p.jugadores) {
      const enMesa = Object.values(j.filas).flat().length;
      assert.equal(j.mazo.length + j.mano.length + j.descarte.length + enMesa, 24);
    }
  }
});
