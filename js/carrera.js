// Modo carrera (ver CARRERA.md): mazos recortados, duelos y guardado.
import { FACCIONES, AYUDA, catalogo } from './cartas.js';
import { dibujo, escudo, dibujoMenu } from './arte.js';
import { TEXTOS } from './textos.js';

export const ORDEN = ['mitos', 'fiesta', 'resistencia', 'naturaleza', 'legado'];
export const TERRITORIO = { mitos: 'Las noches del Tolima Grande', fiesta: 'La costa en carnaval', resistencia: 'Los palenques', naturaleza: 'Selva, llano y páramo', legado: 'La sabana letrada' };
// i es el duelo de la ruta: 0 a 19 son los cuatro territorios y 20 la final (contra tu espejo).
export const FINAL = 20;
export const territorioDe = (f, i = 0) => ORDEN[(ORDEN.indexOf(f) + 1 + Math.floor(i / 5)) % ORDEN.length];
// Cada territorio recorta menos al rival, porque tu mazo ya creció.
export const dueloDe = i => i === FINAL ? { nombre: 'La final', regla: 'Contra tu espejo, con el mazo completo', nivel: 'dificil', lider: true, jefe: true }
  : { ...DUELOS[i % 5], extra: (DUELOS[i % 5].extra ?? 0) + 2 * Math.floor(i / 5) };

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
  for (const n of ganadas) dentro[n] = Math.min((dentro[n] ?? 0) + 1, cartas.find(c => c.nombre === n).copias);
  const quitadas = Object.fromEntries(cartas.map(c => [c.nombre, c.copias - (dentro[c.nombre] ?? 0)]));
  return { ...quitadas, '*': true }; // '*' permite menos del mínimo de "Armar mazo"
}

// 13 cartas propias (3 héroes, con los jefes 1, 2 y 4) y 4 especiales, una por jefe.
// Salen del progreso, así que no hay que guardarlos aparte.
export function premiosDe(faccion, i) {
  const inicial = mazoCarrera(faccion);
  const fuera = catalogo(faccion).filter(c => !c.efecto && c.nombre !== 'La Papayera')
    .flatMap(c => Array(inicial[c.nombre]).fill(c));
  const comunes = fuera.filter(c => !c.heroe).map(c => c.nombre), h = fuera.filter(c => c.heroe).map(c => c.nombre);
  const plan = {
    0: [comunes[0]], 2: [comunes[1]], 4: [h[0], 'Neblina'],
    5: [comunes[2]], 7: [comunes[3]], 9: [h[1], 'Candelazo'],
    10: [comunes[4]], 12: [comunes[5]], 14: [comunes[6], 'Máscara'],
    15: [comunes[7]], 17: [comunes[8]], 19: [h[2], 'Chiva con Papayera'],
    [FINAL]: [...comunes.slice(9), 'Vendaval'],
  };
  return plan[i] ?? [];
}
export const cartasGanadas = (faccion, duelos = progreso()[faccion] ?? 0) =>
  Array.from({ length: duelos }, (_, i) => premiosDe(faccion, i)).flat();

export function progreso(clave = 'carrera') {
  try { return JSON.parse(localStorage.getItem(clave)) ?? {}; } catch { return {}; }
}
export function ganarDuelo(faccion, i, clave = 'carrera') {
  const todo = progreso(clave);
  todo[faccion] = Math.max(todo[faccion] ?? 0, i + 1);
  try { localStorage.setItem(clave, JSON.stringify(todo)); } catch {}
}

