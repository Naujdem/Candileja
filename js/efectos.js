// Animaciones de la partida: cartas que salen de la mesa, puntajes que saltan y velas que se apagan.
// Se guarda cómo estaba el tablero antes de repintar y se compara con el nuevo.
const app = document.getElementById('app');
let foto = null, anunciada = 0, puesto = {}; // puesto: ronda y jugador del tablero que se ve

const quien = el => el.closest('.marcador')?.querySelector('.lider')?.getAttribute('aria-label')?.replace(', usado', '')
  ?? el.closest('.jugador')?.querySelector('.lider')?.getAttribute('aria-label') ?? '';
const marcadores = () => [
  ...[...app.querySelectorAll('.fila')].map(f => [`fila ${f.dataset.j} ${f.dataset.f}`, f.querySelector('.marca b')]),
  ...[...app.querySelectorAll('.datos > b')].map(b => [`total ${quien(b)}`, b]),
];
const velas = () => [...app.querySelectorAll('.velas')].map(v => [`velas ${quien(v)}`, v]);
const prendidas = v => v.querySelectorAll('i:not(.apagada)').length;
const claveFila = f => `${f.dataset.j} ${f.dataset.f}`;
const enMesa = raiz => [...raiz.querySelectorAll('.mesa .carta:not(.fantasma)')];
const fuerza = c => Number(c.querySelector('b').textContent);
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let mostrada = null, fogueado = null, pasados = null; // lo que ya se anunció
export function olvidar() { mostrada = fogueado = pasados = null; foto = null; anunciada = -1; eraTurno = false; mazos = null; } // se llama antes de empezar la partida

export function guardar() {
  if (!app.querySelector('.juego')) return; // en otra pantalla se conserva la última foto
  foto = {
    ...puesto,
    puntos: new Map(marcadores().map(([k, b]) => [k, b?.textContent])),
    velas: new Map(velas().map(([k, v]) => [k, prendidas(v)])),
    climas: new Set([...app.querySelectorAll('.fila.clima')].map(claveFila)),
    filas: new Set([...app.querySelectorAll('.fila')].map(claveFila)),
    dobles: new Set([...app.querySelectorAll('.fila[data-doble]')].map(claveFila)),
    fuerzas: new Map(enMesa(app).map(c => [c.dataset.c, fuerza(c)])),
    cartas: [...app.querySelectorAll('.fila .mesa .carta')].map(c => {
      const fila = c.closest('.fila');
      return { id: c.dataset.c, j: fila.dataset.j, f: fila.dataset.f, caja: c.getBoundingClientRect(), copia: c.cloneNode(true) };
    }),
  };
}

// Capa que se pone encima de una carta o una fila y se quita sola.
function capa(donde, clase, texto = '', espera = 0) {
  const el = Object.assign(document.createElement('i'), { className: `fx ${clase}`, textContent: texto });
  el.setAttribute('aria-hidden', 'true');
  el.style.animationDelay = `${espera}ms`;
  donde.append(el);
  setTimeout(() => el.remove(), 1500 + espera);
}

// Habilidades que cambian la fuerza de una fila: Moral, Cuerno, Vínculo y el doble de la Chiva o del líder.
// También muestra cuánto sube o baja cada carta, venga de donde venga (clima, emboscada…).
function habilidades() {
  for (const fila of app.querySelectorAll('.fila')) {
    const clave = claveFila(fila);
    if (!foto.filas.has(clave)) continue; // otra mesa que antes no se veía
    const cartas = enMesa(fila);
    const nuevas = cartas.filter(c => !foto.fuerzas.has(c.dataset.c));
    const llega = h => nuevas.filter(c => c.dataset.h === h);

    for (const c of llega('Moral')) capa(c, 'moral');
    if (llega('Cuerno').length || (fila.hasAttribute('data-doble') && !foto.dobles.has(clave))) capa(fila, 'doble', '×2');

    const nombre = c => c.querySelector('span').textContent;
    for (const n of new Set(llega('Vínculo').map(nombre))) {
      const iguales = cartas.filter(c => nombre(c) === n);
      if (iguales.length > 1) iguales.forEach(c => capa(c, 'vinculo'));
    }

    for (const c of cartas) {
      const cambio = fuerza(c) - (foto.fuerzas.get(c.dataset.c) ?? fuerza(c));
      if (cambio) capa(c, `cambio ${cambio > 0 ? 'mas' : 'menos'}`, cambio > 0 ? `+${cambio}` : `−${-cambio}`);
    }
  }
}

