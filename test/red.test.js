import test from 'node:test';
import assert from 'node:assert/strict';
import { crearSesion } from '../js/red.js';
import { opciones } from '../js/motor.js';

// Dos sesiones unidas en memoria, pasando todo por JSON como en la conexión real.
function enlazar(previaA, previaB) {
  const vistas = [null, null];
  let a, b;
  const viaje = m => JSON.parse(JSON.stringify(m));
  a = crearSesion({ anfitrion: true, previa: previaA, enviar: m => b.recibir(viaje(m)), alEstado: (p, yo) => { vistas[0] = { p, yo }; } });
  b = crearSesion({ anfitrion: false, previa: previaB, enviar: m => a.recibir(viaje(m)), alEstado: (p, yo) => { vistas[1] = { p, yo }; } });
  return { sesiones: [a, b], vistas };
}

const sinAzar = ({ azar, ...p }) => JSON.parse(JSON.stringify(p));
const iguales = v => assert.deepEqual(sinAzar(v[0].p), sinAzar(v[1].p));

function jugarHastaElFinal({ sesiones, vistas }, limite = 500) {
  for (let n = 0; n < limite && vistas[0].p.fase === 'juego'; n++) {
    const { p } = vistas[0];
    const k = vistas.findIndex(v => v.yo === p.turno);
    const j = p.turno;
    const jugadas = p.jugadores[j].mano.flatMap(c => opciones(p, j, c).map(o => ({ a: 'jugar', id: c.id, jugada: o })));
    const ac = !jugadas.length || Math.random() < 0.15 ? { a: 'pasar' } : jugadas[Math.floor(Math.random() * jugadas.length)];
    sesiones[k].hacer(ac);
    iguales(vistas);
  }
}

function empezar() {
  const e = enlazar();
  e.sesiones[1].elegir('fiesta', { 'Neblina': 1 });
  assert.equal(e.vistas[0], null); // falta el anfitrión
  e.sesiones[0].elegir('mitos', {});
  for (const s of e.sesiones) s.hacer({ a: 'confirmar' });
  return e;
}

test('cien partidas en red terminan igual en los dos celulares, y hay revancha', () => {
  for (let n = 0; n < 100; n++) {
    const e = empezar();
    assert.deepEqual([e.vistas[0].yo, e.vistas[1].yo], [0, 1]);
    jugarHastaElFinal(e);
    assert.equal(e.vistas[1].p.fase, 'fin');
    e.sesiones[0].elegir('mitos', {});
    e.sesiones[1].elegir('mitos', {});
    assert.equal(e.vistas[1].p.fase, 'cambio');
  }
});

test('nadie puede jugar por el otro', () => {
  const e = empezar();
  const { p } = e.vistas[0];
  const antes = sinAzar(p);
  e.sesiones[1 - p.turno].hacer({ a: 'pasar' });
  assert.deepEqual(sinAzar(e.vistas[0].p), antes);
});

test('tras cortarse, la partida sigue aunque se cambien los papeles', () => {
  const e = empezar();
  jugarHastaElFinal(e, 3);
  const antes = sinAzar(e.vistas[0].p);
  // Ahora crea quien antes se había unido.
  const nueva = enlazar(e.sesiones[1].partida(), e.sesiones[0].partida());
  nueva.sesiones[0].reanudar();
  assert.deepEqual([nueva.vistas[0].yo, nueva.vistas[1].yo], [1, 0]);
  assert.deepEqual(sinAzar(nueva.vistas[1].p), antes);
  jugarHastaElFinal(nueva);
  assert.equal(nueva.vistas[0].p.fase, 'fin');
});