// Modo Leyenda: la misma ruta, con mazos completos e IA Difícil. Se abre al terminarla.
export const leyendaAbierta = f => (progreso()[f] ?? 0) > FINAL;
export const dueloLeyenda = i => ({ ...dueloDe(i), nivel: 'dificil', lider: true, ...(i < FINAL && i % 5 === 0 ? { regla: 'Mazos completos y rival con líder' } : {}) });
// Premio: el marco de cada territorio al vencer a su jefe, y el propio al ganar la final.
export const marcoDe = (f, i) => i === FINAL ? f : i % 5 === 4 ? territorioDe(f, i) : null;
export const marcos = () => new Set(ORDEN.flatMap(f => Array.from({ length: progreso('leyenda')[f] ?? 0 }, (_, i) => marcoDe(f, i))).filter(Boolean));
export const marcoPuesto = () => { try { return localStorage.getItem('marco') ?? ''; } catch { return ''; } };
export function ponerMarco(f) { try { localStorage.setItem('marco', f); } catch {} }

// Código de progreso: versión, duelos ganados por facción (en ORDEN) y un número de control.
const control = ns => ns.reduce((s, n, k) => (s + (n + 1) * (k + 3) * 7) % 97, 0);
export function exportar() {
  const ns = ['carrera', 'leyenda'].flatMap(k => ORDEN.map(f => progreso(k)[f] ?? 0));
  return `C1-${ns.join('-')}-${control(ns)}`;
}
// Suma el progreso del código al que ya hay: nunca borra duelos ganados.
export function importar(codigo) {
  const m = /^C1((?:-\d{1,2}){5}(?:(?:-\d{1,2}){5})?)-(\d{1,2})$/.exec(String(codigo).trim().toUpperCase());
  if (!m) return false;
  const ns = m[1].slice(1).split('-').map(Number);
  if (ns.some(n => n > FINAL + 1) || control(ns) !== Number(m[2])) return false;
  for (const [clave, desde] of [['carrera', 0], ['leyenda', 5]]) {
    const todo = progreso(clave);
    ORDEN.forEach((f, k) => { todo[f] = Math.max(todo[f] ?? 0, ns[desde + k] ?? 0); });
    try { localStorage.setItem(clave, JSON.stringify(todo)); } catch { return false; }
  }
  return true;
}

// Estampita rival de cada duelo. La del jefe (un héroe) además se usa al jugar esa facción.
export function estampaDe(faccion, i) {
  if (i === FINAL) return null;
  const rival = territorioDe(faccion, i), inicial = mazoCarrera(rival);
  const fuera = catalogo(rival).filter(c => !c.efecto && c.nombre !== 'La Papayera' && inicial[c.nombre] === c.copias);
  return i % 5 === 4 ? fuera.filter(c => c.heroe)[1].nombre : fuera.filter(c => !c.heroe).at(-1 - (i % 5)).nombre;
}
export const cartasDeJefes = faccion => ORDEN.flatMap(f => [4, 9, 14, 19]
  .filter(i => territorioDe(f, i) === faccion && (progreso()[f] ?? 0) > i).map(i => estampaDe(f, i)));
export const premioTexto = (f, i) => [...premiosDe(f, i), ...(i === FINAL ? [] : ['estampita de ' + estampaDe(f, i)])].join(', ');

export function estampas() {
  const tengo = new Set();
  for (const f of ORDEN) {
    const n = progreso()[f] ?? 0;
    if (!n) continue;
    const mazo = mazoCarrera(f);
    catalogo(f).filter(c => c.copias > mazo[c.nombre]).forEach(c => tengo.add(c.nombre));
    cartasGanadas(f, n).forEach(x => tengo.add(x));
    for (let i = 0; i < Math.min(n, FINAL); i++) tengo.add(estampaDe(f, i));
  }
  return tengo;
}

export const paginaAlbum = tab => catalogo(tab === 'comunes' ? 'mitos' : tab)
  .filter(c => (!!c.efecto || c.nombre === 'La Papayera') === (tab === 'comunes'));
