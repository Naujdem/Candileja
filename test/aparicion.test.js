import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio, jugarCarta, pasar, puntos, opciones } from '../js/motor.js';
import { catalogo, contarMazo, crearMazo, copiasEnMazo, lideresDe } from '../js/cartas.js';
import { accionMazo, mazoGuardado } from '../js/mazo.js';

const carta = (nombre, faccion = 'mitos') => ({ id: `t-${nombre}`, ...catalogo(faccion).find(c => c.nombre === nombre) });
function partida() {
  const p = crearPartida(['mitos', 'fiesta'], () => 0.5);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  p.turno = 0;
  return p;
}

test('la reserva empieza fuera del mazo y se puede agregar y quitar', () => {
  const anima = carta('El Ánima Sola');
  assert.equal(copiasEnMazo(anima, {}), 0);
  assert.equal(contarMazo('mitos').total, 32);
  assert.ok(!crearMazo('mitos', 'x').some(c => c.reserva));
  accionMazo('faccion', 'mitos');
  accionMazo('copias', anima.nombre);
  assert.equal(copiasEnMazo(anima, mazoGuardado('mitos')), 1);
  assert.ok(crearMazo('mitos', 'x', mazoGuardado('mitos')).some(c => c.nombre === anima.nombre));
  accionMazo('copias', anima.nombre);
  assert.equal(copiasEnMazo(anima, mazoGuardado('mitos')), 0);
});

test('Aparición deja un Espanto al acabar la ronda, y el Espanto no va al descarte', () => {
  const p = partida();
  const anima = carta('El Ánima Sola');
  p.jugadores[0].mano.push(anima);
  jugarCarta(p, 0, anima.id, { fila: 'D' });
  pasar(p, 1); pasar(p, 0);
  // Noche de espantos puede dejar la carta en la mesa; si salió, debe quedar el Espanto.
  const mesa = p.jugadores[0].filas.D.map(c => c.nombre);
  assert.ok(mesa.includes('Espanto') || mesa.includes(anima.nombre));
  if (mesa.includes('Espanto')) {
    assert.equal(puntos(p, 0), 6);
    assert.ok(opciones(p, 0, carta('Máscara')).length === 0);
  }
  while (p.fase === 'juego') pasar(p, p.turno);
  assert.ok(!p.jugadores[0].descarte.some(c => c.ficha));
});

test('Aparición también aparece si la queman', () => {
  const p = partida();
  const anima = carta('El Ánima Sola');
  p.jugadores[0].filas.D.push(anima);
  const fuego = carta('Candelazo');
  p.jugadores[1].mano.push(fuego);
  p.turno = 1;
  jugarCarta(p, 1, fuego.id);
  assert.deepEqual(p.jugadores[0].filas.D.map(c => c.nombre), ['Espanto']);
});

test('Mitos tiene tres líderes', () => assert.equal(lideresDe('mitos').length, 3));
