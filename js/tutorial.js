// Tutorial: una partida de práctica con cartas fijas sobre el tablero de verdad.
// Cada paso resalta algo y espera a que se toque "Siguiente" o se haga la jugada.
import { catalogo, AYUDA } from './cartas.js';
import { crearPartida } from './motor.js';
import { dibujo } from './arte.js';

export const LIDER = 'La Bruja Mayor';
const MANO = ['Brujas', 'Brujas', 'El Hombre Caimán', 'La Llorona', 'La Patasola', 'La Madre de Agua', 'Candelazo'];
const MAZO = ['Veranillo', 'La Muelona', 'El Cura sin Cabeza', 'Duendes', 'El Sombrerón'];
const MANO_IA = ['El Gaitero', 'Neblina', 'El Campeón de Tejo', 'El Trapiche', 'Arepas', 'La Chismosa'];

export function partidaTutorial() {
  const p = crearPartida(['mitos', 'fiesta'], () => 0.5);
  const dar = (faccion, pre, nombres) => {
    const todas = catalogo(faccion);
    return nombres.map((n, i) => ({ ...todas.find(c => c.nombre === n), id: `${pre}${i}` }));
  };
  const [yo, ia] = p.jugadores;
  yo.mano = dar('mitos', 't', MANO);
  yo.mazo = dar('mitos', 'tm', MAZO);
  ia.mano = dar('fiesta', 'r', MANO_IA);
  ia.mazo = [];
  yo.lider = LIDER;
  yo.cambios = 1;
  [yo.nombre, ia.nombre] = ['Tú', 'La IA'];
  ia.listo = true;
  p.inicia = p.turno = 0;
  return p;
}