const PAPEL = { mitos: '#d9d3ea', fiesta: '#f6dcc0', resistencia: '#eccdc4', naturaleza: '#d3e5c6', legado: '#e8ddbc', comunes: '#e9e2d0' };
const ESTILO = `<style>.tabs{display:flex;justify-content:center;gap:6px}.tabs button{width:52px;height:56px;padding:4px;min-width:0}.tabs svg,.tabs img{width:100%;height:100%}.tabs .marcada{outline:3px solid #e9ad4f}
.hoja{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;padding:12px;border-radius:12px;color:#2b2118;width:min(100%,520px);box-sizing:border-box}
.hoja button{all:unset;cursor:pointer;background:#fffaf0;padding:4px;border-radius:6px;font-size:11px;text-align:center;box-shadow:0 1px 3px #0005}.hoja img{width:100%;display:block;border-radius:4px}.hoja .falta img{filter:grayscale(1) brightness(.3);opacity:.5}</style>`;

export function album(tab) {
  const tengo = estampas(), cartas = paginaAlbum(tab);
  const tabs = [...ORDEN, 'comunes'].map(f => `<button data-a="album" data-v="${f}" class="${f === tab ? 'marcada' : ''}" aria-label="${FACCIONES[f]?.nombre ?? 'Comunes'}">${f === 'comunes' ? `<img src="${dibujo('La Papayera')}" alt="">` : escudo(f)}</button>`).join('');
  return `${ESTILO}<div class="tabs">${tabs}</div><h2>${FACCIONES[tab]?.nombre ?? 'Comunes'}</h2><p class="cuenta">${cartas.filter(c => tengo.has(c.nombre)).length} de ${cartas.length}<progress class="avance" max="${cartas.length}" value="${cartas.filter(c => tengo.has(c.nombre)).length}"></progress></p>
    <div class="hoja" style="background:${PAPEL[tab]}">${cartas.map(c => tengo.has(c.nombre)
    ? `<button data-a="estampa" data-v="${tab}|${c.nombre}"><img src="${dibujo(c.nombre)}" alt="">${c.nombre}</button>`
    : `<button class="falta" disabled><img src="${dibujo(c.nombre)}" alt="">???</button>`).join('')}</div>`;
}

export function estampa(tab, nombre) {
  const c = paginaAlbum(tab).find(x => x.nombre === nombre);
  const [etiqueta, que, porQue] = TEXTOS[nombre] ?? [];
  const texto = que ? `<p><small class="etiqueta">${etiqueta}</small></p><p>${que}</p><p><b>Por qué importa:</b> ${porQue}</p><h3>En el juego</h3>` : '';
  return `<div class="estampita"><img src="${dibujo(nombre)}" alt=""><h2>${nombre}</h2>${texto}<p class="en-juego">${c.efecto ? AYUDA[c.efecto] ?? 'Carta especial' : `Fuerza ${c.fuerza}${c.heroe ? ' · Héroe' : ''}${AYUDA[c.habilidad] ? '<br>' + AYUDA[c.habilidad] : ''}`}</p></div>`;
}

const velas = n => `<span class="velas-mapa" role="img" aria-label="${n} de 4 velas">${[0, 1, 2, 3].map(k => `<i class="${k < n ? 'prendida' : ''}"></i>`).join('')}</span>`;

const faccionCarrera = f => {
  const n = progreso()[f] ?? 0;
  return `<button class="faccion" data-a="carreraVer" data-v="${f}">${escudo(f)}<span><b>${FACCIONES[f].nombre}</b><small>${n > FINAL ? 'Ruta completa' : `${n} de 21 duelos`}</small><progress max="21" value="${n}"></progress></span></button>`;
};

const atajo = (a, v, dib, texto) => `<button data-a="${a}" data-v="${v}">${dibujoMenu(dib)}${texto}</button>`;

