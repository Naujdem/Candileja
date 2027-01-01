// Modo carrera (ver CARRERA.md): mazos recortados, duelos y guardado.
import { FACCIONES, AYUDA, catalogo } from './cartas.js';
import { dibujo, escudo, dibujoMenu } from './arte.js';
import { TEXTOS } from './textos.js';

export const ORDEN = ['mitos', 'fiesta', 'resistencia', 'naturaleza', 'legado'];
export const TERRITORIO = { mitos: 'Las noches del Huila', fiesta: 'La costa en carnaval', resistencia: 'Los palenques', naturaleza: 'Selva, llano y páramo', legado: 'La sabana letrada' };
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

// Premios de un duelo como cartas que se voltean; el nombre de la estampita va marcado.
export const premiosDibujados = (f, i) => [...premiosDe(f, i).map(n => [n, 'Carta']), ...(i === FINAL ? [] : [[estampaDe(f, i), 'Estampita']])];
export const revelarPremios = (f, i) => `<p class="premios-titulo">Ganaste</p><div class="premios">${premiosDibujados(f, i).map(([n, tipo], k) =>
  `<figure style="--turno:${k}"><div><i aria-hidden="true">${dibujoMenu('vela')}</i><img src="${dibujo(n)}" alt=""></div><figcaption>${n}<small>${tipo}</small></figcaption></figure>`).join('')}</div>`;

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

// Mapa de nodos: cada territorio tiene su camino (x, y en un lienzo de 100×130, de abajo hacia arriba) y su fondo.
export const MAPAS = {
  mitos: { fondo: '#241a3f', nodos: [[22, 115], [72, 99], [30, 72], [76, 47], [46, 17]] }, // zigzag en la noche
  fiesta: { fondo: '#6d1a40', nodos: [[50, 116], [80, 91], [50, 69], [20, 45], [52, 17]] }, // comparsa en curva
  resistencia: { fondo: '#4a1a14', nodos: [[18, 114], [45, 90], [81, 78], [62, 48], [28, 19]] }, // trocha hacia el palenque
  naturaleza: { fondo: '#163d25', nodos: [[76, 116], [28, 96], [68, 68], [22, 43], [62, 17]] }, // río
  legado: { fondo: '#4a3810', nodos: [[20, 115], [78, 108], [62, 72], [22, 54], [64, 18]] }, // calles de la sabana
};
// Dibujos de fondo de cada territorio, lejos de los nodos.
const en = (d, ...sitios) => sitios.map(([x, y, e = 1]) => `<g transform="translate(${x} ${y}) scale(${e})">${d}</g>`).join('');
const vela = '<rect x="-1.5" y="0" width="3" height="8" rx="1" fill="#e8d9b5"/><path d="M0-6C3-2 2 0 0 0S-3-2 0-6Z" fill="#ffb02e"/><circle cy="-3" r="5" fill="#ff8a2b" opacity=".2"/>';
const palma = '<path d="M0 0Q3-10 1-20" stroke="#c98a4b" stroke-width="2" fill="none"/><path d="M1-20Q-8-26-12-17Q-6-22 1-20Q-3-30-11-29Q-2-31 1-20Q8-31 13-26Q6-27 1-20Q10-22 12-14Q8-20 1-20" fill="#3fae6a"/>';
const choza = '<path d="M-9 0V-8H9V0Z" fill="#a8643c"/><path d="M-12-7L0-18L12-7Z" fill="#d9a441"/><rect x="-2.5" y="-6" width="5" height="6" fill="#3a1712"/>';
const arbol = '<rect x="-1" y="-6" width="2" height="6" fill="#8a5a36"/><circle cy="-11" r="6" fill="#3f8f4a"/><circle cx="-4" cy="-8" r="4" fill="#4fa85a"/><circle cx="4" cy="-8" r="4" fill="#357a40"/>';
const casa = '<path d="M-8 0V-10H8V0Z" fill="#e8ddbc"/><path d="M-10-10L-6-15H6L10-10Z" fill="#a9472c"/><path d="M-5-7h3v4h-3zM2-7h3v4H2z" fill="#4a3810"/>';
const banderas = y => `<path d="M0 ${y}Q50 ${y + 10} 100 ${y}" stroke="#f3e9d8" stroke-width=".5" fill="none"/>` + [8, 22, 36, 50, 64, 78, 92].map((x, k) => {
  const alto = y + 20 * (x / 100) * (1 - x / 100);
  return `<path d="M${x - 4} ${alto}h8l-4 8Z" fill="${['#ffd23f', '#2ec4b6', '#ff5d73', '#7ac943'][k % 4]}"/>`;
}).join('');

