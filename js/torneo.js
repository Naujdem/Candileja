// Torneo de eliminación directa: tú contra varias IA. No toca la pantalla.
import { crearPartida, pasar } from './motor.js';
import { cambiarIA, jugarIA } from './ia.js';

export const CUPOS = [4, 8];
const FACCIONES_IA = ['mitos', 'fiesta', 'resistencia', 'naturaleza', 'legado'];

// Un duelo entre dos IA, jugado al instante. Si empatan, se repite.
export function simular(a, b, azar = Math.random) {
  for (let intento = 0; intento < 5; intento++) {
    const p = crearPartida([a.faccion, b.faccion], azar);
    cambiarIA(p, 0);
    cambiarIA(p, 1);
    for (let n = 0; p.fase === 'juego' && n < 200; n++) if (!jugarIA(p, p.turno)) pasar(p, p.turno);
    if (p.ganador !== null) return p.ganador ? b : a;
  }
  return azar() < 0.5 ? a : b;
}

const parear = lista => Array.from({ length: lista.length / 2 }, (_, i) => ({ a: lista[2 * i], b: lista[2 * i + 1], ganador: null }));
const esMio = c => c.a.tuyo || c.b.tuyo;

// Tu duelo pendiente, o undefined si ya no juegas.
export const miCruce = t => t.rondas.at(-1).find(c => !c.ganador && esMio(c));
export const rivalDe = cruce => (cruce.a.tuyo ? cruce.b : cruce.a);

// Resuelve los duelos entre IA y pasa de ronda hasta que te toque jugar o haya campeón.
function avanzar(t, azar) {
  while (!t.campeon) {
    const ronda = t.rondas.at(-1);
    for (const c of ronda) if (!c.ganador && !esMio(c)) c.ganador = simular(c.a, c.b, azar);
    if (ronda.some(c => !c.ganador)) return t;
    if (ronda.length === 1) t.campeon = ronda[0].ganador;
    else t.rondas.push(parear(ronda.map(c => c.ganador)));
  }
  return t;
}

export function crearTorneo(cupos, faccion, azar = Math.random) {
  const jugadores = Array.from({ length: cupos }, (_, i) => (i
    ? { nombre: `IA ${i}`, faccion: FACCIONES_IA[Math.floor(azar() * FACCIONES_IA.length)] }
    : { nombre: 'Tú', faccion, tuyo: true }));
  return avanzar({ rondas: [parear(jugadores)], campeon: null }, azar);
}

export function anotarDuelo(t, gane, azar = Math.random) {
  const cruce = miCruce(t);
  if (!cruce) return t;
  cruce.ganador = gane ? (cruce.a.tuyo ? cruce.a : cruce.b) : rivalDe(cruce);
  return avanzar(t, azar);
}

export const nombreRonda = cruces => ({ 1: 'Final', 2: 'Semifinales', 4: 'Cuartos de final' })[cruces];
