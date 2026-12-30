// Reglas de la partida. No toca la pantalla, así la IA (etapa 3) puede usar estas mismas funciones.
import { crearMazo } from './cartas.js';

export const FILAS = ['C', 'D', 'A'];
const CARTAS_INICIALES = 10;
const CAMBIOS = 2;

function barajar(lista, azar) {
  for (let i = lista.length - 1; i > 0; i--) {
    const k = Math.floor(azar() * (i + 1));
    [lista[i], lista[k]] = [lista[k], lista[i]];
  }
  return lista;
}

const filasVacias = () => ({ C: [], D: [], A: [] });

export function crearPartida(facciones = ['mitos', 'fiesta'], azar = Math.random) {
  const jugadores = facciones.map((faccion, i) => {
    const mazo = barajar(crearMazo(faccion, `j${i}`), azar);
    return {
      nombre: `Jugador ${i + 1}`, faccion, mazo, mano: mazo.splice(0, CARTAS_INICIALES),
      descarte: [], filas: filasVacias(), vidas: 2, paso: false, cambios: CAMBIOS, listo: false,
    };
  });
  const inicia = azar() < 0.5 ? 0 : 1;
  return { jugadores, fase: 'cambio', ronda: 1, inicia, turno: inicia, historial: [], ganador: null, azar };
}

export function cambiarCarta(p, j, id) {
  const jug = p.jugadores[j];
  const i = jug.mano.findIndex(c => c.id === id);
  if (p.fase !== 'cambio' || jug.listo || jug.cambios === 0 || i < 0 || jug.mazo.length === 0) return false;
  const vieja = jug.mano[i];
  jug.mano[i] = jug.mazo.shift(); // primero se roba, para que no vuelva la misma
  jug.mazo.splice(Math.floor(p.azar() * (jug.mazo.length + 1)), 0, vieja);
  jug.cambios--;
  return true;
}

export function confirmarCambio(p, j) {
  if (p.fase !== 'cambio') return false;
  p.jugadores[j].listo = true;
  if (p.jugadores.every(x => x.listo)) p.fase = 'juego';
  return true;
}

export const puntosFila = (jug, fila) => jug.filas[fila].reduce((s, c) => s + c.fuerza, 0);
export const puntos = jug => FILAS.reduce((s, f) => s + puntosFila(jug, f), 0);

export function jugarCarta(p, j, id, fila) {
  const jug = p.jugadores[j];
  if (p.fase !== 'juego' || p.turno !== j || jug.paso) return false;
  const i = jug.mano.findIndex(c => c.id === id);
  if (i < 0 || !jug.mano[i].filas.includes(fila)) return false;
  jug.filas[fila].push(...jug.mano.splice(i, 1));
  if (jug.mano.length === 0) jug.paso = true;
  avanzar(p);
  return true;
}

export function pasar(p, j) {
  if (p.fase !== 'juego' || p.turno !== j || p.jugadores[j].paso) return false;
  p.jugadores[j].paso = true;
  avanzar(p);
  return true;
}

function avanzar(p) {
  if (p.jugadores.every(x => x.paso)) return cerrarRonda(p);
  const otro = 1 - p.turno;
  if (!p.jugadores[otro].paso) p.turno = otro;
}

function cerrarRonda(p) {
  const total = p.jugadores.map(puntos);
  const ganador = total[0] === total[1] ? null : total[0] > total[1] ? 0 : 1;
  p.historial.push({ ronda: p.ronda, puntos: total, ganador });

  // Empate: los dos pierden una vida.
  p.jugadores.forEach((jug, i) => {
    if (ganador !== i) jug.vidas--;
    for (const f of FILAS) jug.descarte.push(...jug.filas[f]);
    jug.filas = filasVacias();
    jug.paso = jug.mano.length === 0;
  });

  const [a, b] = p.jugadores.map(x => x.vidas);
  if (a === 0 || b === 0) {
    p.fase = 'fin';
    p.ganador = a === b ? null : a > b ? 0 : 1;
    return;
  }
  p.ronda++;
  p.inicia = ganador ?? 1 - p.inicia; // empieza quien ganó; si hubo empate, se alterna
  p.turno = p.jugadores[p.inicia].paso ? 1 - p.inicia : p.inicia;
  // Si ninguno tiene cartas, la ronda se resuelve sola.
  if (p.jugadores.every(x => x.paso)) cerrarRonda(p);
}
