// Pantalla "Armar mazo": la colección y el mazo; al tocar una carta pasa de un lado al otro. Se guarda en el celular.
import { FACCIONES, LIDERES, minUnidades, lideresDe, catalogo, contarMazo, copiasEnMazo } from './cartas.js';
import { dibujo, icono, iconos, escudo, sello, dibujoMenu } from './arte.js';
import { sonar } from './sonido.js';

const clave = faccion => `mazo-${faccion}`;
let faccion = 'mitos', filtro = 'todas', aviso = '', pestana = 'mazo';

// [nombre del filtro, lo que se ve en el botón, qué cartas muestra]
export const FILTROS = {
  todas: ['Todas', () => dibujoMenu('cartas'), () => true],
  C: ['Cuerpo a cuerpo', () => icono('C'), c => c.filas.includes('C')],
  D: ['Distancia', () => icono('D'), c => c.filas.includes('D')],
  A: ['Asedio', () => icono('A'), c => c.filas.includes('A')],
  heroes: ['Héroes', () => '★', c => c.heroe],
  habilidad: ['Con habilidad', () => dibujoMenu('rayo'), c => c.habilidad && c.habilidad !== 'Héroe'],
  especiales: ['Especiales', () => '✦', c => c.efecto],
};

export function liderGuardado(f) {
  let n;
  try { n = localStorage.getItem(`lider-${f}`); } catch {}
  n = lideres[f] ?? n;
  return lideresDe(f).includes(n) ? n : lideresDe(f)[0];
}
const lideres = {}; // por si el navegador no deja guardar

// Unidades del mazo por fila (las de C/D cuentan en las dos) y héroes.
export function resumenMazo(f, quitadas = {}) {
  const r = { C: 0, D: 0, A: 0, heroes: 0 };
  for (const c of catalogo(f)) {
    const n = copiasEnMazo(c, quitadas);
    for (const fila of c.filas) r[fila] += n;
    if (c.heroe) r.heroes += n;
  }
  return r;
}
const guardados = {}; // por si el navegador no deja guardar

export function mazoGuardado(f) {
  try { guardados[f] ??= JSON.parse(localStorage.getItem(clave(f))) ?? {}; } catch {}
  return guardados[f] ?? {};
}

function guardar(f, quitadas) {
  guardados[f] = quitadas;
  try { localStorage.setItem(clave(f), JSON.stringify(quitadas)); } catch {}
}

const carta = (c, n, accion) => `
  <button class="carta ${dibujo(c.nombre) ? 'con-arte' : ''} ${c.heroe ? 'heroe' : ''} ${c.efecto ? 'especial' : ''}"
    data-c="mazo:${c.nombre}" data-a="${accion}" data-v="${c.nombre}" aria-label="${accion === 'quitar' ? 'Quitar' : 'Poner'} ${c.nombre}, hay ${n}">
    <b>${c.efecto ? '✦' : c.fuerza}</b>${sello(c.habilidad)}${dibujo(c.nombre) ? `<img src="${dibujo(c.nombre)}" alt="">` : ''}<span>${c.nombre}</span>
    <small>${c.efecto ? 'Especial' : iconos(c.filas) + (c.habilidad ? ' ' + c.habilidad : '')}</small>
    <i>x${n}</i>
  </button>`;

