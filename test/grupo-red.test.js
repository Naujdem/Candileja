import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMesa } from '../js/grupo-red.js';

const abiertos = new Set();
class Socket {
  constructor() { this.readyState = 0; setTimeout(() => { if (this.readyState) return; this.readyState = 1; abiertos.add(this); this.onopen(); }); }
  send(t) {
    const m = JSON.parse(t), dar = (s, x) => setTimeout(() => s.onmessage({ data: JSON.stringify(x) }));
    if (m.event === 'phx_join') { this.tema = m.topic; return dar(this, { ...m, event: 'phx_reply' }); }
    for (const s of abiertos) if (s !== this && s.tema === m.topic) dar(s, m);
  }
  close() { this.readyState = 3; abiertos.delete(this); }
}
const espera = () => new Promise(l => setTimeout(l, 80));

test('tres celulares: cada uno recibe su puesto y el anfitrión sus jugadas', async () => {
  const vistos = {}, acciones = [];
  const nueva = (id, anfitrion) => crearMesa({ codigo: 'ABCDE', anfitrion, id, Socket, cada: 15, url: 'https://x', clave: 'k', datos: () => ({ nombre: id }),
    avisos: { alAccion: (j, a) => acciones.push([j, a.a]), alEstado: (e, tu) => { vistos[id] = tu; } } });
  const jefe = nueva('j', true), a = nueva('a', false), b = nueva('b', false);
  await espera();
  assert.equal(jefe.gente().length, 2);
  jefe.gente().forEach((g, i) => { g.puesto = i + 1; });
  jefe.difundir({ fase: 'juego' }, { a: 'inicio' });
  b.enviar({ a: 'pasar' });
  await espera();
  assert.deepEqual([vistos.a, vistos.b].sort(), [1, 2]);
  assert.equal(acciones[0][1], 'pasar');
  [jefe, a, b].forEach(x => x.cerrar());
});
