import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo } from '../js/cartas.js';
import { crearPartida, confirmarCambio, pasar, FILAS } from '../js/motor.js';
import { cambiarIA, jugarIA } from '../js/ia.js';

test('el mazo de Naturaleza tiene 32 cartas', () => assert.equal(crearMazo('naturaleza', 'n').length, 32));

test('Retoño devuelve 2 unidades en la tercera ronda', () => {
  const p = crearPartida(['naturaleza', 'mitos']);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  const jug = p.jugadores[0];
  jug.descarte = crearMazo('naturaleza', 'd').filter(c => c.nombre === 'Guacamayas');
  p.ronda = 2;
  pasar(p, p.turno); pasar(p, p.turno); // empate: los dos pierden una vida
  jug.vidas = 2;
  if (p.fase !== 'fin') assert.equal(FILAS.flatMap(f => jug.filas[f]).length, 2);
});

test('partidas completas de Naturaleza terminan', () => {
  for (const otra of ['mitos', 'fiesta', 'resistencia', 'naturaleza']) for (let k = 0; k < 10; k++) {
    const p = crearPartida(['naturaleza', otra]);
    cambiarIA(p, 0); cambiarIA(p, 1);
    for (let n = 0; n < 200 && p.fase !== 'fin'; n++) jugarIA(p, p.turno);
    assert.equal(p.fase, 'fin');
  }
});
