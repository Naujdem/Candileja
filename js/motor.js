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

// JUGADOR = mano, mazo, descarte y líder. LADO = mesa (filas y dobles) y vidas.
// En 1 contra 1 el jugador es su propio lado. En grupo (modo 'todos', 'uno' o 'equipos') los lados van en p.lados.
export const ladoDe = (p, j) => p.lados ? p.jugadores[j].lado : j;
export const mesaDe = (p, l) => p.lados ? p.lados[l] : p.jugadores[l];
export const climasDe = (p, l) => p.lados ? p.lados[l].climas : p.climas;
const todosLosLados = p => (p.lados ?? p.jugadores).map((_, l) => l);
const miembros = (p, l) => p.jugadores.map((_, j) => j).filter(j => ladoDe(p, j) === l);
export const rivalesDe = (p, j) => p.jugadores.map((_, i) => i).filter(i => ladoDe(p, i) !== ladoDe(p, j));
// Lados a los que les cae un ataque: el elegido ('uno' y equipos) o todos los rivales ('todos').
const atacados = (p, j, rival) => !p.lados ? [1 - j]
  : p.modo === 'todos' ? todosLosLados(p).filter(l => l !== ladoDe(p, j))
  : [ladoDe(p, rival ?? rivalesDe(p, j)[0])];
// Lados que reciben una especial: en 'uno' solo el elegido; en los demás, toda la mesa.
const alcance = (p, rival) => p.modo === 'uno' ? [ladoDe(p, rival)] : todosLosLados(p);
// Un representante (jugador) de cada lado rival, para elegir en 'uno'.
const aQuien = (p, j) => [...new Map(rivalesDe(p, j).map(i => [ladoDe(p, i), i])).values()];
const conRival = (lista, rivales) => lista.flatMap(o => rivales.map(rival => ({ ...o, rival })));

export function crearPartida(facciones = ['mitos', 'fiesta'], azar = Math.random, quitadas = [], modo = null) {
  const jugadores = facciones.map((faccion, i) => {
    const mazo = barajar(crearMazo(faccion, `j${i}`, quitadas[i]), azar);
    return {
      nombre: `Jugador ${i + 1}`, faccion, mazo, mano: mazo.splice(0, CARTAS_INICIALES),
      descarte: [], filas: filasVacias(), dobles: {}, vidas: 2, paso: false, lider: lideresDe(faccion)[0], liderUsado: false, cambios: CAMBIOS, listo: false,
    };
  });
  const inicia = Math.floor(azar() * jugadores.length);
  const p = { jugadores, fase: 'cambio', ronda: 1, inicia, turno: inicia, historial: [], climas: [], ganador: null, azar };
  if (!modo) return p;
  if (!['todos', 'uno', 'equipos'].includes(modo) || jugadores.length < (modo === 'equipos' ? 4 : 3) || jugadores.length > 4) throw new Error('Partida de grupo no válida');
  const equipos = modo === 'equipos';
  jugadores.forEach((jug, i) => {
    jug.lado = equipos ? i % 2 : i; // en equipos los compañeros se sientan alternados
    delete jug.filas; delete jug.dobles; delete jug.vidas;
  });
  p.modo = modo;
  p.lados = Array.from({ length: equipos ? 2 : jugadores.length }, () => ({ filas: filasVacias(), dobles: {}, climas: [], vidas: 2, ganadas: 0, total: 0 }));
  p.de = {}; // de quién es cada carta que está en la mesa
  return p;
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
  if (p.jugadores.every(x => x.listo)) {
    p.fase = 'juego';
    // El tablero es el de la facción que empieza, y no cambia en toda la partida.
    p.tablero = p.jugadores[p.inicia].faccion;
  }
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
  if (p.fase !== 'cambio' || jug.listo || jug.faccion !== 'resistencia' || p.jugadores.filter(x => x.faccion === 'resistencia').length > 1 || !p.jugadores[quien]) return false;
  p.inicia = p.turno = quien;
  return true;
}

const esUnidad = c => !c.efecto;
const esHeroe = c => c.heroe;
const comun = c => esUnidad(c) && !esHeroe(c);
const mejor = lista => [...lista].sort((a, b) => b.fuerza - a.fuerza)[0];