export const menuCarrera = () => `<p class="lema">Elige una facción y recupera las velas</p>
  <div class="facciones">${ORDEN.map(faccionCarrera).join('')}</div>
  <div class="atajos">${atajo('album', 'mitos', 'cartas', 'Álbum')}${atajo('logros', '', 'copa', 'Logros')}${atajo('intro', '', 'vela', 'Historia')}</div>` +
  (marcos().size ? '<h3>Marco de tus cartas</h3><div class="marcos">' + ['', ...marcos()].map(f => `<button class="${marcoPuesto() === f ? 'marcada' : ''}" data-a="marco" data-v="${f}">${f ? TERRITORIO[f] : 'Sin marco'}</button>`).join('') + '</div>' : '') +
  `<details class="plegable"><summary>Guardar o traer mi progreso</summary>
  <p>Copia este código para pasar tu carrera a otro celular.</p>
  <input readonly value="${exportar()}" aria-label="Tu código"><button data-a="copiarProgreso">Copiar código</button>
  <input id="progreso" placeholder="Pega aquí un código" aria-label="Código para importar" autocapitalize="characters" autocomplete="off"><button data-a="importarProgreso">Importar</button></details>
  <p id="avisoProgreso" role="status"></p>`;

export function mapaCarrera(faccion, leyenda = false) {
  const ganados = progreso(leyenda ? 'leyenda' : 'carrera')[faccion] ?? 0;
  const premio = i => !leyenda ? premioTexto(faccion, i) : marcoDe(faccion, i) ? 'marco de ' + TERRITORIO[marcoDe(faccion, i)] : 'solo el reto';
  const fila = i => {
    const d = (leyenda ? dueloLeyenda : dueloDe)(i), ganado = i < ganados;
    const estado = ganado ? 'ganado' : i === ganados ? 'actual' : 'cerrado';
    return `<button class="duelo ${estado}" data-a="carreraDuelo" data-v="${faccion}:${i}${leyenda ? ':L' : ''}" ${i > ganados ? 'disabled' : ''}>
      <i class="punto">${ganado ? '✓' : d.jefe ? '★' : i % 5 + 1}</i><span><b>${d.nombre}</b><small>${d.regla}</small><small class="premio">${ganado ? 'Ganado' : 'Premio'}: ${premio(i)}</small></span>${estado === 'actual' ? '<em>Jugar</em>' : ''}</button>`;
  };
  const completa = ganados > FINAL, actual = Math.min(Math.floor(ganados / 5), 4);
  const tramo = t => {
    if (t === 4) return `<div class="ruta">${fila(FINAL)}</div>`;
    return `<div class="ruta">${[0, 1, 2, 3, 4].map(d => fila(t * 5 + d)).join('')}</div>`;
  };
  const lugar = t => t === 4 ? 'La final' : TERRITORIO[territorioDe(faccion, t * 5)];
  const rival = t => t === 4 ? 'Contra tu reflejo' : 'Contra ' + FACCIONES[territorioDe(faccion, t * 5)].nombre;
  const cabeza = t => `<header class="territorio">${escudo(t === 4 ? faccion : territorioDe(faccion, t * 5))}<span><b>${lugar(t)}</b><small>${rival(t)}</small></span></header>`;
  const cambio = !leyendaAbierta(faccion) ? '' : leyenda
    ? `<button class="leyenda" data-a="carreraVer" data-v="${faccion}">Volver a la ruta normal</button>`
    : `<button class="leyenda" data-a="carreraVer" data-v="${faccion}:L">Modo Leyenda<small>Mazos completos, IA Difícil y marcos de premio</small></button>`;
  // Solo el territorio en curso va abierto; los ya ganados quedan plegados para repetirlos.
  const anteriores = Array.from({ length: actual }, (_, k) => actual - 1 - k)
    .map(t => `<details class="plegable"><summary>✓ ${lugar(t)}</summary>${tramo(t)}</details>`).join('');
  return `${velas(Math.min(Math.floor(ganados / 5), 4))}${completa ? '<p>¡Ruta completa! El país vuelve a tener luz.</p>' : ''}${cambio}${cabeza(actual)}${tramo(actual)}${anteriores}`;
}