// Habilidades que traen otras cartas: Médico, Reunión y Dinastía. Miran toda la mesa, no solo una fila.
function llamadas() {
  const nuevas = [...app.querySelectorAll('.fila')].filter(f => foto.filas.has(claveFila(f)))
    .flatMap(enMesa).filter(c => !foto.fuerzas.has(c.dataset.c));
  const llega = h => nuevas.filter(c => c.dataset.h === h);
  // Entran una detrás de otra, con un anillo del color de la habilidad.
  const entran = (cartas, tipo) => cartas.forEach((c, i) => {
    const espera = `${200 + i * 110}ms`;
    c.classList.add(tipo);
    c.style.animationDelay = espera;
    capa(c, `anillo-${tipo}`);
    c.lastChild.style.animationDelay = espera;
  });

  const reunidas = llega('Reunión').length > 1 ? llega('Reunión') : [];
  entran(reunidas, 'llamada');

  for (const c of llega('Dinastía')) {
    capa(c, 'corona', '♛');
    entran(nuevas.filter(x => x.querySelector('span').textContent === 'Hijo del Cacique'), 'llamada');
  }

  // El médico solo se marca si de verdad revivió a alguien (llegan al menos dos cartas a la vez).
  const medicos = llega('Médico');
  if (medicos.length && nuevas.length > 1) {
    for (const c of medicos) capa(c, 'medico', '✚');
    entran(nuevas.filter(c => !medicos.includes(c) && !reunidas.includes(c)), 'revive');
  }
}

// Espía, Ñapa, Héroe, Posteridad, Emboscada, Aclimatada, Veranillo y Aparición.
function especiales(ronda, marca) {
  const otraRonda = foto.ronda !== ronda;
  const filas = [...app.querySelectorAll('.fila')];
  for (const fila of filas) {
    const clave = claveFila(fila);
    if (!foto.filas.has(clave)) continue;
    const cartas = enMesa(fila);
    // El Espanto espera a que se vaya el letrero de ronda.
    for (const c of cartas) {
      if (foto.fuerzas.has(c.dataset.c) || c.querySelector('span').textContent !== 'Espanto') continue;
      const espera = otraRonda ? 2000 : 500;
      c.classList.add('surge');
      c.style.animationDelay = `${espera}ms`;
      capa(c, 'sello aparicion', '👻', espera);
    }
    if (otraRonda) continue;
    for (const c of cartas) if (!foto.fuerzas.has(c.dataset.c) && c.dataset.c.endsWith('-s')) c.classList.add('senuelo');
    const clima = fila.classList.contains('clima');
    if (!foto.climas.has(clave) && clima) capa(fila, 'llega-clima');
    if (foto.climas.has(clave) && !clima) capa(fila, 'sol', '☀');
    const masEnfrente = filas.some(o => o.dataset.f === fila.dataset.f && o.dataset.j !== fila.dataset.j && enMesa(o).length > cartas.length);
    for (const c of cartas) {
      const nueva = !foto.fuerzas.has(c.dataset.c), h = c.dataset.h;
      if (nueva && c.classList.contains('heroe')) capa(c, 'heroico', '★');
      if (nueva && h === 'Espía') capa(c, 'sello espia', '👁');
      if (nueva && marca?.napa === c.dataset.c) capa(c, 'sello napa', '🎁', 150);
      if (nueva && h === 'Posteridad' && ronda > 0) capa(c, 'sello posteridad', '⏳');
      if (h === 'Aclimatada' && clima && (nueva || !foto.climas.has(clave))) capa(c, 'sello aclimatada', '🛡', 200);
      if (h === 'Emboscada' && (nueva ? masEnfrente : fuerza(c) - foto.fuerzas.get(c.dataset.c) >= 4)) capa(c, 'sello emboscada', '⚔', 200);
    }
  }
}

