// Pantallas para jugar a distancia con un código.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { crearSala, nuevoCodigo, limpiarCodigo, LARGO } from './sala.js';

const app = document.getElementById('app');
let sala = null, avisos, banda;

const TEXTOS = {
  conectando: 'Conectando…',
  'sin-servidor': 'No se puede llegar al servidor. Revisa tu internet.',
  ausente: 'Sin señal de tu amigo, esperando…',
  salio: 'Tu amigo salió de la partida.',
  llena: 'Esa sala ya tiene dos jugadores.',
};

// Identifica a este celular mientras la pestaña siga abierta.
function miId() {
  const nuevo = Math.random().toString(36).slice(2, 10);
  try {
    const id = sessionStorage.getItem('id') ?? nuevo;
    sessionStorage.setItem('id', id);
    return id;
  } catch { return nuevo; }
}

export function cerrarInternet() {
  sala?.cerrar();
  sala = null;
  banda?.remove();
  banda = null;
}

function vista(html) {
  app.innerHTML = `<div class="centro">${html}<div id="estado" role="status"></div><button id="salir" class="ajustes">Volver al inicio</button></div>`;
  document.getElementById('salir').onclick = () => { cerrarInternet(); avisos.alSalir(); };
}

// alConectar(canal, soyAnfitrion), alVolver() y alSalir().
export function conectarInternet(opciones) {
  avisos = opciones;
  inicio();
}

// Entra directo a una sala, sin escribir el código (invitaciones entre amigos).
export function jugarCon(opciones, codigo, anfitrion) {
  avisos = opciones;
  cerrarInternet();
  entrar(codigo, anfitrion);
}

function inicio() {
  cerrarInternet();
  if (!SUPABASE_URL || !SUPABASE_KEY) return vista('<h1>A distancia</h1><p>Falta configurar Supabase en <b>js/config.js</b>.</p>');
  vista(`<h1>A distancia</h1>
    <p>Los dos necesitan internet. Uno crea la sala y le manda el código al otro.</p>
    <button id="crear">Crear sala</button>
    <label for="codigo">Código de tu amigo</label>
    <input id="codigo" class="codigo" maxlength="${LARGO}" autocomplete="off" autocapitalize="characters" spellcheck="false">
    <button id="unirse">Unirme</button>`);
  const campo = document.getElementById('codigo');
  campo.oninput = () => { campo.value = limpiarCodigo(campo.value); };
  document.getElementById('crear').onclick = () => entrar(nuevoCodigo(), true);
  document.getElementById('unirse').onclick = () => {
    if (campo.value.length === LARGO) entrar(campo.value, false);
    else document.getElementById('estado').textContent = `El código tiene ${LARGO} letras o números.`;
  };
}

function entrar(codigo, anfitrion) {
  let jugando = false;
  if (anfitrion) {
    vista(`<h2>Tu código</h2><p class="codigo">${codigo}</p><p>Mándaselo a tu amigo y deja el juego abierto.</p>
      ${navigator.share ? '<button id="compartir">Compartir código</button>' : ''}`);
    const b = document.getElementById('compartir');
    if (b) b.onclick = () => navigator.share({ text: `Juguemos Candileja. Código: ${codigo}` }).catch(() => {});
  } else vista(`<h2>Buscando la sala ${codigo}…</h2><p>Si no aparece, revisa el código.</p>`);

  sala = crearSala({
    url: SUPABASE_URL, clave: SUPABASE_KEY, codigo, anfitrion, id: miId(),
    avisos: {
      alConectar(canal) {
        jugando = true;
        avisos.alConectar(canal, anfitrion);
      },
      alVolver: () => avisos.alVolver(),
      alEstado(estado) {
        const texto = TEXTOS[estado] ?? '';
        // Antes de empezar se escribe en la pantalla; jugando, en una franja arriba.
        if (!jugando) {
          const e = document.getElementById('estado');
          if (e) e.textContent = texto;
          return;
        }
        banda?.remove();
        banda = null;
        if (!texto) return;
        banda = Object.assign(document.createElement('div'), { className: 'banda', textContent: texto });
        banda.setAttribute('role', 'status');
        document.body.append(banda);
      },
    },
  });
}

document.addEventListener('visibilitychange', () => { if (!document.hidden) sala?.despertar(); });
