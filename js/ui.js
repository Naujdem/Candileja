// Pantalla. Contra la IA, dos jugadores en el mismo celular o cada uno en el suyo.
import { FACCIONES, AYUDA, CLIMAS, LIDERES, lideresDe, catalogo } from './cartas.js';
import { pantallaMazo, accionMazo, mazoGuardado, liderGuardado } from './mazo.js';
import { FILAS, crearPartida, cambiarCarta, confirmarCambio, jugarCarta, pasar, puntos, puntosFila, fuerzaDe, transformado, opciones, elegirLider, elegirInicio, opcionesLider, motivoLider, usarLider, mesaDe, climasDe, ladoDe } from './motor.js';
import { jugarIAGrupo } from './ia-grupo.js';
import { cambiarIA, jugarIA } from './ia.js';
import { jugarDificil } from './ia-dificil.js';
import { dibujo, icono, iconos, escudo, sello, iconoHabilidad, NOMBRE_FILA, dibujoMenu } from './arte.js';
import { sonar } from './sonido.js';
import * as efectos from './efectos.js';
import { REGLAS } from './reglas.js';
import * as tutorial from './tutorial.js';
import { guardarPartida, borrarPartida, partidaGuardada } from './guardado.js';
import { JEFES, logrados, pantallaLogros, anotarSinRasguno } from './historia.js';
import { conectar, cerrar, entregar } from './conexion.js';
import { crearMesaWifi } from './grupo-wifi.js';
import { crearSesion } from './red.js';
import { conectarInternet, cerrarInternet, jugarCon } from './internet.js';
import { perfil, ponerNombre, amigos, agregar, anotar, borrar, pantallaAmigos } from './amigos.js';
import { iniciarLobby, invitar, conectado } from './lobby.js';
import { nuevoCodigo, limpiarCodigo, LARGO } from './sala.js';
import { crearMesa } from './grupo-red.js';
import { aplicarAccion } from './red.js';
import { enTorneo, salirTorneo, menuTorneoRed, accionTorneo, terminarDuelo, volverDuelo, torneoEnCurso, refrescarTorneo, reenlazado } from './torneo-red.js';
import { CUPOS, crearTorneo, anotarDuelo, miCruce, nombreRonda } from './torneo.js';
import { dueloDe, territorioDe, mazoCarrera, cartasGanadas, progreso, ganarDuelo, menuCarrera, mapaCarrera, album, estampa, cartasDeJefes, premiosDibujados, revelarPremios, escenaFinal, exportar, importar, dueloLeyenda, marcoDe, marcoPuesto, ponerMarco, TERRITORIO, FINAL } from './carrera.js';
import { iniciarVista, abrirAjustes, enPausa, mostrar } from './vista.js';

const velas = n => `<span class="velas" role="img" aria-label="Vidas: ${n} de 2">${[0, 1].map(i => `<i class="${i < n ? '' : 'apagada'}"></i>`).join('')}</span>`;
const vistas = new Set(); // cartas que ya se mostraron en la mesa: solo se animan las nuevas
// Para avisar solo cuando algo cambia: cartas que ya tenía cada jugador y si ya era su turno.
const manos = new Map();
let eraMiTurno = false;
function avisarCambios() {
  const yo = p.jugadores[viendo], antes = manos.get(viendo);
  if (antes && yo.mano.some(c => !antes.has(c.id))) sonar('robar', .45);
  manos.set(viendo, new Set(yo.mano.map(c => c.id)));
  // Con dos personas en un celular ya se avisa al pasarlo.
  const esperaTurno = contraIA || sesion || mesa || (p.modo && personasEnJuego() === 1);
  const miTurno = p.turno === viendo && !yo.paso;
  if (esperaTurno && miTurno && !eraMiTurno) sonar('turno', .7);
  eraMiTurno = miTurno;
}
const emblema = tono => `<div class="emblema ${tono}">${'<i></i>'.repeat(tono === 'gano' ? 10 : 0)}<img src="arte/candileja.svg" alt=""></div>`;
// Cómo le fue a quien mira la pantalla.
const tonoDe = ganador => (ganador === null ? 'empate' : (mesa ? ganador !== miLado() : p.modo ? ladoIA(ganador) : ganador === rival()) ? 'perdio' : 'gano');
// Modos de grupo.
const MODOS = { todos: 'Todos contra todos', uno: 'Todos contra uno', equipos: 'Duelo en equipo' };
const RESUMEN_MODO = { todos: 'Las especiales caen a todos', uno: 'Escoges a quién atacar', equipos: '2 contra 2, mesa compartida' };
let redTorneo = null; // mesa WiFi del torneo cercano
let mesa = null, lobby = null; // grupo a distancia o por zona WiFi
let enlazando = false, franja = null; // mientras se ven los QR no se repinta la mesa
const variosAqui = () => !mesa && personasEnJuego() > 1;
let juntos = true; // con dos personas en equipos: ¿van en la misma pareja?
const miLado = () => ladoDe(p, viendo);
const equipo = l => p.jugadores.filter((_, i) => ladoDe(p, i) === l);
const ladoIA = l => equipo(l).every(x => x.ia);
const conTuEquipo = () => !mesa && p.modo === 'equipos' && personasEnJuego() === 1; // la persona está en el lado 0
const nombreLado = l => (p.modo !== 'equipos' ? p.jugadores[l].nombre : conTuEquipo() ? (l === 0 ? 'Tu equipo' : 'Los rivales') : equipo(l).map(x => x.nombre).join(' y '));
const gana = l => (conTuEquipo() ? (l === 0 ? 'Gana tu equipo' : 'Ganan los rivales') : `${p.modo === 'equipos' ? 'Ganan' : 'Gana'} ${nombreLado(l)}`);
const marcas = puntosLado => puntosLado.map((n, l) => `${nombreLado(l)} ${n}`).join(' · ');
let modoGrupo = 'todos', total = 3, gente = 1, mira = null, volverGrupo = 'modos';
const personasEnJuego = () => p.jugadores.filter(x => !x.ia).length;
const leToca = () => (p.modo ? !mesa?.invitado && !!p.jugadores[p.turno].ia : contraIA && p.turno === IA);
// La siguiente persona que puede jugar, contando desde quien tiene el turno (null si ya no queda).
const siguientePersona = () => {
  const n = p.jugadores.length;
  for (let k = 0; k < n; k++) { const i = (p.turno + k) % n; if (!p.jugadores[i].ia && !p.jugadores[i].paso) return i; }
  return null;
};
const contra = rivalElegido => (rivalElegido === undefined ? '' : rivalElegido === viendo ? ' en tu mesa' : ` → ${p.jugadores[rivalElegido].nombre}`);
const app = document.getElementById('app');
const IA = 1; // contra la IA, ella es el jugador 2
const NIVELES = { normal: 'Normal', dificil: 'Difícil' };
let nivel = 'normal';
try { nivel = NIVELES[localStorage.getItem('nivel')] ? localStorage.getItem('nivel') : 'normal'; } catch {}
let p, viendo, elegida, aviso, contraIA, resultado, ultima, reloj;
let torneo = null, cupos = 4, personas = 1, bandos = [], enJuego = [];
let sesion = null, canal = null; // partida entre dos celulares
let amigo = null, enAmigos = false, ocupado = false, porBorrar = null, invita = null;
// Número del rival cuando hay un solo jugador por pantalla (IA u otro celular); null si comparten celular.
const rival = () => (contraIA ? IA : sesion ? 1 - viendo : null);
const nombreRival = () => (contraIA ? 'la IA' : 'tu amigo');
const conArticulo = () => (contraIA ? 'La IA' : 'Tu amigo');

function inicio() {
  tutorialDe = charla = null;
  clearTimeout(reloj);
  cerrar();
  cerrarInternet();
  mesa?.cerrar();
  quitarFranja();
  enlazando = false;
  tutorial.terminar();
  salirTorneo();
  redTorneo = null;
  sesion = canal = torneo = mesa = lobby = carrera = null;
  enAmigos = ocupado = false;
  invitar(null);
  portada();
}

// Menú principal. Cada opción abre su propia pantalla.
function portada() {
  app.innerHTML = `
    <div class="centro menu">
      <img src="${dibujo('La Candileja')}" alt="">
      <h1>Candileja</h1>
      ${partidaGuardada() ? tarjeta('continuar', 'Continuar partida', 'Quedó a medias en este celular', 'vela', 'principal') : ''}
      ${tarjeta('rapida', 'Un solo jugador', 'Partida rápida y modos de juego', 'persona', 'principal')}
      ${tarjeta('multijugador', 'Multijugador', 'Con otras personas', 'personas')}
      ${tarjeta('reglas', 'Cómo jugar', 'Aprende en una partida de práctica', 'vela')}
      <div class="pie"><button class="ajustes" data-a="mazo">${dibujoMenu('cartas')} Armar mazo</button><button class="ajustes" data-a="ajustes">${dibujoMenu('ajustes')} Ajustes</button></div>
      <small>Versión 64</small>
    </div>`;
}

function menuMultijugador() {
  app.innerHTML = `
    <div class="centro menu">
      <h2>Multijugador</h2>
      ${tarjeta('local', 'Local', 'Un solo dispositivo', 'celular')}
      ${tarjeta('online', 'Online', 'Cada uno en su celular', 'globo')}
      <button class="volver" data-a="portada">← Volver</button>
    </div>`;
}

function menuOnline() {
  app.innerHTML = `
    <div class="centro menu">
      <h2>Online</h2>
      <h3>Dos jugadores</h3>
      <div class="grupo">
        ${tarjeta('red', 'Cerca', 'Zona WiFi', 'wifi')}
        ${tarjeta('internet', 'Distancia', 'Con código', 'globo')}
      </div>
      <h3>En grupo · 3 o 4</h3>
      <div class="grupo">
        ${tarjeta('gWifi', 'Cerca', 'Zona WiFi', 'wifi')}
        ${tarjeta('gMenu', 'Distancia', 'Con código', 'globo')}
      </div>
      <h3>Torneo · 4 u 8</h3>
      <div class="grupo">
        ${tarjeta('trWifi', 'Cerca', 'Zona WiFi', 'wifi')}
        ${tarjeta('trMenu', 'Distancia', 'Con código', 'globo')}
      </div>
      <hr>
      ${tarjeta('amigos', 'Amigos', 'Invitar a jugar', 'personas')}
      <button class="volver" data-a="multijugador">← Volver</button>
    </div>`;
}

function elegirDificultad() {
  app.innerHTML = `
    <div class="centro menu">
      <h2>Elige la dificultad</h2>
      ${Object.entries(NIVELES).map(([v, t]) => `<button class="tarjeta ${v === nivel ? 'marcada' : ''}" data-a="nivel" data-v="${v}">${dibujoMenu(v === 'dificil' ? 'fuego' : 'vela')}<span>${t}<small>${v === 'dificil' ? 'Piensa cada jugada antes de hacerla' : 'Para jugar tranquilo'}</small></span></button>`).join('')}
      <button class="volver" data-a="portada">← Volver</button>
    </div>`;
}

const boton = (a, texto, sub = '', clase = '') => `<button class="${clase}" data-a="${a}">${texto}${sub ? `<small>${sub}</small>` : ''}</button>`;
const tarjeta = (a, texto, sub, dib, clase = '') => `<button class="tarjeta ${clase}" data-a="${a}">${dibujoMenu(dib)}<span>${texto}<small>${sub}</small></span></button>`;
const pantalla = (titulo, cuerpo, atras) => { app.innerHTML = `<div class="centro menu"><h2>${titulo}</h2>${cuerpo}${atras ? `<button class="volver" data-a="${atras}">← Volver</button>` : ''}</div>`; };

let carrera = null; // duelo de carrera en juego: { faccion, i, nivel }
let tutorialDe = null; // facción cuya carrera abrió el tutorial
let charla = null; // diálogo con un jefe: { lineas, k, faccion, seguir }

