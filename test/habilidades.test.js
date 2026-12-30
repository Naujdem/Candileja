import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio, jugarCarta, pasar, puntos, puntosFila, opciones } from '../js/motor.js';
import { crearMazo } from '../js/cartas.js';

const todas = [...crearMazo('mitos', 'm'), ...crearMazo('fiesta', 'f')];
let n = 0;
const carta = nombre => ({ ...todas.find(c => c.nombre === nombre), id: `t${n++}` });
const poner = (p, j, fila, ...nombres) => p.jugadores[j].filas[fila].push(...nombres.map(carta));

// Mesa vacía, turno del jugador 0, con las cartas dadas en la mano.
function mesa(...mano) {
  const p = crearPartida(['mitos', 'fiesta'], () => 0.1);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  p.turno = 0;
  p.jugadores[0].mano = [...mano.map(carta), carta('La Tunda')];
  return p;
}
const jugar = (p, extra = {}) => assert.ok(jugarCarta(p, 0, p.jugadores[0].mano[0].id, extra));
const nombres = lista => lista.map(c => c.nombre);

test('héroe: ni clima, ni chiva, ni moral', () => {
  const p = mesa();
  poner(p, 0, 'C', 'El Mohán', 'El Hojarasquín');
  p.climas = ['C']; p.jugadores[0].dobles.C = true;
  assert.equal(puntosFila(p, 0, 'C'), 10 + 2);
});

test('vínculo, moral y chiva se combinan', () => {
  const p = mesa('Chiva con Papayera');
  poner(p, 0, 'D', 'Brujas', 'Brujas');
  assert.equal(puntos(p, 0), 16);
  jugar(p, { fila: 'D' });
  assert.equal(puntos(p, 0), 32);
});

test('clima deja en 1 y veranillo lo quita', () => {
  const p = mesa('Neblina', 'Veranillo');
  poner(p, 1, 'D', 'El Gaitero');
  jugar(p);
  assert.equal(puntos(p, 1), 1);
  p.turno = 0; jugar(p);
  assert.equal(puntos(p, 1), 6);
});

test('espía: va al rival y roba 2', () => {
  const p = mesa('La Llorona');
  jugar(p, { fila: 'D' });
  assert.equal(puntos(p, 1), 4);
  assert.equal(p.jugadores[0].mano.length, 3);
});

test('médico: revive del descarte, nunca héroes', () => {
  const p = mesa('La Madre de Agua');
  const muerta = carta('La Muelona');
  p.jugadores[0].descarte = [muerta, carta('El Mohán')];
  const ops = opciones(p, 0, p.jugadores[0].mano[0]);
  assert.equal(ops.length, 1);
  assert.ok(!jugarCarta(p, 0, p.jugadores[0].mano[0].id, { fila: 'D' }));
  jugar(p, ops[0]);
  assert.equal(puntos(p, 0), 8);
});

test('reunión y dinastía traen de la mano y del mazo', () => {
  const p = mesa('Duendes', 'Duendes');
  p.jugadores[0].mazo = [carta('Duendes')];
  jugar(p, { fila: 'C' });
  assert.equal(p.jugadores[0].filas.C.length, 3);

  const q = mesa('El Cacique', 'Hijo del Cacique');
  q.jugadores[0].mazo = ['Hijo del Cacique', 'Hijo del Cacique', 'Hijo del Cacique'].map(carta);
  jugar(q, { fila: 'D' });
  assert.equal(q.jugadores[0].filas.D.length, 5);
  assert.equal(puntos(q, 0), 18);
});

test('quema: solo con 10 o más enfrente y sin tocar héroes', () => {
  const p = mesa('La Candileja');
  poner(p, 1, 'A', 'El Castillo de Pólvora', 'El Trapiche', 'El Campeón de Tejo');
  jugar(p, { fila: 'A' });
  assert.deepEqual(nombres(p.jugadores[1].filas.A), ['El Castillo de Pólvora', 'El Campeón de Tejo']);

  const q = mesa('La Candileja');
  poner(q, 1, 'A', 'El Trapiche');
  jugar(q, { fila: 'A' });
  assert.equal(q.jugadores[1].filas.A.length, 1);
});

test('candelazo: destruye las más fuertes de ambos lados', () => {
  const p = mesa('Candelazo');
  poner(p, 0, 'A', 'El Riviel', 'El Guando');
  poner(p, 1, 'A', 'El Trapiche');
  jugar(p);
  assert.deepEqual(nombres(p.jugadores[0].filas.A), ['El Guando']);
  assert.equal(p.jugadores[1].filas.A.length, 0);
});

test('máscara: recoge una unidad propia', () => {
  const p = mesa('Máscara');
  assert.equal(opciones(p, 0, p.jugadores[0].mano[0]).length, 0);
  poner(p, 0, 'C', 'La Muelona');
  jugar(p, opciones(p, 0, p.jugadores[0].mano[0])[0]);
  assert.ok(nombres(p.jugadores[0].mano).includes('La Muelona'));
});

test('ventajas de facción al cerrar la ronda', () => {
  const p = mesa();
  poner(p, 0, 'C', 'La Muelona');
  poner(p, 1, 'A', 'El Trapiche');
  const antes = p.jugadores[1].mano.length;
  pasar(p, 0); pasar(p, 1);
  assert.equal(p.jugadores[0].filas.C.length, 1);
  assert.equal(p.jugadores[1].mano.length, antes + 1);
});
