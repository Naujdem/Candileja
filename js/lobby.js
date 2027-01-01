// Sala común: avisa quién está conectado y lleva las invitaciones entre amigos.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { perfil, amigos } from './amigos.js';

const TEMA = 'realtime:candileja-lobby';
const vistos = new Map();
let ws, ref = 0, invitacion = null, avisos, reloj;

export const conectado = id => Date.now() - (vistos.get(id) ?? 0) < 12000;
const mandar = (topic, event, payload) => ws?.readyState === 1 && ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: '1' }));
const emitir = m => mandar(TEMA, 'broadcast', { type: 'broadcast', event: 'm', payload: { ...m, de: perfil().id } });

function latir() {
  emitir({ tipo: 'aqui' });
  if (invitacion) emitir({ tipo: 'invita', ...invitacion, nombre: perfil().nombre });
}

function abrir() {
  // Sin amigos no hay a quién avisar ni de quién recibir: no se gasta conexión.
  if (!Object.keys(amigos()).length) {
    ws?.close();
    ws = null;
    return;
  }
  if (!SUPABASE_URL || (ws && ws.readyState < 2)) return;
  ws = new WebSocket(`${SUPABASE_URL.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(SUPABASE_KEY)}&vsn=1.0.0`);
  ws.onopen = () => mandar(TEMA, 'phx_join', { config: { broadcast: { self: false }, private: false } });
  ws.onmessage = e => {
    const { topic, event, payload } = JSON.parse(e.data);
    if (topic !== TEMA) return;
    if (event === 'phx_reply') return latir();
    const m = event === 'broadcast' && payload.payload;
    if (!m || !amigos()[m.de]) return; // solo se atiende a los amigos
    const nuevo = !conectado(m.de);
    vistos.set(m.de, Date.now());
    if (nuevo) avisos.alCambiar();
    if (m.tipo === 'invita' && m.para === perfil().id) avisos.alInvitar(m);
  };
}

// invitacion: { para, codigo }, o null para dejar de invitar.
export function invitar(x) { invitacion = x; latir(); }

export function iniciarLobby(opciones) {
  avisos = opciones;
  abrir();
  let vuelta = 0;
  clearInterval(reloj);
  reloj = setInterval(() => {
    abrir();
    latir();
    // Quien deja de avisar pasa a desconectado en la pantalla.
    for (const id of vistos.keys()) if (!conectado(id)) { vistos.delete(id); avisos.alCambiar(); }
    if (++vuelta % 4 === 0) mandar('phoenix', 'heartbeat', {});
  }, 5000);
}