const tutorialOfrecido = () => { try { return !!localStorage.getItem('tutorialCarrera'); } catch { return true; } };
const marcarTutorial = () => { try { localStorage.setItem('tutorialCarrera', '1'); } catch {} };
const introVista = () => { try { return !!localStorage.getItem('introCarrera'); } catch { return true; } };
// De qué trata el modo carrera: sale la primera vez y se puede volver a ver desde su menú.
function intro() {
  try { localStorage.setItem('introCarrera', '1'); } catch {}
  pantalla('Las velas apagadas', `<p>El país se quedó a oscuras y cada territorio guarda una vela.</p>
    <ol class="pasos"><li>Elige una facción y recorre los otros cuatro territorios.</li><li>En cada uno hay 5 duelos, y el último es contra el jefe.</li><li>Empiezas con un mazo recortado y ganas cartas y estampitas.</li><li>Si pierdes, repites sin castigo.</li><li>Al final te enfrentas a tu reflejo.</li></ol>
    <button class="principal" data-a="seguirIntro">Continuar</button>`, 'solo');
}
const ofrecerTutorial = f => pantalla('Antes de salir',
  '<p>¿Quieres practicar antes del primer duelo?</p>' +
  `<button data-a="tutorialCarrera" data-v="${f}">Jugar el tutorial</button><button class="ajustes" data-a="omitirTutorial" data-v="${f}">Omitir</button>`, 'carrera');

// Diálogo de un jefe, línea por línea; al terminar o saltarlo se llama 'seguir'.
function conversar(faccion, i, momento, seguir) {
  charla = { lineas: JEFES[i === FINAL ? 'final' : territorioDe(faccion, i)][momento], k: 0, faccion, seguir };
  pintarCharla();
}
function pintarCharla() {
  const { lineas, k, faccion } = charla, [quien, texto] = lineas[k];
  const jefe = lineas.find(([q]) => q !== 'Tú')[0];
  const retrato = jefe === 'Tu reflejo' ? lideresDe(faccion)[0] : jefe;
  pantalla(quien, `<img src="${dibujo(retrato)}" alt="" style="width:min(50vw,200px);height:auto;border-radius:12px"><p>«${texto}»</p>
    <button data-a="charlaSig">${k < lineas.length - 1 ? 'Siguiente' : 'Continuar'}</button><button class="ajustes" data-a="charlaFin">Saltar</button>`);
}
// El país se ilumina territorio por territorio; 'Continuar' lleva a 'seguir'.
function finDeRuta(faccion, seguir) {
  charla = { seguir };
  pantalla('Las velas encendidas', escenaFinal(faccion) + '<button class="principal" data-a="charlaFin">Continuar</button>');
  [0, 1, 2, 3, 4].forEach(k => sonar('llega', .6 + k * .7));
  sonar('campeon', 4.2);
}
const verMapa = (f, leyenda) => { carrera = p = null; clearTimeout(reloj); pantalla(leyenda ? 'Modo Leyenda' : 'Modo carrera', mapaCarrera(f, leyenda), 'carrera'); };
document.body.dataset.marco = marcoPuesto();
function dueloCarrera(f, i, leyenda = false) {
  const d = (leyenda ? dueloLeyenda : dueloDe)(i), facciones = [f, territorioDe(f, i)];
  clearTimeout(reloj);
  carrera = { faccion: f, i, nivel: d.nivel, leyenda };
  contraIA = true; torneo = null;
  aviso = resultado = elegida = null;
  ultima = '';
  p = crearPartida(facciones, Math.random, leyenda ? [{}, {}] : [mazoCarrera(f, 0, [...cartasGanadas(f), ...cartasDeJefes(f)]), d.jefe ? {} : mazoCarrera(facciones[1], d.extra)]);
  p.guardar = true;
  elegirLider(p, 0, liderGuardado(f));
  if (!d.lider) p.jugadores[IA].liderUsado = true;
  if (d.sinLider) p.jugadores[0].liderUsado = true;
  if (d.cortas) p.jugadores.forEach(j => j.mazo.push(...j.mano.splice(8)));
  [p.jugadores[0].nombre, p.jugadores[IA].nombre] = ['Tú', 'La IA'];
  cambiarIA(p, IA);
  viendo = 0;
  pintar();
}

function menuSolo() {
  torneo = carrera = null;
  pantalla('Un solo jugador', tarjeta('rapidaIA', 'Partida rápida', 'Jugador vs IA', 'rayo', 'principal') + tarjeta('carrera', 'Modo carrera', 'Recupera las velas apagadas', 'vela') + tarjeta('modos', 'Modos de juego', 'Torneo y partidas en grupo', 'copa'), 'rapida');
}

function menuLocal() {
  torneo = null;
  pantalla('Local', tarjeta('dosRapida', 'Partida rápida', 'Dos jugadores', 'rayo', 'principal') + tarjeta('torneoLocal', 'Torneo', 'De 2 a 8 personas', 'copa') + botonesGrupo('local'), 'multijugador');
}

function menuModos() {
  torneo = null;
  pantalla('Modos de juego', tarjeta('torneo', 'Torneo', 'Eliminación directa', 'copa') + botonesGrupo('modos'), 'solo');
}

const botonesGrupo = desde => Object.entries(MODOS).map(([v, t]) =>
  `<button class="tarjeta" data-a="grupo" data-v="${desde}:${v}">${dibujoMenu({ todos: 'personas', uno: 'diana', equipos: 'escudo' }[v])}<span>${t}<small>${RESUMEN_MODO[v]}</small></span></button>`).join('');

function configGrupo() {
  const fila = (a, lista, actual) => `<div class="nivel">${lista.map(([v, t]) => `<button class="${v === actual ? 'marcada' : ''}" data-a="${a}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const local = volverGrupo === 'local', parejas = modoGrupo === 'equipos';
  if (parejas) total = 4;
  pantalla(MODOS[modoGrupo], `${parejas ? '' : `<p>Jugadores</p>${fila('total', [[3, 3], [4, 4]], total)}`}
    ${local ? `<p>Personas (el resto es IA)</p>${fila('gente', Array.from({ length: total - 1 }, (_, i) => [i + 2, i + 2]), gente)}` : ''}
    ${parejas && local && gente === 2 ? `<p>Las dos personas van</p>${fila('juntos', [['si', 'En pareja'], ['no', 'Enfrentadas']], juntos ? 'si' : 'no')}` : ''}
    ${gente < total ? `<p>Dificultad de la IA</p>${fila('nivelGrupo', Object.entries(NIVELES), nivel)}` : ''}
    <p>${parejas ? 'Cada pareja comparte mesa y 2 vidas. Pierde la que se quede sin vidas.' : 'Gana quien se lleve 2 de 3 rondas; si nadie llega, quien sume más puntos.'}</p>
    ${boton('bandoGrupo', 'Continuar', '', 'principal')}`, volverGrupo);
}

function bandoGrupo() {
  const n = bandos.length;
  pantallaBandos(`<h2>${gente > 1 ? `Facción del jugador ${n + 1}` : 'Elige tu facción'}</h2>`, 'guardarGrupo',
    `<button class="volver" data-a="${n ? 'grupoAtras' : 'configGrupo'}">← Volver</button>`, '');
}

function nuevaGrupo() {
  clearTimeout(reloj);
  contraIA = false; torneo = null;
  aviso = resultado = elegida = mira = null;
  ultima = '';
  const todas = Object.keys(FACCIONES);
  // Puestos de las personas. En equipos, los puestos 0 y 2 son una pareja y 1 y 3 la otra.
  const puestos = modoGrupo === 'equipos' && gente === 2 && juntos ? [0, 2] : Array.from({ length: gente }, (_, i) => i);
  const facciones = Array.from({ length: total }, (_, i) => bandos[puestos.indexOf(i)] ?? todas[Math.floor(Math.random() * todas.length)]);
  p = crearPartida(facciones, Math.random, facciones.map((f, i) => (puestos.includes(i) ? mazoGuardado(f) : {})), modoGrupo);
  p.guardar = true;
  for (const i of puestos) elegirLider(p, i, liderGuardado(facciones[i]));
  let ia = 0;
  p.jugadores.forEach((x, i) => {
    x.ia = !puestos.includes(i);
    x.nombre = x.ia ? `IA ${++ia}` : gente === 1 ? 'Tú' : `Jugador ${puestos.indexOf(i) + 1}`;
  });
  p.jugadores.forEach((x, i) => { if (x.ia) cambiarIA(p, i); });
  if (gente > 1) return relevo(0);
  viendo = 0;
  pintar();
}

// Grupo a distancia.
function menuGrupoRed(wifi) {
  lobby = { wifi };
  pantalla(wifi ? 'Cerca en grupo' : 'Grupo a distancia', Object.entries(MODOS).map(([v, t]) => boton('gModo', `Crear: ${t}`).replace('data-a', `data-v="${v}" data-a`)).join('')
    + (wifi ? `<p>Quien crea comparte la zona WiFi y los demás se conectan a ella.</p>${boton('gUnirse', 'Unirme', '', 'principal')}`
      : `<label for="codigo">Código de tu amigo</label><input id="codigo" class="codigo" maxlength="${LARGO}" autocapitalize="characters" autocomplete="off">${boton('gUnirse', 'Unirme', '', 'principal')}`), 'online');
}

const faccionGrupo = () => pantallaBandos('<h2>Elige tu facción</h2>', 'gFaccion', '<button class="ajustes" data-a="inicio">Salir</button>', '');

function salaEspera() {
  if (p || enlazando) return;
  const jefe = !mesa.invitado, nombres = jefe ? mesa.gente().map(g => g.nombre) : lobby.nombres;
  const limpio = n => String(n).replace(/[<>&]/g, '');
  if ((nombres?.length ?? 0) > (mesa.cuantos ?? 0) && jefe) sonar('llega');
  mesa.cuantos = nombres?.length ?? 0;
  app.innerHTML = `<div class="centro"><h2>Sala</h2>${mesa.wifi ? '' : `<p class="codigo">${mesa.codigo}</p>`}
    <p>${jefe ? `Conectados: ${['Tú', ...nombres].map(limpio).join(', ')}. Los puestos vacíos los juega la IA.` : nombres ? `Conectados: ${nombres.map(limpio).join(', ')} y quien creó. Espera a que empiece.` : 'Buscando la sala…'}</p>
    ${jefe ? `${lobby.modo === 'equipos' ? '<p>El primero en entrar es tu pareja.</p>' : `<div class="nivel">${[3, 4].map(n => `<button class="${lobby.total === n ? 'marcada' : ''}" data-a="gTotal" data-v="${n}">${n} jugadores</button>`).join('')}</div>`}${mesa.wifi && nombres.length < 3 ? boton('gAgregar', 'Agregar un celular') : ''}${boton('gEmpezar', 'Empezar', '', 'principal')}` : ''}
    <button class="ajustes" data-a="inicio">Salir</button></div>`;
}

function abrirMesa(codigo, jefe) {
  mesa = crearMesa({
    codigo, anfitrion: jefe, id: perfil().id,
    datos: () => ({ nombre: perfil().nombre, faccion: lobby.faccion, quitadas: mazoGuardado(lobby.faccion), }),
    avisos: {
      alGente: n => { if (!jefe) lobby.nombres = n; salaEspera(); },
      alLlena: () => { if (!p) app.querySelector('p:not(.codigo)').textContent = 'La sala está llena o la partida ya empezó.'; },
      alAccion: (j, accion) => jugarGrupo(j, accion),
      alEstado: (estado, yo, ev) => { p = estado; viendo = yo; reaccionar(ev); },
    },
  });
  p = null; contraIA = false; torneo = null;
  salaEspera();
}

