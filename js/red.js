// Partida entre dos celulares. Un celular (el anfitrión) aplica las reglas y le manda el estado al otro,
// así los dos ven siempre lo mismo. Sirve igual si el canal es zona WiFi o, más adelante, internet.
import { crearPartida, cambiarCarta, confirmarCambio, jugarCarta, pasar, usarLider, elegirLider, elegirInicio, FILAS } from './motor.js';

const enMesa = p => p.jugadores.reduce((s, x) => s + FILAS.reduce((n, f) => n + x.filas[f].length, 0), 0);

// Aplica una acción del jugador j. Devuelve lo que pasó, o null si no era válida.
export function aplicarAccion(p, j, ac) {
  const evento = { a: ac.a, j, antes: p.historial.length, mesa: enMesa(p) };
  const jug = p.jugadores[j];
  let vale = false;
  if (ac.a === 'cambiar') vale = cambiarCarta(p, j, ac.id);
  if (ac.a === 'lider') vale = elegirLider(p, j, ac.nombre);
  if (ac.a === 'empieza') vale = elegirInicio(p, j, ac.quien);
  if (ac.a === 'confirmar') vale = !jug.listo && confirmarCambio(p, j);
  if (ac.a === 'pasar') vale = pasar(p, j);
  if (ac.a === 'jugar') {
    evento.carta = jug.mano.find(c => c.id === ac.id);
    vale = jugarCarta(p, j, ac.id, ac.jugada);
  }
  if (ac.a === 'poder') {
    evento.carta = { nombre: jug.lider, lider: true };
    vale = usarLider(p, j, ac.jugada);
  }
  return vale ? evento : null;
}

// enviar(mensaje) lo manda al otro celular; alEstado(partida, miNumero, evento) actualiza la pantalla.
// "previa" es la partida que se tenía antes de cortarse la conexión.
export function crearSesion({ anfitrion, enviar, alEstado, previa }) {
  let p = previa?.p ?? null;
  let yo = previa?.yo ?? (anfitrion ? 0 : 1);
  let mio = null, suyo = null;
  let eleccion = null; // facción pedida al anfitrión y aún sin partida
  if (anfitrion && p) p.azar = Math.random; // la copia recibida no trae el azar

  const mandar = evento => {
    const { azar, ...estado } = p;
    enviar({ tipo: 'estado', estado, tu: 1 - yo, evento });
  };
  const publicar = evento => {
    mandar(evento);
    alEstado(p, yo, evento);
  };
  const empezar = () => {
    if (!mio || !suyo || (p && p.fase !== 'fin')) return;
    yo = 0;
    p = crearPartida([mio.faccion, suyo.faccion], Math.random, [mio.quitadas, suyo.quitadas]);
    p.id = Math.random().toString(36).slice(2);
    mio = suyo = null;
    publicar({ a: 'inicio' });
  };
  const actuar = (j, accion) => {
    const evento = p && aplicarAccion(p, j, accion);
    if (evento) publicar(evento);
  };

  return {
    partida: () => ({ p, yo }),
    reanudar() { if (anfitrion && p && p.fase !== 'fin') publicar({ a: 'inicio' }); },
    // Tras un corte a distancia: se repite lo último sin reiniciar la pantalla de nadie.
    reenviar() {
      if (anfitrion && p) mandar({ a: 'sync' });
      if (!anfitrion && eleccion) enviar(eleccion);
    },
    elegir(faccion, quitadas) {
      if (!anfitrion) return enviar(eleccion = { tipo: 'hola', faccion, quitadas });
      mio = { faccion, quitadas };
      empezar();
    },
    // Se arrepiente de la facción antes de que empiece la partida.
    retirar() {
      if (anfitrion) mio = null;
      else { eleccion = null; enviar({ tipo: 'retiro' }); }
    },
    hacer(accion) {
      if (anfitrion) actuar(yo, accion);
      else enviar({ tipo: 'accion', accion });
    },
    recibir(m) {
      if (anfitrion && m.tipo === 'hola' && (!p || p.fase === 'fin')) { suyo = m; empezar(); }
      if (anfitrion && m.tipo === 'retiro') suyo = null;
      if (anfitrion && m.tipo === 'accion') actuar(1 - yo, m.accion);
      if (!anfitrion && m.tipo === 'estado') {
        p = m.estado; yo = m.tu;
        if (p.fase !== 'fin') eleccion = null;
        alEstado(p, yo, m.evento);
      }
    },
  };
}
