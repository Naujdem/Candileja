// IA sencilla. Solo mira lo que vería una persona: su mano, la mesa y cuántas cartas te quedan.
import { cambiarCarta, confirmarCambio, jugarCarta, pasar, puntos, puntosFila } from './motor.js';

const porFuerza = mano => [...mano].sort((a, b) => a.fuerza - b.fuerza);

export function cambiarIA(p, j) {
  for (const c of porFuerza(p.jugadores[j].mano).slice(0, 2)) if (c.fuerza <= 3) cambiarCarta(p, j, c.id);
  confirmarCambio(p, j);
}

// Devuelve la carta a jugar, o null para pasar.
export function decidir(p, j) {
  const yo = p.jugadores[j], otro = p.jugadores[1 - j];
  const mano = porFuerza(yo.mano);
  const ventaja = puntos(yo) - puntos(otro);
  const obligada = yo.vidas === 1; // si pierde esta ronda, pierde la partida

  if (otro.paso) {
    if (ventaja > 0) return null;
    const gana = mano.find(c => c.fuerza + ventaja > 0);
    if (gana) return gana;
    const total = mano.reduce((s, c) => s + c.fuerza, 0);
    if (total + ventaja > 0) return mano.at(-1);
    // No alcanza para ganar: busca el empate si le conviene, si no guarda las cartas.
    if (total + ventaja === 0 && (!obligada || otro.vidas === 1)) return mano.at(-1);
    return null;
  }

  if (!obligada) {
    if (ventaja >= 15) return null; // ya sacó buena ventaja: que el rival gaste cartas
    if (ventaja <= -18 && yo.mano.length <= otro.mano.length + 1) return null; // ronda muy cara
    if (p.ronda === 1 && yo.mano.length <= 6 && ventaja > 0) return null; // guarda para después
  }
  // Guarda las cartas fuertes: juega una de la mitad baja.
  return mano[Math.floor(p.azar() * Math.ceil(mano.length / 2))];
}

export function jugarIA(p, j) {
  const c = decidir(p, j);
  if (!c) return pasar(p, j) ? { paso: true } : null;
  // Si puede elegir fila, va a la que tenga menos puntos.
  const fila = [...c.filas].sort((a, b) => puntosFila(p.jugadores[j], a) - puntosFila(p.jugadores[j], b))[0];
  return jugarCarta(p, j, c.id, fila) ? { carta: c, fila } : null;
}
