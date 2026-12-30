import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPartida, confirmarCambio, jugarCarta, pasar, opciones, usarLider, opcionesLider } from '../js/motor.js';
import { cambiarIA, jugarIA } from '../js/ia.js';

test('la IA siempre hace jugadas válidas y le gana a quien juega al azar', () => {
  let ia = 0, azar = 0;
  for (let n = 0; n < 500; n++) {
    const p = crearPartida(n % 2 ? ['mitos', 'fiesta'] : ['fiesta', 'mitos']);
    cambiarIA(p, 1);
    confirmarCambio(p, 0);
    while (p.fase === 'juego') {
      if (p.turno === 1) assert.ok(jugarIA(p, 1));
      else if (opcionesLider(p, 0).length && Math.random() < 0.1) assert.ok(usarLider(p, 0, opcionesLider(p, 0)[0]));
      else if (Math.random() < 0.15) pasar(p, 0);
      else {
        const m = p.jugadores[0].mano.flatMap(c => opciones(p, 0, c).map(o => [c.id, o]));
        if (m.length) assert.ok(jugarCarta(p, 0, ...m[Math.floor(Math.random() * m.length)]));
        else pasar(p, 0);
      }
    }
    if (p.ganador === 1) ia++; else if (p.ganador === 0) azar++;
  }
  console.log(`IA ${ia}, azar ${azar}`);
  assert.ok(ia > azar * 2);
});
