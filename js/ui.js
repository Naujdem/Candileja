// Pantalla. Contra la IA, o dos jugadores en el mismo celular.
import { FACCIONES } from './cartas.js';
import { FILAS, crearPartida, cambiarCarta, confirmarCambio, jugarCarta, pasar, puntos, puntosFila } from './motor.js';
import { cambiarIA, jugarIA } from './ia.js';

const NOMBRE_FILA = { C: 'Cuerpo a cuerpo', D: 'Distancia', A: 'Asedio' };
const app = document.getElementById('app');
const IA = 1; // contra la IA, ella es el jugador 2
let p, viendo, elegida, aviso, contraIA, resultado, ultima, reloj;

function inicio() {
  clearTimeout(reloj);
  app.innerHTML = `
    <div class="centro">
      <h1>Candileja</h1>
      <h2>Contra la IA</h2>
      <button data-a="nueva" data-v="ia:mitos">Jugar con Mitos</button>
      <button data-a="nueva" data-v="ia:fiesta">Jugar con Fiesta</button>
      <h2>Dos en un celular</h2>
      <button data-a="nueva" data-v="dos:mitos">Jugador 1 con Mitos</button>
      <button data-a="nueva" data-v="dos:fiesta">Jugador 1 con Fiesta</button>
    </div>`;
}

function nueva(v) {
  const [modo, faccion] = v.split(':');
  clearTimeout(reloj);
  contraIA = modo === 'ia';
  aviso = resultado = elegida = null;
  ultima = '';
  p = crearPartida([faccion, faccion === 'mitos' ? 'fiesta' : 'mitos']);
  if (!contraIA) return relevo(0);
  p.jugadores[0].nombre = 'Tú';
  p.jugadores[IA].nombre = 'La IA';
  cambiarIA(p, IA);
  viendo = 0;
  pintar();
}

// Si le toca a la IA, espera un momento para que se vea la jugada.
function turnoIA() {
  clearTimeout(reloj);
  if (!contraIA || resultado || p.fase !== 'juego' || p.turno !== IA) return;
  reloj = setTimeout(() => {
    const antes = p.historial.length;
    const jugada = jugarIA(p, IA);
    if (!jugada) return;
    ultima = jugada.paso ? 'La IA pasó' : `La IA jugó ${jugada.carta.nombre} (${jugada.carta.fuerza})`;
    despuesDeJugada(antes);
  }, 900);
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
  return p.historial.map(r => `<p>Ronda ${r.ronda}: ${r.puntos[0]} a ${r.puntos[1]} — ${r.ganador === null ? 'empate' : contraIA ? (r.ganador === IA ? 'gana la IA' : 'ganas tú') : 'gana ' + p.jugadores[r.ganador].nombre}</p>`).join('');
}

function pintar() {
  if (aviso) {
    app.innerHTML = `<div class="centro">${aviso.mensaje}<h2>Pasa el celular a ${p.jugadores[aviso.j].nombre}</h2>
      <button data-a="listo">Ver mis cartas</button></div>`;
    return;
  }
  if (resultado) {
    app.innerHTML = `<div class="centro">${resultado}<p>${ultima}</p><button data-a="seguir">Siguiente ronda</button></div>`;
    return;
  }
  if (p.fase === 'fin') {
    app.innerHTML = `<div class="centro"><h1>${p.ganador === null ? 'Empate' : contraIA ? (p.ganador === IA ? 'Gana la IA' : '¡Ganaste!') : 'Gana ' + p.jugadores[p.ganador].nombre}</h1>
      ${resumen()}<button data-a="inicio">Jugar otra vez</button></div>`;
    return;
  }
  const yo = p.jugadores[viendo];
  if (p.fase === 'cambio') {
    app.innerHTML = `<div class="centro"><h2>${contraIA ? 'Cambia' : yo.nombre + ': cambia'} hasta 2 cartas</h2>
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
      <div class="aviso">${contraIA ? (p.turno === IA ? 'La IA está pensando…' : ultima || 'Tu turno') : ''}</div>
      <div class="botones">
        ${c && p.turno === viendo ? c.filas.map(f => `<button data-a="jugar" data-v="${f}">Jugar en ${NOMBRE_FILA[f]}</button>`).join('') : '<span>Elige una carta</span>'}
        <button class="pasar" data-a="pasar" ${p.turno === viendo && !yo.paso ? '' : 'disabled'}>Pasar</button>
      </div>
    </div>`;
  turnoIA();
}

function despuesDeJugada(rondasAntes) {
  elegida = null;
  if (p.fase === 'fin') return pintar();
  const cerro = p.historial.length > rondasAntes;
  const r = p.historial.at(-1);
  const quien = cerro && r.ganador !== null ? (contraIA ? (r.ganador === IA ? 'Ronda para la IA' : 'Ganaste la ronda') : 'Ronda para ' + p.jugadores[r.ganador].nombre) : 'Ronda empatada';
  const mensaje = cerro ? `<h1>${quien}</h1><p>${r.puntos[0]} a ${r.puntos[1]}</p>` : '';
  if (contraIA) { resultado = mensaje || null; return pintar(); }
  if (cerro || p.turno !== viendo) relevo(p.turno, mensaje); else pintar();
}

app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, v } = b.dataset;
  const antes = p?.historial.length;
  if (a === 'inicio') return inicio();
  if (a === 'nueva') return nueva(v);
  if (a === 'seguir') { resultado = null; ultima = ''; }
  if (a === 'listo') aviso = null;
  if (a === 'cambiar') cambiarCarta(p, viendo, v);
  if (a === 'confirmar') {
    confirmarCambio(p, viendo);
    if (contraIA) return pintar();
    return relevo(p.fase === 'juego' ? p.turno : 1 - viendo);
  }
  if (a === 'elegir') elegida = elegida === v ? null : v;
  if (a === 'jugar' && jugarCarta(p, viendo, elegida, v)) { ultima = ''; return despuesDeJugada(antes); }
  if (a === 'pasar' && pasar(p, viendo)) { ultima = ''; return despuesDeJugada(antes); }
  pintar();
});

inicio();
