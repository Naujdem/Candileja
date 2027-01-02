import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GUION, partidaTutorial } from '../js/tutorial.js';
import { cambiarCarta, confirmarCambio, jugarCarta, pasar, usarLider, opciones, opcionesLider, puntos } from '../js/motor.js';

test('el guion del tutorial se puede jugar completo y lo gana el jugador', () => {
  const p = partidaTutorial();
  const de = (j, n) => p.jugadores[j].mano.find(c => c.nombre === n);
  const marcas = [];
  for (const g of GUION) {
    if (g.en === 'cambiar') assert.ok(cambiarCarta(p, 0, de(0, g.carta).id));
    if (g.en === 'confirmar') { assert.ok(de(0, 'Veranillo')); confirmarCambio(p, 0); }
    if (g.en === 'jugar') {
      const c = de(0, g.carta);
      assert.ok(c, `falta ${g.carta}`);
      const lista = opciones(p, 0, c);
      assert.equal(lista.length, 1, g.carta);
      assert.ok(jugarCarta(p, 0, c.id, lista[0]), g.carta);
    }
    if (g.en === 'rival') assert.ok(g.pasa ? pasar(p, 1) : jugarCarta(p, 1, de(1, g.carta).id, g.fila ? { fila: g.fila } : {}), g.carta ?? 'pasa');
    if (g.en === 'lider') assert.ok(usarLider(p, 0, opcionesLider(p, 0)[0]));
    if (g.en === 'pasar') assert.ok(pasar(p, 0));
    marcas.push([puntos(p, 0), puntos(p, 1)]);
  }
  assert.equal(p.fase, 'fin');
  assert.equal(p.ganador, 0);
  assert.deepEqual(p.historial.map(r => r.puntos), [[22, 21], [23, 0]]);
});