// El Hombre Caimán cambia de forma mientras la lluvia (Aguacero o Vendaval) está en la mesa.
export const transformado = (p, l, c) => c.habilidad === 'Transformación' && climasDe(p, l).includes('A');

// Fuerza real de una carta en la mesa: clima, luego vínculo, moral y chiva.
export function fuerzaDe(p, l, fila, c) {
  if (c.senuelo) return 0; // la Máscara en la mesa no suma ni recibe bonos
  if (esHeroe(c)) return c.fuerza;
  const enFila = mesaDe(p, l).filas[fila];
  let f = c.habilidad !== 'Aclimatada' && climasDe(p, l).includes(fila) ? Math.min(c.fuerza, 1) : transformado(p, l, c) ? 9 : c.fuerza;
  if (c.habilidad === 'Vínculo') f *= enFila.filter(x => x.nombre === c.nombre).length;
  f += enFila.filter(x => x.habilidad === 'Moral' && x.id !== c.id).length;
  // Emboscada: pocos contra muchos; se revisa cada vez que cambia la mesa.
  if (c.habilidad === 'Emboscada' && todosLosLados(p).some(x => x !== l && mesaDe(p, x).filas[fila].length > enFila.length)) f += 4;
  // Posteridad: pesa más con cada ronda que queda atrás.
  if (c.habilidad === 'Posteridad') f += 3 * p.historial.length;
  // Una fila solo se duplica una vez: chiva, líder o una unidad con Cuerno (que no se duplica a sí misma).
  if (mesaDe(p, l).dobles[fila] || enFila.some(x => x.habilidad === 'Cuerno' && x.id !== c.id)) f *= 2;
  return f;
}
export const puntosFila = (p, l, fila) => mesaDe(p, l).filas[fila].reduce((s, c) => s + fuerzaDe(p, l, fila, c), 0);
export const puntos = (p, l) => FILAS.reduce((s, f) => s + puntosFila(p, l, f), 0);

const enMesa = (p, l) => FILAS.flatMap(fila => mesaDe(p, l).filas[fila].map(c => ({ c, fila, l, f: fuerzaDe(p, l, fila, c) })));
const duenoDe = (p, l, c) => p.lados ? p.jugadores[p.de[c.id]] : p.jugadores[l];

// Aparición: la carta que sale deja un espanto, que no va al descarte cuando se va.
const espanto = (c, fila) => ({ id: `${c.id}-e`, nombre: 'Espanto', fuerza: 6, filas: [fila], habilidad: '', ficha: true });
const descartar = (jug, c) => { if (!c.ficha) jug.descarte.push(c); };
// Toda carta que entra a la mesa pasa por aquí, para recordar de quién es.
function poner(p, l, fila, c, j) {
  mesaDe(p, l).filas[fila].push(c);
  if (p.lados) p.de[c.id] = j;
}

// Destruye las unidades más fuertes (nunca héroes) entre las candidatas.
function quemar(p, candidatas) {
  const vivas = candidatas.filter(x => !esHeroe(x.c) && !x.c.senuelo);
  const max = Math.max(...vivas.map(x => x.f));
  for (const { c, fila, l } of vivas.filter(x => x.f === max)) {
    const mesa = mesaDe(p, l), dueno = duenoDe(p, l, c);
    mesa.filas[fila] = mesa.filas[fila].filter(x => x !== c);
    descartar(dueno, c);
    if (c.habilidad === 'Aparición') poner(p, l, fila, espanto(c, fila), p.de?.[c.id]);
  }
}

// Médico: cada cadena posible de revividas. Si la revivida es otro médico, también revive.
function cadenas(jug, c, usadas = []) {
  if (c.habilidad !== 'Médico') return [[]];
  const hay = jug.descarte.filter(r => comun(r) && !usadas.includes(r.id));
  if (!hay.length) return [[]];
  return hay.flatMap(r => r.filas.flatMap(fila =>
    cadenas(jug, r, [...usadas, r.id]).map(resto => [{ r, fila }, ...resto])));
}

