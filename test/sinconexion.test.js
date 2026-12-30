import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const sw = readFileSync('sw.js', 'utf8');
const guardados = [...sw.match(/const ARCHIVOS = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const codigo = ['js', 'css', 'lib'].flatMap(c => readdirSync(c).map(f => `${c}/${f}`)).filter(f => /\.(js|css)$/.test(f));

test('todos los archivos del juego quedan guardados para jugar sin datos', () => {
  const deArte = readdirSync('arte').map(f => `arte/${f}`);
  for (const f of ['index.html', 'manifest.webmanifest', ...codigo, ...deArte]) assert.ok(guardados.includes(f), `falta ${f} en sw.js`);
  // Si la lista nombra un archivo que no existe, el celular no guarda nada.
  for (const f of guardados) assert.ok(existsSync(f), `sobra ${f} en sw.js`);
});

test('nada se pide a otros sitios ni a servidores STUN o TURN', () => {
  for (const f of ['index.html', ...codigo.filter(f => !f.startsWith('lib/'))]) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /(src|href)=["'](https?:)?\/\/|(from|import\()\s*["']https?:|url\(["']?https?:|stun:|turn:/, f);
  }
  assert.match(readFileSync('js/conexion.js', 'utf8'), /new RTCPeerConnection\(\{ iceServers: \[\] \}\)/);
});
