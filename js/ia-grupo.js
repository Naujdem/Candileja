// IA para 'todos', 'uno' (3 o 4 jugadores) y 'equipos' (2 contra 2). La normal mira una jugada; la difícil simula el resto de la partida.
import { LIDERES } from './cartas.js';
import { puntos, opciones, opcionesLider, aplicar, aplicarLider, jugarCarta, usarLider, pasar, mesaDe, ladoDe, rivalesDe } from './motor.js';

// Los puntos y las vidas son del lado: en equipos lo comparten los dos.
const ladosRivales = (p, j) => p.lados.map((_, l) => l).filter(l => l !== ladoDe(p, j));
const ventajaDe = (p, j) => puntos(p, ladoDe(p, j)) - Math.max(...ladosRivales(p, j).map(l => puntos(p, l)));
const sumaRivales = (p, j) => ladosRivales(p, j).reduce((s, l) => s + puntos(p, l), 0);
const rivalesPasaron = (p, j) => rivalesDe(p, j).every(i => p.jugadores[i].paso);
const filas = f => ({ C: [...f.C], D: [...f.D], A: [...f.A] });

const copiar = (p, azar) => ({
  ...p, azar, climas: [...p.climas], historial: [...p.historial], de: { ...p.de },
  lados: p.lados.map(x => ({ ...x, climas: [...x.climas], dobles: { ...x.dobles }, filas: filas(x.filas) })),
  jugadores: p.jugadores.map(x => ({ ...x, mazo: [...x.mazo], mano: [...x.mano], descarte: [...x.descarte] })),
});

function evaluar(p, j) {
  const yo = p.jugadores[j];
  const enMesa = Object.values(mesaDe(p, ladoDe(p, j)).filas).flat();
  const probar = (carta, jugada) => {
    const copia = copiar(p, () => 0);
    if (carta.lider) aplicarLider(copia, j, jugada);
    else aplicar(copia, j, carta.id, jugada);
    const queda = ventajaDe(copia, j);
    const sube = queda - ventajaDe(p, j) + 0.2 * (sumaRivales(p, j) - sumaRivales(copia, j));
    const cartas = copia.jugadores[j].mano.length - yo.mano.length + 1; // 0 = gasta solo esta
    const espia = enMesa.some(x => x.id === jugada.objetivo && x.habilidad === 'Espía');
    const nota = sube + 8 * cartas - 0.6 * carta.fuerza + (espia ? 14 : 0);
    let util = !(carta.efecto || carta.lider) || sube >= 6 || espia;
    if (carta.lider) {
      const { poder } = LIDERES[yo.lider];
      const vuelve = yo.descarte.find(x => x.id === jugada.carta);
      if (poder === 'abuela') util = vuelve.fuerza >= 5 || vuelve.habilidad === 'Espía' || vuelve.habilidad === 'Médico';
      if (poder === 'culebrero' || poder === 'anular') util = true;
    }
    return { carta, jugada, sube, queda, nota, util };
  };
  const lider = { nombre: yo.lider, fuerza: 0, efecto: 'lider', lider: true };
  return [
    ...yo.mano.flatMap(c => opciones(p, j, c).map(o => probar(c, o))),
    ...opcionesLider(p, j).map(o => probar(lider, o)),
  ];
}

const mayor = lista => [...lista].sort((a, b) => b.nota - a.nota)[0] ?? null;

// Devuelve la jugada elegida, o null para pasar.
export function decidir(p, j) {
  const yo = p.jugadores[j];
  const ventaja = ventajaDe(p, j);
  // Si perder esta ronda puede costar la partida, no se puede regalar.
  const obligada = p.modo === 'equipos' ? p.lados[ladoDe(p, j)].vidas === 1
    : p.ronda === 3 || ladosRivales(p, j).some(l => p.lados[l].ganadas > 0);
  const todas = evaluar(p, j);
  if (rivalesPasaron(p, j)) {
    if (ventaja > 0) return null;
    const ganan = todas.filter(m => m.queda > 0);
    if (ganan.length) return mayor(ganan);
    const posible = yo.mano.reduce((s, c) => s + Math.max(0, ...todas.filter(m => m.carta === c).map(m => m.sube)), 0);
    return posible + ventaja > 0 ? mayor(todas.filter(m => m.sube > 0)) : null;
  }
  if (!obligada) {
    if (ventaja >= 15) return null;
    if (ventaja <= -25 && yo.mano.length <= 7) return null;
    if (p.ronda === 1 && yo.mano.length <= 6 && ventaja > 0) return null;
  }
  const utiles = todas.filter(m => m.util);
  if (utiles.length) return mayor(utiles);
  return obligada || ventaja < 0 ? mayor(todas.filter(m => m.sube > 0)) : null;
}

function ejecutar(p, j, m) {
  if (!m) return pasar(p, j);
  return m.carta.lider ? usarLider(p, j, m.jugada) : jugarCarta(p, j, m.carta.id, m.jugada);
}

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
const porId = (a, b) => (a.id < b.id ? -1 : 1);

// No hace trampa: las manos y los mazos ajenos se reparten de nuevo.
function imaginar(p, j, azar) {
  const copia = copiar(p, azar);
  copia.jugadores.forEach((x, i) => {
    if (i === j) return barajar(x.mazo.sort(porId), azar);
    const ocultas = barajar([...x.mano, ...x.mazo].sort(porId), azar);
    x.mano = ocultas.slice(0, x.mano.length);
    x.mazo = ocultas.slice(x.mano.length);
  });
  return copia;
}

function terminar(p, j) {
  for (let n = 0; p.fase === 'juego' && n < 300; n++) if (!ejecutar(p, p.turno, decidir(p, p.turno))) pasar(p, p.turno);
  return p.ganador === ladoDe(p, j) ? 1 : p.ganador === null ? 0.3 : 0;
}

function decidirDificil(p, j, { ms = 700, muestras = 200 } = {}) {
  const base = decidir(p, j);
  if (!base && rivalesPasaron(p, j)) return null;
  const clave = m => (m ? `${m.carta.nombre}|${JSON.stringify(m.jugada)}` : 'pasar');
  const candidatas = new Map([[clave(base), base], ['pasar', null]]);
  for (const m of evaluar(p, j).sort((a, b) => b.nota - a.nota)) {
    if (candidatas.size >= 7) break;
    candidatas.set(clave(m), m);
  }
  if (candidatas.size === 1) return base;
  const lista = [...candidatas.values()].map(m => ({ m, total: m === base ? 0.5 : 0 }));
  const fin = Date.now() + ms, semilla = Math.floor(p.azar() * 1e9);
  for (let n = 0; n < muestras && (n < 6 || Date.now() < fin); n++) for (const c of lista) {
    const copia = imaginar(p, j, conSemilla(semilla + n));
    if (!ejecutar(copia, j, c.m)) pasar(copia, j);
    c.total += terminar(copia, j);
  }
  return lista.reduce((a, b) => (b.total > a.total ? b : a)).m;
}

export function jugarIAGrupo(p, j, dificil, limites) {
  const m = dificil ? decidirDificil(p, j, limites) : decidir(p, j);
  if (!m) return pasar(p, j) ? { paso: true } : null;
  return ejecutar(p, j, m) ? m : null;
}
