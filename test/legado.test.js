import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo } from '../js/cartas.js';
import { crearPartida, confirmarCambio, pasar } from '../js/motor.js';
import { cambiarIA, jugarIA } from '../js/ia.js';

test('el mazo de Legado tiene 33 cartas', () => assert.equal(crearMazo('legado', 'l').length, 33));

test('el Legado gana los empates', () => {
  const p = crearPartida(['legado', 'mitos']);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  pasar(p, p.turno); pasar(p, p.turno);
  assert.equal(p.historial[0].ganador, 0);
  assert.deepEqual(p.jugadores.map(j => j.vidas), [2, 1]);
});

test('partidas completas de Legado terminan', () => {
  for (const otra of ['mitos', 'fiesta', 'resistencia', 'naturaleza', 'legado']) for (let k = 0; k < 10; k++) {
    const p = crearPartida(['legado', otra]);
    cambiarIA(p, 0); cambiarIA(p, 1);
    for (let n = 0; n < 200 && p.fase !== 'fin'; n++) jugarIA(p, p.turno);
    assert.equal(p.fase, 'fin');
  }
});