// Fogonazo del Candelazo y aviso de quién pasó. Cada uno sale una sola vez.
export function avisos(p) {
  const id = p.marca?.candelazo;
  if (id && id !== fogueado && !sinMovimiento()) {
    const luz = Object.assign(document.createElement('div'), { className: 'candelazo-luz' });
    document.body.append(luz);
    setTimeout(() => luz.remove(), 900);
  }
  fogueado = id ?? null;
  const ahora = p.jugadores.flatMap((x, j) => (x.paso ? [j] : []));
  const nuevos = ahora.filter(j => pasados && !pasados.has(j));
  pasados = new Set(ahora);
  if (!nuevos.length) return;
  const aviso = Object.assign(document.createElement('div'), { className: 'cartel-paso', role: 'status' });
  aviso.textContent = nuevos.map(j => `${p.jugadores[j].nombre} pasó`).join(' · ');
  document.querySelector('.cartel-paso')?.remove();
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), 1500);
}

// La carta que acaba de jugar el rival, en grande por un momento. No tapa los toques.
export function cartaRival(p, viendo, dibujo) {
  const u = p.ultima;
  if (!u || u.id === mostrada) return;
  mostrada = u.id;
  if (u.j === viendo) return;
  const aviso = Object.assign(document.createElement('div'), { className: 'carta-rival', role: 'status' });
  const src = dibujo(u.nombre);
  aviso.innerHTML = `<p></p>${src ? '<img alt="">' : ''}<b></b><span></span>`;
  if (src) aviso.querySelector('img').src = src;
  aviso.querySelector('p').textContent = `Jugó ${p.jugadores[u.j].nombre}`;
  aviso.querySelector('b').textContent = u.fuerza;
  aviso.querySelector('span').textContent = u.nombre;
  document.querySelector('.carta-rival')?.remove();
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), 1600);
}

// Letrero al empezar: quién empieza. En la ronda 1 la vela se enciende; después se apaga.
function anunciar(numero, empieza) {
  const aviso = Object.assign(document.createElement('div'), { className: `cartel-ronda${numero === 1 ? ' inicio' : ''}`, role: 'status' });
  aviso.innerHTML = `<i aria-hidden="true"><b></b></i><h1></h1><p></p>`;
  aviso.querySelector('h1').textContent = numero === 1 ? empieza : `Ronda ${numero}`;
  aviso.querySelector('p').textContent = numero === 1 ? 'Ronda 1' : empieza;
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), 2200);
}

// Destello al usar un líder: su dibujo, quién lo usó y qué hace. No tapa los toques.
let usados = null; // puestos cuyo líder ya estaba gastado
export function destelloLider(p, texto) {
  // Un líder anulado también cuenta como usado, pero ese no lo usó nadie.
  const ahora = p.fase === 'cambio' ? [] : p.jugadores.flatMap((x, j) => (x.liderUsado && !x.anulado ? [j] : []));
  const nuevo = p.fase === 'cambio' ? undefined : ahora.find(j => usados && !usados.has(j));
  usados = new Set(ahora);
  if (nuevo === undefined) return;
  const aviso = Object.assign(document.createElement('div'), { className: 'destello-lider', role: 'status' });
  const { titulo, nombre, ayuda, dibujo } = texto(nuevo);
  aviso.innerHTML = `${dibujo ? '<img alt="">' : ''}<p></p><h1></h1><small></small>`;
  if (dibujo) aviso.querySelector('img').src = dibujo;
  aviso.querySelector('p').textContent = titulo;
  aviso.querySelector('h1').textContent = nombre;
  aviso.querySelector('small').textContent = ayuda;
  document.querySelector('.destello-lider')?.remove();
  document.body.append(aviso);
  navigator.vibrate?.(60);
  setTimeout(() => aviso.remove(), 2600);
}