// Zona WiFi: muestra los QR para sumar (o recuperar) un celular.
function enlazar() {
  enlazando = true;
  quitarFranja();
  const red = mesa ?? redTorneo;
  const volver = () => {
    enlazando = false;
    if (p) pintar(); else if (redTorneo) refrescarTorneo(); else salaEspera();
    if (red.invitado) ponerFranja('Sin conexión. Toca para volver a enlazar.');
    else revisarCaidos();
  };
  conectar({
    rol: red.invitado ? 'unirse' : 'crear',
    textoSalir: !red.invitado || p || torneoEnCurso() ? 'Cancelar' : 'Salir',
    alConectar(c, _, pc) {
      entregar();
      enlazando = false;
      red.agregar(c, pc);
      if (p) pintar(); else if (redTorneo) refrescarTorneo(); else salaEspera();
      reenlazado();
      revisarCaidos();
    },
    alSalir: () => (red.invitado && !p && !torneoEnCurso() ? inicio() : volver()),
  });
}

function quitarFranja() {
  franja?.remove();
  franja = null;
}

function ponerFranja(texto) {
  quitarFranja();
  franja = Object.assign(document.createElement('button'), { className: 'banda', textContent: texto });
  franja.onclick = enlazar;
  document.body.append(franja);
}

function revisarCaidos() {
  const red = mesa ?? redTorneo;
  if (!red?.wifi || red.invitado || (!p && !torneoEnCurso())) return;
  const caidos = red.caidos();
  if (caidos.length && !franja) sonar('caido');
  if (caidos.length) ponerFranja(`Se cortó ${caidos.join(', ')}. Toca para volver a enlazar.`);
  else quitarFranja();
}

function abrirMesaWifi(jefe) {
  mesa = crearMesaWifi({
    anfitrion: jefe, id: perfil().id,
    datos: () => ({ nombre: perfil().nombre, faccion: lobby.faccion, quitadas: mazoGuardado(lobby.faccion) }),
    avisos: {
      alGente: n => { if (!jefe) lobby.nombres = n; salaEspera(); },
      alLlena: () => { if (!p) app.innerHTML = '<div class="centro"><p>La sala está llena o la partida ya empezó.</p><button data-a="inicio">Salir</button></div>'; },
      alAccion: (j, accion) => jugarGrupo(j, accion),
      alEstado: (estado, yo, ev) => { p = estado; viendo = yo; reaccionar(ev); },
      alCorte: () => {
        if (enlazando) return;
        if (!jefe && !franja) sonar('caido');
        if (!jefe) return ponerFranja('Se cortó la conexión. Toca para volver a enlazar.');
        revisarCaidos();
      },
    },
  });
  p = null; contraIA = false; torneo = null;
  if (jefe) salaEspera(); else enlazar();
}

function empezarGrupo() {
  const invitados = mesa.gente();
  if (!invitados.length) return;
  const total = lobby.modo === 'equipos' ? 4 : Math.max(lobby.total, invitados.length + 1);
  const orden = lobby.modo === 'equipos' ? [2, 1, 3] : [1, 2, 3];
  invitados.forEach((g, i) => { g.puesto = orden[i]; });
  // gente() devuelve los mismos objetos que usa la mesa, así cada uno conserva su puesto.
  const de = i => (i === 0 ? { faccion: lobby.faccion, quitadas: mazoGuardado(lobby.faccion), nombre: perfil().nombre } : invitados.find(g => g.puesto === i));
  const todas = Object.keys(FACCIONES);
  const facciones = Array.from({ length: total }, (_, i) => de(i)?.faccion ?? todas[Math.floor(Math.random() * todas.length)]);
  p = crearPartida(facciones, Math.random, facciones.map((_, i) => de(i)?.quitadas ?? {}), lobby.modo);
  p.id = Math.random().toString(36).slice(2);
  let ia = 0;
  p.jugadores.forEach((x, i) => { x.ia = !de(i); x.nombre = x.ia ? `IA ${++ia}` : String(de(i).nombre).replace(/[<>&]/g, ''); if (x.ia) cambiarIA(p, i); });
  viendo = 0;
  mesa.difundir(p, { a: 'inicio' });
  reaccionar({ a: 'inicio' });
}

// Solo en quien creó: aplica la jugada, la reparte y la muestra.
function jugarGrupo(j, accion) {
  const ev = p && aplicarAccion(p, j, accion);
  if (!ev) return;
  ev.rival = accion.jugada?.rival;
  mesa.difundir(p, ev);
  reaccionar(ev);
}

function reaccionar(ev) {
  if (ev.a === 'inicio') { resultado = elegida = aviso = mira = null; ultima = ''; return pintar(); }
  if (['cambiar', 'lider', 'empieza', 'confirmar'].includes(ev.a)) return pintar();
  const mio = ev.j === viendo;
  if (ev.a === 'pasar') sonar('pasar');
  else if (p.historial.length > ev.antes) sonar('carta');
  else if (ev.carta) sonarJugada(ev.carta, ev.mesa);
  ultima = mio ? '' : ev.texto ?? textoGrupo(ev.j, { paso: ev.a === 'pasar', carta: ev.carta, jugada: { rival: ev.rival } });
  if (!mio) mira = ev.j;
  if (mio && ev.a === 'poder' && LIDERES[p.jugadores[viendo].lider].poder === 'culebrero') verMano(ev.rival);
  despuesDeJugada(ev.antes);
}

function configTorneo() {
  const fila = (a, lista, actual) => `<div class="nivel">${lista.map(([v, t]) => `<button class="${v === actual ? 'marcada' : ''}" data-a="${a}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const local = personas > 1;
  const cuantas = local ? `<p>Personas</p>${fila('personas', Array.from({ length: cupos - 1 }, (_, i) => [i + 2, i + 2]), personas)}` : '';
  pantalla('Torneo', `<p>Participantes</p>${fila('cupos', CUPOS.map(n => [n, n]), cupos)}${cuantas}
    ${personas < cupos ? `<p>Dificultad de la IA</p>${fila('nivelTorneo', Object.entries(NIVELES), nivel)}` : ''}
    ${boton('bandoTorneo', 'Continuar', '', 'principal')}`, local ? 'local' : 'modos');
}

// Cada persona elige su facción, una tras otra.
function bandoTorneo() {
  const n = bandos.length;
  pantallaBandos(`<h2>${personas > 1 ? `Facción del jugador ${n + 1}` : 'Elige tu facción'}</h2>`, 'crearTorneo',
    `<button class="volver" data-a="${n ? 'bandoAtras' : 'torneo'}">← Volver</button>`, '');
}

function guardarBando(v) {
  bandos.push(v);
  if (bandos.length < personas) return bandoTorneo();
  torneo = crearTorneo(cupos, bandos);
  cuadro();
}

function cuadro() {
  clearTimeout(reloj);
  const nombre = (c, x) => `<span class="${c.ganador === x ? 'pasa' : c.ganador ? 'cae' : ''}">${x.nombre} <small>${FACCIONES[x.faccion].nombre}</small></span>`;
  const rondas = torneo.rondas.map(r => `<h3>${nombreRonda(r.length)}</h3>${r.map(c => `<div class="cruce">${nombre(c, c.a)}<em>vs</em>${nombre(c, c.b)}</div>`).join('')}`).join('');
  const cruce = miCruce(torneo), { campeon } = torneo;
  const fin = campeon ? `<h1>${campeon.nombre === 'Tú' ? '¡Campeón!' : 'Gana el torneo: ' + campeon.nombre}</h1>` : '';
  if (campeon) sonar(campeon.humano ? 'campeon' : 'derrota');
  pantalla('Torneo', fin + rondas + (cruce ? boton('duelo', 'Jugar', `${cruce.a.nombre} contra ${cruce.b.nombre}`, 'principal') : '') + boton('inicio', 'Salir del torneo', '', 'ajustes'));
}

// enJuego guarda quién es el jugador 0 y el 1 de la partida. Contra la IA, la persona es el 0.
function duelo() {
  const { a, b } = miCruce(torneo);
  enJuego = a.humano ? [a, b] : [b, a];
  nueva(`${enJuego[1].humano ? 'dos' : 'ia'}:${enJuego[0].faccion}`, enJuego);
}

// Un cuadro con escudo por cada facción. Tocar solo la marca; se elige con "Listo".
let prefijo = ''; // lo que va antes de la facción en el botón "Listo"
function pantallaBandos(titulo, accion, atras, antes, marcada) {
  prefijo = antes;
  app.innerHTML = `
    <div class="centro menu">
      ${titulo}
      <div class="bandos">${Object.entries(FACCIONES).map(([v, x]) =>
        `<button data-a="marcar" data-v="${v}">${escudo(v)}<b>${x.nombre}</b><small>${x.ventaja}</small></button>`).join('')}
        <button data-a="azar"><span class="dado" aria-hidden="true">🎲</span><b>Al azar</b><small>Que decida la suerte</small></button></div>
      <p class="explica" role="status">Toca una facción para ver su ventaja.</p>
      <div class="par">${atras}<button class="principal" data-a="${accion}" data-listo disabled>Listo</button></div>
    </div>`;
  if (marcada) marcar(marcada);
}

function marcar(faccion) {
  for (const b of app.querySelectorAll('.bandos button')) {
    b.classList.toggle('marcada', b.dataset.v === faccion);
    b.setAttribute('aria-pressed', b.dataset.v === faccion);
  }
  const { ventaja, explica } = FACCIONES[faccion];
  app.querySelector('.explica').textContent = `${ventaja}: ${explica}`;
  const listo = app.querySelector('[data-listo]');
  listo.dataset.v = prefijo + faccion;
  listo.disabled = false;
}

// Marca una facción al azar, distinta de la que ya está marcada. Se confirma con "Listo".
function marcarAlAzar() {
  const actual = app.querySelector('.bandos .marcada')?.dataset.v;
  const otras = Object.keys(FACCIONES).filter(f => f !== actual);
  marcar(otras[Math.floor(Math.random() * otras.length)]);
}

// modo: 'ia' (partida rápida) o 'dos' (dos en un celular).
function elegirBando(modo, marcada) {
  pantallaBandos(`<h2>${modo === 'ia' ? 'Elige tu facción' : 'Facción del jugador 1'}</h2>`, 'nueva',
    `<button class="volver" data-a="${modo === 'ia' ? 'solo' : 'local'}">← Volver</button>`, `${modo}:`, marcada);
}

function nueva(v, duelistas) {
  carrera = null;
  const [modo, faccion] = v.split(':');
  clearTimeout(reloj);
  contraIA = modo === 'ia';
  aviso = resultado = elegida = null;
  ultima = '';
  const facciones = [faccion, duelistas?.[1].faccion ?? (faccion === 'mitos' ? 'fiesta' : 'mitos')];
  // La IA juega con el mazo completo; las personas, con el que armaron.
  const mazos = facciones.map((f, i) => (contraIA && i === IA ? {} : mazoGuardado(f)));
  p = crearPartida(facciones, Math.random, mazos);
  p.guardar = !duelistas;
  facciones.forEach((f, i) => { if (!(contraIA && i === IA)) elegirLider(p, i, liderGuardado(f)); });
  duelistas?.forEach((x, i) => { p.jugadores[i].nombre = x.nombre; });
  if (!contraIA) return relevo(0);
  if (!duelistas) [p.jugadores[0].nombre, p.jugadores[IA].nombre] = ['Tú', 'La IA'];
  cambiarIA(p, IA);
  viendo = 0;
  // Con varias personas, primero se avisa a quién le toca el celular.
  if (duelistas && personas > 1) return relevo(0);
  pintar();
}