const DIBUJOS = {
  mitos: '<path d="M80 12a10 10 0 1 0 8 15a8 8 0 0 1-8-15Z" fill="#d9ccff"/>' + en('<circle r=".8" fill="#fff"/>', [10, 10], [28, 24], [62, 38], [92, 55], [8, 52], [55, 88], [92, 120]) + en(vela, [10, 88], [90, 78], [52, 50, .8], [10, 30, .8]),
  fiesta: banderas(3) + banderas(122 - 80) + en('<circle r="1.4" fill="#ffd23f"/><circle cx="7" cy="5" r="1" fill="#2ec4b6"/><circle cx="-4" cy="9" r="1" fill="#ff5d73"/>', [14, 100], [82, 66], [84, 112], [28, 20]) + en(palma, [90, 128], [9, 88, .8]),
  resistencia: en('<path d="M-18 0L0-22L18 0Z" fill="#6d2a1f"/>', [76, 32], [92, 32, .7]) + en(choza, [60, 26, .8], [84, 108], [16, 58, .9], [90, 56, .7]) + en(palma, [62, 128], [9, 36, .8], [93, 100, .7]),
  naturaleza: '<path d="M-5 104C40 88 10 66 52 52S80 22 105 14" stroke="#3a8fc4" stroke-width="7" fill="none" opacity=".55"/>' + en(arbol, [10, 122], [90, 95], [92, 76, .8], [10, 70], [12, 18, 1.2], [90, 36], [48, 122, .8]) + en(palma, [50, 30, .8]),
  legado: en('<path d="M-16 0L-4-18L3-9L9-15L18 0Z" fill="#6b5520"/>', [20, 40], [86, 36, .8]) + en(casa, [46, 128], [90, 82], [12, 88], [40, 38, .8], [88, 20]) + en('<path d="M-7-5Q-3-7 0-4Q3-7 7-5V3Q3 1 0 4Q-3 1-7 3Z" fill="#fff3da"/>', [48, 92], [86, 58]),
};

// Final de ruta: los cinco territorios se encienden en el orden recorrido; el propio va de último.
export const territoriosDelFinal = f => [0, 5, 10, 15].map(i => territorioDe(f, i)).concat(f);
export const escenaFinal = f => `<div class="pais">${territoriosDelFinal(f).map((t, k) =>
  `<div style="--turno:${k};background-color:${MAPAS[t].fondo}">${escudo(t)}<b>${TERRITORIO[t]}</b><span class="velas-mapa"><i class="prendida"></i></span></div>`).join('')}</div>
  <p class="pais-luz" role="status">¡El país vuelve a tener luz!</p>`;

// Curva que pasa por todos los nodos.
const camino = ns => ns.slice(1).reduce((d, [x, y], k) => {
  const [a, b] = ns[k];
  return `${d} C${a} ${(b + y) / 2} ${x} ${(b + y) / 2} ${x} ${y}`;
}, `M${ns[0].join(' ')}`);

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
  const datos = i => {
    const d = (leyenda ? dueloLeyenda : dueloDe)(i), ganado = i < ganados;
    return { d, ganado, estado: ganado ? 'ganado' : i === ganados ? 'actual' : 'cerrado' };
  };
  const accion = i => `data-a="carreraDuelo" data-v="${faccion}:${i}${leyenda ? ':L' : ''}" ${i > ganados ? 'disabled' : ''}`;
  const nodo = (i, [x, y]) => {
    const { d, ganado, estado } = datos(i);
    return `<button class="nodo ${estado}${d.jefe ? ' jefe-nodo' : ''}" style="left:${x}%;top:${y / 1.3}%" aria-label="${d.nombre}, ${estado}" ${accion(i)}>${ganado ? '✓' : d.jefe ? '★' : i % 5 + 1}<small>${d.nombre}</small></button>`;
  };
  // Ficha del duelo que toca: regla y premio a la vista antes de jugar.
  const ficha = i => {
    const { d } = datos(i);
    return `<div class="ruta"><button class="duelo actual" ${accion(i)}><i class="punto">${d.jefe ? '★' : i % 5 + 1}</i><span><b>${d.nombre}</b><small>${d.regla}</small><small class="premio">Premio: ${premio(i)}</small></span><em>Jugar</em></button></div>`;
  };
  const mapa = t => {
    const final = t === 4, lugarMapa = final ? faccion : territorioDe(faccion, t * 5), { fondo, nodos } = MAPAS[lugarMapa];
    const puntos = final ? [[50, 65]] : nodos, primero = t * 5;
    // Tramo ya recorrido del camino, en color de candil.
    const hechos = puntos.slice(0, Math.max(0, Math.min(puntos.length, ganados - primero + 1)));
    const trazo = (ns, color, extra = '') => ns.length > 1 ? `<path d="${camino(ns)}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" ${extra}/>` : '';
    return `<div class="mapa" style="background-color:${fondo}"><svg viewBox="0 0 100 130" aria-hidden="true"><g opacity=".5">${DIBUJOS[lugarMapa]}</g>${trazo(puntos, '#f3e9d855', 'stroke-dasharray="1 5"')}${trazo(hechos, '#e9ad4f')}</svg>${puntos.map((p, k) => nodo(primero + k, p)).join('')}</div>`;
  };
  const tramo = t => mapa(t) + (ganados >= t * 5 && ganados < (t === 4 ? FINAL + 1 : t * 5 + 5) ? ficha(ganados) : '');
  const completa = ganados > FINAL, actual = Math.min(Math.floor(ganados / 5), 4);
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
