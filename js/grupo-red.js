// Sala a distancia para 3 o 4: quien crea aplica las reglas y manda el estado; los demás mandan jugadas.
// Cada invitado avisa seguido qué versión tiene; si se atrasó (señal caída), se le reenvía.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export function crearMesa({ codigo, anfitrion, id, datos, cupo = 4, avisos, Socket = WebSocket, cada = 3000, url = SUPABASE_URL, clave = SUPABASE_KEY }) {
  const tema = `realtime:candileja-g-${codigo}`;
  const gente = new Map(); // invitados, en orden de llegada
  let ws, ref = 0, rev = 0, ultimo = null, cerrada = false, vueltas = 0;
  const mandar = (topic, event, payload) => ws?.readyState === 1 && ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: '1' }));
  const emitir = m => mandar(tema, 'broadcast', { type: 'broadcast', event: 'm', payload: { ...m, de: id, jefe: anfitrion } });
  const estado = para => ultimo && emitir({ tipo: 'estado', para, rev, tu: gente.get(para).puesto, ...ultimo });
  const saludar = () => !anfitrion && emitir({ tipo: 'aqui', rev, ...datos() });

  function abrir() {
    if (cerrada || (ws && ws.readyState < 2)) return;
    ws = new Socket(`${url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(clave)}&vsn=1.0.0`);
    ws.onopen = () => mandar(tema, 'phx_join', { config: { broadcast: { self: false }, private: false } });
    ws.onmessage = e => {
      const { topic, event, payload } = JSON.parse(e.data);
      if (topic !== tema) return;
      if (event === 'phx_reply') return saludar();
      if (event === 'broadcast') recibir(payload.payload);
    };
  }

  function recibir(m) {
    if (m.jefe === anfitrion || (m.para && m.para !== id)) return;
    if (!anfitrion) {
      if (m.tipo === 'llena') return avisos.alLlena?.();
      if (m.tipo === 'gente') return avisos.alGente?.(m.nombres);
      if (m.tipo === 'estado' && m.rev > rev) { rev = m.rev; avisos.alEstado(m.estado, m.tu, m.evento); }
      return;
    }
    const sabido = gente.get(m.de);
    if (m.tipo === 'aqui') {
      // Con la partida empezada ya no entra gente nueva.
      if (!sabido && (ultimo || gente.size >= cupo - 1)) return emitir({ tipo: 'llena', para: m.de });
      gente.set(m.de, { id: m.de, nombre: m.nombre, faccion: m.faccion, quitadas: m.quitadas, puesto: sabido?.puesto });
      if (!sabido) avisos.alGente?.([...gente.values()]);
      if (ultimo && m.rev < rev) estado(m.de);
    }
    if (m.tipo === 'accion' && sabido) avisos.alAccion(sabido.puesto, m.accion);
  }

  // Cada invitado recibe el estado con su número de puesto.
  function difundir(p, evento) {
    const { azar, ...copia } = p;
    rev++;
    ultimo = { estado: copia, evento };
    for (const g of gente.keys()) estado(g);
  }

  const reloj = setInterval(() => {
    abrir();
    if (anfitrion && !ultimo) emitir({ tipo: 'gente', nombres: [...gente.values()].map(g => g.nombre) });
    saludar();
    if (++vueltas % 7 === 0) mandar('phoenix', 'heartbeat', {});
  }, cada);
  abrir();

  return {
    invitado: !anfitrion, codigo, gente: () => [...gente.values()], difundir,
    enviar: accion => emitir({ tipo: 'accion', accion }),
    cerrar() { cerrada = true; clearInterval(reloj); ws?.close(); },
  };
}
