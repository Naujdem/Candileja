// Reglas de la partida. No toca la pantalla, así la IA (etapa 3) puede usar estas mismas funciones.
import { crearMazo, CLIMAS, LIDERES, lideresDe, GRUPOS } from './cartas.js';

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

export function crearPartida(facciones = ['mitos', 'fiesta'], azar = Math.random, quitadas = []) {
  const jugadores = facciones.map((faccion, i) => {
    const mazo = barajar(crearMazo(faccion, `j${i}`, quitadas[i]), azar);
    return {
      nombre: `Jugador ${i + 1}`, faccion, mazo, mano: mazo.splice(0, CARTAS_INICIALES),
      descarte: [], filas: filasVacias(), dobles: {}, vidas: 2, paso: false, lider: lideresDe(faccion)[0], liderUsado: false, cambios: CAMBIOS, listo: false,
    };
  });
  const inicia = azar() < 0.5 ? 0 : 1;
  return { jugadores, fase: 'cambio', ronda: 1, inicia, turno: inicia, historial: [], climas: [], ganador: null, azar };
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

export function elegirLider(p, j, nombre) {
  const jug = p.jugadores[j];
  if (p.fase !== 'cambio' || jug.listo || LIDERES[nombre]?.faccion !== jug.faccion) return false;
  jug.lider = nombre;
  return true;
}

// Primer golpe: la Resistencia decide quién empieza (salvo que ambos lo sean).
export function elegirInicio(p, j, quien) {
  const jug = p.jugadores[j];
  if (p.fase !== 'cambio' || jug.listo || jug.faccion !== 'resistencia' || p.jugadores[1 - j].faccion === 'resistencia' || ![0, 1].includes(quien)) return false;
  p.inicia = p.turno = quien;
  return true;
}

const esUnidad = c => !c.efecto;
const esHeroe = c => c.habilidad === 'Héroe';
const comun = c => esUnidad(c) && !esHeroe(c);
const mejor = lista => [...lista].sort((a, b) => b.fuerza - a.fuerza)[0];

// Fuerza real de una carta en la mesa: clima, luego vínculo, moral y chiva.
export function fuerzaDe(p, j, fila, c) {
  if (esHeroe(c)) return c.fuerza;
  const enFila = p.jugadores[j].filas[fila];
  let f = p.climas.includes(fila) ? Math.min(c.fuerza, 1) : c.fuerza;
  if (c.habilidad === 'Vínculo') f *= enFila.filter(x => x.nombre === c.nombre).length;
  f += enFila.filter(x => x.habilidad === 'Moral' && x.id !== c.id).length;
  if (p.jugadores[j].dobles[fila]) f *= 2;
  return f;
}
export const puntosFila = (p, j, fila) => p.jugadores[j].filas[fila].reduce((s, c) => s + fuerzaDe(p, j, fila, c), 0);
export const puntos = (p, j) => FILAS.reduce((s, f) => s + puntosFila(p, j, f), 0);

const enMesa = (p, j) => FILAS.flatMap(fila => p.jugadores[j].filas[fila].map(c => ({ c, fila, j, f: fuerzaDe(p, j, fila, c) })));

// Aparición: la carta que sale deja un espanto, que no va al descarte cuando se va.
const espanto = (c, fila) => ({ id: `${c.id}-e`, nombre: 'Espanto', fuerza: 6, filas: [fila], habilidad: '', ficha: true });
const descartar = (jug, c) => { if (!c.ficha) jug.descarte.push(c); };

// Destruye las unidades más fuertes (nunca héroes) entre las candidatas.
function quemar(p, candidatas) {
  const vivas = candidatas.filter(x => !esHeroe(x.c));
  const max = Math.max(...vivas.map(x => x.f));
  for (const { c, fila, j } of vivas.filter(x => x.f === max)) {
    const jug = p.jugadores[j];
    jug.filas[fila] = jug.filas[fila].filter(x => x !== c);
    descartar(jug, c);
    if (c.habilidad === 'Aparición') jug.filas[fila].push(espanto(c, fila));
  }
}

// Todas las formas válidas de jugar una carta. La usan la pantalla, la IA y la validación.
export function opciones(p, j, c) {
  const jug = p.jugadores[j];
  if (c.efecto === 'chiva') return FILAS.filter(fila => !jug.dobles[fila]).map(fila => ({ fila }));
  if (c.efecto === 'mascara') return enMesa(p, j).filter(x => comun(x.c) && !x.c.ficha).map(x => ({ objetivo: x.c.id }));
  if (c.efecto) return [{}];
  const revivibles = c.habilidad === 'Médico' ? jug.descarte.filter(comun) : [];
  return c.filas.flatMap(fila => revivibles.length
    ? revivibles.flatMap(r => r.filas.map(filaRevivida => ({ fila, revivir: r.id, filaRevivida })))
    : [{ fila }]);
}

// Formas válidas de usar el líder (ninguna si ya se usó o no serviría de nada).
export function opcionesLider(p, j) {
  const jug = p.jugadores[j];
  if (jug.liderUsado) return [];
  const { poder } = LIDERES[jug.lider];
  if (poder === 'diablo') return jug.mazo.filter(c => CLIMAS[c.efecto] && !p.climas.includes(CLIMAS[c.efecto])).map(c => ({ carta: c.id }));
  if (poder === 'abuela') return jug.descarte.filter(c => !esHeroe(c)).map(c => ({ carta: c.id }));
  if (poder === 'carnaval') return jug.dobles.D ? [] : [{}];
  if (poder === 'gaitana') return puntosFila(p, 1 - j, 'C') >= 10 && p.jugadores[1 - j].filas.C.some(comun) ? [{}] : [];
  if (poder === 'ceiba') return jug.dobles.A ? [] : [{}];
  if (poder === 'romero') return jug.dobles.C ? [] : [{}];
  return p.jugadores[1 - j].mano.length ? [{}] : [];
}

// Aplica el poder sin pasar el turno (la IA lo usa para probar).
export function aplicarLider(p, j, jugada) {
  const jug = p.jugadores[j];
  const { poder } = LIDERES[jug.lider];
  jug.liderUsado = true;
  if (poder === 'diablo') {
    const [c] = sacar(jug.mazo, x => x.id === jugada.carta);
    p.climas.push(CLIMAS[c.efecto]);
    jug.descarte.push(c);
  }
  if (poder === 'abuela') jug.mano.push(...sacar(jug.descarte, x => x.id === jugada.carta));
  if (poder === 'carnaval') jug.dobles.D = true;
  if (poder === 'gaitana') quemar(p, enMesa(p, 1 - j).filter(x => x.fila === 'C'));
  if (poder === 'ceiba') jug.dobles.A = true;
  if (poder === 'romero') jug.dobles.C = true;
  if (poder === 'culebrero') {
    p.visto = barajar([...p.jugadores[1 - j].mano], p.azar).slice(0, 3);
  }
}

export function usarLider(p, j, jugada = {}) {
  const jug = p.jugadores[j];
  if (p.fase !== 'juego' || p.turno !== j || jug.paso) return false;
  if (!opcionesLider(p, j).some(o => o.carta === jugada.carta)) return false;
  aplicarLider(p, j, jugada);
  if (sinJugadas(p, j)) jug.paso = true;
  avanzar(p);
  return true;
}

// Sin cartas y sin líder disponible: pasa solo.
const sinJugadas = (p, j) => p.jugadores[j].mano.length === 0 && opcionesLider(p, j).length === 0;

const sacar = (lista, cumple) => {
  const salen = lista.filter(cumple);
  for (const c of salen) lista.splice(lista.indexOf(c), 1);
  return salen;
};

function colocar(p, j, c, fila, extra) {
  const jug = p.jugadores[j];
  if (c.habilidad === 'Espía') {
    p.jugadores[1 - j].filas[fila].push(c);
    jug.mano.push(...jug.mazo.splice(0, 2));
    return;
  }
  jug.filas[fila].push(c);
  if (c.habilidad === 'Reunión' || c.habilidad === 'Dinastía') {
    const llamada = c.habilidad === 'Reunión' ? c.nombre : 'Hijo del Cacique';
    const es = x => x.nombre === llamada || (c.habilidad === 'Reunión' && GRUPOS[c.nombre] !== undefined && GRUPOS[x.nombre] === GRUPOS[c.nombre]);
    for (const x of [...sacar(jug.mano, es), ...sacar(jug.mazo, es)]) jug.filas[x.filas.includes(fila) ? fila : x.filas[0]].push(x);
  }
  if (c.habilidad === 'Quema' && puntosFila(p, 1 - j, fila) >= 10) {
    quemar(p, enMesa(p, 1 - j).filter(x => x.fila === fila));
  }
  if (c.habilidad === 'Médico' && extra.revivir) {
    const [r] = sacar(jug.descarte, x => x.id === extra.revivir);
    if (r) colocar(p, j, r, extra.filaRevivida, {});
  }
}

// Aplica los efectos de una jugada ya validada, sin pasar el turno (la IA la usa para probar).
export function aplicar(p, j, id, jugada) {
  const jug = p.jugadores[j];
  const [c] = jug.mano.splice(jug.mano.findIndex(x => x.id === id), 1);
  if (!c.efecto) return colocar(p, j, c, jugada.fila, jugada);
  if (CLIMAS[c.efecto] && !p.climas.includes(CLIMAS[c.efecto])) p.climas.push(CLIMAS[c.efecto]);
  if (c.efecto === 'veranillo') p.climas = [];
  if (c.efecto === 'chiva') jug.dobles[jugada.fila] = true;
  if (c.efecto === 'candelazo') quemar(p, [...enMesa(p, 0), ...enMesa(p, 1)]);
  if (c.efecto === 'mascara') {
    for (const f of FILAS) jug.mano.push(...sacar(jug.filas[f], x => x.id === jugada.objetivo));
  }
  jug.descarte.push(c);
}

const CLAVES = ['fila', 'revivir', 'filaRevivida', 'objetivo'];

export function jugarCarta(p, j, id, jugada = {}) {
  const jug = p.jugadores[j];
  if (p.fase !== 'juego' || p.turno !== j || jug.paso) return false;
  const c = jug.mano.find(x => x.id === id);
  if (!c || !opciones(p, j, c).some(o => CLAVES.every(k => o[k] === jugada[k]))) return false;
  aplicar(p, j, id, jugada);
  if (sinJugadas(p, j)) jug.paso = true;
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
  const total = [puntos(p, 0), puntos(p, 1)];
  // Memoria: el Legado gana los empates (si solo un jugador es del Legado).
  const conMemoria = [0, 1].filter(i => p.jugadores[i].faccion === 'legado');
  const empate = total[0] === total[1];
  const ganador = !empate ? (total[0] > total[1] ? 0 : 1) : conMemoria.length === 1 ? conMemoria[0] : null;
  const registro = { ronda: p.ronda, puntos: total, ganador, notas: [] };
  if (empate && ganador !== null) registro.notas.push('Memoria: el Legado gana el empate.');
  p.historial.push(registro);

  // Empate: los dos pierden una vida.
  p.jugadores.forEach((jug, i) => {
    if (ganador !== i) jug.vidas--;
  });

  const [v0, v1] = p.jugadores.map(x => x.vidas);
  const sigue = v0 > 0 && v1 > 0;
  p.climas = [];
  p.jugadores.forEach((jug, i) => {
    const unidades = FILAS.flatMap(f => jug.filas[f].map(c => ({ c, f })));
    // Noche de espantos: solo tras la primera ronda, una unidad al azar se queda en la mesa.
    const queda = sigue && p.ronda === 1 && jug.faccion === 'mitos' && unidades.length
      ? unidades[Math.floor(p.azar() * unidades.length)] : null;
    const salen = unidades.filter(x => x !== queda);
    for (const { c } of salen) descartar(jug, c);
    jug.filas = filasVacias();
    jug.dobles = {};
    if (sigue) for (const { c, f } of salen.filter(x => x.c.habilidad === 'Aparición')) {
      jug.filas[f].push(espanto(c, f));
      registro.notas.push(`Aparición: ${c.nombre} deja un Espanto.`);
    }
    if (queda) {
      jug.filas[queda.f].push(queda.c);
      registro.notas.push(`Noche de espantos: ${queda.c.nombre} se queda en la mesa.`);
    }
    // Remate de fiesta: quien gana la ronda roba una carta.
    if (sigue && jug.faccion === 'fiesta' && ganador === i && jug.mazo.length) {
      jug.mano.push(jug.mazo.shift());
      registro.notas.push('Remate de fiesta: se roba 1 carta.');
    }
  });
  p.jugadores.forEach((jug, i) => { jug.paso = sinJugadas(p, i); }); // con las dos mesas ya limpias

  const [a, b] = p.jugadores.map(x => x.vidas);
  if (a === 0 || b === 0) {
    p.fase = 'fin';
    p.ganador = a === b ? null : a > b ? 0 : 1;
    return;
  }
  p.ronda++;
  // Retoño: al empezar la tercera ronda, la Naturaleza recupera 1 unidad al azar (sin activar habilidades).
  if (p.ronda === 3) p.jugadores.forEach(jug => {
    if (jug.faccion !== 'naturaleza') return;
    const vuelven = barajar(jug.descarte.filter(c => comun(c) && c.habilidad !== 'Espía'), p.azar).slice(0, 1);
    for (const c of sacar(jug.descarte, x => vuelven.includes(x))) jug.filas[c.filas[0]].push(c);
    if (vuelven.length) registro.notas.push(`Retoño: vuelven ${vuelven.map(c => c.nombre).join(' y ')}.`);
  });
  p.inicia = ganador ?? 1 - p.inicia; // empieza quien ganó; si hubo empate, se alterna
  p.turno = p.jugadores[p.inicia].paso ? 1 - p.inicia : p.inicia;
  // Si ninguno tiene cartas, la ronda se resuelve sola.
  if (p.jugadores.every(x => x.paso)) cerrarRonda(p);
}