// en: qué hay que hacer. foco: lo que se resalta. 'mia X' / 'suya X' son filas.
export const GUION = [
  { en: 'sig', t: '¡Bienvenido a Candileja!', x: 'Vas a jugar una partida corta de práctica. Gana quien se lleve <b>2 rondas</b>, sumando más fuerza en la mesa.' },
  { en: 'sig', t: 'Tus cartas', x: 'El <b>número</b> es la fuerza. Las <b>doradas</b> son héroes. Las <b>verdosas</b> (✦) son especiales.', foco: ['.rejilla'] },
  { en: 'cambiar', carta: 'El Hombre Caimán', t: 'Cambia una carta', x: 'En una partida puedes cambiar hasta 2 cartas antes de empezar; en esta práctica, una. Toca la carta <b>El Hombre Caimán</b> para cambiarla.', foco: ['carta'] },
  { en: 'confirmar', t: '¡Te salió el Veranillo!', x: 'Toca <b>Listo</b> para empezar.', foco: ['[data-a="confirmar"]'] },
  { en: 'sig', t: 'Tres filas', x: 'Cada lado tiene: <b>cuerpo a cuerpo</b> (la más cercana al centro), <b>distancia</b> y <b>asedio</b>. Abajo estás tú.', foco: ['.tablero'] },
  { en: 'sig', t: 'Mazo y cementerio', x: 'Junto a tu mano hay dos pilas. La del escudo es tu <b>mazo</b>: de ahí robas cartas. La del borde punteado es tu <b>cementerio</b>: ahí caen las cartas que salen de la mesa. El número dice cuántas hay.', foco: ['.pilas'] },
  { en: 'sig', t: 'Velas y puntos', x: 'Cada uno tiene <b>2 velas</b>: perder una ronda apaga una. El número grande es tu total.', foco: ['.juego > .marcador:nth-of-type(3)', '.juego > .marcador:last-of-type'] },
  { en: 'ver', carta: 'La Patasola', t: 'Mira una carta', x: '<b>Mantén presionada</b> la carta <b>La Patasola</b> para verla en grande. Luego toca <b>Cerrar</b>.', foco: ['carta'] },
  { en: 'jugar', carta: 'Brujas', quedan: 1, fila: 'D', t: 'Juega una carta', x: 'Toca la carta <b>Brujas</b> y después <b>arrástrala</b> a tu fila de distancia, la que brilla.', foco: ['carta', 'mia D'] },
  { en: 'rival', carta: 'El Gaitero', fila: 'D' },
  { en: 'jugar', carta: 'Brujas', fila: 'D', t: 'Vínculo', x: 'Las cartas iguales en la misma fila <b>multiplican</b> su fuerza. Toca la otra carta <b>Brujas</b> y arrástrala junto a la primera.', foco: ['carta', 'mia D'] },
  { en: 'rival', carta: 'Neblina' },
  { en: 'sig', t: '¡Clima!', x: 'La <b>Neblina</b> deja en 1 las unidades a distancia de los dos lados. Mira cómo bajaron tus Brujas.', foco: ['mia D', 'suya D'] },
  { en: 'jugar', carta: 'Veranillo', t: 'Veranillo', x: 'La carta <b>Veranillo</b> quita todos los climas. Tócala y arrástrala a cualquier fila.', foco: ['carta', 'mia D'] },
  { en: 'rival', carta: 'El Campeón de Tejo', fila: 'A' },
  { en: 'jugar', carta: 'La Llorona', fila: 'D', suya: true, t: 'Espía', x: 'La carta <b>La Llorona</b> es una <b>espía</b>: va al lado rival y le suma puntos, pero tú <b>robas 2 cartas</b> de tu mazo. Tócala y arrástrala a la fila de distancia del rival, la que brilla.', foco: ['carta', 'suya D'] },
  { en: 'rival', pasa: true },
  { en: 'sig', t: 'La IA pasó', x: 'Robaste 2 cartas. Quien <b>pasa</b> no juega más en esa ronda; tú puedes seguir.', foco: ['.mano'] },
  { en: 'jugar', carta: 'La Patasola', fila: 'C', t: 'Héroe', x: 'La carta <b>La Patasola</b> es un <b>héroe</b>: ni el clima ni las quemas la afectan. Tócala y arrástrala a tu fila de cuerpo a cuerpo para pasar adelante.', foco: ['carta', 'mia C'] },
  { en: 'pasar', t: 'Ahora pasa', x: 'Ya vas ganando y la IA no juega más. Toca <b>Pasar</b> y guarda tus cartas: no se reparten 10 nuevas.', foco: ['.botones .pasar'] },
  { en: 'seguir', t: 'Ganaste la ronda', x: 'Con <b>Mitos</b>, una unidad tuya al azar se queda en la mesa. Toca <b>Siguiente ronda</b>.', foco: ['[data-a="seguir"]'] },
  { en: 'cementerio', t: 'Tu cementerio', x: 'Lo que salió de la mesa quedó aquí. Toca tu <b>cementerio</b>, la pila del borde punteado, para verlo. Luego toca <b>Cerrar</b>.', foco: ['.pila.cementerio'] },
  { en: 'jugar', carta: 'La Madre de Agua', fila: 'D', t: 'Médico', x: 'La carta <b>La Madre de Agua</b> es un <b>médico</b>: revive una unidad (no héroe) de tu cementerio. Tócala y arrástrala a tu fila de distancia, y volverá la otra Bruja.', foco: ['carta', 'mia D'] },
  { en: 'rival', carta: 'El Trapiche', fila: 'A' },
  { en: 'jugar', carta: 'Candelazo', t: 'Candelazo', x: 'La carta <b>Candelazo</b> quema la unidad <b>más fuerte de la mesa</b>, sea de quien sea: ahora es El Trapiche (10). Tócala y arrástrala a cualquier fila.', foco: ['carta', 'suya A'] },
  { en: 'rival', pasa: true },
  { en: 'jugar', carta: 'La Muelona', fila: 'C', t: 'Otra unidad', x: 'Con la espía robaste la carta <b>La Muelona</b>. Tócala y arrástrala a tu fila de cuerpo a cuerpo.', foco: ['carta', 'mia C'] },
  { en: 'lider', t: 'Tu líder', x: 'Tu líder, <b>La Bruja Mayor</b>, se usa <b>una vez por partida</b>. Toca su retrato, al lado de tu nombre, y luego el botón <b>Duplicar Cuerpo</b>.', foco: ['button.lider[data-a]', '.botones [data-a="poder"]'] },
  { en: 'pasar', t: 'Cierra la partida', x: 'La Muelona quedó al doble. Toca <b>Pasar</b>.', foco: ['.botones .pasar'] },
];