// Letrero corto y vibración cuando vuelve a tocarte. El de la ronda ya dice quién empieza.
let eraTurno = false;
export function avisarTurno(mio) {
  if (mio && !eraTurno && !document.querySelector('.cartel-ronda')) {
    const aviso = Object.assign(document.createElement('div'), { className: 'cartel-turno', role: 'status', textContent: 'Tu turno' });
    document.body.append(aviso);
    setTimeout(() => aviso.remove(), 1300);
    navigator.vibrate?.(80);
  }
  eraTurno = mio;
}

export function animar(p, viendo, empieza, marca) {
  const ronda = p.historial.length;
  puesto = { ronda, viendo };
  if (ronda > anunciada) anunciar(ronda + 1, empieza);
  anunciada = ronda; // una partida nueva vuelve a 0
  if (!foto) return;
  for (const [k, b] of marcadores()) {
    if (b && foto.puntos.has(k) && foto.puntos.get(k) !== b.textContent) b.classList.add('salta');
  }
  for (const [k, v] of velas()) {
    [...v.children].slice(prendidas(v), foto.velas.get(k) ?? 0).forEach(i => i.classList.add('apagandose'));
  }
  if (foto.ronda === ronda && !sinMovimiento()) {
    habilidades();
    llamadas();
  }
  if (!sinMovimiento()) especiales(ronda, marca);
  // Si cambió quien mira, las filas cambian de sitio y la copia saldría en otro lado.
  if (foto.viendo === viendo && !sinMovimiento()) {
    const barrida = foto.ronda !== ronda;
    for (const { id, j, f, caja, copia } of foto.cartas) {
      const fila = app.querySelector(`.fila[data-j="${j}"][data-f="${f}"]`);
      if (!fila || fila.querySelector(`[data-c="${id}"]`)) continue;
      const enMano = app.querySelector(`.mano [data-c="${id}"]`);
      copia.removeAttribute('data-a');
      copia.removeAttribute('data-c');
      copia.classList.remove('nueva', 'elegida');
      const dueno = p.jugadores.findIndex(x => x.descarte.some(c => c.id === id));
      // La pila propia es el cementerio; del rival, que no se ve, van hacia su mazo.
      const pila = dueno < 0 || marca?.mascara === id ? null
        : app.querySelector(dueno === viendo ? '.pila.cementerio' : `.mazo-mini[data-mazo="${dueno}"]`);
      copia.classList.add('fantasma', marca?.mascara === id ? 'enmascarada' : pila ? (barrida ? 'entierra' : 'arde') : barrida || enMano ? 'sale' : 'quemada');
      // La recogida baja hasta tu mano; la del rival sube hacia la suya.
      const mano = app.querySelector('.mano')?.getBoundingClientRect();
      const destino = pila?.getBoundingClientRect() ?? (enMano && visible(enMano)) ?? (j === String(viendo) ? mano : null);
      copia.style.setProperty('--dx', `${destino ? destino.left + destino.width / 2 - caja.left - caja.width / 2 : 0}px`);
      copia.style.setProperty('--dy', `${destino ? destino.top + destino.height / 2 - caja.top - caja.height / 2 : -caja.top - caja.height}px`);
      Object.assign(copia.style, { left: `${caja.left}px`, top: `${caja.top}px`, width: `${caja.width}px`, height: `${caja.height}px` });
      copia.style.margin = '0';
      const espera = pila && barrida ? trasElLetrero() : 0; // si hay letrero de ronda, esperan a que se vaya
      copia.style.animationDelay = `${espera}ms`;
      fila.querySelector('.mesa').append(copia);
      setTimeout(() => copia.remove(), espera + (pila ? 1100 : 800));
    }
  }
  foto = null;
}

// Cuánto falta para que se quiten los letreros que tapan la mesa.
const trasElLetrero = () => (document.querySelector('.destello-lider') ? 2400 : document.querySelector('.cartel-ronda') ? 1900 : 0);

