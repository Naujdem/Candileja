import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio, jugarCarta, pasar, puntos, puntosFila, opciones, usarLider, opcionesLider, motivoLider } from '../js/motor.js';
import { crearMazo } from '../js/cartas.js';

const todas = [...crearMazo('mitos', 'm'), ...crearMazo('fiesta', 'f'), ...crearMazo('naturaleza', 'n')];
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
  assert.equal(puntos(p, 0), 12);
  jugar(p, { fila: 'D' });
  assert.equal(puntos(p, 0), 24);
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
  assert.equal(puntos(p, 0), 7);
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
  assert.equal(puntos(q, 0), 14);
});

test('quema: solo con 10 o más enfrente y sin tocar héroes', () => {
  const p = mesa('La Candileja');
  poner(p, 1, 'A', 'El Castillo de Pólvora', 'El Trapiche', 'Sancocho');
  jugar(p, { fila: 'A' });
  assert.deepEqual(nombres(p.jugadores[1].filas.A), ['El Castillo de Pólvora', 'Sancocho']);

  const q = mesa('La Candileja');
  poner(q, 1, 'A', 'La Lechona');
  jugar(q, { fila: 'A' });
  assert.equal(q.jugadores[1].filas.A.length, 1);
});

test('candelazo: destruye las más fuertes de ambos lados', () => {
  const p = mesa('Candelazo');
  poner(p, 0, 'A', 'El Riviel', 'El Guando');
  poner(p, 1, 'A', 'El Gaitero');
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

const conLider = (lider, ...mano) => {
  const p = mesa(...mano);
  p.jugadores[0].lider = lider;
  return p;
};

test('El Diablo: juega un clima del mazo, una sola vez', () => {
  const p = conLider('El Diablo');
  p.jugadores[0].mazo = [carta('Neblina')];
  assert.ok(usarLider(p, 0, opcionesLider(p, 0)[0]));
  assert.deepEqual(p.climas, ['D']);
  assert.equal(p.jugadores[0].mazo.length, 0);
  assert.equal(p.turno, 1);
  assert.equal(opcionesLider(p, 0).length, 0);
});

test('La Abuela Cuentera: recupera del descarte, nunca héroes', () => {
  const p = conLider('La Abuela Cuentera');
  p.jugadores[0].descarte = [carta('El Mohán'), carta('La Muelona')];
  assert.equal(opcionesLider(p, 0).length, 1);
  assert.ok(usarLider(p, 0, opcionesLider(p, 0)[0]));
  assert.ok(nombres(p.jugadores[0].mano).includes('La Muelona'));
});

test('La Reina del Carnaval: duplica distancia', () => {
  const p = conLider('La Reina del Carnaval');
  poner(p, 0, 'D', 'El Gaitero');
  assert.ok(usarLider(p, 0));
  assert.equal(puntos(p, 0), 12);
});

test('El Culebrero: muestra 3 cartas rivales sin quitarlas', () => {
  const p = conLider('El Culebrero');
  const antes = p.jugadores[1].mano.length;
  assert.ok(usarLider(p, 0));
  assert.equal(new Set(p.visto.map(c => c.id)).size, 3);
  assert.equal(p.jugadores[1].mano.length, antes);
});

test('El Cronista: quita todos los climas y solo sirve si hay alguno', () => {
  const p = conLider('El Cronista');
  assert.equal(opcionesLider(p, 0).length, 0);
  p.climas = ['C', 'D'];
  assert.ok(usarLider(p, 0));
  assert.deepEqual(p.climas, []);
});

test('Antonia Santos: anula el líder rival; si él no tiene cartas, pasa solo', () => {
  const p = conLider('Antonia Santos');
  p.jugadores[1].mano = [];
  assert.ok(usarLider(p, 0));
  assert.equal(p.jugadores[1].liderUsado, true);
  assert.equal(p.jugadores[1].paso, true);
  assert.equal(opcionesLider(p, 1).length, 0);
});

test('Cuerno: duplica las demás de su fila y no se suma a la chiva', () => {
  const p = mesa();
  poner(p, 0, 'C', 'La Muelona');
  poner(p, 0, 'C', 'La Papayera');
  assert.equal(puntos(p, 0), 10); // 4x2 + 2
  p.jugadores[0].dobles.C = true;
  assert.equal(puntos(p, 0), 12); // 4x2 + 2x2
});

test('sin cartas, todavía se puede usar el líder', () => {
  const p = conLider('La Reina del Carnaval', 'La Muelona');
  p.jugadores[0].mano.pop();
  jugar(p, { fila: 'C' });
  assert.equal(p.jugadores[0].paso, false);
});

test('el Vendaval pone clima en distancia y asedio a la vez', () => {
  const p = mesa('Vendaval');
  assert.ok(jugarCarta(p, 0, p.jugadores[0].mano[0].id));
  assert.deepEqual([...p.climas].sort(), ['A', 'D']);
});

test('Líder bloqueado: dice por qué', () => {
  const p = conLider('La Bruja Mayor');
  p.jugadores[0].dobles.C = true;
  assert.equal(opcionesLider(p, 0).length, 0);
  assert.equal(motivoLider(p, 0), 'Tu cuerpo a cuerpo ya está duplicado');
});

test('la Guardabosques solo recupera cartas de fuerza 5 o menos', () => {
  const p = mesa();
  p.jugadores[0].lider = 'La Guardabosques';
  p.jugadores[0].descarte = ['El Caimán Llanero', 'Oso de Anteojos'].map(carta);
  assert.deepEqual(opcionesLider(p, 0), [{ carta: p.jugadores[0].descarte[1].id }]);
});

test('El Polvorero roba 1 y El Culebrero cambia la unidad más floja', () => {
  const p = mesa();
  p.jugadores[0].lider = 'El Polvorero';
  p.jugadores[0].mazo = [carta('El Trapiche')];
  assert.ok(usarLider(p, 0));
  assert.deepEqual(p.jugadores[0].mano.map(c => c.nombre), ['La Tunda', 'El Trapiche']);

  const q = mesa('La Muelona', 'El Riviel');
  q.jugadores[0].lider = 'El Culebrero';
  q.jugadores[0].mazo = [carta('El Trapiche')];
  q.jugadores[1].mano = [carta('Arepas')];
  assert.ok(usarLider(q, 0));
  assert.deepEqual(q.jugadores[0].mano.map(c => c.nombre), ['El Trapiche', 'El Riviel', 'La Tunda']);
  assert.deepEqual(q.jugadores[0].mazo.map(c => c.nombre), ['La Muelona']);
});
