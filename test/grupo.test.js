import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio, jugarCarta, usarLider, pasar, opciones, opcionesLider, puntos, climasDe } from '../js/motor.js';

const lista = (modo, facciones = ['fiesta', 'fiesta', 'fiesta', 'fiesta']) => {
  const p = crearPartida(facciones, () => 0, [], modo);
  p.jugadores.forEach((_, j) => confirmarCambio(p, j));
  return p;
};
let n = 0;
const carta = (datos = {}) => ({ id: `x${n++}`, nombre: 'Prueba', fuerza: 5, filas: ['C'], habilidad: '', ...datos });
const jugar = (p, datos, jugada = { fila: 'C' }) => {
  const c = carta(datos);
  p.jugadores[p.turno].mano.push(c);
  assert.ok(jugarCarta(p, p.turno, c.id, jugada), 'jugada válida');
  return c;
};
const pasanTodos = p => { const r = p.ronda; while (p.fase === 'juego' && p.ronda === r) pasar(p, p.turno); };

test('el turno rota y salta a quien pasó', () => {
  const p = lista('todos', ['fiesta', 'fiesta', 'fiesta']);
  jugar(p, {}); assert.equal(p.turno, 1);
  pasar(p, 1); jugar(p, {}); assert.equal(p.turno, 0);
  jugar(p, {}); assert.equal(p.turno, 2);
});

test('todos: el clima cae en todas las mesas y la Quema en todos los rivales', () => {
  const p = lista('todos', ['fiesta', 'fiesta', 'fiesta']);
  jugar(p, { fuerza: 10 }); jugar(p, { fuerza: 10 }); jugar(p, { fuerza: 10 });
  jugar(p, { habilidad: 'Quema' });
  assert.deepEqual([puntos(p, 0), puntos(p, 1), puntos(p, 2)], [15, 0, 0]);
  jugar(p, { efecto: 'helada', filas: [] }, {});
  assert.ok([0, 1, 2].every(l => climasDe(p, l).includes('C')));
});

test('uno contra todos: el clima y la Quema solo caen en el elegido', () => {
  const p = lista('uno', ['fiesta', 'fiesta', 'fiesta']);
  jugar(p, { fuerza: 10 }); jugar(p, { fuerza: 10 }); jugar(p, { fuerza: 10 });
  jugar(p, { habilidad: 'Quema' }, { fila: 'C', rival: 2 });
  assert.deepEqual([puntos(p, 1), puntos(p, 2)], [10, 0]);
  jugar(p, { efecto: 'helada', filas: [] }, { rival: 0 });
  assert.deepEqual([0, 1, 2].map(l => climasDe(p, l).length), [1, 0, 0]);
});

test('el espía va al rival elegido y queda en su descarte', () => {
  const p = lista('todos', ['fiesta', 'fiesta', 'fiesta']);
  const espia = carta({ habilidad: 'Espía' });
  p.jugadores[0].mano.push(espia);
  assert.deepEqual(opciones(p, 0, espia).map(o => o.rival), [1, 2]);
  assert.ok(jugarCarta(p, 0, espia.id, { fila: 'C', rival: 2 }));
  assert.equal(puntos(p, 2), 5);
  pasanTodos(p);
  assert.ok(p.jugadores[2].descarte.includes(espia));
});

test('todos: gana la partida quien gane 2 rondas', () => {
  const p = lista('todos', ['fiesta', 'fiesta', 'fiesta']);
  for (let r = 0; r < 2; r++) { while (p.turno !== 1) pasar(p, p.turno); jugar(p, {}); pasanTodos(p); }
  assert.equal(p.fase, 'fin');
  assert.equal(p.ganador, 1);
});

test('todos: si nadie gana 2 rondas, decide el total de puntos', () => {
  const p = lista('todos', ['fiesta', 'fiesta', 'fiesta']);
  const ronda = (quien, fuerza) => { while (p.turno !== quien) pasar(p, p.turno); jugar(p, { fuerza }); pasanTodos(p); };
  ronda(0, 4); ronda(1, 9); ronda(2, 6);
  assert.equal(p.fase, 'fin');
  assert.equal(p.ganador, 1);
});

test('equipos: comparten mesa y vidas, y cada quien recupera lo suyo', () => {
  const p = lista('equipos');
  const a = jugar(p, {}); pasar(p, 1); const b = jugar(p, {});
  assert.equal(puntos(p, 0), 10);
  const mascara = carta({ efecto: 'mascara', filas: [] });
  assert.deepEqual(opciones(p, 0, mascara).map(o => o.objetivo), [a.id]);
  pasanTodos(p);
  assert.deepEqual(p.lados.map(l => l.vidas), [2, 1]);
  assert.ok(p.jugadores[0].descarte.includes(a));
  assert.ok(p.jugadores[2].descarte.includes(b));
});

test('en grupo el líder que mira cartas elige rival', () => {
  const p = lista('uno', ['fiesta', 'fiesta', 'fiesta']);
  p.jugadores[0].lider = 'El Culebrero';
  assert.deepEqual(opcionesLider(p, 0).map(o => o.rival), [1, 2]);
  assert.ok(usarLider(p, 0, { rival: 2 }));
  assert.ok(p.visto.every(c => p.jugadores[2].mano.includes(c)));
});

test('partidas al azar de 3 y 4 jugadores terminan sin errores', () => {
  let s = 7;
  const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const facciones = ['mitos', 'fiesta', 'resistencia', 'naturaleza', 'legado'];
  for (const [modo, k] of [['todos', 3], ['todos', 4], ['uno', 3], ['uno', 4], ['equipos', 4]]) for (let t = 0; t < 100; t++) {
    const p = crearPartida(Array.from({ length: k }, () => facciones[Math.floor(azar() * 5)]), azar, [], modo);
    p.jugadores.forEach((_, j) => confirmarCambio(p, j));
    for (let paso = 0; p.fase === 'juego'; paso++) {
      assert.ok(paso < 500);
      const j = p.turno;
      const jugadas = [
        ...p.jugadores[j].mano.flatMap(c => opciones(p, j, c).map(o => () => jugarCarta(p, j, c.id, o))),
        ...opcionesLider(p, j).map(o => () => usarLider(p, j, o)),
      ];
      assert.ok(jugadas.length && azar() > 0.1 ? jugadas[Math.floor(azar() * jugadas.length)]() : pasar(p, j));
    }
  }
});