let miBando = null;
const apiTorneo = {
  cerca(red, jefe) { redTorneo = red; if (!jefe) enlazar(); },
  enCanal(faccion, abrir) { miBando = faccion; enRed(o => abrir(o)); },
  enlazando: () => enlazando,
  corte() {
    if (enlazando) return;
    if (!redTorneo.invitado) return revisarCaidos();
    if (!franja) sonar('caido');
    ponerFranja('Se cortó la conexión. Toca para volver a enlazar.');
  },
  pedirFaccion: () => pantallaBandos('<h2>Elige tu facción</h2>', 'tr', '<button class="ajustes" data-a="inicio">Salir</button>', 'faccion:'),
  contraIA(faccion, duelistas) { personas = 1; nueva(`ia:${faccion}`, duelistas); },
  enRed(codigo, anfitrion, faccion) {
    miBando = faccion;
    enRed(o => jugarCon(o, codigo, anfitrion));
  },
  cerrarDuelo() {
    clearTimeout(reloj);
    cerrarInternet();
    sesion = canal = p = null;
    contraIA = ocupado = false;
  },
};

function enRed(enlazar) {
  clearTimeout(reloj);
  contraIA = false;
  p = resultado = amigo = null;
  ocupado = true; enAmigos = false;
  quitarInvitacion();
  const presentarse = () => canal.readyState === 'open' && canal.send(JSON.stringify({ tipo: 'perfil', ...perfil() }));
  let previa = null;
  enlazar({
    alSalir: inicio,
    alVolver: () => { presentarse(); sesion.reenviar(); },
    alConectar(nuevoCanal, anfitrion) {
      canal = nuevoCanal;
      previa = sesion?.partida() ?? previa;
      sesion = crearSesion({
        anfitrion, previa,
        enviar: m => canal.readyState === 'open' && canal.send(JSON.stringify(m)),
        alEstado: llego,
      });
      canal.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.tipo !== 'perfil') return sesion.recibir(m);
        amigo = m.id;
        agregar(m);
      };
      invitar(null);
      sonar('conectado');
      presentarse();
      // En el torneo la facción ya está elegida.
      if (!enTorneo()) elegirFaccion();
      sesion.reanudar();
      if (enTorneo() && !previa) sesion.elegir(miBando, mazoGuardado(miBando));
    },
  });
}

function elegirFaccion(marcada) {
  pantallaBandos('<h1>¡Conectados!</h1><h2>Elige tu facción</h2>', 'faccionRed',
    '<button class="ajustes" data-a="inicio">Salir</button>', '', marcada);
}

// Llega el estado de la partida (de este celular o del otro) y lo que acaba de pasar.
function llego(estado, yo, ev) {
  // Puesta al día tras un corte: si la partida ya había terminado, no se toca la pantalla.
  if (ev.a === 'sync' && estado.fase === 'fin' && p?.fase === 'fin') return;
  p = estado; viendo = yo; aviso = null;
  if (p.fase === 'fin') anotar(amigo, p.id, p.ganador === null ? 'empates' : p.ganador === yo ? 'ganadas' : 'perdidas');
  if (ev.a === 'inicio') { resultado = elegida = null; ultima = ''; return pintar(); }
  if (['sync', 'cambiar', 'lider', 'empieza', 'confirmar'].includes(ev.a)) return pintar();
  const mio = ev.j === yo;
  if (ev.a === 'pasar') sonar('pasar');
  else if (p.historial.length > ev.antes) sonar('carta');
  else sonarJugada(ev.carta, ev.mesa);
  ultima = mio ? '' : textoRival(ev.a === 'pasar' ? null : ev.carta);
  if (mio && ev.a === 'poder' && LIDERES[p.jugadores[yo].lider].poder === 'culebrero') verMano();
  despuesDeJugada(ev.antes);
}

const textoRival = c => !c ? `${conArticulo()} pasó`
  : c.lider ? `${conArticulo()} usó su líder: ${c.nombre}`
  : `${conArticulo()} jugó ${c.nombre}${c.efecto ? '' : ` (${c.fuerza})`}`;

const textoGrupo = (j, m) => {
  const quien = p.jugadores[j].nombre;
  if (m.paso) return `${quien} pasó`;
  const a = m.jugada.rival === undefined || m.jugada.rival === j ? '' : ` → ${p.jugadores[m.jugada.rival].nombre}`;
  return m.carta.lider ? `${quien} usó su líder: ${m.carta.nombre}${a}` : `${quien} jugó ${m.carta.nombre}${a}`;
};

const verMano = de => mostrar(`<h2>${p.modo ? p.jugadores[de].nombre : 'El rival'} tiene</h2>${p.visto.map(x => `<p>${x.nombre}${x.efecto ? '' : ` (${x.fuerza})`}</p>`).join('')}`);

const enTablero = () => (p.lados ?? p.jugadores).reduce((s, x) => s + FILAS.reduce((n, f) => n + x.filas[f].length, 0), 0);

// Sonido de la jugada. "antes" es cuántas cartas había en la mesa.
function sonarJugada(c, antes) {
  if (c.lider) return sonar('lider');
  const quema = (c.efecto === 'candelazo' || c.habilidad === 'Quema') && enTablero() < antes + (c.efecto ? 0 : 1);
  if (quema) return sonar('quema');
  if (c.efecto) return sonar(CLIMAS[c.efecto] ? 'clima' : c.efecto === 'veranillo' ? 'sol' : 'especial');
  sonar(c.heroe ? 'heroe' : c.habilidad === 'Espía' ? 'espia' : 'carta');
}

// Partida de práctica: se juega sobre el tablero de verdad, con la IA siguiendo el guion.
function empezarTutorial() {
  inicio();
  contraIA = true;
  aviso = resultado = elegida = porEscoger = null;
  ultima = '';
  p = tutorial.partidaTutorial();
  viendo = 0;
  tutorial.empezar({ salir: inicio, repintar: pintar });
  pintar();
}

function turnoGuion() {
  // El paso se lee al vencer la espera: al repintar, el tutorial avanza después de esta llamada.
  reloj = setTimeout(() => {
    const g = tutorial.actual();
    if (g?.en !== 'rival') return;
    if (enPausa() || document.querySelector('.cartel-ronda, .destello-lider, .fx, .grande.vuelo')) return turnoIA();
    const antes = p.historial.length, cartasAntes = enTablero();
    const c = p.jugadores[IA].mano.find(x => x.nombre === g.carta);
    tutorial.avanzar();
    if (g.pasa) { pasar(p, IA); sonar('pasar'); }
    else { jugarCarta(p, IA, c.id, g.fila ? { fila: g.fila } : {}); sonarJugada(c, cartasAntes); }
    ultima = textoRival(g.pasa ? null : c);
    despuesDeJugada(antes);
  }, 1300);
}

// Si le toca a la IA, espera un momento para que se vea la jugada.
function turnoIA() {
  clearTimeout(reloj);
  if (resultado || p.fase !== 'juego' || !leToca()) return;
  if (tutorial.activo()) return turnoGuion();
  reloj = setTimeout(() => {
    if (enPausa() || document.querySelector('.cartel-ronda, .destello-lider, .fx, .grande.vuelo')) return turnoIA(); // la IA espera a los letreros y animaciones
    const antes = p.historial.length, cartasAntes = enTablero();
    const quien = p.turno;
    const jugada = p.modo ? jugarIAGrupo(p, quien, nivel === 'dificil') : (carrera?.nivel ?? nivel) === 'dificil' ? jugarDificil(p, IA) : jugarIA(p, IA);
    if (!jugada) return;
    if (p.modo && quien !== viendo) mira = quien; // se muestra la mesa de quien acaba de jugar
    if (jugada.paso) sonar('pasar');
    else if (p.historial.length > antes) sonar('carta'); // la mesa ya se limpió; suena el fin de ronda
    else sonarJugada(jugada.carta, cartasAntes);
    ultima = p.modo ? textoGrupo(quien, jugada) : textoRival(jugada.paso ? null : jugada.carta);
    mesa?.difundir(p, { a: 'ia', j: quien, antes, mesa: enTablero(), texto: ultima });
    despuesDeJugada(antes);
  }, nivel === 'dificil' ? 300 : 900); // la difícil ya tarda pensando
}

// Tapa la pantalla para que el otro no vea la mano.
function relevo(j, mensaje = '') {
  viendo = j; elegida = null;
  aviso = { j, mensaje };
  pintar();
}

// La animación sale una sola vez: se recuerda cuándo cambió para no reiniciarla al redibujar.
const cambios = new Map();
const imagen = c => {
  if (!dibujo(c.nombre)) return '';
  const normal = `<img src="${dibujo(c.nombre)}" alt="">`;
  if (!c.forma) { cambios.delete(c.id); return normal; }
  const bestia = dibujo('Caimán transformado');
  if (!cambios.has(c.id)) cambios.set(c.id, Date.now());
  const va = Date.now() - cambios.get(c.id);
  if (va >= 1400) return `<img src="${bestia}" alt="">`;
  return `<span class="transforma" style="--va:-${va}ms">${normal}<img src="${bestia}" alt=""></span>`;
};

const carta = (c, accion = '', fuerza = c.fuerza) => `
  <button class="carta ${dibujo(c.nombre) ? 'con-arte' : ''} ${c.heroe ? 'heroe' : ''} ${c.efecto ? 'especial' : ''} ${elegida === c.id ? 'elegida' : ''}" data-c="${c.id}" data-h="${c.habilidad}" ${accion ? `data-a="${accion}" data-v="${c.id}"` : ''}>
    <b class="${fuerza > c.fuerza ? 'sube' : fuerza < c.fuerza ? 'baja' : ''}">${c.efecto ? '✦' : fuerza}</b>${sello(c.habilidad)}${imagen(c)}<span>${c.nombre}</span>
    <small>${c.efecto ? 'Especial' : iconos(c.filas) + (c.habilidad ? ' ' + c.habilidad : '')}</small>
  </button>`;

const fichaLider = nombre => `${imagen({ nombre })}<h2>${nombre}</h2><p>Líder · un uso por partida</p><p>${LIDERES[nombre].ayuda}</p>`;

// Carta en grande (al mantenerla presionada).
function ficha(id, boton) {
  if (id.startsWith('lider:')) return fichaLider(id.slice(6));
  if (id.startsWith('mazo:')) {
    const c = Object.keys(FACCIONES).flatMap(catalogo).find(x => x.nombre === id.slice(5));
    return fichaCarta(c, c.fuerza);
  }
  const c = p.jugadores.flatMap(j => [...j.mano, ...j.descarte]).concat((p.lados ?? p.jugadores).flatMap(l => Object.values(l.filas).flat())).find(x => x.id === id);
  return fichaCarta(c, boton.querySelector('b').textContent);
}

function fichaCarta(c, ahora) {
  return `${imagen(c)}<h2>${c.nombre}</h2>
    <p>${c.efecto ? 'Carta especial' : `Fuerza ${ahora}${ahora != c.fuerza ? ` (normal ${c.fuerza})` : ''} · ${c.filas.map(f => `${icono(f)} ${NOMBRE_FILA[f]}`).join(' o ')}`}</p>
    <p>${c.habilidad ? `<b>${iconoHabilidad(c.habilidad)} ${c.habilidad}:</b> ` : ''}${AYUDA[c.efecto || c.habilidad] ?? 'Sin habilidad.'}</p>${c.heroe && c.habilidad !== 'Héroe' ? `<p><b>Héroe:</b> ${AYUDA['Héroe']}</p>` : ''}`;
}

const lado = (j, orden) => orden.map(f => {
  const jug = mesaDe(p, j);
  const clima = climasDe(p, j).includes(f);
  return `<div class="fila ${clima ? `clima clima-${f}` : ''}" data-j="${j}" data-f="${f}" ${jug.dobles[f] ? 'data-doble' : ''}>
    <div class="marca">${icono(f)}<b>${puntosFila(p, j, f)}</b><small>${clima ? '☁' : ''}${jug.dobles[f] ? '×2' : ''}</small></div>
    <div class="mesa" aria-label="${NOMBRE_FILA[f]}">${jug.filas[f].map(c => carta({ ...c, forma: transformado(p, j, c) }, '', fuerzaDe(p, j, f, c))).join('')}</div></div>`;
}).join('');

