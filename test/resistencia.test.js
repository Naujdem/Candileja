import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo } from '../js/cartas.js';
import { crearPartida, elegirInicio, confirmarCambio, opciones, jugarCarta, pasar, opcionesLider } from '../js/motor.js';
import { cambiarIA, jugarIA } from '../js/ia.js';

test('el mazo de Resistencia tiene 32 cartas', () => assert.equal(crearMazo('resistencia', 'r').length, 32));

test('Resistencia decide quién empieza', () => {
  const p = crearPartida(['resistencia', 'mitos']);
  assert.ok(elegirInicio(p, 0, 1));
  assert.equal(p.turno, 1);
  assert.ok(!elegirInicio(p, 1, 0));
});

test('partidas completas contra las otras facciones terminan', () => {
  for (const otra of ['mitos', 'fiesta', 'resistencia']) for (let k = 0; k < 10; k++) {
    const p = crearPartida(['resistencia', otra]);
    cambiarIA(p, 0); cambiarIA(p, 1);
    for (let n = 0; n < 200 && p.fase !== 'fin'; n++) jugarIA(p, p.turno);
    assert.equal(p.fase, 'fin');
  }
});
