import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo } from '../js/cartas.js';
import { crearPartida, cambiarCarta, confirmarCambio, jugarCarta, pasar, opciones } from '../js/motor.js';

function lista() {
  const p = crearPartida();
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  return p;
}
// Juega la primera unidad sin habilidad que encuentre (o una carta inventada).
const jugarPrimera = p => {
  const jug = p.jugadores[p.turno];
  const c = { id: `x${Math.random()}`, nombre: 'Prueba', fuerza: 5, filas: ['C'], habilidad: '' };
  jug.mano[0] = c;
  return jugarCarta(p, p.turno, c.id, { fila: 'C' });
};

test('cada mazo tiene sus cartas completas', () => {
  assert.equal(crearMazo('mitos', 'a').length, 32);
  assert.equal(crearMazo('fiesta', 'b').length, 40);
});

test('solo se pueden cambiar 2 cartas y no vuelve la misma', () => {
  const p = crearPartida();
  for (let i = 0; i < 2; i++) {
    const id = p.jugadores[0].mano[0].id;
    assert.ok(cambiarCarta(p, 0, id));
    assert.notEqual(p.jugadores[0].mano[0].id, id);
  }
  assert.ok(!cambiarCarta(p, 0, p.jugadores[0].mano[0].id));
  assert.equal(p.jugadores[0].mano.length + p.jugadores[0].mazo.length, 32);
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

test('1000 partidas con jugadas al azar terminan sin perder ni duplicar cartas', () => {
  for (let n = 0; n < 1000; n++) {
    const p = lista();
    for (let paso = 0; p.fase === 'juego' && paso < 300; paso++) {
      const j = p.turno;
      const jugadas = p.jugadores[j].mano.flatMap(c => opciones(p, j, c).map(o => [c.id, o]));
      if (!jugadas.length || Math.random() < 0.15) assert.ok(pasar(p, j));
      else assert.ok(jugarCarta(p, j, ...jugadas[Math.floor(Math.random() * jugadas.length)]));
    }
    assert.equal(p.fase, 'fin');
    const ids = p.jugadores.flatMap(j => [...j.mazo, ...j.mano, ...j.descarte, ...Object.values(j.filas).flat()]).map(c => c.id);
    assert.equal(ids.length, 72);
    assert.equal(new Set(ids).size, 72);
  }
});
