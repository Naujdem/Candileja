// IA. Prueba cada jugada en una copia de la partida. No mira tu mano ni decide según lo que va a robar.
import { cambiarCarta, confirmarCambio, jugarCarta, pasar, puntos, opciones, aplicar } from './motor.js';

export function cambiarIA(p, j) {
  const flojas = p.jugadores[j].mano.filter(c => !c.efecto && !c.habilidad && c.fuerza <= 5)
    .sort((a, b) => a.fuerza - b.fuerza);
  for (const c of flojas.slice(0, 2)) cambiarCarta(p, j, c.id);
  confirmarCambio(p, j);
}

const ventajaDe = (p, j) => puntos(p, j) - puntos(p, 1 - j);

function evaluar(p, j) {
  const { azar, ...estado } = p;
  const yo = p.jugadores[j];
  return yo.mano.flatMap(c => opciones(p, j, c).map(jugada => {
    const copia = structuredClone(estado);
    aplicar(copia, j, c.id, jugada);
    const sube = ventajaDe(copia, j) - ventajaDe(p, j);
    const cartas = copia.jugadores[j].mano.length - yo.mano.length + 1; // 0 = gasta solo esta
    const espia = jugada.objetivo &&
      Object.values(yo.filas).flat().some(x => x.id === jugada.objetivo && x.habilidad === 'Espía');
    const nota = sube + 8 * cartas - 0.6 * c.fuerza + (espia ? 14 : 0);
    // Una especial solo vale la pena si cambia bastante la mesa.
    const util = !c.efecto || sube >= 6 || espia;
    return { carta: c, jugada, sube, cartas, nota, util };
  }));
}

// Devuelve la jugada elegida, o null para pasar.
export function decidir(p, j) {
  const yo = p.jugadores[j], otro = p.jugadores[1 - j];
  const ventaja = ventajaDe(p, j);
  const obligada = yo.vidas === 1; // si pierde esta ronda, pierde la partida
  const todas = evaluar(p, j);
  const mayor = lista => [...lista].sort((a, b) => b.nota - a.nota)[0];

  if (otro.paso) {
    if (ventaja > 0) return null;
    const ganan = todas.filter(m => m.sube + ventaja > 0);
    if (ganan.length) return mayor(ganan);
    // ¿Alcanza con varias cartas?
    const posible = yo.mano.reduce((s, c) =>
      s + Math.max(0, ...todas.filter(m => m.carta === c).map(m => m.sube)), 0);
    const empatar = posible + ventaja === 0 && (!obligada || otro.vidas === 1);
    if (posible + ventaja > 0 || empatar) {
      const suben = todas.filter(m => m.sube > 0).sort((a, b) => b.sube - a.sube);
      return suben[0] ?? null;
    }
    return null; // no alcanza: guarda las cartas
  }

  if (!obligada) {
    if (ventaja >= 15) return null;
    if (ventaja <= -18 && yo.mano.length <= otro.mano.length + 1) return null;
    if (p.ronda === 1 && yo.mano.length <= 6 && ventaja > 0) return null;
  }
  const utiles = todas.filter(m => m.util);
  if (utiles.length) return mayor(utiles);
  return obligada || ventaja < 0 ? mayor(todas.filter(m => m.sube > 0)) ?? null : null;
}

export function jugarIA(p, j) {
  const m = decidir(p, j);
  if (!m) return pasar(p, j) ? { paso: true } : null;
  return jugarCarta(p, j, m.carta.id, m.jugada) ? m : null;
}
