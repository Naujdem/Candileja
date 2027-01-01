// La partida en curso de este celular, para continuarla si el juego se cierra.
const CLAVE = 'partida';

export function guardarPartida(p, extra) {
  const { azar, ...estado } = p;
  try { localStorage.setItem(CLAVE, JSON.stringify({ p: estado, ...extra })); } catch {}
}
export function borrarPartida() {
  try { localStorage.removeItem(CLAVE); } catch {}
}
export function partidaGuardada() {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE));
    if (!g?.p?.jugadores) return null;
    g.p.azar = Math.random;
    return g;
  } catch { return null; }
}
