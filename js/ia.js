// IA. Prueba cada jugada en una copia de la partida. No mira tu mano ni decide según lo que va a robar.
import { LIDERES, lideresDe } from './cartas.js';
import { cambiarCarta, confirmarCambio, elegirInicio, jugarCarta, pasar, puntos, opciones, aplicar, elegirLider, opcionesLider, aplicarLider, usarLider } from './motor.js';

export function cambiarIA(p, j) {
  const flojas = p.jugadores[j].mano.filter(c => !c.efecto && !c.habilidad && c.fuerza <= 5)
    .sort((a, b) => a.fuerza - b.fuerza);
  for (const c of flojas.slice(0, 2)) cambiarCarta(p, j, c.id);
  const lideres = lideresDe(p.jugadores[j].faccion);
  elegirLider(p, j, lideres[Math.floor(p.azar() * lideres.length)]);
  elegirInicio(p, j, 1 - j); // Resistencia: la IA prefiere responder
  confirmarCambio(p, j);
}

const ventajaDe = (p, j) => puntos(p, j) - puntos(p, 1 - j);

// Copia de la partida. Las cartas nunca cambian, así que basta copiar las listas (mucho más rápido).
export const copiar = (p, azar) => ({
  ...p, azar, climas: [...p.climas], historial: [...p.historial],
  jugadores: p.jugadores.map(x => ({
    ...x, mazo: [...x.mazo], mano: [...x.mano], descarte: [...x.descarte], dobles: { ...x.dobles },
    filas: { C: [...x.filas.C], D: [...x.filas.D], A: [...x.filas.A] },
  })),
});

export function evaluar(p, j) {
  const yo = p.jugadores[j];
  const probar = (carta, jugada) => {
    const copia = copiar(p, () => 0); // para probar no hace falta azar
    if (carta.lider) aplicarLider(copia, j, jugada);
    else aplicar(copia, j, carta.id, jugada);
    const sube = ventajaDe(copia, j) - ventajaDe(p, j);
    const cartas = copia.jugadores[j].mano.length - yo.mano.length + 1; // 0 = gasta solo esta
    const espia = jugada.objetivo &&
      Object.values(yo.filas).flat().some(x => x.id === jugada.objetivo && x.habilidad === 'Espía');
    const nota = sube + 8 * cartas - 0.6 * carta.fuerza + (espia ? 14 : 0);
    // Una especial o el líder solo valen la pena si cambian bastante la mesa.
    let util = !(carta.efecto || carta.lider) || sube >= 6 || espia;
    if (carta.lider) {
      const { poder } = LIDERES[yo.lider];
      // La abuela sirve si recupera algo bueno. El culebrero es un turno sin gastar cartas.
      const vuelve = yo.descarte.find(x => x.id === jugada.carta);
      if (poder === 'abuela') util = vuelve.fuerza >= 5 || vuelve.habilidad === 'Espía' || vuelve.habilidad === 'Médico';
      if (poder === 'culebrero' || poder === 'anular') util = true;
    }
    return { carta, jugada, sube, cartas, nota, util };
  };
  const lider = { nombre: yo.lider, fuerza: 0, efecto: 'lider', lider: true };
  return [
    ...yo.mano.flatMap(c => opciones(p, j, c).map(o => probar(c, o))),
    ...opcionesLider(p, j).map(o => probar(lider, o)),
  ];
}

// Devuelve la jugada elegida, o null para pasar.
export function decidir(p, j) {
  const yo = p.jugadores[j], otro = p.jugadores[1 - j];
  // Medio punto a favor del Legado, que gana los empates.
  const memoria = i => p.jugadores[i].faccion === 'legado' ? 0.5 : 0;
  const ventaja = ventajaDe(p, j) + memoria(j) - memoria(1 - j);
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
  return ejecutar(p, j, m) ? m : null;
}

export function ejecutar(p, j, m) {
  if (!m) return pasar(p, j);
  return m.carta.lider ? usarLider(p, j, m.jugada) : jugarCarta(p, j, m.carta.id, m.jugada);
}
