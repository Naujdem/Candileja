// Cosas de pantalla: orientación, menú de ajustes, cartas superpuestas y ver una carta en grande.
import { haySonido, ponerSonido, despertar, sonar } from './sonido.js';

const OPCIONES = { auto: 'Automática', vertical: 'Vertical', horizontal: 'Horizontal' };
const acostado = matchMedia('(orientation: landscape)');
const app = document.getElementById('app');
const modal = document.getElementById('modal');
const girar = document.getElementById('girar');

let orientacion = 'auto';
try { orientacion = OPCIONES[localStorage.getItem('orientacion')] ? localStorage.getItem('orientacion') : 'auto'; } catch {}

let temas = true;
try { temas = localStorage.getItem('tableros') !== 'no'; } catch {}

export const enPausa = () => !modal.hidden || !girar.hidden;

function aplicar() {
  const real = acostado.matches ? 'horizontal' : 'vertical';
  const quiere = orientacion === 'auto' ? real : orientacion;
  document.body.classList.toggle('horizontal', quiere === 'horizontal');
  girar.hidden = quiere === real;
  girar.querySelector('p').textContent = quiere === 'horizontal' ? 'Gira el celular para jugar en horizontal.' : 'Pon el celular derecho para jugar en vertical.';
  document.body.classList.toggle('tablero-clasico', !temas);
  solapar();
}

// En Android se puede girar la pantalla a la fuerza (en pantalla completa). Si no se puede, sale el aviso.
async function forzar() {
  try {
    if (orientacion === 'auto') { screen.orientation.unlock(); if (document.fullscreenElement) await document.exitFullscreen(); return; }
    await document.documentElement.requestFullscreen();
    await screen.orientation.lock(orientacion === 'horizontal' ? 'landscape' : 'portrait');
  } catch {}
}

export function abrirAjustes() {
  const suena = haySonido();
  modal.innerHTML = `<div class="ficha ajustes-ventana"><h2>Ajustes</h2><p>Orientación</p>
    <div class="segmentos">${Object.entries(OPCIONES).map(([v, t]) => `<button class="${v === orientacion ? 'marcada' : ''}" aria-pressed="${v === orientacion}" data-o="${v}">${v === 'auto' ? 'Auto' : t}</button>`).join('')}</div>
    <button class="interruptor" role="switch" aria-checked="${suena}" data-s="${suena ? 'no' : 'si'}">Sonido<i></i></button>
    <button class="interruptor" role="switch" aria-checked="${temas}" data-t>Tableros por facción<i></i></button>
    <button data-cerrar>Cerrar</button></div>`;
  modal.hidden = false;
}

// Si las cartas de una fila no caben, se montan unas sobre otras.
// Anima la entrada solo al cambiar de pantalla, no cada vez que se marca una opción.
let titulo = null;
function entrada() {
  const centro = app.querySelector(':scope > .centro');
  const nuevo = centro ? centro.querySelector('h1, h2')?.textContent ?? '' : null;
  if (centro && nuevo !== titulo) centro.classList.add('entra');
  titulo = nuevo;
}

function solapar() {
  for (const fila of app.querySelectorAll('.mesa')) {
    const cartas = [...fila.children].filter(c => !c.classList.contains('fantasma'));
    cartas.forEach(c => { c.style.marginLeft = ''; });
    const sobra = fila.scrollWidth - fila.clientWidth;
    if (sobra <= 0 || cartas.length < 2) continue;
    const monta = Math.min(Math.ceil(sobra / (cartas.length - 1)), cartas[0].offsetWidth - 16);
    cartas.slice(1).forEach(c => { c.style.marginLeft = `-${monta}px`; });
  }
}

export function mostrar(html) {
  modal.innerHTML = `<div class="ficha">${html}<button data-cerrar>Cerrar</button></div>`;
  modal.hidden = false;
}

// ficha(id) devuelve el contenido de la carta en grande.
export function iniciarVista(ficha) {
  let reloj, x, y, largo = false;
  const soltar = () => clearTimeout(reloj);
  addEventListener('pointerdown', e => {
    despertar();
    largo = false;
    const c = e.target.closest('#app [data-c]');
    if (!c) return;
    ({ clientX: x, clientY: y } = e);
    reloj = setTimeout(() => {
      largo = true;
      sonar('ver');
      mostrar(ficha(c.dataset.c, c));
    }, 450);
  });
  addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) soltar(); });
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
  addEventListener('contextmenu', e => { if (e.target.closest('[data-c]')) e.preventDefault(); });
  // El toque que termina una presión larga no debe jugar ni cerrar nada.
  addEventListener('click', e => { if (largo) { largo = false; e.stopPropagation(); e.preventDefault(); } }, true);

  modal.addEventListener('click', e => {
    const s = e.target.closest('[data-s]');
    if (s) {
      ponerSonido(s.dataset.s === 'si');
      sonar('especial'); // muestra cómo suena (no hace nada si se apagó)
      return abrirAjustes();
    }
    if (e.target.closest('[data-t]')) {
      temas = !temas;
      sonar('toque');
      try { localStorage.setItem('tableros', temas ? 'si' : 'no'); } catch {}
      aplicar();
      return abrirAjustes();
    }
    const o = e.target.closest('[data-o]');
    if (o) {
      orientacion = o.dataset.o;
      sonar('toque');
      try { localStorage.setItem('orientacion', orientacion); } catch {}
      forzar(); aplicar(); abrirAjustes();
    } else if (e.target === modal || e.target.closest('[data-cerrar]')) {
      sonar('atras');
      modal.hidden = true;
    }
  });
  girar.querySelector('button').addEventListener('click', () => {
    orientacion = 'auto';
    sonar('toque');
    try { localStorage.setItem('orientacion', 'auto'); } catch {}
    forzar(); aplicar();
  });
  new MutationObserver(() => { solapar(); entrada(); }).observe(app, { childList: true });
  addEventListener('resize', aplicar);
  acostado.addEventListener('change', aplicar);
  aplicar();
}
