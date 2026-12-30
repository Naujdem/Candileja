import test from 'node:test';
import assert from 'node:assert/strict';
import { crearSala, nuevoCodigo, limpiarCodigo } from '../js/sala.js';
import { crearSesion } from '../js/red.js';

// Servidor de mentira, con el mismo formato de mensajes que Supabase.
function servidor() {
  const abiertos = new Set();
  class Socket {
    constructor() {
      this.readyState = 0;
      setTimeout(() => { if (this.readyState) return; this.readyState = 1; abiertos.add(this); this.onopen?.(); });
    }
    send(texto) {
      const m = JSON.parse(texto);
      const contestar = (a, x) => setTimeout(() => a.onmessage?.({ data: JSON.stringify(x) }));
      if (m.event === 'phx_join') { this.tema = m.topic; return contestar(this, { topic: m.topic, event: 'phx_reply', payload: { status: 'ok' } }); }
      if (m.event === 'heartbeat') return contestar(this, { topic: 'phoenix', event: 'phx_reply', payload: { status: 'ok' } });
      for (const s of abiertos) if (s !== this && s.tema === m.topic) contestar(s, m);
    }
    close() { this.readyState = 3; abiertos.delete(this); }
    cortar() { this.close(); this.onclose?.(); }
  }
  return { Socket, abiertos };
}

const espera = (ms = 60) => new Promise(listo => setTimeout(listo, ms));

function jugador(Socket, anfitrion, id) {
  const x = { estados: [], vista: null };
  x.sala = crearSala({
    url: 'https://x.supabase.co', clave: 'k', codigo: 'ABCDE', anfitrion, id, Socket,
    tiempos: { aviso: 15, silencio: 100, latido: 1000 },
    avisos: {
      alEstado: e => x.estados.push(e),
      alConectar(canal) {
        x.sesion = crearSesion({ anfitrion, enviar: m => canal.send(JSON.stringify(m)), alEstado: (p, yo, ev) => { x.vista = { p, yo, ev }; } });
        canal.onmessage = e => x.sesion.recibir(JSON.parse(e.data));
      },
      alVolver: () => x.sesion.reenviar(),
    },
  });
  return x;
}

test('el código usa solo letras que no se confunden', () => {
  for (let n = 0; n < 100; n++) { const c = nuevoCodigo(); assert.equal(limpiarCodigo(c), c); assert.equal(c.length, 5); }
  assert.equal(limpiarCodigo(' ab-c0o1 il de9 '), 'ABCDE');
});

test('dos celulares se encuentran, juegan, y un tercero no entra', async () => {
  const { Socket } = servidor();
  const a = jugador(Socket, true, 'a'), b = jugador(Socket, false, 'b');
  await espera();
  b.sesion.elegir('fiesta', {});
  a.sesion.elegir('mitos', {});
  await espera();
  assert.equal(b.vista.p.fase, 'cambio');
  assert.equal(b.vista.yo, 1);
  const c = jugador(Socket, false, 'c');
  await espera();
  assert.equal(c.estados.at(-1), 'llena');
  assert.equal(c.sesion, undefined);
  for (const x of [a, b, c]) x.sala.cerrar();
});

test('si quien se unió pierde la señal, al volver recibe la partida', async () => {
  const { Socket, abiertos } = servidor();
  const a = jugador(Socket, true, 'a');
  await espera();
  const b = jugador(Socket, false, 'b');
  await espera();
  b.sesion.elegir('fiesta', {});
  a.sesion.elegir('mitos', {});
  await espera();
  [...abiertos].at(-1).cortar();
  a.sesion.hacer({ a: 'confirmar' }); // b no se entera
  await espera(1300);
  assert.equal(b.vista.p.jugadores[0].listo, true);
  assert.equal(b.estados.at(-1), 'listo');
  b.sala.cerrar();
  await espera();
  assert.equal(a.estados.at(-1), 'salio');
  a.sala.cerrar();
});

test('la facción elegida sin señal llega al reconectarse', async () => {
  const { Socket, abiertos } = servidor();
  const a = jugador(Socket, true, 'a');
  await espera();
  const b = jugador(Socket, false, 'b');
  await espera();
  a.sesion.elegir('mitos', {});
  [...abiertos].at(-1).cortar();
  b.sesion.elegir('fiesta', {}); // se pierde
  await espera(1300);
  assert.equal(b.vista.p.fase, 'cambio');
  a.sala.cerrar(); b.sala.cerrar();
});
