// Pantalla "Armar mazo": se toca una carta para quitarla o devolverla. Se guarda en el celular.
import { FACCIONES, MIN_UNIDADES, catalogo, contarMazo, copiasEnMazo } from './cartas.js';
import { dibujo } from './arte.js';

const clave = faccion => `mazo-${faccion}`;
let faccion = 'mitos', aviso = '';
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
    <small>${c.efecto ? 'Especial' : c.filas.join('/') + (c.habilidad ? ' · ' + c.habilidad : '')}</small>
    <i>${n}/${c.copias}</i>
  </button>`;

export function pantallaMazo() {
  const quitadas = mazoGuardado(faccion);
  const t = contarMazo(faccion, quitadas);
  return `
    <div class="centro armar">
      <div class="cabeza">
        <h2>Armar mazo</h2>
        <div class="nivel">${Object.entries(FACCIONES).map(([v, x]) => `<button class="${v === faccion ? 'marcada' : ''}" data-a="faccion" data-v="${v}" aria-pressed="${v === faccion}">${x.nombre}</button>`).join('')}</div>
        <p><b>${t.total}</b> cartas · ${t.unidades} unidades (mínimo ${MIN_UNIDADES}) · ${t.especiales} especiales · fuerza ${t.fuerza}</p>
        <p class="nota" role="status">${aviso || 'Toca para quitar o devolver. Mantén presionada para verla en grande.'}</p>
      </div>
      <div class="rejilla">${catalogo(faccion).map(c => carta(c, copiasEnMazo(c, quitadas))).join('')}</div>
      <div class="pie">
        <button class="ajustes" data-a="completo">Mazo completo</button>
        <button data-a="inicio">Listo</button>
      </div>
    </div>`;
}

// Devuelve true si el toque era de esta pantalla.
export function accionMazo(a, v) {
  aviso = '';
  if (a === 'faccion') faccion = v;
  else if (a === 'completo') guardar(faccion, {});
  else if (a === 'copias') {
    // Cada toque quita una copia; cuando no se puede quitar más, vuelven todas.
    const quitadas = { ...mazoGuardado(faccion) };
    const c = catalogo(faccion).find(x => x.nombre === v);
    const n = copiasEnMazo(c, quitadas);
    const enElMinimo = !c.efecto && contarMazo(faccion, quitadas).unidades <= MIN_UNIDADES;
    if (n > 0 && !enElMinimo) quitadas[v] = c.copias - n + 1;
    else if (n < c.copias) delete quitadas[v];
    else aviso = `No se puede: el mazo necesita al menos ${MIN_UNIDADES} unidades.`;
    guardar(faccion, quitadas);
  } else return a === 'mazo';
  return true;
}
