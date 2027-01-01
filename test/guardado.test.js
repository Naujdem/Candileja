import test from 'node:test';
import assert from 'node:assert/strict';
const m = {};
globalThis.localStorage = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
const { guardarPartida, partidaGuardada, borrarPartida } = await import('../js/guardado.js');
const { crearPartida, confirmarCambio, elegirInicio } = await import('../js/motor.js');
const { cambiarIA, jugarIA } = await import('../js/ia.js');

test('una partida guardada se continúa hasta el final', () => {
  let p = crearPartida(['mitos', 'fiesta']);
  p.jugadores.forEach((_, j) => { cambiarIA(p, j); confirmarCambio(p, j); });
  if (p.fase !== 'juego') [0, 1].forEach(j => { elegirInicio(p, j, 0); elegirInicio(p, j, 1); });
  for (let n = 0; p.fase !== 'fin' && n < 200; n++) {
    guardarPartida(p, { viendo: 0 });
    p = partidaGuardada().p;
    assert.ok(jugarIA(p, p.turno));
  }
  assert.equal(p.fase, 'fin');
  borrarPartida();
  assert.equal(partidaGuardada(), null);
});
