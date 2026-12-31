// Torneo de eliminación directa: una o varias personas; las IA llenan los demás cupos. No toca la pantalla.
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
const esMio = c => c.a.humano || c.b.humano;

// El próximo duelo con alguna persona, o undefined si ya no queda.
export const miCruce = t => t.rondas.at(-1).find(c => !c.ganador && esMio(c));

// Resuelve los duelos entre IA y pasa de ronda hasta que le toque a una persona o haya campeón.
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

// facciones: una por persona. Si caben, cada persona arranca contra una IA; si no, se cruzan entre ellas.
export function crearTorneo(cupos, facciones, azar = Math.random) {
  const personas = facciones.map((faccion, i) => ({ nombre: facciones.length > 1 ? `Jugador ${i + 1}` : 'Tú', faccion, humano: true }));
  const ias = Array.from({ length: cupos - personas.length }, (_, i) => (
    { nombre: `IA ${i + 1}`, faccion: FACCIONES_IA[Math.floor(azar() * FACCIONES_IA.length)] }));
  const lista = personas.length <= cupos / 2 ? [...personas.flatMap(x => [x, ias.shift()]), ...ias] : [...personas, ...ias];
  return avanzar({ rondas: [parear(lista)], campeon: null }, azar);
}

export function anotarDuelo(t, ganador, azar = Math.random) {
  const cruce = miCruce(t);
  if (!cruce || (ganador !== cruce.a && ganador !== cruce.b)) return t;
  cruce.ganador = ganador;
  return avanzar(t, azar);
}

// Para el torneo a distancia: anota cualquier cruce pendiente (lado 0 = a, 1 = b).
export function anotarCruce(t, i, lado, azar = Math.random) {
  const c = t.rondas.at(-1)[i];
  if (!c || c.ganador || ![0, 1].includes(lado)) return t;
  c.ganador = lado ? c.b : c.a;
  return avanzar(t, azar);
}

export const nombreRonda = cruces => ({ 1: 'Final', 2: 'Semifinales', 4: 'Cuartos de final' })[cruces];
