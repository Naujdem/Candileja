// Sonidos generados con Web Audio: no hay archivos que descargar.
// Cada nota: [inicio, duración, frecuencia, onda, volumen, frecuencia final]. La onda 'ruido' usa la frecuencia como filtro.
export const SONIDOS = {
  carta: [[0, .07, 1400, 'ruido', .5, 500], [.02, .12, 190, 'triangle', .35, 130]],
  heroe: [[0, .14, 392, 'triangle', .3], [.1, .14, 523, 'triangle', .3], [.2, .4, 784, 'triangle', .3]],
  espia: [[0, .16, 330, 'square', .08, 247], [.18, .26, 233, 'square', .08, 175]],
  clima: [[0, .9, 500, 'ruido', .5, 2600], [0, .8, 110, 'sine', .2, 70]],
  sol: [[0, .5, 660, 'sine', .2, 990], [.12, .5, 880, 'sine', .2, 1320]],
  especial: [[0, .1, 523, 'sine', .25], [.08, .1, 659, 'sine', .25], [.16, .25, 880, 'sine', .25]],
  quema: [[0, .6, 3000, 'ruido', .7, 200], [0, .45, 160, 'sawtooth', .18, 45]],
  lider: [[0, .25, 196, 'sawtooth', .12], [0, .25, 294, 'sawtooth', .1], [.28, .5, 392, 'sawtooth', .12]],
  pasar: [[0, .1, 300, 'sine', .3, 220], [.11, .14, 220, 'sine', .3, 160]],
  ganaRonda: [[0, .12, 523, 'triangle', .3], [.12, .12, 659, 'triangle', .3], [.24, .35, 784, 'triangle', .3]],
  pierdeRonda: [[0, .18, 392, 'triangle', .3], [.18, .18, 330, 'triangle', .3], [.36, .4, 262, 'triangle', .3]],
  victoria: [[0, .14, 523, 'triangle', .3], [.14, .14, 523, 'triangle', .3], [.28, .14, 659, 'triangle', .3], [.42, .18, 784, 'triangle', .3], [.62, .6, 1047, 'triangle', .3], [.62, .6, 659, 'sine', .2]],
  derrota: [[0, .3, 330, 'sawtooth', .1], [.32, .3, 294, 'sawtooth', .1], [.64, .8, 220, 'sawtooth', .1, 165]],
  empate: [[0, .16, 330, 'triangle', .25], [.2, .35, 330, 'triangle', .25]],
  turno: [[0, .09, 988, 'sine', .2], [.1, .25, 1319, 'sine', .16]],
  ronda: [[0, .18, 147, 'triangle', .4, 98], [.22, .18, 147, 'triangle', .4, 98], [.44, .3, 294, 'triangle', .25]],
  robar: [[0, .08, 1000, 'ruido', .3, 3000], [.07, .09, 587, 'triangle', .16, 784]],
  campeon: [[0, .12, 523, 'triangle', .3], [.13, .12, 659, 'triangle', .3], [.26, .12, 784, 'triangle', .3], [.39, .3, 1047, 'triangle', .3], [.72, .12, 784, 'triangle', .3], [.86, .8, 1047, 'triangle', .3], [.86, .8, 659, 'sine', .2], [.86, .8, 262, 'sine', .2]],
  vela: [[0, .5, 400, 'ruido', .45, 3200], [.3, .25, 523, 'triangle', .25], [.45, .25, 659, 'triangle', .25], [.6, .25, 784, 'triangle', .25], [.75, .9, 1047, 'triangle', .25], [.75, .9, 523, 'sine', .18]],
  // Menús y avisos: cortos y suaves para que no cansen.
  toque: [[0, .05, 620, 'sine', .14, 520]],
  atras: [[0, .07, 440, 'sine', .14, 300]],
  listo: [[0, .07, 523, 'sine', .18], [.07, .14, 784, 'sine', .18]],
  abrir: [[0, .09, 392, 'sine', .14, 587]],
  elegir: [[0, .05, 880, 'triangle', .14, 990]],
  soltar: [[0, .06, 660, 'triangle', .11, 520]],
  ver: [[0, .16, 700, 'ruido', .22, 2000]],
  pagina: [[0, .14, 2200, 'ruido', .25, 600]],
  cambiar: [[0, .09, 1800, 'ruido', .3, 700], [.1, .09, 900, 'ruido', .3, 1800]],
  poner: [[0, .06, 1200, 'ruido', .25, 500], [.02, .09, 330, 'triangle', .22, 440]],
  quitar: [[0, .06, 900, 'ruido', .25, 400], [.02, .09, 330, 'triangle', .22, 220]],
  no: [[0, .09, 180, 'square', .08], [.12, .12, 150, 'square', .08]],
  llega: [[0, .09, 659, 'sine', .2], [.1, .18, 988, 'sine', .18]],
  caido: [[0, .14, 440, 'triangle', .22, 415], [.17, .26, 294, 'triangle', .22, 262]],
  conectado: [[0, .1, 440, 'sine', .22], [.1, .1, 554, 'sine', .22], [.2, .3, 659, 'sine', .22]],
  invitacion: [[0, .18, 880, 'sine', .25], [.2, .18, 1175, 'sine', .25], [.5, .18, 880, 'sine', .25], [.7, .3, 1175, 'sine', .25]],
};

let activo = true;
try { activo = localStorage.getItem('sonido') !== 'no'; } catch {}
export const haySonido = () => activo;
export function ponerSonido(si) {
  activo = si;
  try { localStorage.setItem('sonido', si ? 'si' : 'no'); } catch {}
}

export function programar(ctx, nombre, desde = 0) {
  for (const [inicio, dura, freq, onda, volumen, final = freq] of SONIDOS[nombre]) {
    const t = ctx.currentTime + desde + inicio;
    const gana = ctx.createGain();
    gana.gain.setValueAtTime(0.0001, t);
    gana.gain.exponentialRampToValueAtTime(volumen, t + 0.01);
    gana.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    gana.connect(ctx.destination);
    let fuente, tono;
    if (onda === 'ruido') {
      const datos = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dura), ctx.sampleRate);
      const canal = datos.getChannelData(0);
      for (let i = 0; i < canal.length; i++) canal[i] = Math.random() * 2 - 1;
      fuente = ctx.createBufferSource();
      fuente.buffer = datos;
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      tono = filtro.frequency;
      fuente.connect(filtro).connect(gana);
    } else {
      fuente = ctx.createOscillator();
      fuente.type = onda;
      tono = fuente.frequency;
      fuente.connect(gana);
    }
    tono.setValueAtTime(freq, t);
    tono.exponentialRampToValueAtTime(final, t + dura);
    fuente.start(t);
    fuente.stop(t + dura);
  }
}

let ctx;
// El navegador solo deja sonar después de un toque.
export function despertar() {
  if (!activo) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') ctx.resume();
  } catch {}
}

export function sonar(nombre, desde = 0) {
  despertar();
  if (activo && ctx) programar(ctx, nombre, desde);
}
