import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMesaWifi } from '../js/grupo-wifi.js';

function par() {
  const lado = () => ({ readyState: 'open', send(data) { this.otro.onmessage?.({ data }); },
    close() { if (this.readyState !== 'open') return; this.readyState = this.otro.readyState = 'closed'; this.otro.onclose?.(); } });
  const a = lado(), b = lado();
  a.otro = b; b.otro = a;
  return [a, b];
}

test('tres celulares por WiFi: puestos, jugadas y volver tras un corte', () => {
  const vistos = {}, acciones = [], cortes = [];
  const jefe = crearMesaWifi({ anfitrion: true, id: 'j', avisos: { alAccion: (j, a) => acciones.push([j, a.a]), alCorte: n => cortes.push(n) } });
  const nueva = id => crearMesaWifi({ anfitrion: false, id, datos: () => ({ nombre: id }),
    avisos: { alEstado: (e, tu) => { vistos[id] = tu; }, alCorte: () => {} } });
  const unir = m => { const [x, y] = par(); jefe.agregar(x); m.agregar(y); return y; };
  const a = nueva('a'), b = nueva('b');
  const deA = unir(a);
  unir(b);
  jefe.gente().forEach((g, i) => { g.puesto = i + 1; });
  jefe.difundir({ fase: 'juego' }, { a: 'inicio' });
  assert.deepEqual(vistos, { a: 1, b: 2 });
  deA.close();
  assert.deepEqual(cortes, ['a']);
  assert.deepEqual(jefe.caidos(), ['a']);
  jefe.difundir({ fase: 'juego' }, { a: 'pasar' });
  delete vistos.a;
  unir(a);
  assert.equal(vistos.a, 1);
  assert.deepEqual(jefe.caidos(), []);
  a.enviar({ a: 'pasar' });
  assert.deepEqual(acciones, [[1, 'pasar']]);
  [jefe, a, b].forEach(x => x.cerrar());
});
