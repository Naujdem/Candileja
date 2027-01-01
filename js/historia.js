// Modo carrera: diálogos de los jefes y logros.
import { ORDEN, FINAL, progreso, estampas, paginaAlbum } from './carrera.js';

// Cada línea es [quién habla, qué dice]. Habla el líder del territorio; 'Tú' es el jugador.
export const JEFES = {
  mitos: {
    antes: [['El Diablo', 'Así que vienes por la vela. En las noches del Tolima Grande, las velas se apagan solas.'], ['Tú', 'Entonces la volveré a encender.'], ['El Diablo', 'Siéntate. Barajo yo… y no cuentes las cartas.']],
    despues: [['El Diablo', 'Me ganaste en buena ley, y eso que hice trampa.'], ['Tú', 'La vela.'], ['El Diablo', 'Llévatela. De noche me alumbro con otras cosas.']],
  },
  fiesta: {
    antes: [['La Reina del Carnaval', '¿Vienes por la vela? ¡Es la que prende la fiesta!'], ['Tú', 'El país entero está a oscuras.'], ['La Reina del Carnaval', 'Pues gánatela bailando. Que suene la tambora.']],
    despues: [['La Reina del Carnaval', '¡Qué gozadera de partida!'], ['La Reina del Carnaval', 'Toma la vela. Cuando vuelva la luz, hay carnaval y estás invitado.']],
  },
  resistencia: {
    antes: [['La Cacica Gaitana', 'Esta vela la hemos cuidado por generaciones. No se entrega a cualquiera.'], ['Tú', 'No quiero quitarla. Quiero que alumbre otra vez.'], ['La Cacica Gaitana', 'Demuéstralo: aquí nadie baja la guardia.']],
    despues: [['La Cacica Gaitana', 'Peleaste con cabeza y sin rendirte.'], ['La Cacica Gaitana', 'Llévala, y recuerda que la luz se defiende entre todos.']],
  },
  naturaleza: {
    antes: [['La Guardabosques', 'Pisa suave. Aquí hasta el frailejón está escuchando.'], ['Tú', 'Busco la vela de la selva, el llano y el páramo.'], ['La Guardabosques', 'Primero veamos si sabes leer el clima.']],
    despues: [['La Guardabosques', 'El monte te dio paso.'], ['La Guardabosques', 'Cuida la llama: una chispa mal puesta también hace daño.']],
  },
  legado: {
    antes: [['El Cronista', 'He anotado a todos los que vinieron por esta vela.'], ['Tú', '¿Y cuántos se la llevaron?'], ['El Cronista', 'La página está en blanco. Veamos cómo la escribes.']],
    despues: [['El Cronista', 'Hoy sí hay algo que contar.'], ['El Cronista', 'Toma la vela. Queda escrito quién la encendió.']],
  },
  final: {
    antes: [['Tu reflejo', 'Cuatro velas en la mano y todavía dudas.'], ['Tú', '¿Quién eres?'], ['Tu reflejo', 'El que juega igual que tú. Falta ver cuál de los dos juega mejor.']],
    despues: [['Tu reflejo', 'La última vela siempre estuvo en tu propia tierra.'], ['Tú', 'Entonces, a encender el país.']],
  },
};

const rutas = () => ORDEN.map(f => progreso()[f] ?? 0);
const llena = (tab, tengo) => paginaAlbum(tab).every(c => tengo.has(c.nombre));
const sinRasguno = () => { try { return !!localStorage.getItem('sinRasguno'); } catch { return false; } };
export function anotarSinRasguno() { try { localStorage.setItem('sinRasguno', '1'); } catch {} }

export const LOGROS = [
  ['Primera vela', 'Completa el primer territorio', () => rutas().some(n => n >= 5)],
  ['País encendido', 'Termina una ruta', () => rutas().some(n => n > FINAL)],
  ['Las cinco llamas', 'Termina las cinco rutas', () => rutas().every(n => n > FINAL)],
  ['Sin un rasguño', 'Gana a un jefe 2 a 0', sinRasguno],
  ['Coleccionista', 'Llena la página de una facción en el álbum', () => { const t = estampas(); return ORDEN.some(f => llena(f, t)); }],
  ['Álbum completo', 'Consigue todas las estampitas', () => { const t = estampas(); return [...ORDEN, 'comunes'].every(f => llena(f, t)); }],
];
export const logrados = () => LOGROS.filter(([, , cumple]) => cumple()).map(([nombre]) => nombre);

export function pantallaLogros() {
  const tengo = logrados();
  return `<p class="cuenta">${tengo.length} de ${LOGROS.length}<progress class="avance" max="${LOGROS.length}" value="${tengo.length}"></progress></p>` + LOGROS.map(([nombre, como]) =>
    `<div class="logro ${tengo.includes(nombre) ? 'ganado' : ''}"><i>${tengo.includes(nombre) ? '🏅' : '🔒'}</i><span><b>${nombre}</b><small>${como}</small></span></div>`).join('');
}
