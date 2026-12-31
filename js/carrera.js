// Modo carrera (ver CARRERA.md): mazos recortados, duelos y guardado.
import { FACCIONES, catalogo } from './cartas.js';

export const ORDEN = ['mitos', 'fiesta', 'resistencia', 'naturaleza', 'legado'];
export const TERRITORIO = { mitos: 'Las noches del Tolima Grande', fiesta: 'La costa en carnaval', resistencia: 'Los palenques', naturaleza: 'Selva, llano y páramo', legado: 'La sabana letrada' };
export const territorioDe = f => ORDEN[(ORDEN.indexOf(f) + 1) % ORDEN.length];

export const DUELOS = [
  { nombre: 'Duelo', regla: 'El rival aún no usa líder', nivel: 'normal', extra: 0 },
  { nombre: 'Sin líderes', regla: 'Nadie usa líder', nivel: 'normal', extra: 1, sinLider: true },
  { nombre: 'Manos cortas', regla: 'Ambos empiezan con 8 cartas', nivel: 'normal', extra: 2, cortas: true },
  { nombre: 'Primer líder', regla: 'El rival ya usa líder', nivel: 'dificil', extra: 4, lider: true },
  { nombre: 'Jefe', regla: 'Mazo completo del rival', nivel: 'dificil', lider: true, jefe: true },
];

const ESPECIALES = ['Helada del Páramo', 'Aguacero', 'Veranillo', 'Chiva con Papayera'];

// Mazo sin héroes ni reservas: 18 unidades (26 en Fiesta) más La Papayera y 4 especiales.
export function mazoCarrera(faccion, extra = 0) {
  const cartas = catalogo(faccion);
  const base = cartas.filter(c => !c.efecto && !c.heroe && !c.reserva && c.nombre !== 'La Papayera');
  const dentro = Object.fromEntries(base.map(c => [c.nombre, c.copias]));
  let sobran = base.reduce((s, c) => s + c.copias, 0) - (faccion === 'fiesta' ? 26 : 18) - extra;
  // Salen primero las más fuertes sin habilidad, para que haya espacio para mejorar.
  for (const c of [...base].sort((a, b) => !!a.habilidad - !!b.habilidad || b.fuerza - a.fuerza)) {
    const n = Math.max(0, Math.min(sobran, c.copias));
    dentro[c.nombre] -= n;
    sobran -= n;
  }
  dentro['La Papayera'] = 1;
  for (const n of ESPECIALES) dentro[n] = 1;
  const quitadas = Object.fromEntries(cartas.map(c => [c.nombre, c.copias - (dentro[c.nombre] ?? 0)]));
  return { ...quitadas, '*': true }; // '*' permite menos del mínimo de "Armar mazo"
}

export function progreso() {
  try { return JSON.parse(localStorage.getItem('carrera')) ?? {}; } catch { return {}; }
}
export function ganarDuelo(faccion, i) {
  const todo = progreso();
  todo[faccion] = Math.max(todo[faccion] ?? 0, i + 1);
  try { localStorage.setItem('carrera', JSON.stringify(todo)); } catch {}
}

const boton = (a, v, titulo, detalle, cerrado = false) =>
  `<button class="tarjeta" data-a="${a}" data-v="${v}" ${cerrado ? 'disabled style="opacity:.45"' : ''}><span>${titulo}<small>${detalle}</small></span></button>`;

export const menuCarrera = () => '<h2>Elige tu facción</h2>' + ORDEN.map(f =>
  boton('carreraVer', f, FACCIONES[f].nombre, `${progreso()[f] ?? 0} de 5 duelos`)).join('');

export function mapaCarrera(faccion) {
  const ganados = progreso()[faccion] ?? 0, rival = territorioDe(faccion);
  return `<h2>${TERRITORIO[rival]}</h2><p>Contra ${FACCIONES[rival].nombre}</p>` +
    DUELOS.map((d, i) => boton('carreraDuelo', `${faccion}:${i}`, `${i < ganados ? '🕯️ ' : ''}${i + 1}. ${d.nombre}`, d.regla, i > ganados)).join('') +
    (ganados === DUELOS.length ? '<p>¡Recuperaste la primera vela!</p>' : '');
}
