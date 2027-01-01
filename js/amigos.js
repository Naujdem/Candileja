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

// Redondel con la inicial; el color sale del nombre para distinguir a cada amigo.
const COLORES = ['#a94a24', '#5b3f8f', '#1f6f5c', '#8a2d52', '#2f5d8a', '#7a5a14'];
const avatar = nombre => `<i class="avatar" aria-hidden="true" style="background:${COLORES[[...nombre].reduce((s, c) => s + c.codePointAt(0), 0) % COLORES.length]}">${seguro([...nombre][0].toUpperCase())}</i>`;
const dato = (n, texto, clase) => `<span class="${clase}"><b>${n}</b>${texto}</span>`;

function tarjetaAmigo(id, a, enLinea, porBorrar) {
  const total = a.ganadas + a.perdidas + a.empates;
  return `<article class="amigo${enLinea ? ' en-linea' : ''}">
    <header>${avatar(a.nombre)}<div><h3>${seguro(a.nombre)}</h3><small>${enLinea ? 'En línea' : 'Desconectado'} · ${total} ${total === 1 ? 'partida' : 'partidas'}</small></div></header>
    <div class="marcas">${dato(a.ganadas, 'Ganadas', 'gana')}${dato(a.perdidas, 'Perdidas', 'pierde')}${dato(a.empates, 'Empates', 'empata')}</div>
    <div class="acciones"><button class="invitar" data-a="invitar" data-v="${id}">Invitar a jugar</button><button class="borrar" data-a="borrar" data-v="${id}">${porBorrar === id ? '¿Seguro?' : 'Borrar'}</button></div>
  </article>`;
}

export function pantallaAmigos(conectado, porBorrar) {
  const yo = perfil().nombre;
  // Primero los conectados.
  const lista = Object.entries(amigos()).sort(([a], [b]) => conectado(b) - conectado(a));
  return `<div class="centro amigos"><h2>Amigos</h2>
    <label class="mi-perfil" for="nombre">${avatar(yo)}<span>Tu nombre<input id="nombre" maxlength="16" value="${seguro(yo)}" autocomplete="off"></span></label>
    ${lista.map(([id, a]) => tarjetaAmigo(id, a, conectado(id), porBorrar)).join('')
      || '<p class="vacio">Juega una partida en dos celulares y tu amigo aparecerá aquí.</p>'}
    ${lista.length ? '<small class="pista">Para invitar, tu amigo debe tener el juego abierto.</small>' : ''}
    <button class="volver" data-a="salirAmigos">← Volver</button></div>`;
}
