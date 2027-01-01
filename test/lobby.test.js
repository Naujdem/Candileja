import test from 'node:test';
import assert from 'node:assert/strict';
const m = {};
globalThis.localStorage = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
let abiertas = 0, cerradas = 0, latido;
globalThis.WebSocket = class { readyState = 0; constructor() { abiertas++; } close() { cerradas++; } send() {} };
globalThis.setInterval = f => { latido = f; return 1; };
const { iniciarLobby } = await import('../js/lobby.js');
const { agregar, borrar } = await import('../js/amigos.js');

test('el lobby solo se conecta si hay amigos', () => {
  iniciarLobby({});
  latido();
  assert.equal(abiertas, 0);
  agregar({ id: 'otro', nombre: 'Ana' });
  latido();
  latido();
  assert.equal(abiertas, 1);
  borrar('otro');
  latido();
  assert.equal(cerradas, 1);
});