// Cartas que salen del mazo sin pasar por tu mano: Reunión, el clima del Diablo y lo que roba el rival.
let vuelta = 0; // cuántas rondas iban la última vez
let mazos = null; // qué había en cada mazo y cementerio la última vez que se vio la mesa
export function desdeElMazo(p, viendo, dibujo) {
  const antes = mazos;
  const nuevaRonda = p.historial.length !== vuelta;
  vuelta = p.historial.length;
  const ids = cartas => new Set(cartas.map(c => c.id));
  mazos = p.jugadores.map(x => ({ mazo: ids(x.mazo), descarte: ids(x.descarte) }));
  if (!antes || antes.length !== mazos.length || sinMovimiento()) return;
  const base = trasElLetrero();
  const nota = nuevaRonda && p.historial.length === 2 ? p.historial[1].notas.find(n => n.startsWith('Retoño: vuelven ')) : null;
  const retonos = nota ? nota.slice('Retoño: vuelven '.length, -1).split(' y ') : [];
  p.jugadores.forEach((x, j) => {
    const pila = app.querySelector(`[data-mazo="${j}"]`);
    const reverso = pila?.querySelector('.reverso');
    if (!reverso) return; // en grupo, ese rival no está a la vista
    const desde = reverso.getBoundingClientRect();
    const salio = c => antes[j].mazo.has(c.id);
    const lider = pila.closest('.marcador, .jugador')?.querySelector('.lider');

    // Boca arriba hasta su fila: del mazo (Reunión) o del cementerio (Médico; el del rival no se ve y sale de su líder).
    const aLaMesa = (cuales, origen, inicio) => enMesa(app).filter(cuales).forEach((el, i) => {
      const espera = base + inicio + i * 260;
      const caja = Object.assign(document.createElement('div'), { className: 'mesa' });
      const copia = el.cloneNode(true);
      copia.querySelectorAll('.fx').forEach(f => f.remove());
      copia.removeAttribute('data-c');
      copia.classList.remove('nueva', 'llamada', 'revive');
      copia.style.cssText = '';
      caja.append(copia);
      volar(caja, origen, el.getBoundingClientRect(), espera, 650);
      el.classList.remove('nueva', 'llamada', 'revive');
      el.style.animation = `aparece .1s ${espera + 620}ms backwards`;
    });
    const retono = el => x.faccion === 'naturaleza' && retonos.includes(el.querySelector('span').textContent) && Number(el.closest('.fila').dataset.j) === (p.lados ? x.lado : j);
    aLaMesa(el => antes[j].mazo.has(el.dataset.c), desde, 250);
    const cementerio = j === viendo ? app.querySelector('.pila.cementerio') : lider;
    if (cementerio) {
      aLaMesa(el => antes[j].descarte.has(el.dataset.c) && !retono(el), cementerio.getBoundingClientRect(), 450);
      aLaMesa(retono, cementerio.getBoundingClientRect(), 1200); // después de que la mesa se limpia
    }

    // Del mazo al descarte sin tocar la mesa (un líder que juega un clima): se muestra en grande.
    x.descarte.filter(salio).forEach(c => {
      const grande = document.createElement('div');
      grande.innerHTML = '<img alt=""><b></b>';
      grande.querySelector('img').src = dibujo(c.nombre);
      grande.querySelector('b').textContent = c.nombre;
      const ancho = Math.min(innerWidth * .42, innerHeight * .34);
      volar(grande, desde, { left: (innerWidth - ancho) / 2, top: (innerHeight - ancho * 1.25) / 2, width: ancho, height: ancho * 1.25 }, base, 1700, 'grande');
    });

    // El rival roba: los reversos van hasta su líder.
    if (j === viendo) return;
    if (lider) x.mano.filter(salio).forEach((_, i) => volar(reverso.cloneNode(true), desde, lider.getBoundingClientRect(), base + i * 250, 650));
  });
}

// Reparto y robo: las cartas nuevas vuelan desde el mazo, una tras otra.
const manos = new Map(); // por jugador: dónde estaba cada carta de la mano, y qué había en el mazo y el cementerio
export function olvidarMano() { manos.clear(); }

