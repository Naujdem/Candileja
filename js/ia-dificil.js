// IA difícil: antes de jugar, simula muchas veces el resto de la partida y elige lo que más gana.
// No hace trampa: lo que no puede ver (tu mano y el orden de los mazos) lo reparte al azar en cada simulación.
import { jugarCarta, pasar } from './motor.js';
import { copiar, evaluar, decidir, ejecutar } from './ia.js';

const CANDIDATAS = 8;

// Generador con semilla: así todas las jugadas se prueban contra el mismo reparto.
const conSemilla = s => () => {
  s = (s + 0x6D2B79F5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function barajar(lista, azar) {
  for (let i = lista.length - 1; i > 0; i--) {
    const k = Math.floor(azar() * (i + 1));
    [lista[i], lista[k]] = [lista[k], lista[i]];
  }
  return lista;
}

// Una partida posible según lo que la IA sabe: las cartas rivales ocultas se reparten de nuevo.
export function imaginar(p, j, azar) {
  const copia = copiar(p, azar);
  const yo = copia.jugadores[j], otro = copia.jugadores[1 - j];
  const ocultas = barajar([...otro.mano, ...otro.mazo].sort((a, b) => (a.id < b.id ? -1 : 1)), azar);
  otro.mano = ocultas.slice(0, otro.mano.length);
  otro.mazo = ocultas.slice(otro.mano.length);
  barajar(yo.mazo.sort((a, b) => (a.id < b.id ? -1 : 1)), azar);
  return copia;
}

const hacer = (p, j, m) => ejecutar(p, j, m) || pasar(p, j);

// 1 si gana, 0 si pierde, 0.5 si empata.
function terminar(p, j) {
  for (let n = 0; p.fase === 'juego' && n < 200; n++) hacer(p, p.turno, decidir(p, p.turno));
  return p.ganador === j ? 1 : p.ganador === 1 - j ? 0 : 0.5;
}

export function decidirDificil(p, j, { ms = 700, muestras = 400 } = {}) {
  const yo = p.jugadores[j], otro = p.jugadores[1 - j];
  const base = decidir(p, j);
  const todas = evaluar(p, j);
  const clave = m => (m ? `${m.carta.nombre}|${JSON.stringify(m.jugada)}` : 'pasar');
  // Se prueban: lo que haría la IA normal, pasar y las jugadas que mejor pintan.
  const candidatas = new Map([[clave(base), base], ['pasar', null]]);
  for (const m of todas.sort((a, b) => b.nota - a.nota)) {
    if (candidatas.size >= CANDIDATAS) break;
    candidatas.set(clave(m), m);
  }
  // Si el rival pasó y ya se va ganando, no hay nada que pensar.
  if (otro.paso && base === null) return null;
  if (candidatas.size === 1 || !yo.mano.length && !todas.length) return base;

  const lista = [...candidatas.values()].map(m => ({ m, total: m === base ? 0.5 : 0 })); // leve preferencia por la normal
  const fin = Date.now() + ms;
  const semilla = Math.floor(p.azar() * 1e9);
  for (let n = 0; n < muestras && (n < 8 || Date.now() < fin); n++) {
    for (const c of lista) {
      const copia = imaginar(p, j, conSemilla(semilla + n));
      if (c.m) hacer(copia, j, c.m);
      else pasar(copia, j);
      c.total += terminar(copia, j);
    }
  }
  return lista.reduce((a, b) => (b.total > a.total ? b : a)).m;
}

export function jugarDificil(p, j, limites) {
  const m = decidirDificil(p, j, limites);
  if (!m) return pasar(p, j) ? { paso: true } : null;
  return ejecutar(p, j, m) ? m : null;
}