let paso = -1, ronda = 0, vista = false, salir, repintar, datos;
let globo = null, foco = null;

export const activo = () => paso >= 0;
export const actual = () => GUION[paso];
const idsDe = nombre => datos.p.jugadores[0].mano.filter(c => c.nombre === nombre).map(c => c.id);
const idDe = nombre => idsDe(nombre)[0];

export function empezar(acciones) {
  ({ salir, repintar } = acciones);
  paso = 0; ronda = 0; vista = false;
  document.body.classList.add('tutorial');
}

export function terminar() {
  paso = -1;
  globo?.remove(); foco?.remove();
  globo = foco = datos = null;
  if (typeof document !== 'undefined') document.body.classList.remove('tutorial');
}

export function avanzar() {
  paso++;
  vista = false;
  ronda = datos?.p.historial.length ?? ronda;
}

// Solo se deja hacer lo que pide el paso.
export function permite(a, v) {
  const g = actual();
  if (!g) return true;
  if (a === 'ajustes' || a === 'inicio') return true;
  if (g.en === 'cambiar') return a === 'cambiar' && idsDe(g.carta).includes(v);
  if (g.en === 'confirmar') return a === 'confirmar';
  if (g.en === 'jugar') return (a === 'elegir' && idsDe(g.carta).includes(v)) || a === 'jugar';
  if (g.en === 'lider') return (a === 'elegir' && v === 'lider') || a === 'poder';
  // Abrir el cementerio: el paso avanza cuando se cierre.
  if (g.en === 'cementerio' && a === 'cementerio') vista = true;
  return a === g.en; // 'pasar', 'seguir' y 'cementerio'
}

function cumplido({ p, resultado }) {
  const g = actual();
  if (g.en === 'cambiar' || g.en === 'jugar') return idsDe(g.carta).length <= (g.quedan ?? 0);
  if (g.en === 'confirmar') return p.fase !== 'cambio';
  if (g.en === 'lider') return p.jugadores[0].liderUsado;
  if (g.en === 'pasar') return p.historial.length > ronda;
  if (g.en === 'seguir') return !resultado;
  return false;
}

// Se llama después de cada repintado.
export function pintar(estado) {
  if (!activo()) return;
  datos = estado;
  while (actual() && cumplido(estado)) avanzar();
  mostrar();
}

// La ficha de una carta o el cementerio se abrió y se cerró: cuenta como visto.
export function cerroFicha() {
  if (!['ver', 'cementerio'].includes(actual()?.en) || !vista) return;
  avanzar();
  repintar();
}
export const abrioFicha = () => { if (actual()?.en === 'ver') vista = true; };

function elementos(sel) {
  const app = document.getElementById('app');
  const g = actual();
  if (sel === 'carta') return [...app.querySelectorAll('.mano .carta, .rejilla .carta')].filter(c => c.dataset.c === idDe(g.carta)).slice(0, 1);
  const fila = sel.match(/^(mia|suya) (\w)$/);
  if (fila) return [...app.querySelectorAll(`.fila[data-j="${fila[1] === 'mia' ? 0 : 1}"][data-f="${fila[2]}"]`)];
  return [...app.querySelectorAll(sel)];
}

// El globo se pone donde no tape lo resaltado.
function ubicar(cajas) {
  const alto = globo.offsetHeight, H = innerHeight;
  const tapa = y => cajas.reduce((s, c) => s + Math.max(0, Math.min(y + alto, c.bottom) - Math.max(y, c.top)), 0);
  const sitios = [8, H - alto - 8, H * 0.22, H * 0.45, H * 0.62].map(y => Math.max(8, Math.min(y, H - alto - 8)));
  globo.style.top = `${sitios.reduce((a, b) => (tapa(b) < tapa(a) ? b : a))}px`;
}

