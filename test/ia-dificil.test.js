import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio } from '../js/motor.js';
import { cambiarIA, jugarIA } from '../js/ia.js';
import { imaginar, decidirDificil, jugarDificil } from '../js/ia-dificil.js';

const FIJO = { ms: 1e9, muestras: 8 };
function lista(azar = Math.random) {
  const p = crearPartida(['mitos', 'fiesta'], azar);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  p.turno = 1;
  return p;
}
const ids = l => l.map(c => c.id).sort();

test('imaginar reparte lo oculto sin tocar la partida real', () => {
  const p = lista();
  const antes = JSON.stringify(p);
  const c = imaginar(p, 1, Math.random);
  assert.equal(c.jugadores[0].mano.length, p.jugadores[0].mano.length);
  assert.deepEqual(ids([...c.jugadores[0].mano, ...c.jugadores[0].mazo]), ids([...p.jugadores[0].mano, ...p.jugadores[0].mazo]));
  assert.deepEqual(ids(c.jugadores[1].mano), ids(p.jugadores[1].mano));
  assert.equal(JSON.stringify(p), antes);
});

test('no hace trampa: su jugada no cambia si cambia tu mano oculta', () => {
  const p = lista(() => 0.3);
  const antes = JSON.stringify(decidirDificil(p, 1, FIJO));
  const tu = p.jugadores[0];
  const todo = [...tu.mano, ...tu.mazo].reverse();
  tu.mano = todo.slice(0, tu.mano.length);
  tu.mazo = todo.slice(tu.mano.length);
  assert.equal(JSON.stringify(decidirDificil(p, 1, FIJO)), antes);
});

test('siempre hace jugadas válidas hasta terminar', () => {
  for (let n = 0; n < 3; n++) {
    const p = lista();
    cambiarIA(p, 0);
    while (p.fase === 'juego') assert.ok(p.turno === 1 ? jugarDificil(p, 1, FIJO) : jugarIA(p, 0));
  }
});
