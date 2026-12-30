import { test } from 'node:test';
import assert from 'node:assert/strict';
const datos = {};
globalThis.localStorage = { getItem: k => datos[k] ?? null, setItem: (k, v) => { datos[k] = v; } };
const { agregar, anotar, amigos } = await import('../js/amigos.js');

test('cada partida con un amigo se cuenta una sola vez', () => {
  agregar({ id: 'a1', nombre: 'Ana' });
  anotar('a1', 'p1', 'ganadas');
  anotar('a1', 'p1', 'ganadas');
  anotar('a1', 'p2', 'empates');
  agregar({ id: 'a1', nombre: 'Anita' });
  const a = amigos().a1;
  assert.deepEqual([a.nombre, a.ganadas, a.perdidas, a.empates], ['Anita', 1, 0, 1]);
});
