// Conexión entre dos celulares sin datos (WebRTC). Los códigos se pasan por QR, sin servidor.
const app = document.getElementById('app');
let pc, canal, camara, anfitrion, avisos;
let registro = [];

// El código se comprime para que el QR sea más fácil de leer.
const pasar = (datos, filtro) => new Response(new Blob([datos]).stream().pipeThrough(filtro)).arrayBuffer();
async function empacar(d) {
  const bytes = await pasar(JSON.stringify({ t: d.type, s: d.sdp }), new CompressionStream('deflate-raw'));
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}
async function desempacar(texto) {
  const bytes = Uint8Array.from(atob(texto.trim()), c => c.charCodeAt(0));
  const { t, s } = JSON.parse(new TextDecoder().decode(await pasar(bytes, new DecompressionStream('deflate-raw'))));
  return { type: t, sdp: s };
}

function vista(html) {
  apagarCamara();
  app.innerHTML = `<div class="centro">${html}<div id="estado" role="status"></div><button id="salir" class="ajustes">${avisos.textoSalir ?? 'Volver al inicio'}</button></div>`;
  document.getElementById('salir').onclick = () => { cerrar(); avisos.alSalir(); };
  pintarEstado();
}

// Lo que se ve abajo sirve para saber por qué falló.
function anotar(texto) { registro.push(texto); pintarEstado(); }
function pintarEstado() {
  const e = document.getElementById('estado');
  if (e) e.innerHTML = registro.length ? `<details ${e.querySelector('details')?.open ? 'open' : ''}><summary>Detalles</summary>${registro.map(x => `<p>${x}</p>`).join('')}</details>` : '';
}

export function cerrar() {
  apagarCamara();
  if (canal) canal.onopen = canal.onclose = canal.onmessage = null;
  if (pc) pc.onconnectionstatechange = pc.oniceconnectionstatechange = pc.onicegatheringstatechange = pc.ondatachannel = pc.onicecandidate = null;
  pc?.close();
  pc = canal = null;
}

// alConectar(canal, soyAnfitrion) al enlazarse; alSalir() si se vuelve al inicio.
export function conectar(opciones) {
  avisos = opciones;
  inicio();
}

// En grupo el enlace hecho se entrega a la mesa, para que el siguiente no lo cierre.
export function entregar() {
  apagarCamara();
  pc.onconnectionstatechange = pc.oniceconnectionstatechange = pc.onicegatheringstatechange = pc.onicecandidate = pc.ondatachannel = null;
  pc = canal = null;
}

function inicio(aviso = '') {
  cerrar();
  // En grupo ya se sabe quién crea y quién se une.
  if (avisos.rol) {
    if (!aviso) return intentar(avisos.rol === 'crear' ? crear : unirse);
    vista(`<h2>Enlace</h2><p><b>${aviso}</b></p><button id="otra">Intentar de nuevo</button>`);
    document.getElementById('otra').onclick = () => inicio();
    return;
  }
  vista(`<h1>Dos celulares</h1>
    <p>Un celular comparte zona WiFi y el otro se conecta a ella. Apaguen los datos en los dos.</p>
    ${aviso ? `<p><b>${aviso}</b></p>` : ''}
    <button id="crear">1. Crear (un celular)</button>
    <button id="unirse">2. Unirme (el otro)</button>`);
  document.getElementById('crear').onclick = () => intentar(crear);
  document.getElementById('unirse').onclick = () => intentar(unirse);
}

const intentar = f => f().catch(e => inicio(`Algo falló: ${e.message}`));

async function preparar() {
  registro = [];
  anotar(`Soy quien ${anfitrion ? 'crea' : 'se une'}. ${navigator.onLine ? 'El celular dice tener red.' : 'El celular dice no tener red.'}`);
  // Con el permiso de cámara dado, el navegador comparte la dirección local y es más fácil enlazarse.
  try { (await navigator.mediaDevices.getUserMedia({ video: true })).getTracks().forEach(t => t.stop()); }
  catch { anotar('Sin permiso de cámara: habrá que copiar y pegar los códigos.'); }
  pc = new RTCPeerConnection({ iceServers: [] });
  let propias = 0;
  pc.onicecandidate = e => {
    if (e.candidate) { propias++; return anotar(`Dirección propia: ${describir(e.candidate.candidate)}`); }
    anotar(propias ? `Direcciones propias: ${propias}` : 'No se encontró ninguna dirección propia. Revisen la zona WiFi.');
  };
  pc.onicegatheringstatechange = () => anotar(`iceGatheringState: ${pc.iceGatheringState}`);
  pc.oniceconnectionstatechange = () => anotar(`iceConnectionState: ${pc.iceConnectionState}`);
  pc.onconnectionstatechange = () => {
    anotar(`connectionState: ${pc.connectionState}`);
    if (pc.connectionState === 'failed') inicio('No se pudieron enlazar.');
  };
}

