// Sala a distancia: dos celulares que se hablan por el tiempo real de Supabase. No toca la pantalla.
// Se reconecta solo, porque el celular corta la conexión al cambiar de aplicación.

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin 0, O, 1, I ni L, que se confunden
export const LARGO = 5;
export const nuevoCodigo = (azar = Math.random) => Array.from({ length: LARGO }, () => LETRAS[Math.floor(azar() * LETRAS.length)]).join('');
export const limpiarCodigo = texto => [...texto.toUpperCase()].filter(x => LETRAS.includes(x)).join('').slice(0, LARGO);

const AVISO = 4000;     // cada cuánto se avisa "sigo aquí"
const SILENCIO = 12000; // sin noticias en este tiempo, el otro se da por desconectado
const LATIDO = 20000;   // latido que pide Supabase (máximo 25 s)

// avisos: alConectar(canal) la primera vez; alVolver() cuando hay que poner al día al otro;
// alEstado('conectando' | 'sin-servidor' | 'esperando' | 'listo' | 'ausente' | 'salio' | 'llena').
export function crearSala({ url, clave, codigo, anfitrion, id, avisos, Socket = WebSocket, tiempos = {} }) {
  const t = { aviso: AVISO, silencio: SILENCIO, latido: LATIDO, ...tiempos };
  const tema = `realtime:candileja-${codigo}`;
  const direccion = `${url.replace(/\/+$/, '').replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(clave)}&vsn=1.0.0`;
  let ws, dentro = false, cerrada = false, ref = 0, intentos = 0;
  let rival = null, oido = 0, conectado = false, estado = '';
  let reintento, latido, pendiente = false;

  const decir = e => { if (e !== estado) avisos.alEstado(estado = e); };
  const mandar = (topic, event, payload) => ws?.readyState === 1 && ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: '1' }));
  const emitir = (tipo, extra = {}) => dentro && mandar(tema, 'broadcast', {
    type: 'broadcast', event: 'm', payload: { tipo, de: id, anfitrion, ...extra },
  });

  const canal = {
    readyState: 'open',
    onmessage: null,
    send: data => emitir('juego', { para: rival, data }),
  };

  function abrir() {
    clearTimeout(reintento);
    if (cerrada) return;
    soltar();
    dentro = pendiente = false;
    decir('conectando');
    ws = new Socket(direccion);
    ws.onopen = () => mandar(tema, 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } });
    ws.onmessage = e => llega(JSON.parse(e.data));
    ws.onclose = caida;
    latido = setInterval(() => {
      if (pendiente) return caida(); // no contestó el latido anterior
      pendiente = true;
      mandar('phoenix', 'heartbeat', {});
    }, t.latido);
  }

  function soltar() {
    clearInterval(latido);
    if (!ws) return;
    ws.onopen = ws.onmessage = ws.onclose = null;
    ws.close();
    ws = null;
  }

  function caida() {
    soltar();
    dentro = false;
    if (cerrada) return;
    decir(++intentos > 2 ? 'sin-servidor' : 'conectando');
    reintento = setTimeout(abrir, Math.min(1000 * intentos, 5000));
  }

  function llega({ topic, event, payload }) {
    if (topic === 'phoenix') { pendiente = false; return; }
    if (topic !== tema) return;
    if (event === 'phx_error' || event === 'phx_close') return caida();
    if (event === 'phx_reply' && !dentro) {
      if (payload.status !== 'ok') return caida();
      dentro = true;
      intentos = 0;
      decir(conectado ? 'ausente' : 'esperando');
      return saludar();
    }
    if (event === 'broadcast' && payload.event === 'm') recibir(payload.payload);
  }

  // Quien se une llama con "hola"; quien creó contesta con "listo".
  const saludar = () => (anfitrion ? rival && emitir('listo', { para: rival }) : emitir('hola'));

  function recibir(m) {
    if (m.anfitrion === anfitrion) return;
    if (m.para && m.para !== id) return;
    const activo = rival && Date.now() - oido < t.silencio;
    if (anfitrion) {
      if (m.tipo === 'hola') {
        if (activo && m.de !== rival) return emitir('llena', { para: m.de });
        rival = m.de;
        oido = Date.now();
        emitir('listo', { para: rival });
        return enlazado(true);
      }
      if (m.de !== rival) return;
    } else {
      if (m.tipo === 'llena') { if (!conectado) decir('llena'); return; }
      if (m.tipo === 'listo') { rival = m.de; oido = Date.now(); return enlazado(false); }
      if (m.de !== rival) return;
    }
    oido = Date.now();
    if (m.tipo === 'adios') return decir('salio');
    if (estado !== 'listo') { decir('listo'); saludar(); }
    if (m.tipo === 'juego') canal.onmessage?.({ data: m.data });
  }

  function enlazado(ponerAlDia) {
    decir('listo');
    if (!conectado) {
      conectado = true;
      avisos.alConectar(canal);
    }
    // Quien creó manda la partida; quien se unió repite lo que se pudo perder.
    avisos.alVolver(ponerAlDia);
  }

  const reloj = setInterval(() => {
    if (!rival) return anfitrion || saludar();
    emitir('aqui', { para: rival });
    if (estado === 'listo' && Date.now() - oido >= t.silencio) decir('ausente');
  }, t.aviso);

  abrir();

  return {
    // Al volver a la aplicación se revisa la conexión sin esperar.
    despertar() {
      if (cerrada) return;
      if (!ws || ws.readyState > 1) { intentos = 0; return abrir(); }
      saludar();
    },
    cerrar() {
      if (cerrada) return;
      emitir('adios', { para: rival });
      cerrada = true;
      clearInterval(reloj);
      clearTimeout(reintento);
      soltar();
    },
  };
}