// Todas las formas válidas de jugar una carta. La usan la pantalla, la IA y la validación.
export function opciones(p, j, c) {
  const jug = p.jugadores[j], l = ladoDe(p, j), mesa = mesaDe(p, l);
  const uno = p.modo === 'uno';
  if (c.efecto === 'chiva') return FILAS.filter(fila => !mesa.dobles[fila]).map(fila => ({ fila }));
  if (c.efecto === 'mascara') return enMesa(p, l).filter(x => comun(x.c) && !x.c.ficha && duenoDe(p, l, x.c) === jug).map(x => ({ objetivo: x.c.id }));
  if (c.efecto) {
    if (!uno) return [{}];
    // El veranillo también sirve para limpiar tu propia mesa.
    return conRival([{}], c.efecto === 'veranillo' ? [j, ...aQuien(p, j)] : aQuien(p, j));
  }
  // 'luego' guarda lo que revive el segundo médico (y siguientes) como texto "id:fila|id:fila".
  const lista = c.filas.flatMap(fila => cadenas(jug, c).map(([primera, ...resto]) => ({
    fila,
    ...(primera && { revivir: primera.r.id, filaRevivida: primera.fila }),
    ...(resto.length && { luego: resto.map(x => `${x.r.id}:${x.fila}`).join('|') }),
  })));
  if (!p.lados) return lista;
  return lista.flatMap(o => {
    const ids = [o.revivir, ...(o.luego?.split('|').map(x => x.split(':')[0]) ?? [])];
    const usadas = [c, ...jug.descarte.filter(r => ids.includes(r.id))];
    if (usadas.some(x => x.habilidad === 'Espía')) return conRival([o], rivalesDe(p, j));
    if (uno && usadas.some(x => x.habilidad === 'Quema')) return conRival([o], aQuien(p, j));
    return [o];
  });
}

// Formas válidas de usar el líder (ninguna si ya se usó o no serviría de nada).
export function opcionesLider(p, j) {
  const jug = p.jugadores[j], l = ladoDe(p, j), mesa = mesaDe(p, l);
  if (jug.liderUsado) return [];
  const { poder, tope = Infinity } = LIDERES[jug.lider];
  const uno = p.modo === 'uno';
  if (poder === 'diablo') return jug.mazo.filter(c => CLIMAS[c.efecto]).flatMap(c => {
    const falta = rival => alcance(p, rival).some(x => [...CLIMAS[c.efecto]].some(f => !climasDe(p, x).includes(f)));
    if (uno) return aQuien(p, j).filter(falta).map(rival => ({ carta: c.id, rival }));
    return falta() ? [{ carta: c.id }] : [];
  });
  if (poder === 'abuela') return jug.descarte.filter(c => !esHeroe(c) && c.habilidad !== 'Espía' && c.fuerza <= tope).map(c => ({ carta: c.id }));
  if (poder === 'carnaval') return mesa.dobles.D ? [] : [{}];
  if (poder === 'gaitana') {
    const sirve = x => puntosFila(p, x, 'C') >= 10 && mesaDe(p, x).filas.C.some(comun);
    if (uno) return aQuien(p, j).filter(i => sirve(ladoDe(p, i))).map(rival => ({ rival }));
    return atacados(p, j).some(sirve) ? [{}] : [];
  }
  if (poder === 'ceiba') return mesa.dobles.A ? [] : [{}];
  if (poder === 'despejar') return todosLosLados(p).some(x => climasDe(p, x).length) ? [{}] : [];
  if (poder === 'anular') {
    if (!p.lados) return p.jugadores[1 - j].liderUsado ? [] : [{}];
    return rivalesDe(p, j).filter(i => !p.jugadores[i].liderUsado).map(rival => ({ rival }));
  }
  if (poder === 'romero') return mesa.dobles.C ? [] : [{}];
  if (!p.lados) return p.jugadores[1 - j].mano.length ? [{}] : [];
  return rivalesDe(p, j).filter(i => p.jugadores[i].mano.length).map(rival => ({ rival }));
}

// Por qué no se puede usar el líder ahora (cuando opcionesLider sale vacía).
export function motivoLider(p, j) {
  const { poder } = LIDERES[p.jugadores[j].lider];
  return {
    romero: 'Tu cuerpo a cuerpo ya está duplicado',
    carnaval: 'Tu fila de distancia ya está duplicada',
    ceiba: 'Tu fila de asedio ya está duplicada',
    diablo: 'No te queda en el mazo un clima que cambie algo',
    abuela: 'No hay en tu cementerio una carta que puedas recuperar',
    gaitana: 'El cuerpo a cuerpo rival no suma 10 o no tiene a quién destruir',
    despejar: 'No hay clima que quitar',
    anular: 'El rival ya no tiene líder por anular',
    culebrero: 'El rival no tiene cartas en la mano',
  }[poder];
}