const rondas = j => `<span role="img" aria-label="Rondas ganadas: ${p.lados[j].ganadas} de 2">${'★'.repeat(p.lados[j].ganadas)}${'☆'.repeat(Math.max(0, 2 - p.lados[j].ganadas))}</span>`;

// Una pestaña por rival; la del que tiene el turno brilla.
const pestanas = () => `<div class="pestanas">${p.jugadores.map((x, i) => (i === viendo ? '' :
  `<button class="${i === mira ? 'marcada' : ''} ${p.turno === i ? 'turno' : ''}" data-a="mira" data-v="${i}">${x.nombre}<small>${puntos(p, i)} pts ${'★'.repeat(p.lados[i].ganadas)}${x.paso ? ' · pasó' : ''}</small></button>`)).join('')}</div>`;

const fichaJugador = j => {
  const x = p.jugadores[j];
  const propio = j === viendo;
  return `<div class="jugador ${p.turno === j && p.fase === 'juego' ? 'activo' : ''}">
    <button class="lider ${x.liderUsado ? 'usado' : ''} ${propio && elegida === 'lider' ? 'elegida' : ''}" data-c="lider:${x.lider}" ${propio ? 'data-a="elegir" data-v="lider"' : ''} aria-label="Líder de ${x.nombre}: ${x.lider}${x.liderUsado ? ', usado' : ''}">${imagen({ nombre: x.lider })}</button>
    <span>${x.nombre}<small>${dibujoMenu('cartas')} ${x.mano.length}${j === viendo ? '' : ` ${mazoMini(j)}`}${x.paso ? ' · pasó' : ''}</small></span></div>`;
};

// Una pareja: sus dos jugadores y lo que comparten (vidas y puntos).
const marcadorEquipo = l => `<div class="marcador equipo">
  ${p.jugadores.map((_, j) => j).filter(j => ladoDe(p, j) === l).map(fichaJugador).join('')}
  <span class="datos">${velas(p.lados[l].vidas)} <b>${puntos(p, l)}</b></span></div>`;

const marcador = j => {
  const x = p.jugadores[j];
  const propio = j === viendo;
  return `<div class="marcador ${p.turno === j && p.fase === 'juego' ? 'activo' : ''}">
    <button class="lider ${x.liderUsado ? 'usado' : ''} ${propio && elegida === 'lider' ? 'elegida' : ''}" data-c="lider:${x.lider}" ${propio ? 'data-a="elegir" data-v="lider"' : ''} aria-label="Líder: ${x.lider}${x.liderUsado ? ', usado' : ''}">${imagen({ nombre: x.lider })}</button>
    <span>${sesion ? (propio ? 'Tú' : 'Tu amigo') : x.nombre} · ${FACCIONES[x.faccion].nombre}${x.paso ? ' · <em>pasó</em>' : ''}</span>
    <span class="datos">${p.modo ? rondas(j) : velas(x.vidas)} · ${dibujoMenu('cartas')} ${x.mano.length}${propio ? '' : ` · ${mazoMini(j)}`} · <b>${puntos(p, j)}</b></span></div>`;
};

// Mazo y cementerio. El reverso lleva el color y el escudo de la facción.
const reverso = faccion => `<i class="reverso" data-faccion="${faccion}">${escudo(faccion)}</i>`;
const pilas = j => {
  const x = p.jugadores[j], arriba = x.descarte.at(-1);
  return `<div class="pilas">
    <button class="pila cementerio" data-a="cementerio" data-v="${j}" aria-label="Cementerio: ${x.descarte.length} cartas">${arriba ? imagen({ nombre: arriba.nombre }) : ''}<b>${x.descarte.length}</b></button>
    <div class="pila mazo" data-mazo="${j}" role="img" aria-label="Mazo: ${x.mazo.length} cartas">${reverso(x.faccion)}<b>${x.mazo.length}</b></div></div>`;
};
const mazoMini = j => `<span class="mazo-mini" data-mazo="${j}" role="img" aria-label="Mazo: ${p.jugadores[j].mazo.length} cartas">${reverso(p.jugadores[j].faccion)}${p.jugadores[j].mazo.length}</span>`;
const verCementerio = j => {
  const cartas = p.jugadores[j].descarte;
  mostrar(`<h2>Cementerio</h2>${cartas.length ? `<div class="rejilla">${cartas.map(c => carta(c)).join('')}</div>` : '<p>Todavía está vacío.</p>'}`);
};

// Texto del botón para cada forma de jugar la carta elegida.
const etiqueta = (c, o) => etiquetaBase(c, o) + contra(o.rival);
function etiquetaBase(c, o) {
  const jug = p.jugadores[viendo];
  if (o.objetivo) {
    const x = Object.values(mesaDe(p, miLado()).filas).flat().find(y => y.id === o.objetivo);
    return `Recoger ${x.nombre}`;
  }
  if (o.revivir) {
    const x = jug.descarte.find(y => y.id === o.revivir);
    const despues = (o.luego?.split('|') ?? []).map(paso => {
      const [id, fila] = paso.split(':');
      const y = jug.descarte.find(z => z.id === id);
      return `, que revive ${y.nombre} (${y.fuerza})${y.filas.length > 1 ? ' en ' + NOMBRE_FILA[fila] : ''}`;
    }).join('');
    return `Revivir ${x.nombre} (${x.fuerza})${x.filas.length > 1 ? ' en ' + NOMBRE_FILA[o.filaRevivida] : ''}${despues}${c.filas.length > 1 ? ' · médico en ' + NOMBRE_FILA[o.fila] : ''}`;
  }
  if (c.efecto === 'chiva') return `Duplicar ${NOMBRE_FILA[o.fila]}`;
  return o.fila ? `Jugar en ${NOMBRE_FILA[o.fila]}` : 'Jugar';
}

function accionesLider() {
  const jug = p.jugadores[viendo];
  if (jug.liderUsado) return `<span>${jug.anulado ? 'Anularon tu líder' : 'Ya usaste tu líder'}</span>`;
  if (p.turno !== viendo || jug.paso) return '<span>Espera tu turno</span>';
  const lista = opcionesLider(p, viendo);
  if (!lista.length) return `<span>${motivoLider(p, viendo)}</span>`;
  const { poder } = LIDERES[jug.lider];
  if (poder === 'abuela') return `<div class="escoge" role="dialog" aria-label="¿Qué carta recupera ${jug.lider}?"><h3>¿Qué carta recupera ${jug.lider}?</h3>
    <div class="cementerio-fila">${lista.map((o, i) => carta(jug.descarte.find(c => c.id === o.carta), 'poder').replace(`data-v="${o.carta}"`, `data-v="${i}"`)).join('')}</div>
    <button class="ajustes" data-a="elegir" data-v="lider">Cancelar</button></div>`;
  const texto = o => {
    if (poder === 'diablo') return jug.mazo.find(c => c.id === o.carta).nombre;
    return { carnaval: 'Duplicar Distancia', romero: 'Duplicar Cuerpo', ceiba: 'Duplicar Asedio', gaitana: 'Atacar', despejar: 'Despejar el clima', anular: 'Anular líder' }[poder] ?? 'Mirar 3 cartas';
  };
  return `<div class="opciones">${lista.map((o, i) => `<button data-a="poder" data-v="${i}">${texto(o)}${contra(o.rival)}</button>`).join('')}</div>`;
}

let porEscoger = null; // { id, cuales, vueltas, carta }: lo que quedó por decidir al soltar una carta

// Médico: las cartas del cementerio en fila. 'vueltas' son las ya escogidas ("id:fila"), porque un médico puede revivir a otro.
const cadena = o => (o.revivir ? [`${o.revivir}:${o.filaRevivida}`, ...(o.luego?.split('|') ?? [])] : []);
function estadoMedico(c) {
  const lista = opciones(p, viendo, c), k = porEscoger.vueltas.length;
  const siguen = porEscoger.cuales.filter(i => porEscoger.vueltas.every((x, n) => cadena(lista[i])[n] === x));
  const porRevivir = siguen.filter(i => cadena(lista[i]).length > k).map(i => cadena(lista[i])[k].split(':'));
  return { lista, siguen, porRevivir };
}
const filasDe = (porRevivir, id) => [...new Set(porRevivir.filter(x => x[0] === id).map(x => x[1]))];
function selectorMedico(c) {
  const { lista, siguen, porRevivir } = estadoMedico(c);
  const jug = p.jugadores[viendo], de = id => jug.descarte.find(x => x.id === id);
  const ultimo = porEscoger.vueltas.at(-1)?.split(':')[0];
  let titulo, cuerpo;
  if (porEscoger.carta) {
    titulo = `¿En qué fila revive ${de(porEscoger.carta).nombre}?`;
    cuerpo = `<div class="elecciones">${filasDe(porRevivir, porEscoger.carta).map(f => `<button data-a="reviveFila" data-v="${f}">${icono(f)} ${NOMBRE_FILA[f]}</button>`).join('')}</div>`;
  } else if (porRevivir.length) {
    titulo = ultimo ? `${de(ultimo).nombre} también es médico: ¿a quién revive?` : '¿A quién revive tu médico?';
    cuerpo = `<div class="cementerio-fila">${[...new Set(porRevivir.map(x => x[0]))].map(id => carta(de(id), 'revive')).join('')}</div>`;
  } else {
    // Ya no queda a quién revivir: falta la fila del médico o a qué rival va, o solo jugar.
    titulo = siguen.length > 1 ? '¿Cómo la juegas?' : 'Listo';
    cuerpo = `<div class="elecciones">${siguen.map(i => `<button data-a="jugar" data-v="${i}">${c.filas.length > 1 ? NOMBRE_FILA[lista[i].fila] : 'Jugar'}${contra(lista[i].rival)}</button>`).join('')}</div>`;
  }
  return `<div class="escoge" role="dialog" aria-label="${titulo}"><h3>${titulo}</h3>${cuerpo}<button class="ajustes" data-a="noRevivir">${porEscoger.vueltas.length || porEscoger.carta ? '← Atrás' : 'Cancelar'}</button></div>`;
}
// Anota lo escogido y, si ya no queda nada por decidir, juega la carta.
function escogerRevivida(a, v) {
  const c = p.jugadores[viendo].mano.find(x => x.id === elegida);
  if (!c || porEscoger?.id !== c.id) return;
  if (a === 'noRevivir') {
    if (porEscoger.carta) porEscoger.carta = null;
    else if (porEscoger.vueltas.length) porEscoger.vueltas.pop();
    else porEscoger = elegida = null;
    return pintar();
  }
  const { porRevivir } = estadoMedico(c);
  const id = a === 'revive' ? v : porEscoger.carta;
  const filas = a === 'revive' ? filasDe(porRevivir, id) : [v];
  porEscoger.carta = filas.length > 1 ? id : null;
  if (filas.length === 1) porEscoger.vueltas.push(`${id}:${filas[0]}`);
  pintar();
  const despues = estadoMedico(c);
  if (!porEscoger.carta && !despues.porRevivir.length && despues.siguen.length === 1) app.querySelector('[data-a="jugar"]')?.click();
}

function acciones(c) {
  if (elegida === 'lider') return accionesLider();
  if (!c || porEscoger?.id !== c.id || p.turno !== viendo) return '';
  const lista = opciones(p, viendo, c);
  if (porEscoger.cuales.length > 1 && lista[porEscoger.cuales[0]]?.revivir) return selectorMedico(c); // con una sola forma se juega de una
  return `<div class="opciones">${porEscoger.cuales.map(i => `<button data-a="jugar" data-v="${i}">${etiqueta(c, lista[i])}</button>`).join('')}</div>`;
}

