import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio, opciones, opcionesLider, jugarCarta } from '../js/motor.js';

const carta = (id, habilidad, fuerza) => ({ id, nombre: id, fuerza, filas: ['D'], habilidad, heroe: habilidad === 'Héroe' });

test('un médico revivido también revive', () => {
  const p = crearPartida(['legado', 'mitos']);
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  p.turno = 0;
  const jug = p.jugadores[0];
  const medico = carta('medico1', 'Médico', 3);
  jug.mano = [medico, carta('otra', '', 1)];
  jug.descarte = [carta('medico2', 'Médico', 2), carta('fuerte', '', 8)];
  const jugada = opciones(p, 0, medico).find(o => o.revivir === 'medico2');
  assert.equal(jugada.luego, 'fuerte:D');
  assert.ok(jugarCarta(p, 0, 'medico1', jugada));
  assert.deepEqual(jug.filas.D.map(c => c.id), ['medico1', 'medico2', 'fuerte']);
  assert.equal(jug.descarte.length, 0);
});

test('la Abuela no recupera héroes ni espías', () => {
  const p = crearPartida(['mitos', 'fiesta']);
  p.jugadores[0].lider = 'La Abuela Cuentera';
  confirmarCambio(p, 0); confirmarCambio(p, 1);
  p.jugadores[0].descarte = [carta('heroe', 'Héroe', 10), carta('espia', 'Espía', 2), carta('normal', '', 5)];
  assert.deepEqual(opcionesLider(p, 0), [{ carta: 'normal' }]);
});
