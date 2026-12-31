import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo } from '../js/cartas.js';
import { crearPartida, confirmarCambio, pasar, FILAS } from '../js/motor.js';

test('Noche de espantos deja una carta tras cada ronda', () => {
  for (const [ronda, quedan] of [[1, 1], [2, 1]]) {
    const p = crearPartida(['mitos', 'fiesta']);
    confirmarCambio(p, 0); confirmarCambio(p, 1);
    const jug = p.jugadores[0];
    jug.filas.C = crearMazo('mitos', 'x').filter(c => c.nombre === 'La Muelona');
    p.ronda = ronda;
    pasar(p, p.turno); pasar(p, p.turno);
    assert.equal(FILAS.flatMap(f => jug.filas[f]).length, quedan);
  }
});