// El recuadro de abajo: la carta elegida o cómo va el turno.
function informe(c) {
  const yo = p.jugadores[viendo];
  const caja = (titulo, texto = '', pista = '') => `<p><em>${titulo}</em>${texto}${pista ? ` <small>${pista}</small>` : ''}</p>`;
  if (elegida === 'lider') return caja(yo.lider, LIDERES[yo.lider].ayuda);
  const miTurno = p.turno === viendo && !yo.paso;
  if (c) {
    const pista = !miTurno ? 'Espera tu turno.' : !opciones(p, viendo, c).length ? 'Ahora no se puede jugar.'
      : porEscoger?.id === c.id ? (opciones(p, viendo, c)[porEscoger.cuales[0]]?.revivir ? 'Escoge del cementerio.' : 'Escoge abajo.') : 'Arrástrala al tablero.';
    return caja(c.nombre, (c.heroe && c.habilidad !== 'Héroe' ? 'Héroe. ' : '') + (AYUDA[c.efecto || c.habilidad] ?? 'Sin habilidad.'), pista);
  }
  const titulo = miTurno ? 'Tu turno' : yo.paso ? 'Ya pasaste' : p.modo ? `Turno de ${p.jugadores[p.turno].nombre}…` : contraIA ? 'La IA está pensando…' : 'Turno de tu amigo…';
  return caja(titulo, ultima);
}

function resumen() {
  if (p.modo) return p.historial.map(r => `<p>Ronda ${r.ronda}: ${marcas(r.puntos)} — ${r.ganador === null ? 'empate' : gana(r.ganador).toLowerCase()}</p>`).join('');
  return p.historial.map(r => `<p>Ronda ${r.ronda}: ${r.puntos[0]} a ${r.puntos[1]} — ${r.ganador === null ? 'empate' : rival() !== null ? (r.ganador === rival() ? 'gana ' + nombreRival() : 'ganas tú') : 'gana ' + p.jugadores[r.ganador].nombre}</p>`).join('');
}

// Lo que dice el destello cuando el jugador j usa su líder.
function textoDestello(j) {
  const nombre = p.jugadores[j].lider;
  const soyYo = j === viendo && (contraIA || sesion || mesa || (p.modo && personasEnJuego() === 1));
  const quien = !p.modo && (contraIA || sesion) ? conArticulo() : p.jugadores[j].nombre;
  return { titulo: soyYo ? 'Usaste tu líder' : `${quien} usó su líder`, nombre, ayuda: LIDERES[nombre].ayuda, dibujo: dibujo(nombre) };
}

function pintar() {
  dibujarPartida();
  tutorial.pintar({ p, resultado });
}

// Solo las partidas de este celular (no torneo, red ni tutorial).
function guardarEnCurso() {
  if (!p?.guardar || tutorial.activo()) return;
  // Un duelo de carrera ganado se conserva hasta que el premio quede anotado.
  if (p.fase === 'fin' && !(carrera && p.ganador === 0)) return borrarPartida();
  guardarPartida(p, { viendo, contraIA, carrera, nivel });
}

function continuarPartida() {
  const g = partidaGuardada();
  if (!g) return inicio();
  clearTimeout(reloj);
  ({ p, viendo, contraIA, carrera, nivel } = g);
  torneo = aviso = resultado = elegida = porEscoger = mira = null;
  ultima = '';
  // Con dos o más personas, primero se avisa a quién le toca el celular.
  if (!contraIA && personasEnJuego() > 1) {
    const j = p.fase === 'fin' ? null : p.fase === 'cambio' ? p.jugadores.findIndex(x => !x.ia && !x.listo) : p.modo ? siguientePersona() : p.turno;
    if (j !== null && j >= 0) return relevo(j);
  }
  pintar();
}

function dibujarPartida() {
  guardarEnCurso();
  efectos.guardar();
  soltarArrastre(); // si la pantalla cambia, se cancela lo que se esté arrastrando
  if (enlazando) return;
  efectos.destelloLider(p, textoDestello);
  if (aviso) {
    app.innerHTML = `<div class="centro">${aviso.mensaje ? emblema(tonoDe(p.historial.at(-1).ganador)) : ''}${aviso.mensaje}<h2>Pasa el celular a ${p.jugadores[aviso.j].nombre}</h2>
      <button data-a="listo">Ver mis cartas</button></div>`;
    return;
  }
  if (resultado) {
    app.innerHTML = `<div class="centro resultado">${emblema(tonoDe(p.historial.at(-1).ganador))}${resultado}<p>${ultima}</p><button data-a="seguir">Siguiente ronda</button></div>`;
    return;
  }
  if (p.fase === 'fin' && tutorial.activo()) {
    tutorial.terminar();
    if (tutorialDe) marcarTutorial();
    app.innerHTML = tutorial.final(tutorialDe);
    return;
  }
  if (p.fase === 'fin') {
    app.innerHTML = `<div class="centro resultado final">${emblema(tonoDe(p.ganador))}<h1>${p.ganador === null ? 'Empate' : p.modo ? gana(p.ganador) : rival() !== null ? (p.ganador === rival() ? 'Gana ' + nombreRival() : '¡Ganaste!') : 'Gana ' + p.jugadores[p.ganador].nombre}</h1>
      ${resumen()}${carrera ? `${p.ganador === 0 && carrera.i >= (progreso(carrera.leyenda ? 'leyenda' : 'carrera')[carrera.faccion] ?? 0) && (!carrera.leyenda || marcoDe(carrera.faccion, carrera.i)) ? carrera.leyenda ? `<p>Ganaste: marco de ${TERRITORIO[marcoDe(carrera.faccion, carrera.i)]}</p>` : revelarPremios(carrera.faccion, carrera.i) : ''}<button data-a="seguirCarrera">${p.ganador === 0 ? 'Ver el territorio' : 'Repetir duelo'}</button><button class="ajustes" data-a="inicio">Salir</button>` : enTorneo() ? `<button data-a="seguirTR">${p.ganador === null ? 'Empate: repetir duelo' : 'Ver el cuadro'}</button>` : torneo ? `<button data-a="seguirTorneo">${p.ganador === null ? 'Empate: repetir duelo' : 'Ver el cuadro'}</button>` : mesa ? `${mesa.invitado ? '' : '<button data-a="gEmpezar">Jugar otra vez</button>'}<button class="ajustes" data-a="inicio">Salir</button>` : sesion ? '<button data-a="revancha">Jugar otra vez</button><button class="ajustes" data-a="inicio">Salir</button>' : '<button data-a="inicio">Jugar otra vez</button>'}</div>`;
    return;
  }
  const yo = p.jugadores[viendo];
  if (p.fase === 'cambio') {
    vistas.clear(); // partida nueva
    efectos.olvidar();
    manos.clear();
    eraMiTurno = false;
    if ((sesion || mesa) && yo.listo) {
      app.innerHTML = '<div class="centro"><h2>Esperando a los demás…</h2></div>';
      return;
    }
    if (!app.querySelector('[data-a="confirmar"]')) efectos.olvidarMano();
    app.innerHTML = `<div class="centro"><h2>${(p.modo ? !variosAqui() : rival() !== null) ? 'Cambia' : yo.nombre + ': cambia'} hasta 2 cartas</h2>
      <p>Toca una carta para cambiarla. Te quedan ${yo.cambios}.</p>
      <p>${FACCIONES[yo.faccion].ventaja}: ${FACCIONES[yo.faccion].explica}</p>
      ${yo.faccion === 'resistencia' && p.jugadores.filter(x => x.faccion === 'resistencia').length === 1 ? `<div class="nivel">${(p.modo ? p.jugadores.map((x, i) => [i, i === viendo ? 'Empiezo yo' : `Empieza ${x.nombre}`]) : [[viendo, 'Empiezo yo'], [1 - viendo, 'Empieza el rival']]).map(([q, t]) => `<button class="${p.inicia === q ? 'marcada' : ''}" data-a="empieza" data-v="${q}">${t}</button>`).join('')}</div>` : ''}
      <p>Elige tu líder:</p>
      <div class="lideres">${lideresDe(yo.faccion).map(n => `<button class="carta con-arte ${yo.lider === n ? 'elegida' : ''}" data-c="lider:${n}" data-a="lider" data-v="${n}">${imagen({ nombre: n })}<span>${n}</span></button>`).join('')}</div>
      <p>${LIDERES[yo.lider].ayuda}</p>
      <div class="pila mazo grande" role="img" aria-label="Mazo: ${yo.mazo.length} cartas">${reverso(yo.faccion)}<b>${yo.mazo.length}</b></div>
      <div class="rejilla">${yo.mano.map(c => carta(c, yo.cambios ? 'cambiar' : '')).join('')}</div>
      <div class="par">${!sesion && !mesa && (p.modo ? !p.jugadores.some(x => !x.ia && x.listo) : contraIA || !p.jugadores[1 - viendo].listo) ? '<button class="volver" data-a="volverBando">← Volver</button>' : ''}<button data-a="confirmar">Listo</button></div></div>`;
    efectos.repartir(viendo, yo);
    return;
  }
  const c = yo.mano.find(x => x.id === elegida);
  const manoAntes = app.querySelector('.mano');
  const [izquierda, arriba] = [manoAntes?.scrollLeft ?? 0, manoAntes?.scrollTop ?? 0];
  const parejas = p.modo === 'equipos';
  if (p.modo && !parejas && (mira === null || mira === viendo)) mira = p.jugadores.findIndex((_, i) => i !== viendo);
  // 'otro' y 'mio' son lados de la mesa (en 1 contra 1 y en 'todos' coinciden con el jugador).
  const mio = miLado(), otro = parejas ? 1 - mio : p.modo ? mira : 1 - viendo;
  // Varias personas y ya no le toca a ninguna: la mano se tapa mientras terminan las IA.
  const tapada = p.modo && variosAqui() && siguientePersona() === null;
  app.innerHTML = `
    <div class="juego" data-tablero="${p.tablero ?? p.jugadores[p.inicia].faccion}">
      ${parejas ? marcadorEquipo(otro) : p.modo ? `<div class="rivales">${pestanas()}${marcador(otro)}</div>` : marcador(otro)}
      <div class="tablero">${lado(otro, [...FILAS].reverse())}<hr>${lado(mio, FILAS)}</div>
      ${parejas ? marcadorEquipo(mio) : marcador(viendo)}
      <div class="zona-mano"><div class="mano">${tapada ? '<p>Cartas tapadas</p>' : yo.mano.map(x => carta(x, 'elegir')).join('') || '<p>Sin cartas</p>'}</div>${pilas(viendo)}</div>
      <div class="aviso ${elegida ? 'detalle' : ''}" role="status">${informe(c)}</div>
      <div class="botones">
        <button class="ajustes" data-a="ajustes" aria-label="Ajustes">${dibujoMenu('ajustes')}</button>
        ${acciones(c)}
        <button class="pasar" data-a="pasar" ${p.turno === viendo && !yo.paso ? '' : 'disabled'}>Pasar</button>
      </div>
    </div>`;
  // La mano se queda donde estaba.
  Object.assign(app.querySelector('.mano'), { scrollLeft: izquierda, scrollTop: arriba });
  for (const el of app.querySelectorAll('.mesa .carta')) {
    if (!vistas.has(el.dataset.c)) el.classList.add('nueva');
    vistas.add(el.dataset.c);
  }
  const propio = p.turno === viendo && (contraIA || sesion || mesa || (p.modo && personasEnJuego() === 1));
  efectos.animar(p, viendo, propio ? 'Empiezas tú' : `Empieza ${!p.modo && (contraIA || sesion) ? nombreRival() : p.jugadores[p.turno].nombre}`, p.marca);
  efectos.desdeElMazo(p, viendo, dibujo);
  efectos.avisos(p);
  efectos.cartaRival(p, viendo, dibujo);
  efectos.avisarTurno(!!(contraIA || sesion || mesa || (p.modo && personasEnJuego() === 1)) && p.turno === viendo && !yo.paso);
  efectos.repartir(viendo, yo);
  avisarCambios();
  turnoIA();
}