export function pantallaMazo() {
  const quitadas = mazoGuardado(faccion);
  const t = contarMazo(faccion, quitadas);
  const r = resumenMazo(faccion, quitadas);
  const todas = catalogo(faccion).map(c => [c, copiasEnMazo(c, quitadas)]);
  const lider = liderGuardado(faccion);
  const fuera = todas.reduce((s, [c, n]) => s + c.copias - n, 0);
  const rejilla = (clase, titulo, cuantas, accion, vacio) => {
    const vistas = todas.filter(([c]) => FILTROS[filtro][2](c)).map(([c, n]) => [c, cuantas(c, n)]).filter(([, n]) => n > 0);
    return `<div class="rejilla ${clase}"><h4>${titulo}</h4>${vistas.map(([c, n]) => carta(c, n, accion)).join('') || `<p class="vacio">${vacio}</p>`}</div>`;
  };
  const claves = Object.keys(FACCIONES), i = claves.indexOf(faccion);
  const flecha = (paso, signo) => {
    const v = claves[(i + paso + claves.length) % claves.length];
    return `<button class="flecha" data-a="faccion" data-v="${v}" aria-label="Ver ${FACCIONES[v].nombre}">${signo}</button>`;
  };
  return `
    <div class="centro armar ver-${pestana}">
      <div class="cabeza">
        <div class="encabezado">${flecha(-1, '‹')}${escudo(faccion)}<h2>${FACCIONES[faccion].nombre}</h2>${flecha(1, '›')}</div>
        <div class="resumen">
          <button class="jefe" data-a="lidermazo" data-c="lider:${lider}" aria-label="Líder: ${lider}. Toca para cambiarlo">
            ${dibujo(lider) ? `<img src="${dibujo(lider)}" alt="">` : ''}<span>⇄ Cambiar</span></button>
          <div class="info-lider">
            <b class="nombre">${lider}</b>
            <p class="nota ${aviso ? 'alerta' : ''}" role="status">${aviso || LIDERES[lider].ayuda}</p>
            <dl>
              <div><dd>${t.unidades}<small>/${minUnidades(faccion)}</small></dd><dt>Unidades</dt></div>
              <div><dd>${t.especiales}</dd><dt>Especiales</dt></div>
              <div><dd>${t.fuerza}</dd><dt>Fuerza</dt></div>
              <div><dd>${r.heroes}</dd><dt>Héroes</dt></div>
            </dl>
          </div>
        </div>
        <div class="pestanas-mazo">${[['coleccion', 'Colección', fuera], ['mazo', 'Mazo', t.total]].map(([v, texto, n]) => `<button class="${v === pestana ? 'marcada' : ''}" data-a="pestana" data-v="${v}" aria-pressed="${v === pestana}">${texto} <b>${n}</b></button>`).join('')}</div>
        <div class="filtros">${Object.entries(FILTROS).map(([v, [texto, dib]]) => `<button class="${v === filtro ? 'marcada' : ''}" data-a="filtro" data-v="${v}" aria-pressed="${v === filtro}" aria-label="${texto}">${dib()}</button>`).join('')}</div>
      </div>
      ${rejilla('coleccion', 'Colección', (c, n) => c.copias - n, 'poner', 'Aquí aparecen las cartas que saques del mazo.')}
      ${rejilla('deck', 'Mazo', (c, n) => n, 'quitar', 'No hay cartas en este filtro.')}
      <div class="pie">
        <button class="ajustes" data-a="completo">Mazo base</button>
        <button data-a="inicio">Listo</button>
      </div>
    </div>`;
}

// Devuelve true si el toque era de esta pantalla.
export function accionMazo(a, v) {
  aviso = '';
  if (a === 'mazo') { filtro = 'todas'; pestana = 'mazo'; sonar('toque'); }
  else if (a === 'faccion') { faccion = v; sonar('pagina'); }
  else if (a === 'filtro') { filtro = v; sonar('toque'); }
  else if (a === 'pestana') { pestana = v; sonar('toque'); }
  else if (a === 'completo') { guardar(faccion, {}); sonar('listo'); } // el mazo base, sin la reserva
  else if (a === 'lidermazo') {
    sonar('elegir');
    const lista = lideresDe(faccion);
    lideres[faccion] = lista[(lista.indexOf(liderGuardado(faccion)) + 1) % lista.length];
    try { localStorage.setItem(`lider-${faccion}`, lideres[faccion]); } catch {}
  } else if (a === 'quitar' || a === 'poner') {
    // Cada toque mueve una copia.
    const quitadas = { ...mazoGuardado(faccion) };
    const c = catalogo(faccion).find(x => x.nombre === v);
    const n = copiasEnMazo(c, quitadas);
    const nuevas = a === 'quitar' ? n - 1 : n + 1;
    if (nuevas < 0 || nuevas > c.copias) return true;
    if (a === 'quitar' && !c.efecto && contarMazo(faccion, quitadas).unidades <= minUnidades(faccion)) {
      aviso = `No se puede: el mazo necesita al menos ${minUnidades(faccion)} unidades.`;
      sonar('no');
    } else {
      quitadas[v] = c.copias - nuevas;
      guardar(faccion, quitadas);
      sonar(a);
    }
  } else return false;
  return true;
}

// Deslizar el encabezado hacia los lados cambia de facción.
if (typeof document !== 'undefined') {
  let x = null;
  addEventListener('pointerdown', e => { x = e.target.closest('.encabezado') ? e.clientX : null; });
  addEventListener('pointerup', e => {
    if (x !== null && Math.abs(e.clientX - x) > 50) document.querySelectorAll('.encabezado .flecha')[e.clientX < x ? 1 : 0]?.click();
    x = null;
  });
}