// Copia que cruza la pantalla de un sitio a otro y se quita sola. Va en el body para que la mano no la recorte.
function volar(el, desde, hasta, espera, dura = 420, tipo = '') {
  el.classList.add('vuelo', ...(tipo ? [tipo] : []));
  el.style.animationDuration = `${dura}ms`;
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { left: `${hasta.left}px`, top: `${hasta.top}px`, width: `${hasta.width}px`, height: `${hasta.height}px`, animationDelay: `${espera}ms` });
  el.style.setProperty('--dx', `${desde.left + desde.width / 2 - hasta.left - hasta.width / 2}px`);
  el.style.setProperty('--dy', `${desde.top + desde.height / 2 - hasta.top - hasta.height / 2}px`);
  el.style.setProperty('--escala', desde.width / hasta.width);
  document.body.append(el);
  setTimeout(() => el.remove(), dura + 80 + espera);
}

// Las cartas fuera de la vista (la mano se desliza) llegan hasta el borde de la mano.
function visible(carta) {
  const caja = carta.getBoundingClientRect(), mano = carta.closest('.mano')?.getBoundingClientRect();
  if (!mano) return caja;
  const left = Math.max(mano.left, Math.min(caja.left, mano.right - caja.width));
  return { left, top: caja.top, width: caja.width, height: caja.height };
}

export function repartir(viendo, jugador) {
  const cartas = [...app.querySelectorAll('.mano .carta, .rejilla .carta')];
  if (!cartas.length) return; // mano tapada
  const antes = manos.get(viendo);
  const mazo = app.querySelector('.pila.mazo');
  const cajaMazo = mazo?.getBoundingClientRect();
  const dorso = () => mazo.querySelector('.reverso').cloneNode(true);
  const quieto = sinMovimiento() || !mazo;
  let k = 0;
  const base = trasElLetrero();
  // Las que se devolvieron al mazo (cambio del principio) vuelven volando.
  if (antes && !quieto) {
    for (const [id, caja] of antes.cajas) {
      if (jugador.mazo.some(c => c.id === id)) volar(dorso(), caja, cajaMazo, 0);
    }
  }
  for (const c of cartas) {
    const id = c.dataset.c;
    if (antes?.cajas.has(id)) continue;
    if (antes && !antes.mazo.has(id)) {
      const cementerio = app.querySelector('.pila.cementerio');
      // La Abuela: boca arriba desde el cementerio.
      if (antes.descarte.has(id) && cementerio && !sinMovimiento()) {
        const espera = trasElLetrero();
        const caja = Object.assign(document.createElement('div'), { className: 'mesa de-mano' });
        const copia = c.cloneNode(true);
        copia.removeAttribute('data-c');
        copia.removeAttribute('data-a');
        copia.classList.remove('elegida');
        caja.append(copia);
        volar(caja, cementerio.getBoundingClientRect(), visible(c), espera, 750);
        c.style.animationDelay = `${espera + 700}ms`;
        c.classList.add('repartida');
      } else {
        // Viene de la mesa (Máscara): aparece cuando llega la copia que baja.
        c.style.animationDelay = '650ms';
        c.classList.add('robada');
      }
      continue;
    }
    if (quieto) continue;
    const espera = base + k++ * 110;
    volar(dorso(), cajaMazo, visible(c), espera);
    c.style.animationDelay = `${espera + 380}ms`;
    c.classList.add('repartida');
  }
  manos.set(viendo, {
    cajas: new Map(cartas.map(c => [c.dataset.c, visible(c)])),
    mazo: new Set(jugador.mazo.map(c => c.id)),
    descarte: new Set(jugador.descarte.map(c => c.id)),
  });
}

// Modo carrera: la vela del territorio se enciende en grande. No tapa los toques.
export function velaRecuperada(territorio) {
  const el = Object.assign(document.createElement('div'), { className: 'cartel-ronda inicio vela-ganada' });
  el.setAttribute('role', 'status');
  const chispas = Array.from({ length: 14 }, (_, k) => `<s style="--a:${k * 360 / 14}deg;--d:${70 + (k % 3) * 28}px"></s>`).join('');
  el.innerHTML = `<i>${chispas}</i><h1>¡Vela recuperada!</h1><p>${territorio}</p>`;
  document.body.append(el);
  setTimeout(() => el.remove(), 3200);
}
