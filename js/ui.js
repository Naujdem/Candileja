// Pantalla. Dos jugadores en el mismo celular (la IA llega en la etapa 3).
import { FACCIONES } from './cartas.js';
import { FILAS, crearPartida, cambiarCarta, confirmarCambio, jugarCarta, pasar, puntos, puntosFila } from './motor.js';

const NOMBRE_FILA = { C: 'Cuerpo a cuerpo', D: 'Distancia', A: 'Asedio' };
const app = document.getElementById('app');
let p, viendo, elegida, aviso;

function inicio() {
  app.innerHTML = `
    <div class="centro">
      <h1>Candileja</h1>
      <p>Dos jugadores en el mismo celular.</p>
      <button data-a="nueva" data-v="mitos">Jugador 1 con Mitos</button>
      <button data-a="nueva" data-v="fiesta">Jugador 1 con Fiesta</button>
    </div>`;
}

// Tapa la pantalla para que el otro no vea la mano.
function relevo(j, mensaje = '') {
  viendo = j; elegida = null;
  aviso = { j, mensaje };
  pintar();
}

const carta = (c, accion = '') => `
  <button class="carta ${c.habilidad === 'Héroe' ? 'heroe' : ''} ${elegida === c.id ? 'elegida' : ''}" ${accion ? `data-a="${accion}" data-v="${c.id}"` : 'disabled'}>
    <b>${c.fuerza}</b><span>${c.nombre}</span><small>${c.filas.join('/')}${c.habilidad ? ' · ' + c.habilidad : ''}</small>
  </button>`;

const lado = (j, orden) => orden.map(f => {
  const jug = p.jugadores[j];
  return `<div class="fila"><div class="marca">${f}<b>${puntosFila(jug, f)}</b></div>
    <div class="mesa" aria-label="${NOMBRE_FILA[f]}">${jug.filas[f].map(c => carta(c)).join('')}</div></div>`;
}).join('');

const marcador = j => {
  const x = p.jugadores[j];
  return `<div class="marcador ${p.turno === j && p.fase === 'juego' ? 'activo' : ''}">
    <span>${x.nombre} · ${FACCIONES[x.faccion].nombre}${x.paso ? ' · <em>pasó</em>' : ''}</span>
    <span>${'●'.repeat(x.vidas)}${'○'.repeat(2 - x.vidas)} · 🂠 ${x.mano.length} · <b>${puntos(x)}</b></span></div>`;
};

function resumen() {
  return p.historial.map(r => `<p>Ronda ${r.ronda}: ${r.puntos[0]} a ${r.puntos[1]} — ${r.ganador === null ? 'empate' : 'gana ' + p.jugadores[r.ganador].nombre}</p>`).join('');
}

function pintar() {
  if (aviso) {
    app.innerHTML = `<div class="centro">${aviso.mensaje}<h2>Pasa el celular a ${p.jugadores[aviso.j].nombre}</h2>
      <button data-a="listo">Ver mis cartas</button></div>`;
    return;
  }
  if (p.fase === 'fin') {
    app.innerHTML = `<div class="centro"><h1>${p.ganador === null ? 'Empate' : 'Gana ' + p.jugadores[p.ganador].nombre}</h1>
      ${resumen()}<button data-a="inicio">Jugar otra vez</button></div>`;
    return;
  }
  const yo = p.jugadores[viendo];
  if (p.fase === 'cambio') {
    app.innerHTML = `<div class="centro"><h2>${yo.nombre}: cambia hasta 2 cartas</h2>
      <p>Toca una carta para cambiarla. Te quedan ${yo.cambios}.</p>
      <div class="rejilla">${yo.mano.map(c => carta(c, yo.cambios ? 'cambiar' : '')).join('')}</div>
      <button data-a="confirmar">Listo</button></div>`;
    return;
  }
  const c = yo.mano.find(x => x.id === elegida);
  app.innerHTML = `
    <div class="juego">
      ${marcador(1 - viendo)}
      <div class="tablero">${lado(1 - viendo, [...FILAS].reverse())}<hr>${lado(viendo, FILAS)}</div>
      ${marcador(viendo)}
      <div class="mano">${yo.mano.map(x => carta(x, 'elegir')).join('') || '<p>Sin cartas</p>'}</div>
      <div class="botones">
        ${c ? c.filas.map(f => `<button data-a="jugar" data-v="${f}">Jugar en ${NOMBRE_FILA[f]}</button>`).join('') : '<span>Elige una carta</span>'}
        <button class="pasar" data-a="pasar">Pasar</button>
      </div>
    </div>`;
}

function despuesDeJugada(rondasAntes) {
  elegida = null;
  if (p.fase === 'fin') return pintar();
  const cerro = p.historial.length > rondasAntes;
  const r = p.historial.at(-1);
  const mensaje = cerro ? `<h1>${r.ganador === null ? 'Ronda empatada' : 'Ronda para ' + p.jugadores[r.ganador].nombre}</h1><p>${r.puntos[0]} a ${r.puntos[1]}</p>` : '';
  if (cerro || p.turno !== viendo) relevo(p.turno, mensaje); else pintar();
}

app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, v } = b.dataset;
  const antes = p?.historial.length;
  if (a === 'inicio') return inicio();
  if (a === 'nueva') { p = crearPartida([v, v === 'mitos' ? 'fiesta' : 'mitos']); return relevo(0); }
  if (a === 'listo') aviso = null;
  if (a === 'cambiar') cambiarCarta(p, viendo, v);
  if (a === 'confirmar') {
    confirmarCambio(p, viendo);
    return relevo(p.fase === 'juego' ? p.turno : 1 - viendo);
  }
  if (a === 'elegir') elegida = elegida === v ? null : v;
  if (a === 'jugar' && jugarCarta(p, viendo, elegida, v)) return despuesDeJugada(antes);
  if (a === 'pasar' && pasar(p, viendo)) return despuesDeJugada(antes);
  pintar();
});

inicio();
