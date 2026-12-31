// Modo carrera (ver CARRERA.md): mazos recortados, duelos y guardado.
import { FACCIONES, AYUDA, catalogo } from './cartas.js';
import { dibujo, escudo } from './arte.js';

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
export function mazoCarrera(faccion, extra = 0, ganadas = []) {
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
  for (const n of ganadas) dentro[n] = (dentro[n] ?? 0) + 1;
  const quitadas = Object.fromEntries(cartas.map(c => [c.nombre, c.copias - (dentro[c.nombre] ?? 0)]));
  return { ...quitadas, '*': true }; // '*' permite menos del mínimo de "Armar mazo"
}

// Premios del primer territorio: dos cartas en los duelos 1 y 3; el jefe da un héroe y una especial.
// Salen del progreso, así que no hay que guardarlos aparte.
export function premiosDe(faccion, i) {
  const inicial = mazoCarrera(faccion);
  const fuera = catalogo(faccion).filter(c => !c.efecto && c.nombre !== 'La Papayera')
    .flatMap(c => Array(inicial[c.nombre]).fill(c));
  const comunes = fuera.filter(c => !c.heroe), heroe = fuera.find(c => c.heroe);
  return ({ 0: [comunes[0]?.nombre], 2: [comunes[1]?.nombre], 4: [heroe.nombre, 'Neblina'] })[i] ?? [];
}
export const cartasGanadas = (faccion, duelos = progreso()[faccion] ?? 0) =>
  Array.from({ length: duelos }, (_, i) => premiosDe(faccion, i)).flat();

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

// Estampita rival de cada duelo. La del jefe (un héroe) además se usa al jugar esa facción.
export function estampaDe(faccion, i) {
  const rival = territorioDe(faccion), inicial = mazoCarrera(rival);
  const fuera = catalogo(rival).filter(c => !c.efecto && c.nombre !== 'La Papayera' && inicial[c.nombre] === c.copias);
  return i === 4 ? fuera.filter(c => c.heroe)[1].nombre : fuera.filter(c => !c.heroe).at(-1 - i).nombre;
}
export const cartasDeJefes = faccion => ORDEN.filter(f => territorioDe(f) === faccion && (progreso()[f] ?? 0) >= 5).map(f => estampaDe(f, 4));

export function estampas() {
  const tengo = new Set();
  for (const f of ORDEN) {
    const n = progreso()[f] ?? 0;
    if (!n) continue;
    const mazo = mazoCarrera(f);
    catalogo(f).filter(c => c.copias > mazo[c.nombre]).forEach(c => tengo.add(c.nombre));
    cartasGanadas(f, n).forEach(x => tengo.add(x));
    for (let i = 0; i < n; i++) tengo.add(estampaDe(f, i));
  }
  return tengo;
}

export const paginaAlbum = tab => catalogo(tab === 'comunes' ? 'mitos' : tab)
  .filter(c => (!!c.efecto || c.nombre === 'La Papayera') === (tab === 'comunes'));
const PAPEL = { mitos: '#d9d3ea', fiesta: '#f6dcc0', resistencia: '#eccdc4', naturaleza: '#d3e5c6', legado: '#e8ddbc', comunes: '#e9e2d0' };
const ESTILO = `<style>.tabs{display:flex;justify-content:center;gap:6px}.tabs button{width:52px;height:56px;padding:4px;min-width:0}.tabs svg,.tabs img{width:100%;height:100%}.tabs .marcada{outline:3px solid #e9ad4f}
.hoja{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;padding:12px;border-radius:12px;color:#2b2118;width:min(100%,520px);box-sizing:border-box}
.hoja button{all:unset;cursor:pointer;background:#fffaf0;padding:4px;border-radius:6px;font-size:11px;text-align:center;box-shadow:0 1px 3px #0005}.hoja img{width:100%;display:block;border-radius:4px}.hoja .falta img{filter:grayscale(1) brightness(.3);opacity:.5}
.grande{width:min(70vw,260px);border-radius:12px}</style>`;

export function album(tab) {
  const tengo = estampas(), cartas = paginaAlbum(tab);
  const tabs = [...ORDEN, 'comunes'].map(f => `<button data-a="album" data-v="${f}" class="${f === tab ? 'marcada' : ''}" aria-label="${FACCIONES[f]?.nombre ?? 'Comunes'}">${f === 'comunes' ? `<img src="${dibujo('La Papayera')}" alt="">` : escudo(f)}</button>`).join('');
  return `${ESTILO}<div class="tabs">${tabs}</div><h2>${FACCIONES[tab]?.nombre ?? 'Comunes'}</h2><p>${cartas.filter(c => tengo.has(c.nombre)).length} de ${cartas.length}</p>
    <div class="hoja" style="background:${PAPEL[tab]}">${cartas.map(c => tengo.has(c.nombre)
    ? `<button data-a="estampa" data-v="${tab}|${c.nombre}"><img src="${dibujo(c.nombre)}" alt="">${c.nombre}</button>`
    : `<button class="falta" disabled><img src="${dibujo(c.nombre)}" alt="">???</button>`).join('')}</div>`;
}

export function estampa(tab, nombre) {
  const c = paginaAlbum(tab).find(x => x.nombre === nombre);
  return `${ESTILO}<img class="grande" src="${dibujo(nombre)}" alt=""><h2>${nombre}</h2><p>${c.efecto ? AYUDA[c.efecto] ?? 'Carta especial' : `Fuerza ${c.fuerza}${c.heroe ? ' · Héroe' : ''}${AYUDA[c.habilidad] ? '<br>' + AYUDA[c.habilidad] : ''}`}</p>`;
}

const textoPremio = (f, i, ganado) => {
  const p = premiosDe(f, i);
  return `<br>${ganado ? 'Ganado' : 'Premio'}: ${[...p, 'estampita de ' + estampaDe(f, i)].join(', ')}`;
};

export const menuCarrera = () => '<button data-a="album" data-v="mitos">📖 Álbum de estampitas</button><h2>Elige tu facción</h2>' + ORDEN.map(f =>
  boton('carreraVer', f, FACCIONES[f].nombre, `${progreso()[f] ?? 0} de 5 duelos`)).join('');

export function mapaCarrera(faccion) {
  const ganados = progreso()[faccion] ?? 0, rival = territorioDe(faccion);
  return `<h2>${TERRITORIO[rival]}</h2><p>Contra ${FACCIONES[rival].nombre}</p>` +
    DUELOS.map((d, i) => boton('carreraDuelo', `${faccion}:${i}`, `${i < ganados ? '🕯️ ' : ''}${i + 1}. ${d.nombre}`, d.regla + textoPremio(faccion, i, i < ganados), i > ganados)).join('') +
    (ganados === DUELOS.length ? '<p>¡Recuperaste la primera vela!</p>' : '');
}