function ponerClima(p, fila, rival) {
  for (const l of p.lados ? alcance(p, rival) : [0]) {
    const climas = climasDe(p, l);
    for (const f of fila) if (!climas.includes(f)) climas.push(f);
  }
}

// Aplica el poder sin pasar el turno (la IA lo usa para probar).
export function aplicarLider(p, j, jugada) {
  const jug = p.jugadores[j], mesa = mesaDe(p, ladoDe(p, j));
  const { poder } = LIDERES[jug.lider];
  jug.liderUsado = true;
  if (poder === 'diablo') {
    const [c] = sacar(jug.mazo, x => x.id === jugada.carta);
    ponerClima(p, CLIMAS[c.efecto], jugada.rival);
    jug.descarte.push(c);
  }
  if (poder === 'abuela') jug.mano.push(...sacar(jug.descarte, x => x.id === jugada.carta));
  if (poder === 'carnaval') mesa.dobles.D = true;
  if (poder === 'gaitana') for (const l of atacados(p, j, jugada.rival)) {
    if (!p.lados || puntosFila(p, l, 'C') >= 10) quemar(p, enMesa(p, l).filter(x => x.fila === 'C'));
  }
  if (poder === 'ceiba') {
    mesa.dobles.A = true;
    jug.mano.push(...jug.mazo.splice(0, LIDERES[jug.lider].roba ?? 0));
  }
  if (poder === 'romero') mesa.dobles.C = true;
  if (poder === 'despejar') {
    if (p.lados) for (const x of p.lados) x.climas = [];
    else p.climas = [];
  }
  if (poder === 'anular') {
    // Se cambia el objeto, no se modifica: la IA prueba sobre copias de la lista.
    const i = jugada.rival ?? 1 - j;
    p.jugadores[i] = { ...p.jugadores[i], liderUsado: true, anulado: true };
  }
  if (poder === 'culebrero') {
    p.visto = barajar([...p.jugadores[jugada.rival ?? 1 - j].mano], p.azar).slice(0, 3);
    // La unidad sin habilidad más floja vuelve al fondo del mazo y entra la siguiente.
    const floja = jug.mano.filter(c => !c.efecto && !c.habilidad).sort((a, b) => a.fuerza - b.fuerza)[0];
    if (floja && jug.mazo.length) {
      jug.mano.splice(jug.mano.indexOf(floja), 1, jug.mazo.shift());
      jug.mazo.push(floja);
    }
  }
}

export function usarLider(p, j, jugada = {}) {
  const jug = p.jugadores[j];
  if (p.fase !== 'juego' || p.turno !== j || jug.paso) return false;
  if (!opcionesLider(p, j).some(o => o.carta === jugada.carta && o.rival === jugada.rival)) return false;
  aplicarLider(p, j, jugada);
  // Quien se quede sin cartas y sin líder (también el anulado) pasa solo.
  p.jugadores.forEach((x, i) => { if (sinJugadas(p, i)) x.paso = true; });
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
  const jug = p.jugadores[j], l = ladoDe(p, j);
  if (c.habilidad === 'Espía') {
    const rival = p.lados ? extra.rival : 1 - j;
    poner(p, ladoDe(p, rival), fila, c, rival); // en grupo, al salir va al descarte de ese rival
    jug.mano.push(...jug.mazo.splice(0, 2));
    return;
  }
  poner(p, l, fila, c, j);
  if (c.habilidad === 'Reunión' || c.habilidad === 'Dinastía') {
    const llamada = c.habilidad === 'Reunión' ? c.nombre : 'Hijo del Cacique';
    const es = x => x.nombre === llamada || (c.habilidad === 'Reunión' && GRUPOS[c.nombre] !== undefined && GRUPOS[x.nombre] === GRUPOS[c.nombre]);
    for (const x of [...sacar(jug.mano, es), ...sacar(jug.mazo, es)]) poner(p, l, x.filas.includes(fila) ? fila : x.filas[0], x, j);
  }
  if (c.habilidad === 'Quema') for (const otro of atacados(p, j, extra.rival)) {
    if (puntosFila(p, otro, fila) >= 10) quemar(p, enMesa(p, otro).filter(x => x.fila === fila));
  }
  // Ñapa: ya con la carta en la mesa, si algún rival sigue arriba se roba 1.
  if (c.habilidad === 'Ñapa' && rivalesDe(p, j).some(i => puntos(p, ladoDe(p, i)) > puntos(p, l)) && jug.mazo.length) {
    jug.mano.push(...jug.mazo.splice(0, 1));
    p.marca = { napa: c.id };
  }
  if (c.habilidad === 'Médico' && extra.revivir) {
    const [r] = sacar(jug.descarte, x => x.id === extra.revivir);
    const [siguienteCarta, ...resto] = extra.luego?.split('|') ?? [];
    const [revivir, filaRevivida] = siguienteCarta?.split(':') ?? [];
    if (r) colocar(p, j, r, extra.filaRevivida, { rival: extra.rival, revivir, filaRevivida, luego: resto.join('|') || undefined });
  }
}

