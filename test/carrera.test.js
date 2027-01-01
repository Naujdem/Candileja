import { TEXTOS } from '../js/textos.js';
import test from 'node:test';
import assert from 'node:assert';
import { crearMazo } from '../js/cartas.js';
import { ORDEN, mazoCarrera, cartasGanadas, estampaDe, paginaAlbum, premiosDe, FINAL } from '../js/carrera.js';

test('mazo inicial de carrera: tamaño justo y sin héroes', () => {
  for (const f of ORDEN) {
    const mazo = crearMazo(f, 'x', mazoCarrera(f));
    assert.equal(mazo.filter(c => !c.efecto).length, f === 'fiesta' ? 27 : 19);
    assert.equal(mazo.filter(c => c.efecto).length, 4);
    assert.ok(!mazo.some(c => c.heroe));
  }
});

test('los premios del territorio entran al mazo', () => {
  for (const f of ORDEN) {
    const ganadas = cartasGanadas(f, 5);
    assert.equal(ganadas.length, 4);
    assert.ok(ganadas.every(Boolean));
    const antes = crearMazo(f, 'x', mazoCarrera(f));
    const despues = crearMazo(f, 'x', mazoCarrera(f, 0, ganadas));
    assert.equal(despues.length, antes.length + 4);
    assert.equal(despues.filter(c => c.heroe).length, 1);
  }
});

test('estampitas: cada ruta da 5 distintas y están en el álbum rival', () => {
  for (const [i, f] of ORDEN.entries()) {
    const nombres = [0, 1, 2, 3, 4].map(d => estampaDe(f, d));
    assert.equal(new Set(nombres).size, 5);
    const pagina = paginaAlbum(ORDEN[(i + 1) % 5]).map(c => c.nombre);
    assert.ok(nombres.every(n => pagina.includes(n)));
  }
  assert.equal(paginaAlbum('comunes').length, 9);
});

test('una ruta completa junta todas las cartas de la facción', () => {
  for (const f of ORDEN) {
    const todas = cartasGanadas(f, FINAL + 1);
    assert.equal(todas.length, 18, f);
    assert.ok(todas.every(Boolean), f);
    const mazo = mazoCarrera(f, 0, todas);
    assert.deepEqual(Object.keys(mazo).filter(n => n !== '*' && mazo[n] !== 0), [], f);
    assert.equal(premiosDe(f, FINAL).length, 2, f);
  }
});

test('todas las estampitas de Mitos y Fiesta tienen texto', () => {
  assert.deepEqual(['mitos', 'fiesta'].flatMap(f => paginaAlbum(f)).map(c => c.nombre).filter(n => !TEXTOS[n]), []);
});

test('los premios dibujados son las cartas del duelo más la estampita', async () => {
  const { premiosDibujados } = await import('../js/carrera.js');
  for (const f of ORDEN) {
    assert.deepEqual(premiosDibujados(f, 4).map(([n]) => n).slice(0, -1), premiosDe(f, 4));
    assert.equal(premiosDibujados(f, 4).at(-1)[1], 'Estampita');
    assert.equal(premiosDibujados(f, FINAL).length, premiosDe(f, FINAL).length);
  }
});

test('el final de ruta recorre los cinco territorios y termina en el propio', async () => {
  const { territoriosDelFinal } = await import('../js/carrera.js');
  for (const f of ORDEN) {
    const t = territoriosDelFinal(f);
    assert.equal(new Set(t).size, 5);
    assert.equal(t.at(-1), f);
  }
});