function despuesDeJugada(rondasAntes) {
  elegida = null;
  const cerro = p.historial.length > rondasAntes;
  const r = p.historial.at(-1);
  if (cerro) {
    const gano = p.fase === 'fin' ? p.ganador : r.ganador;
    const bien = gano !== null && (mesa ? gano === miLado() : p.modo ? !ladoIA(gano) : gano !== rival());
    // Un momento después, para no tapar el sonido de la carta.
    sonar(gano === null ? 'empate' : p.fase === 'fin' ? (bien ? 'victoria' : 'derrota') : bien ? 'ganaRonda' : 'pierdeRonda', 0.35);
  }
  // Un golpecito por cada premio de carrera, al ritmo en que se voltea.
  if (p.fase === 'fin' && p.ganador === 0 && carrera && !carrera.leyenda && carrera.i >= (progreso()[carrera.faccion] ?? 0))
    premiosDibujados(carrera.faccion, carrera.i).forEach((_, k) => sonar('pagina', 1.4 + k * .45));
  if (p.fase === 'fin') return pintar();
  const quien = cerro && r.ganador !== null ? (!p.modo && rival() !== null ? (r.ganador === rival() ? 'Ronda para ' + nombreRival() : 'Ganaste la ronda') : 'Ronda para ' + (p.modo ? nombreLado(r.ganador) : p.jugadores[r.ganador].nombre)) : 'Ronda empatada';
  const mensaje = cerro ? `<h1>${quien}</h1><p>${p.modo ? marcas(r.puntos) : `${r.puntos[0]} a ${r.puntos[1]}`}</p>${r.notas.map(n => `<p>${n}</p>`).join('')}` : '';
  if (contraIA || sesion || mesa || (p.modo && personasEnJuego() === 1)) { resultado = mensaje || resultado; return pintar(); }
  if (p.modo) {
    const sigue = siguientePersona();
    if (sigue !== null && (cerro || sigue !== viendo)) return relevo(sigue, mensaje);
    if (cerro) resultado = mensaje; // ya solo juegan las IA
    return pintar();
  }
  if (cerro || p.turno !== viendo) relevo(p.turno, mensaje); else pintar();
}

// Sonido de cada botón. Jugar, pasar y usar el líder suenan aparte, según lo que pase.
const SONIDO_BOTON = {
  ajustes: 'abrir', inicio: 'atras', cambiar: 'cambiar', borrar: 'quitar', marcar: 'elegir', azar: 'elegir', lider: 'elegir',
  confirmar: 'listo', nueva: 'listo', faccionRed: 'listo', crearTorneo: 'listo', guardarGrupo: 'listo', duelo: 'listo', invitar: 'listo',
  album: 'pagina', estampa: 'pagina',
  jugar: null, pasar: null, poder: null, seguir: 'ronda', seguirTorneo: null,
};
const DEL_MAZO = ['mazo', 'faccion', 'filtro', 'pestana', 'completo', 'lidermazo', 'quitar', 'poner']; // suenan en mazo.js
function sonarBoton(b) {
  const { a, v } = b.dataset;
  if (DEL_MAZO.includes(a)) return;
  if (b.classList.contains('volver')) return sonar('atras');
  if (a === 'listo' && aviso?.mensaje) return sonar('ronda'); // en un celular, la ronda empieza al ver las cartas
  if (a === 'elegir') return sonar(elegida === v ? 'soltar' : 'elegir');
  const s = a in SONIDO_BOTON ? SONIDO_BOTON[a] : 'toque';
  if (s) sonar(s);
}

app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, v } = b.dataset;
  const antes = p?.historial.length;
  if (tutorial.activo() && !tutorial.permite(a, v)) return;
  sonarBoton(b);
  if (a === 'ajustes') return abrirAjustes();
  if (a === 'cementerio') return verCementerio(Number(v));
  if (accionMazo(a, v)) {
    // Al quitar o devolver se conserva el desplazamiento; al cambiar de vista se vuelve arriba.
    const antes = [...app.querySelectorAll('.armar .rejilla')].map(r => r.scrollTop);
    app.innerHTML = pantallaMazo();
    if (['quitar', 'poner', 'completo', 'lidermazo'].includes(a)) app.querySelectorAll('.rejilla').forEach((r, i) => { r.scrollTop = antes[i] ?? 0; });
    else scrollTo(0, 0);
    return;
  }
  if (a === 'inicio') return inicio();
  if (a === 'continuar') return continuarPartida();
  if (a === 'amigos') return verAmigos();
  if (a === 'salirAmigos') { enAmigos = false; porBorrar = null; return menuOnline(); }
  if (a === 'borrar') {
    if (porBorrar === v) borrar(v);
    porBorrar = porBorrar === v ? null : v;
    return verAmigos();
  }
  if (a === 'invitar') {
    const codigo = nuevoCodigo();
    enRed(o => jugarCon(o, codigo, true));
    return invitar({ para: v, codigo });
  }
  if (a === 'nivel') {
    nivel = v;
    try { localStorage.setItem('nivel', v); } catch {}
    return menuSolo();
  }
  if (a === 'portada') return portada();
  if (a === 'reglas') {
    // Desde el menú se entra al tutorial; las reglas escritas quedan al final de él.
    if (app.querySelector('.tuto-final')) return pantalla('Cómo jugar', REGLAS, 'portada');
    return empezarTutorial();
  }
  if (a === 'rapida') return elegirDificultad();
  if (a === 'solo') return menuSolo();
  if (a === 'carrera') { tutorialDe = null; carrera = null; return introVista() ? pantalla('Modo carrera', menuCarrera(), 'solo') : intro(); }
  if (a === 'intro') return intro();
  if (a === 'seguirIntro') return pantalla('Modo carrera', menuCarrera(), 'solo');
  if (a === 'album') return pantalla('Álbum', album(v), 'carrera');
  if (a === 'estampa') {
    const [tab, nombre] = v.split('|');
    pantalla('Álbum', estampa(tab, nombre), 'carrera');
    const volver = app.querySelector('[data-a="carrera"]'); // volver a la misma página
    if (volver) Object.assign(volver.dataset, { a: 'album', v: tab });
    return;
  }
  if (a === 'carreraVer') {
    const [f, l] = v.split(':');
    tutorialDe = null;
    return !l && !progreso()[f] && !tutorialOfrecido() ? ofrecerTutorial(f) : verMapa(f, !!l);
  }
  if (a === 'omitirTutorial') { marcarTutorial(); return verMapa(v); }
  if (a === 'tutorialCarrera') { empezarTutorial(); tutorialDe = v; return; }
  if (a === 'logros') return pantalla('Logros', pantallaLogros(), 'carrera');
  if (a === 'charlaSig' && charla && charla.k < charla.lineas.length - 1) { charla.k++; return pintarCharla(); }
  if (a === 'charlaSig' || a === 'charlaFin') { const { seguir } = charla; charla = null; return seguir(); }
  if (a === 'marco') { ponerMarco(v); document.body.dataset.marco = v; return pantalla('Modo carrera', menuCarrera(), 'solo'); }
  if (a === 'copiarProgreso') {
    const aviso = app.querySelector('#avisoProgreso');
    return navigator.clipboard?.writeText(exportar()).then(() => { aviso.textContent = 'Código copiado.'; }, () => { aviso.textContent = 'No se pudo copiar: mantén presionado el código.'; });
  }
  if (a === 'importarProgreso') {
    if (!importar(app.querySelector('#progreso').value)) return void (app.querySelector('#avisoProgreso').textContent = 'Ese código no es válido.');
    pantalla('Modo carrera', menuCarrera(), 'solo');
    app.querySelector('#avisoProgreso').textContent = 'Progreso importado.';
    return;
  }
  if (a === 'carreraDuelo') {
    const [f, i, l] = v.split(':'), jugar = () => dueloCarrera(f, Number(i), !!l);
    return dueloDe(Number(i)).jefe ? conversar(f, Number(i), 'antes', jugar) : jugar();
  }
  if (a === 'seguirCarrera') {
    if (p.ganador !== 0) return dueloCarrera(carrera.faccion, carrera.i, carrera.leyenda);
    const { faccion, i, leyenda } = carrera, antes = logrados(), jefe = dueloDe(i).jefe;
    // La vela y el final de ruta solo salen la primera vez que cae cada jefe.
    const primera = i >= (progreso()[faccion] ?? 0);
    const vela = jefe && !leyenda && i < FINAL && primera;
    ganarDuelo(faccion, i, leyenda ? 'leyenda' : 'carrera');
    borrarPartida();
    if (jefe && p.jugadores[0].vidas === 2) anotarSinRasguno();
    const nuevos = logrados().filter(n => !antes.includes(n));
    const completa = !leyenda && i === FINAL && primera;
    const alMapa = () => {
      verMapa(faccion, leyenda);
      if (vela) { efectos.velaRecuperada(TERRITORIO[territorioDe(faccion, i)]); sonar('vela'); }
      if (nuevos.length) app.querySelector('h2').insertAdjacentHTML('afterend', nuevos.map(n => `<p role="status">🏅 Logro: <b>${n}</b></p>`).join(''));
    };
    if (!jefe) return alMapa();
    carrera = p = null;
    return conversar(faccion, i, 'despues', completa ? () => finDeRuta(faccion, alMapa) : alMapa);
  }
  if (a === 'rapidaIA') return elegirBando('ia');
  if (a === 'modos') { personas = 1; return menuModos(); }
  if (a === 'torneo') return configTorneo();
  if (a === 'cupos') { cupos = Number(v); personas = Math.min(personas, cupos); return configTorneo(); }
  if (a === 'nivelTorneo') { nivel = v; return configTorneo(); }
  if (a === 'bandoTorneo') { bandos = []; return bandoTorneo(); }
  if (a === 'bandoAtras') { bandos.pop(); return bandoTorneo(); }
  if (a === 'crearTorneo') return guardarBando(v);
  if (a === 'duelo') return duelo();
  if (a === 'trMenu') return menuTorneoRed(apiTorneo);
  if (a === 'trWifi') return menuTorneoRed(apiTorneo, true);
  if (a === 'tr') return accionTorneo(v);
  if (a === 'seguirTR') return terminarDuelo(p.ganador, contraIA);
  if (a === 'seguirTorneo') {
    if (p.ganador === null) return duelo();
    anotarDuelo(torneo, enJuego[p.ganador]);
    return cuadro();
  }
  if (a === 'local') return menuLocal();
  if (a === 'grupo') {
    [volverGrupo, modoGrupo] = v.split(':');
    gente = volverGrupo === 'local' ? 2 : 1;
    return configGrupo();
  }
  if (a === 'configGrupo') return configGrupo();
  if (a === 'total') { total = Number(v); gente = Math.min(gente, total); return configGrupo(); }
  if (a === 'gente') { gente = Number(v); return configGrupo(); }
  if (a === 'juntos') { juntos = v === 'si'; return configGrupo(); }
  if (a === 'nivelGrupo') { nivel = v; return configGrupo(); }
  if (a === 'bandoGrupo') { bandos = []; return bandoGrupo(); }
  if (a === 'grupoAtras') { bandos.pop(); return bandoGrupo(); }
  if (a === 'guardarGrupo') { bandos.push(v); return bandos.length < gente ? bandoGrupo() : nuevaGrupo(); }
  if (['revive', 'reviveFila', 'noRevivir'].includes(a)) return escogerRevivida(a, v);
  if (a === 'mira') { mira = Number(v); porEscoger = null; return pintar(); }
  if (a === 'dosRapida') return elegirBando('dos');
  if (a === 'torneoLocal') { personas = 2; return configTorneo(); }
  if (a === 'personas') { personas = Number(v); return configTorneo(); }
  if (a === 'multijugador') return menuMultijugador();
  if (a === 'online') return menuOnline();
  if (a === 'nueva') return nueva(v);
  if (a === 'red') return enRed(conectar);
  if (a === 'internet') return enRed(conectarInternet);
  if (a === 'revancha') return elegirFaccion();
  if (a === 'marcar') return marcar(v);
  if (a === 'azar') return marcarAlAzar();
  // Se eligió la facción por error: la partida aún no empieza, se vuelve a escoger.
  if (a === 'volverBando') return carrera ? verMapa(carrera.faccion, carrera.leyenda) : enTorneo() ? volverDuelo() : p.modo ? configGrupo() : torneo ? cuadro() : elegirBando(contraIA ? 'ia' : 'dos', p.jugadores[viendo].faccion);
  if (a === 'otraFaccion') { sesion.retirar(); return elegirFaccion(v); }
  if (a === 'faccionRed') {
    app.innerHTML = `<div class="centro"><h2>Esperando a tu amigo…</h2><div class="par"><button class="volver" data-a="otraFaccion" data-v="${v}">← Volver</button><button class="ajustes" data-a="inicio">Salir</button></div></div>`;
    return sesion.elegir(v, mazoGuardado(v));
  }
  // En red, las jugadas van a la sesión y la pantalla se actualiza cuando vuelve el estado.
  if (a === 'gMenu') return menuGrupoRed(false);
  if (a === 'gWifi') return menuGrupoRed(true);
  if (a === 'gAgregar') return enlazar();
  if (a === 'gModo') { lobby = { wifi: lobby.wifi, modo: v, total: v === 'equipos' ? 4 : 3, jefe: true }; return faccionGrupo(); }
  if (a === 'gUnirse') {
    const codigo = lobby.wifi ? '' : limpiarCodigo(document.getElementById('codigo').value);
    if (!lobby.wifi && codigo.length !== LARGO) return;
    lobby = { wifi: lobby.wifi, codigo, jefe: false };
    return faccionGrupo();
  }
  if (a === 'gFaccion') { lobby.faccion = v; if (lobby.wifi) return abrirMesaWifi(lobby.jefe); return abrirMesa(lobby.jefe ? nuevoCodigo() : lobby.codigo, lobby.jefe); }
  if (a === 'gTotal') { lobby.total = Number(v); return salaEspera(); }
  if (a === 'gEmpezar') return empezarGrupo();
  const hacer = x => (sesion ? sesion.hacer(x) : mesa.invitado ? mesa.enviar(x) : jugarGrupo(viendo, x));
  if ((sesion || mesa) && ['cambiar', 'lider', 'empieza', 'confirmar', 'jugar', 'poder', 'pasar'].includes(a)) {
    if (a === 'cambiar') return hacer({ a, id: v });
    if (a === 'lider') return hacer({ a, nombre: v });
    if (a === 'empieza') return hacer({ a, quien: Number(v) });
    if (a === 'poder') return hacer({ a, jugada: opcionesLider(p, viendo)[v] });
    if (a === 'jugar') {
      const c = p.jugadores[viendo].mano.find(x => x.id === elegida);
      return c && hacer({ a, id: c.id, jugada: opciones(p, viendo, c)[v] });
    }
    return hacer({ a });
  }
  if (a === 'seguir') { resultado = null; ultima = ''; }
  if (a === 'listo') aviso = null;
  if (a === 'lider') elegirLider(p, viendo, v);
  if (a === 'empieza') elegirInicio(p, viendo, Number(v));
  if (a === 'poder') {
    const j = viendo, { poder } = LIDERES[p.jugadores[j].lider];
    const jugada = opcionesLider(p, j)[v];
    if (usarLider(p, j, jugada)) {
      sonar('lider');
      ultima = '';
      // El aviso queda por encima: se lee antes de pasar el celular.
      if (poder === 'culebrero') verMano(jugada.rival);
      return despuesDeJugada(antes);
    }
  }
  if (a === 'cambiar') cambiarCarta(p, viendo, v);
  if (a === 'confirmar') {
    confirmarCambio(p, viendo);
    if (contraIA || (p.modo && personasEnJuego() === 1)) return pintar();
    if (p.modo) return relevo(p.fase === 'juego' ? siguientePersona() : p.jugadores.findIndex(x => !x.ia && !x.listo));
    return relevo(p.fase === 'juego' ? p.turno : 1 - viendo);
  }
  if (a === 'elegir') { elegida = elegida === v ? null : v; porEscoger = null; }
  if (a === 'jugar') {
    const c = p.jugadores[viendo].mano.find(x => x.id === elegida);
    const mesa = enTablero();
    if (c && jugarCarta(p, viendo, c.id, opciones(p, viendo, c)[v])) {
      if (p.historial.length > antes) sonar('carta'); else sonarJugada(c, mesa);
      ultima = '';
      return despuesDeJugada(antes);
    }
  }
  if (a === 'pasar' && pasar(p, viendo)) { sonar('pasar'); ultima = ''; return despuesDeJugada(antes); }
  pintar();
});

