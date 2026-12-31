import test from 'node:test';
import assert from 'node:assert';
import { ORDEN } from '../js/carrera.js';
import { JEFES, LOGROS, logrados } from '../js/historia.js';

const guardado = {};
globalThis.localStorage = { getItem: k => guardado[k] ?? null, setItem: (k, v) => { guardado[k] = v; } };

test('cada jefe tiene dos o tres líneas antes y después', () => {
  for (const f of [...ORDEN, 'final']) for (const m of ['antes', 'despues']) assert.ok([2, 3].includes(JEFES[f][m].length), f + m);
});

test('los logros salen del progreso', () => {
  assert.deepEqual(logrados(), []);
  guardado.carrera = JSON.stringify({ mitos: 5 });
  assert.deepEqual(logrados(), ['Primera vela']);
  guardado.carrera = JSON.stringify(Object.fromEntries(ORDEN.map(f => [f, 21])));
  guardado.sinRasguno = '1';
  assert.equal(logrados().length, LOGROS.length);
});
