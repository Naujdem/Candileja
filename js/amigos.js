// Amigos e historial, guardados en este celular. Se agregan solos al jugar juntos.
const almacen = () => globalThis.localStorage;
const leer = (k, def) => { try { return JSON.parse(almacen().getItem(k)) ?? def; } catch { return def; } };
const guardar = (k, v) => { try { almacen().setItem(k, JSON.stringify(v)); } catch {} };
const limpio = n => String(n ?? '').trim().slice(0, 16) || 'Jugador';

export function perfil() {
  let x = leer('perfil');
  if (!x?.id) guardar('perfil', x = { id: Math.random().toString(36).slice(2, 12), nombre: 'Jugador' });
  return x;
}
export const ponerNombre = n => guardar('perfil', { ...perfil(), nombre: limpio(n) });
export const amigos = () => leer('amigos', {});

export function agregar({ id, nombre }) {
  if (!id || id === perfil().id) return;
  const todos = amigos();
  todos[id] = { ganadas: 0, perdidas: 0, empates: 0, ...todos[id], nombre: limpio(nombre) };
  guardar('amigos', todos);
}

// resultado: 'ganadas', 'perdidas' o 'empates'. Cada partida se cuenta una sola vez.
export function anotar(id, partida, resultado) {
  const todos = amigos(), a = todos[id];
  if (!a || !partida || a.ultima === partida) return;
  a[resultado]++;
  a.ultima = partida;
  guardar('amigos', todos);
}

export function borrar(id) {
  const todos = amigos();
  delete todos[id];
  guardar('amigos', todos);
}

const seguro = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

export function pantallaAmigos(conectado, porBorrar) {
  const filas = Object.entries(amigos()).map(([id, a]) => `
    <h2>${conectado(id) ? '🟢' : '⚪'} ${seguro(a.nombre)}</h2>
    <p>Partidas: ${a.ganadas + a.perdidas + a.empates} · Ganadas: ${a.ganadas} · Perdidas: ${a.perdidas} · Empates: ${a.empates}</p>
    <div class="nivel"><button data-a="invitar" data-v="${id}">Invitar</button><button data-a="borrar" data-v="${id}">${porBorrar === id ? '¿Seguro? Borrar' : 'Borrar'}</button></div>`);
  return `<div class="centro"><h1>Amigos</h1>
    <label for="nombre">Tu nombre</label><input id="nombre" maxlength="16" value="${seguro(perfil().nombre)}">
    ${filas.join('') || '<p>Juega una partida en dos celulares y tu amigo aparecerá aquí.</p>'}
    <button class="ajustes" data-a="inicio">Volver al inicio</button></div>`;
}