// "candidate:… udp … 192.168.43.1 5000 typ host" → "192.168.43.1 (IP local, host, udp)"
function describir(candidato) {
  const [, , protocolo, , direccion, , , tipo] = candidato.split(' ');
  const clase = direccion.endsWith('.local') ? 'nombre .local'
    : /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(direccion) ? 'IP local' : 'otra';
  return `${direccion} (${clase}, ${tipo}, ${protocolo.toLowerCase()})`;
}

// Las direcciones que vienen en el código del otro celular.
async function recibir(d) {
  const otras = d.sdp.split(/\r?\n/).filter(x => x.startsWith('a=candidate:'));
  otras.forEach(x => anotar(`Dirección del otro: ${describir(x.slice(2))}`));
  if (!otras.length) anotar('El código del otro no trae direcciones.');
  await pc.setRemoteDescription(d);
}

// Espera a tener todas las direcciones antes de mostrar el código.
function reunir() {
  return new Promise(listo => {
    if (pc.iceGatheringState === 'complete') return listo();
    pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && listo());
    setTimeout(listo, 3000);
  });
}

function usar(c) {
  canal = c;
  canal.onopen = () => {
    apagarCamara();
    pc.onconnectionstatechange = () => {
      anotar(`connectionState: ${pc.connectionState}`);
      if (pc.connectionState === 'failed') cortado();
    };
    canal.onclose = cortado;
    avisos.alConectar(canal, anfitrion, pc);
  };
}

const cortado = () => inicio('Se cortó la conexión. Vuelvan a enlazarse para seguir la partida.');

function mostrarCodigo(titulo, codigo, boton = '') {
  const qr = qrcode(0, 'L');
  qr.addData(codigo);
  qr.make();
  vista(`<h2>${titulo}</h2>
    <img class="qr" alt="Código QR" src="${qr.createDataURL(4, 16)}">
    ${boton}
    <details><summary>Sin cámara</summary><textarea readonly rows="3">${codigo}</textarea></details>`);
}

async function crear() {
  anfitrion = true;
  await preparar();
  usar(pc.createDataChannel('juego'));
  await pc.setLocalDescription(await pc.createOffer());
  await reunir();
  mostrarCodigo('Que el otro escanee este código', await empacar(pc.localDescription),
    '<button id="seguir">Ya lo escaneó: leer su respuesta</button>');
  document.getElementById('seguir').onclick = () => leer('Escanea la respuesta del otro', async texto => {
    const d = await desempacar(texto);
    if (d.type !== 'answer') throw new Error('ese no es el código de respuesta');
    await recibir(d);
    esperar();
  });
}

function esperar() {
  if (canal?.readyState !== 'open') vista('<h2>Enlazando…</h2><button id="cancelar">Cancelar</button>');
  const c = document.getElementById('cancelar');
  if (c) c.onclick = () => inicio();
}

async function unirse() {
  anfitrion = false;
  await preparar();
  pc.ondatachannel = e => usar(e.channel);
  leer('Escanea el código del otro', async texto => {
    const d = await desempacar(texto);
    if (d.type !== 'offer') throw new Error('ese no es el código de quien crea');
    await recibir(d);
    await pc.setLocalDescription(await pc.createAnswer());
    await reunir();
    mostrarCodigo('Que el otro escanee tu respuesta', await empacar(pc.localDescription));
  });
}

function apagarCamara() {
  camara?.getTracks().forEach(t => t.stop());
  camara = null;
}

// Pantalla para leer el código con la cámara (o pegarlo).
async function leer(titulo, alLeer) {
  vista(`<h2>${titulo}</h2><video class="visor" playsinline muted></video>
    <details><summary>Sin cámara</summary><textarea id="pegado" rows="3" placeholder="Pega aquí el código"></textarea><button id="usar">Usar código</button></details>
    <button id="cancelar">Cancelar</button>`);
  let hecho = false;
  const terminar = texto => { hecho = true; apagarCamara(); intentar(() => alLeer(texto)); };
  document.getElementById('cancelar').onclick = () => { hecho = true; inicio(); };
  document.getElementById('usar').onclick = () => terminar(document.getElementById('pegado').value);

  const video = app.querySelector('video');
  try {
    const flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    if (hecho || !video.isConnected) return flujo.getTracks().forEach(t => t.stop());
    camara = flujo;
    video.srcObject = flujo;
    await video.play();
  } catch { video.replaceWith('No se pudo abrir la cámara. Usa "Sin cámara".'); return; }

  const lienzo = document.createElement('canvas');
  const dibujo = lienzo.getContext('2d', { willReadFrequently: true });
  (function mirar() {
    if (hecho || !video.isConnected) return;
    if (video.videoWidth) {
      lienzo.width = video.videoWidth; lienzo.height = video.videoHeight;
      dibujo.drawImage(video, 0, 0);
      const img = dibujo.getImageData(0, 0, lienzo.width, lienzo.height);
      const qr = jsQR(img.data, img.width, img.height);
      if (qr?.data) return terminar(qr.data);
    }
    setTimeout(mirar, 150);
  })();
}