// Aplica los efectos de una jugada ya validada, sin pasar el turno (la IA la usa para probar).
export function aplicar(p, j, id, jugada) {
  const jug = p.jugadores[j];
  const [c] = jug.mano.splice(jug.mano.findIndex(x => x.id === id), 1);
  p.marca = null; // aviso para las animaciones: Ñapa que robó o carta que recogió la Máscara
  p.ultima = { j, id: c.id, nombre: c.nombre, fuerza: c.efecto ? '✦' : c.fuerza };
  if (!c.efecto) return colocar(p, j, c, jugada.fila, jugada);
  const l = ladoDe(p, j);
  if (CLIMAS[c.efecto]) ponerClima(p, CLIMAS[c.efecto], jugada.rival);
  if (c.efecto === 'veranillo') {
    if (p.lados) for (const x of alcance(p, jugada.rival)) p.lados[x].climas = [];
    else p.climas = [];
  }
  if (c.efecto === 'chiva') mesaDe(p, l).dobles[jugada.fila] = true;
  if (c.efecto === 'candelazo') p.marca = { candelazo: c.id };
  if (c.efecto === 'candelazo') quemar(p, (p.lados ? alcance(p, jugada.rival) : [0, 1]).flatMap(x => enMesa(p, x)));
  if (c.efecto === 'mascara') {
    p.marca = { mascara: jugada.objetivo };
    for (const f of FILAS) {
      const fila = mesaDe(p, l).filas[f], i = fila.findIndex(x => x.id === jugada.objetivo);
      if (i < 0) continue;
      // Señuelo: la Máscara ocupa el puesto de la carta recogida hasta que acabe la ronda.
      const senuelo = { id: `${c.id}-s`, nombre: c.nombre, fuerza: 0, filas: [f], habilidad: '', ficha: true, senuelo: true };
      jug.mano.push(...fila.splice(i, 1, senuelo));
      if (p.lados) p.de[senuelo.id] = j;
    }
  }
  jug.descarte.push(c);
}

const CLAVES = ['fila', 'revivir', 'filaRevivida', 'luego', 'objetivo', 'rival'];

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
  p.turno = siguiente(p, p.turno + 1);
}

// El primero desde 'desde', en orden de puestos, que no ha pasado.
function siguiente(p, desde) {
  const n = p.jugadores.length;
  for (let k = 0; k < n; k++) if (!p.jugadores[(desde + k) % n].paso) return (desde + k) % n;
  return desde % n;
}