// Arrastrar una carta de la mano y soltarla en el tablero.
let arrastre = null, recienArrastrada = false;

// Dónde se puede soltar: cada fila marca sí o no, y qué jugada haría.
function destinos(c) {
  const miTurno = p.turno === viendo && !p.jugadores[viendo].paso;
  const lista = miTurno ? opciones(p, viendo, c) : [];
  const espia = c.habilidad === 'Espía', mio = miLado();
  return [...app.querySelectorAll('.fila')].map(el => {
    const j = Number(el.dataset.j), f = el.dataset.f;
    const jugadas = lista.filter(o => {
      if (o.objetivo) return j === mio && mesaDe(p, j).filas[f].some(x => x.id === o.objetivo);
      // En equipos hay una sola mesa rival: con el Espía salen botones para escoger cuál de los dos.
      if (o.fila) return o.fila === f && (espia ? j !== mio && (!p.modo || p.modo === 'equipos' || o.rival === j) : j === mio);
      if (CLIMAS[c.efecto] && !CLIMAS[c.efecto].includes(f)) return false; // cada clima, en su fila
      // En grupo, soltar en la mesa de un rival lo escoge; en la propia, salen los botones.
      return !p.modo || o.rival === undefined || j === mio || o.rival === j;
    });
    el.classList.add('destino', jugadas.length ? 'si' : 'no');
    el.dataset.senal = jugadas.length ? 'Aquí sí' : miTurno ? 'Aquí no' : 'Espera tu turno';
    return { el, jugadas };
  });
}

function soltarArrastre() {
  if (!arrastre) return;
  arrastre.copia?.remove();
  arrastre.origen.classList.remove('arrastrando');
  for (const { el } of arrastre.filas ?? []) el.classList.remove('destino', 'si', 'no', 'encima');
  arrastre = null;
}

const filaEn = e => arrastre.filas.find(({ el }) => {
  const r = el.getBoundingClientRect();
  return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
});

// Un toque nuevo, donde sea, ya no es el final del arrastre anterior.
addEventListener('pointerdown', () => { recienArrastrada = false; }, true);

app.addEventListener('pointerdown', e => {
  const origen = e.target.closest('.mano .carta.elegida'); // solo se arrastra la carta ya elegida
  if (!origen || arrastre || !e.isPrimary || e.button > 0 || p?.fase !== 'juego') return;
  arrastre = { origen, id: origen.dataset.c, x: e.clientX, y: e.clientY, puntero: e.pointerId };
});

addEventListener('pointermove', e => {
  if (!arrastre || e.pointerId !== arrastre.puntero) return;
  if (!arrastre.copia) {
    if (enPausa()) return soltarArrastre(); // se abrió la carta en grande
    if (Math.hypot(e.clientX - arrastre.x, e.clientY - arrastre.y) <= 10) return;
    const c = p.jugadores[viendo].mano.find(x => x.id === arrastre.id);
    if (!c) return soltarArrastre();
    arrastre.carta = c;
    arrastre.copia = arrastre.origen.cloneNode(true);
    arrastre.copia.removeAttribute('data-a');
    arrastre.copia.removeAttribute('data-c');
    arrastre.copia.classList.add('volando');
    arrastre.copia.classList.remove('elegida');
    // Fija desde aquí, para que no descuadre la pantalla aunque el celular tenga estilos viejos.
    Object.assign(arrastre.copia.style, { position: 'fixed', width: '72px', pointerEvents: 'none' });
    document.body.append(arrastre.copia);
    arrastre.origen.classList.add('arrastrando');
    arrastre.filas = destinos(c);
  }
  arrastre.copia.style.left = `${e.clientX}px`;
  arrastre.copia.style.top = `${e.clientY}px`;
  const encima = filaEn(e);
  for (const d of arrastre.filas) d.el.classList.toggle('encima', d === encima);
});

addEventListener('pointerup', e => {
  if (!arrastre || e.pointerId !== arrastre.puntero) return;
  if (!arrastre.copia) return soltarArrastre(); // fue un toque normal
  recienArrastrada = true;
  const { carta: c, id } = arrastre;
  const fila = filaEn(e);
  let jugadas = fila?.jugadas ?? [];
  // Máscara: si se suelta sobre una carta, se recoge esa.
  const sobre = document.elementFromPoint(e.clientX, e.clientY)?.closest('.mesa [data-c]')?.dataset.c;
  if (jugadas.some(o => o.objetivo === sobre)) jugadas = jugadas.filter(o => o.objetivo === sobre);
  soltarArrastre();
  if (!jugadas.length) { if (fila) sonar('no'); return; }
  const todas = opciones(p, viendo, c).map(o => JSON.stringify(o));
  const cuales = jugadas.map(o => todas.indexOf(JSON.stringify(o)));
  elegida = id;
  porEscoger = { id, cuales, vueltas: [], carta: null };
  pintar();
  // Si hay una sola forma, se juega; si hay varias (médico, máscara), se escoge con los botones.
  if (cuales.length === 1) app.querySelector(`[data-a="jugar"][data-v="${cuales[0]}"]`)?.click();
});

addEventListener('pointercancel', soltarArrastre);
// Mientras se arrastra, el navegador no debe desplazar la pantalla (si no, cancela el arrastre).
addEventListener('touchmove', e => { if (arrastre?.copia) e.preventDefault(); }, { passive: false });
// El toque que termina un arrastre no debe contar como otro toque.
addEventListener('click', e => {
  if (recienArrastrada && e.isTrusted) { recienArrastrada = false; e.stopPropagation(); }
}, true);

function verAmigos() {
  enAmigos = true;
  app.innerHTML = pantallaAmigos(conectado, porBorrar);
}
app.addEventListener('change', e => { if (e.target.id === 'nombre') ponerNombre(e.target.value); });

function quitarInvitacion() { invita?.remove(); invita = null; }

iniciarLobby({
  alCambiar: () => { if (enAmigos && document.activeElement?.id !== 'nombre') verAmigos(); },
  alInvitar({ de, codigo }) {
    if (ocupado || invita) return;
    invita = Object.assign(document.createElement('div'), { className: 'invitacion' });
    const si = Object.assign(document.createElement('button'), { textContent: 'Aceptar', className: 'principal' });
    const no = Object.assign(document.createElement('button'), { textContent: 'Ahora no' });
    si.onclick = () => enRed(o => jugarCon(o, codigo, false));
    no.onclick = () => { invita.hidden = true; setTimeout(quitarInvitacion, 30000); };
    invita.append(`${amigos()[de].nombre} te invita a jugar `, si, no);
    document.body.append(invita);
    sonar('invitacion');
    // Si quien invita desiste, el aviso se quita solo.
    setTimeout(() => { if (!invita?.hidden) quitarInvitacion(); }, 15000);
  },
});
iniciarVista(ficha);
// La ficha en grande se abre en #modal: el tutorial espera a que se cierre.
new MutationObserver(() => {
  const m = document.getElementById('modal');
  if (m.hidden) tutorial.cerroFicha(); else tutorial.abrioFicha();
}).observe(document.getElementById('modal'), { attributes: true, attributeFilter: ['hidden'] });
inicio();