function mostrar() {
  globo?.remove(); foco?.remove();
  globo = foco = null;
  document.querySelectorAll('.guia').forEach(e => e.classList.remove('guia'));
  const g = actual();
  if (!g || g.en === 'rival') return;
  const resaltados = (g.foco ?? []).flatMap(elementos);
  resaltados.forEach(e => e.classList.add('guia'));
  resaltados[0]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const cajas = resaltados.map(e => e.getBoundingClientRect());
  // Al explicar se oscurece lo demás; al jugar no, para que se vea todo.
  if (g.en === 'sig' && cajas.length) {
    const [x1, y1] = [Math.min(...cajas.map(c => c.left)), Math.min(...cajas.map(c => c.top))];
    const [x2, y2] = [Math.max(...cajas.map(c => c.right)), Math.max(...cajas.map(c => c.bottom))];
    foco = Object.assign(document.createElement('div'), { className: 'tuto-foco' });
    Object.assign(foco.style, { left: `${x1 - 3}px`, top: `${y1 - 3}px`, width: `${x2 - x1 + 6}px`, height: `${y2 - y1 + 6}px` });
    document.body.append(foco);
  }
  globo = Object.assign(document.createElement('div'), { className: `tuto-globo${g.en === 'sig' && !cajas.length ? ' solo' : ''}` });
  globo.setAttribute('role', 'dialog');
  globo.innerHTML = `<h3>${g.t}</h3><p>${g.x}</p><div><button class="tuto-salir">Salir</button>
    <small>${paso + 1} / ${GUION.length}</small>${g.en === 'sig' ? '<button class="tuto-sig">Siguiente</button>' : '<span></span>'}</div>`;
  globo.querySelector('.tuto-salir').onclick = () => salir();
  const sig = globo.querySelector('.tuto-sig');
  if (sig) sig.onclick = () => { avanzar(); repintar(); };
  document.body.append(globo);
  if (!globo.classList.contains('solo')) ubicar(cajas);
}

// Pantalla final: las cartas y habilidades que no salieron en la práctica.
const OTRAS = [
  ['mitos', 'Máscara'], ['mitos', 'Vendaval'], ['mitos', 'El Hombre Caimán'], ['mitos', 'Chiva con Papayera'], ['mitos', 'La Papayera'], ['mitos', 'Duendes'],
  ['mitos', 'El Silbón'], ['fiesta', 'El Cacique'], ['fiesta', 'El Gaitero'],
];

// 'carrera' es la facción si el tutorial se abrió desde el modo carrera.
export function final(carrera) {
  globo?.remove(); foco?.remove();
  globo = foco = null;
  const fichas = OTRAS.map(([f, nombre]) => {
    const c = catalogo(f).find(x => x.nombre === nombre);
    const clave = c.efecto || c.habilidad;
    return `<li><div class="carta con-arte ${c.efecto ? 'especial' : ''}" data-c="mazo:${nombre}"><b>${c.efecto ? '✦' : c.fuerza}</b><img src="${dibujo(nombre)}" alt=""><span>${nombre}</span></div>
      <p><em>${c.efecto ? nombre : c.habilidad}</em>${AYUDA[clave]}</p></li>`;
  }).join('');
  return `<div class="centro tuto-final"><h1>¡Ya sabes jugar!</h1>
    <p>Te faltan estas cartas. Mantén presionada una para verla en grande.</p>
    <ul>${fichas}</ul>
    ${carrera ? `<button data-a="carreraVer" data-v="${carrera}">Seguir mi carrera</button>` : '<button data-a="rapida">Jugar contra la IA</button>'}
    <button class="ajustes" data-a="reglas">Ver todas las reglas</button>
    <button class="volver" data-a="portada">← Menú</button></div>`;
}
