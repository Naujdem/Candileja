import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo } from '../js/cartas.js';
import { crearPartida, confirmarCambio, jugarCarta } from '../js/motor.js';

test('un instrumento vallenato trae a los otros dos', () => {
  const p = crearPartida(['fiesta', 'mitos']);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  const jug = p.jugadores[0], todo = crearMazo('fiesta', 'g');
  const de = n => todo.find(c => c.nombre === n);
  jug.mano = [de('Acordeón'), de('Arepas')];
  jug.mazo = [de('Caja Vallenata'), de('Guacharaca'), de('Cununos')];
  p.turno = 0;
  assert.ok(jugarCarta(p, 0, jug.mano[0].id, { fila: 'D' }));
  assert.equal(jug.filas.D.length, 3);
});
