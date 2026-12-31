// Pantalla "Armar mazo": se toca una carta para quitarla o devolverla. Se guarda en el celular.
import { FACCIONES, MIN_UNIDADES, catalogo, contarMazo, copiasEnMazo } from './cartas.js';
import { dibujo, icono, iconos, escudo } from './arte.js';

const clave = faccion => `mazo-${faccion}`;
let faccion = 'mitos', filtro = 'todas', aviso = '';

// [texto del botón, qué cartas muestra]
export const FILTROS = {
  todas: ['Todas', () => true],
  C: ['Cuerpo', c => c.filas.includes('C')],
  D: ['Distancia', c => c.filas.includes('D')],
  A: ['Asedio', c => c.filas.includes('A')],
  heroes: ['Héroes', c => c.habilidad === 'Héroe'],
  habilidad: ['Con habilidad', c => c.habilidad && c.habilidad !== 'Héroe'],
  especiales: ['Especiales', c => c.efecto],
  reserva: ['Reserva', c => c.reserva],
  quitadas: ['Fuera del mazo', (c, n) => n < c.copias],
};

// Unidades del mazo por fila (las de C/D cuentan en las dos) y héroes.
export function resumenMazo(f, quitadas = {}) {
  const r = { C: 0, D: 0, A: 0, heroes: 0 };
  for (const c of catalogo(f)) {
    const n = copiasEnMazo(c, quitadas);
    for (const fila of c.filas) r[fila] += n;
    if (c.habilidad === 'Héroe') r.heroes += n;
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

const carta = (c, n) => `
  <button class="carta ${dibujo(c.nombre) ? 'con-arte' : ''} ${c.habilidad === 'Héroe' ? 'heroe' : ''} ${c.efecto ? 'especial' : ''} ${n ? '' : 'fuera'}"
    data-c="mazo:${c.nombre}" data-a="copias" data-v="${c.nombre}" aria-label="${c.nombre}: ${n} de ${c.copias} en el mazo">
    <b>${c.efecto ? '✦' : c.fuerza}</b>${dibujo(c.nombre) ? `<img src="${dibujo(c.nombre)}" alt="">` : ''}<span>${c.nombre}</span>
    <small>${c.efecto ? 'Especial' : iconos(c.filas) + (c.habilidad ? ' ' + c.habilidad : '')}</small>
    <i>${n}/${c.copias}</i>
  </button>`;

export function pantallaMazo() {
  const quitadas = mazoGuardado(faccion);
  const t = contarMazo(faccion, quitadas);
  const r = resumenMazo(faccion, quitadas);
  const vistas = catalogo(faccion).filter(c => FILTROS[filtro][1](c, copiasEnMazo(c, quitadas)));
  return `
    <div class="centro armar">
      <div class="cabeza">
        <h2>Armar mazo</h2>
        <div class="escudos">${Object.entries(FACCIONES).map(([v, x]) => `<button class="${v === faccion ? 'marcada' : ''}" data-a="faccion" data-v="${v}" aria-pressed="${v === faccion}" aria-label="${x.nombre}">${escudo(v)}</button>`).join('')}</div>
        <h3>${FACCIONES[faccion].nombre}</h3>
        <div class="barra">
          <p><b>${t.total}</b> cartas · ${t.unidades} unidades (mín. ${MIN_UNIDADES}) · ${t.especiales} especiales</p>
          <p class="resumen">Fuerza ${t.fuerza} · ${r.heroes} héroes · ${['C', 'D', 'A'].map(f => `${icono(f)} ${r[f]}`).join(' · ')}</p>
        </div>
        <div class="filtros">${Object.entries(FILTROS).map(([v, [texto]]) => `<button class="${v === filtro ? 'marcada' : ''}" data-a="filtro" data-v="${v}" aria-pressed="${v === filtro}">${texto}</button>`).join('')}</div>
        <p class="nota" role="status">${aviso || 'Toca: quitar o devolver · Mantén: ver en grande'}</p>
      </div>
      <div class="rejilla">${vistas.map(c => carta(c, copiasEnMazo(c, quitadas))).join('') || '<p class="vacio">No hay cartas en este filtro.</p>'}</div>
      <div class="pie">
        <button class="ajustes" data-a="completo">Mazo base</button>
        <button data-a="inicio">Listo</button>
      </div>
    </div>`;
}

// Devuelve true si el toque era de esta pantalla.
export function accionMazo(a, v) {
  aviso = '';
  if (a === 'mazo') filtro = 'todas';
  else if (a === 'faccion') faccion = v;
  else if (a === 'filtro') filtro = v;
  else if (a === 'completo') guardar(faccion, {}); // el mazo base, sin la reserva
  else if (a === 'copias') {
    // Cada toque quita una copia; cuando no se puede quitar más, vuelven todas.
    const quitadas = { ...mazoGuardado(faccion) };
    const c = catalogo(faccion).find(x => x.nombre === v);
    const n = copiasEnMazo(c, quitadas);
    const enElMinimo = !c.efecto && contarMazo(faccion, quitadas).unidades <= MIN_UNIDADES;
    if (n > 0 && !enElMinimo) quitadas[v] = c.copias - n + 1;
    else if (n < c.copias) { if (c.reserva) quitadas[v] = 0; else delete quitadas[v]; }
    else aviso = `No se puede: el mazo necesita al menos ${MIN_UNIDADES} unidades.`;
    guardar(faccion, quitadas);
  } else return false;
  return true;
}
