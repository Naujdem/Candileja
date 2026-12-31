// Torneo a distancia o cerca (zona WiFi): quien crea lleva el cuadro; cada persona juega su duelo en su celular.
import { sonar } from './sonido.js';
import { crearMesa } from './grupo-red.js';
import { crearTorneo, anotarCruce, miCruce, nombreRonda, CUPOS } from './torneo.js';
import { crearMesaWifi } from './grupo-wifi.js';
import { perfil } from './amigos.js';
import { nuevoCodigo, limpiarCodigo, LARGO } from './sala.js';
import { FACCIONES } from './cartas.js';

const app = document.getElementById('app');
const limpio = n => String(n).replace(/[<>&"]/g, '');
let ui, m = null, jefe, cupo = 4, faccion, codigo, t, yo, nombres, viendo, duelo, intento, pendiente, seguro, reloj;
let cerca = false, duelista = null; // duelista: mi duelo contra otra persona por WiFi

export const enTorneo = () => !!m;
export function salirTorneo() { clearInterval(reloj); m?.cerrar(); m = duelista = null; }
export const torneoEnCurso = () => !!m && !!t;
export const refrescarTorneo = () => (t ? cuadro() : sala());

export function menuTorneoRed(opciones, wifi = false) {
  cerca = wifi;
  ui = opciones;
  salirTorneo();
  app.innerHTML = `<div class="centro menu"><h2>${cerca ? 'Torneo cerca' : 'Torneo a distancia'}</h2><div class="nivel">${CUPOS.map(n => `<button class="${n === cupo ? 'marcada' : ''}" data-a="tr" data-v="cupo:${n}">${n}</button>`).join('')}</div>
    <button data-a="tr" data-v="crear">Crear torneo</button>${cerca ? '<p>Sin internet: quien crea comparte su zona WiFi y los demás se conectan a ella.</p>' : `<label for="codigo">Código de tu amigo</label>
    <input id="codigo" class="codigo" maxlength="${LARGO}" autocomplete="off" autocapitalize="characters">`}
    <button class="principal" data-a="tr" data-v="unirse">Unirme</button><button class="volver" data-a="online">← Volver</button></div>`;
}

function sala() {
  viendo = 'sala';
  const lista = jefe ? ['Tú', ...m.gente().map(g => g.nombre)] : nombres;
  app.innerHTML = `<div class="centro"><h2>Sala del torneo</h2>${cerca ? '' : `<p class="codigo">${codigo}</p>`}
    <p>${jefe ? `Conectados (${lista.length} de ${cupo}): ${lista.map(limpio).join(', ')}. Los cupos vacíos los juega la IA.` : lista ? `Ya estás en la sala. Espera a que empiece.` : 'Buscando la sala…'}</p>
    ${jefe && cerca && lista.length < cupo ? '<button data-a="gAgregar">Agregar un celular</button>' : ''}
    ${jefe ? '<button class="principal" data-a="tr" data-v="empezar">Empezar</button>' : ''}<button class="ajustes" data-a="inicio">Salir</button></div>`;
}

function abrir() {
  t = null; yo = 0; nombres = null; pendiente = null; intento = {}; anunciado = false;
  m = (cerca ? crearMesaWifi : crearMesa)({
    codigo: `T${codigo}`, anfitrion: jefe, id: perfil().id, cupo: jefe ? cupo : 8,
    datos: () => ({ nombre: perfil().nombre, faccion }),
    avisos: {
      alGente: n => { if (!jefe) nombres = n; if (viendo === 'sala') sala(); },
      alLlena: () => { app.innerHTML = '<div class="centro"><p></p><button data-a="inicio">Salir</button></div>';
        app.querySelector('p').textContent = 'La sala está llena o el torneo ya empezó.'; },
      alAccion: (puesto, a) => {
        if (!a.duelo) return resolver(a.ronda, a.cruce, a.lado, puesto);
        if (a.para === 0) recibir(a.duelo, a.x); else m.a(a.para, { k: a.duelo, x: a.x });
      },
      alDuelo: d => recibir(d.k, d.x),
      alCorte: n => ui.corte(n),
      alEstado: (estado, tu) => { t = estado.t; yo = tu; if (viendo !== 'duelo' && !ui.enlazando()) cuadro(); },
    },
  });
  // Si la señal se cae, el resultado se repite hasta que aparezca en el cuadro.
  reloj = setInterval(() => {
    if (pendiente && t?.rondas[pendiente.ronda]?.[pendiente.cruce].ganador) pendiente = null;
    if (pendiente) m.enviar(pendiente);
  }, 4000);
  sala();
  if (cerca) ui.cerca(m, jefe);
}

function empezar() {
  const invitados = m.gente().slice(0, cupo - 1);
  if (!invitados.length) return;
  invitados.forEach((g, i) => { g.puesto = i + 1; });
  const gente = [{ nombre: perfil().nombre, faccion }, ...invitados];
  t = crearTorneo(cupo, gente.map(g => g.faccion));
  const usados = new Set();
  for (const x of t.rondas[0].flatMap(c => [c.a, c.b]).filter(x => x.humano)) {
    x.puesto = Number(x.nombre.split(' ')[1]) - 1;
    let n = limpio(gente[x.puesto].nombre);
    while (usados.has(n)) n += ' 2';
    usados.add(n);
    x.nombre = n;
  }
  difundir();
}

function difundir() {
  m.difundir({ t }, { a: 'cuadro' });
  if (viendo !== 'duelo') cuadro();
}

// Solo en quien creó. Una persona solo puede anotar su propio duelo.
function resolver(ronda, i, lado, puesto) {
  const c = t?.rondas[ronda]?.[i];
  if (!c || c.ganador || ronda !== t.rondas.length - 1) return;
  if (puesto !== 0 && c.a.puesto !== puesto && c.b.puesto !== puesto) return;
  anotarCruce(t, i, lado);
  difundir();
}

const mio = () => {
  const cruces = t.rondas.at(-1);
  const i = cruces.findIndex(c => !c.ganador && (c.a.puesto === yo || c.b.puesto === yo));
  return i < 0 ? null : { ronda: t.rondas.length - 1, i, c: cruces[i] };
};

let anunciado = false; // el final del torneo suena una sola vez
export function cuadro() {
  viendo = 'cuadro';
  if (t.campeon && !anunciado) {
    anunciado = true;
    sonar(t.campeon.puesto === yo ? 'campeon' : 'derrota');
  }
  const nombre = (c, x) => `<span class="${c.ganador?.nombre === x.nombre ? 'pasa' : c.ganador ? 'cae' : ''}">${x.nombre} <small>${FACCIONES[x.faccion].nombre}</small></span>`;
  const rondas = t.rondas.map(r => `<h3>${nombreRonda(r.length)}</h3>${r.map(c => `<div class="cruce">${nombre(c, c.a)}<em>vs</em>${nombre(c, c.b)}</div>`).join('')}`).join('');
  const d = mio(), esperando = d && pendiente?.ronda === d.ronda;
  // Si alguien se fue, quien creó puede hacer avanzar a un jugador (dos toques).
  const forzar = !jefe ? '' : t.rondas.at(-1).map((c, i) => (c.ganador || c === d?.c ? '' : [c.a, c.b].map((x, l) =>
    `<button class="ajustes" data-a="tr" data-v="forzar:${i}:${l}">${seguro === `${i}:${l}` ? '¿Seguro? ' : ''}Avanza ${x.nombre}</button>`).join(''))).join('');
  app.innerHTML = `<div class="centro menu"><h2>Torneo · ${cerca ? 'cerca' : codigo}</h2>${t.campeon ? `<h1>Gana el torneo: ${t.campeon.nombre}</h1>` : ''}${rondas}
    ${esperando ? '<p>Anotando tu resultado…</p>' : d ? `<button class="principal" data-a="tr" data-v="jugar">Jugar<small>${d.c.a.nombre} contra ${d.c.b.nombre}</small></button>` : t.campeon ? '' : '<p>Esperando los demás duelos…</p>'}
    ${forzar}<button class="ajustes" data-a="inicio">Salir del torneo</button></div>`;
}

function jugar() {
  const d = mio();
  if (!d) return cuadro();
  const { ronda, i, c } = d, soyA = c.a.puesto === yo, rival = soyA ? c.b : c.a;
  duelo = { ronda, i, lado: soyA ? 0 : 1, faccion, rival };
  viendo = 'duelo';
  if (!rival.humano) return ui.contraIA(faccion, soyA ? [c.a, c.b] : [c.b, c.a]);
  const k = `${ronda}-${i}`;
  if (!cerca) return ui.enRed(`${codigo}-${k}-${intento[k] ?? 0}`, soyA, faccion);
  const clave = `${k}-${intento[k] ?? 0}`;
  const canal = { readyState: 'open', onmessage: null, close() {}, send: s => enviarDuelo({ tipo: 'msg', s }) };
  duelista = { clave, puesto: rival.puesto, soyA, canal, ops: null };
  app.innerHTML = '<div class="centro"><p>Esperando a que tu rival toque Jugar…</p><button class="ajustes" data-a="tr" data-v="esperar">Ver el cuadro</button></div>';
  enviarDuelo({ tipo: 'hola' });
}

function enviarDuelo(x) {
  const { clave, puesto } = duelista;
  if (!jefe) m.enviar({ duelo: clave, para: puesto, x });
  else m.a(puesto, { k: clave, x });
}

// Los dos tienen que haber tocado Jugar antes de abrir la partida.
function recibir(clave, x) {
  const d = duelista;
  if (d?.clave !== clave) return;
  if (x.tipo === 'msg') return d.canal.onmessage?.({ data: x.s });
  if (x.tipo === 'sync') return d.ops?.alVolver();
  if (d.ops) return;
  if (x.tipo === 'hola') enviarDuelo({ tipo: 'eco' });
  ui.enCanal(faccion, ops => { d.ops = ops; ops.alConectar(d.canal, d.soyA); });
}

// Se volvió a enlazar este celular: los dos se ponen al día.
export function reenlazado() {
  if (!duelista?.ops) return;
  enviarDuelo({ tipo: 'sync' });
  duelista.ops.alVolver();
}

// Al terminar la partida. ganador: 0 = yo en este duelo, contra la IA; en red, 0 = el "a" del cruce.
export function terminarDuelo(ganador, contraIA) {
  const { ronda, i, lado } = duelo;
  ui.cerrarDuelo();
  duelista = null;
  if (ganador === null) {
    intento[`${ronda}-${i}`] = (intento[`${ronda}-${i}`] ?? 0) + 1;
    return jugar();
  }
  const quien = contraIA ? (ganador === 0 ? lado : 1 - lado) : ganador;
  viendo = 'cuadro';
  if (jefe) resolver(ronda, i, quien, 0);
  else m.enviar(pendiente = { ronda, cruce: i, lado: quien });
  cuadro();
}

export const volverDuelo = () => { ui.cerrarDuelo(); duelista = null; cuadro(); };

export function accionTorneo(v) {
  const [a, x, y] = v.split(':');
  if (a === 'cupo') { cupo = Number(x); return menuTorneoRed(ui, cerca); }
  if (a === 'crear' || a === 'unirse') {
    jefe = a === 'crear';
    codigo = cerca ? '' : jefe ? nuevoCodigo() : limpiarCodigo(document.getElementById('codigo').value);
    if (cerca || codigo.length === LARGO) ui.pedirFaccion();
    return;
  }
  if (a === 'faccion') { faccion = x; return abrir(); }
  if (a === 'empezar') return empezar();
  if (a === 'jugar') return jugar();
  if (a === 'esperar') { duelista = null; return cuadro(); }
  if (a === 'forzar') {
    if (seguro !== `${x}:${y}`) { seguro = `${x}:${y}`; return cuadro(); }
    seguro = null;
    return resolver(t.rondas.length - 1, Number(x), Number(y), 0);
  }
}