function cerrarRonda(p) {
  const lados = todosLosLados(p);
  const total = lados.map(l => puntos(p, l));
  const max = Math.max(...total);
  const arriba = lados.filter(l => total[l] === max);
  // Memoria: el Legado gana los empates (si solo uno de los empatados es del Legado).
  const conMemoria = arriba.filter(l => miembros(p, l).some(j => p.jugadores[j].faccion === 'legado'));
  const empate = arriba.length > 1;
  const ganador = !empate ? arriba[0] : conMemoria.length === 1 ? conMemoria[0] : null;
  const registro = { ronda: p.ronda, puntos: total, ganador, notas: [] };
  if (empate && ganador !== null) registro.notas.push('Memoria: el Legado gana el empate.');
  p.historial.push(registro);

  // 'todos' y 'uno' cuentan rondas ganadas; 1 contra 1 y equipos, vidas (en empate, los dos pierden una).
  const porRondas = p.modo === 'todos' || p.modo === 'uno';
  lados.forEach(l => {
    const mesa = mesaDe(p, l);
    if (porRondas) {
      mesa.total += total[l];
      if (ganador === l) mesa.ganadas++;
    } else if (ganador !== l) mesa.vidas--;
  });
  const termina = porRondas
    ? p.ronda === 3 || lados.some(l => p.lados[l].ganadas === 2)
    : lados.some(l => mesaDe(p, l).vidas === 0);
  const sigue = !termina;

  p.climas = [];
  const quedan = [];
  lados.forEach(l => {
    const mesa = mesaDe(p, l);
    const unidades = FILAS.flatMap(f => mesa.filas[f].map(c => ({ c, f })));
    // Noche de espantos: tras cada ronda, una unidad al azar se queda en la mesa.
    const guardadas = [];
    if (sigue) for (const j of miembros(p, l)) {
      if (p.jugadores[j].faccion !== 'mitos') continue;
      const suyas = unidades.filter(x => !x.c.senuelo && duenoDe(p, l, x.c) === p.jugadores[j]);
      if (suyas.length) guardadas.push(suyas[Math.floor(p.azar() * suyas.length)]);
    }
    const salen = unidades.filter(x => !guardadas.includes(x));
    for (const { c } of salen) descartar(duenoDe(p, l, c), c);
    mesa.filas = filasVacias();
    mesa.dobles = {};
    if (p.lados) mesa.climas = [];
    if (sigue) for (const { c, f } of salen.filter(x => x.c.habilidad === 'Aparición')) {
      poner(p, l, f, espanto(c, f), p.de?.[c.id]);
      registro.notas.push(`Aparición: ${c.nombre} deja un Espanto.`);
    }
    for (const { c, f } of guardadas) quedan.push({ l, c, f });
  });
  for (const { l, c, f } of quedan) {
    mesaDe(p, l).filas[f].push(c);
    registro.notas.push(`Noche de espantos: ${c.nombre} se queda en la mesa.`);
  }
  // Remate de fiesta: quien gana la ronda roba una carta.
  p.jugadores.forEach((jug, j) => {
    if (sigue && jug.faccion === 'fiesta' && ganador === ladoDe(p, j) && jug.mazo.length) {
      jug.mano.push(jug.mazo.shift());
      registro.notas.push('Remate de fiesta: se roba 1 carta.');
    }
  });
  p.jugadores.forEach((jug, i) => { jug.paso = sinJugadas(p, i); }); // con las mesas ya limpias

  if (termina) {
    p.fase = 'fin';
    // En 'todos' y 'uno': 2 rondas ganadas y, si nadie llega, más puntos en total.
    const nota = l => porRondas ? (p.lados[l].ganadas >= 2 ? Infinity : p.lados[l].total) : mesaDe(p, l).vidas;
    const mayor = Math.max(...lados.map(nota));
    const primeros = lados.filter(l => nota(l) === mayor);
    p.ganador = primeros.length === 1 ? primeros[0] : null; // en grupo es el número del lado
    return;
  }
  p.ronda++;
  // Retoño: al empezar la tercera ronda, la Naturaleza recupera 1 unidad al azar (sin activar habilidades).
  if (p.ronda === 3) p.jugadores.forEach((jug, j) => {
    if (jug.faccion !== 'naturaleza') return;
    const vuelven = barajar(jug.descarte.filter(c => comun(c) && c.habilidad !== 'Espía'), p.azar).slice(0, 1);
    for (const c of sacar(jug.descarte, x => vuelven.includes(x))) poner(p, ladoDe(p, j), c.filas[0], c, j);
    if (vuelven.length) registro.notas.push(`Retoño: vuelven ${vuelven.map(c => c.nombre).join(' y ')}.`);
  });
  // Empieza quien ganó (en equipos, el primero de la pareja); si hubo empate, el siguiente puesto.
  p.inicia = ganador === null ? (p.inicia + 1) % p.jugadores.length : miembros(p, ganador)[0];
  p.turno = siguiente(p, p.inicia);
  // Si ninguno tiene cartas, la ronda se resuelve sola.
  if (p.jugadores.every(x => x.paso)) cerrarRonda(p);
}
