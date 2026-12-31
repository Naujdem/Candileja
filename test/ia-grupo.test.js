import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio } from '../js/motor.js';
import { jugarIAGrupo } from '../js/ia-grupo.js';

let s = 11;
const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
const facciones = ['mitos', 'fiesta', 'resistencia', 'naturaleza', 'legado'];
const jugarEntera = (modo, k, dificil) => {
  const p = crearPartida(Array.from({ length: k }, () => facciones[Math.floor(azar() * 5)]), azar, [], modo);
  p.jugadores.forEach((_, j) => confirmarCambio(p, j));
  for (let n = 0; p.fase === 'juego'; n++) {
    assert.ok(n < 500);
    assert.ok(jugarIAGrupo(p, p.turno, dificil && p.turno === 0, { ms: 0, muestras: 2 }));
  }
};

test('la IA de grupo termina partidas de 3 y 4, y de equipos', () => {
  for (const [modo, k] of [['todos', 3], ['todos', 4], ['uno', 3], ['uno', 4], ['equipos', 4]]) for (let t = 0; t < 30; t++) jugarEntera(modo, k);
});
test('la IA difícil de grupo termina partidas', () => {
  for (const modo of ['todos', 'uno', 'equipos']) jugarEntera(modo, 4, true);
});
