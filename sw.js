// Deja el juego guardado en el celular para jugar sin datos.
// Con internet trae la versión nueva; sin internet (o si tarda mucho) usa la guardada.
// Al subir este número se borra la copia anterior del celular.
const CACHE = 'candileja-v30';
const ARCHIVOS = [
  './',
  'index.html',
  'lib/jsqr.js',
  'lib/qrcode.js',
  'manifest.webmanifest',
  'icono-192.png',
  'icono-512.png',
  'arte/abuela.svg',
  'arte/aguacero.svg',
  'arte/aji.svg',
  'arte/arepas.svg',
  'arte/bruja-mayor.svg',
  'arte/brujas.svg',
  'arte/cacique.svg',
  'arte/candelazo.svg',
  'arte/candileja.svg',
  'arte/carnaval.svg',
  'arte/castillo.svg',
  'arte/chismosa.svg',
  'arte/chiva.svg',
  'arte/colado.svg',
  'arte/congo.svg',
  'arte/culebrero.svg',
  'arte/cura.svg',
  'arte/diablo.svg',
  'arte/duendes.svg',
  'arte/gaitero.svg',
  'arte/guando.svg',
  'arte/helada.svg',
  'arte/hijo.svg',
  'arte/hojarasquin.svg',
  'arte/hormigas.svg',
  'arte/llorona.svg',
  'arte/madre-de-agua.svg',
  'arte/madremonte.svg',
  'arte/marimonda.svg',
  'arte/mascara.svg',
  'arte/mohan.svg',
  'arte/muelona.svg',
  'arte/mula.svg',
  'arte/neblina.svg',
  'arte/patasola.svg',
  'arte/perro-negro.svg',
  'arte/poira.svg',
  'arte/reina.svg',
  'arte/riviel.svg',
  'arte/sancocho.svg',
  'arte/silbon.svg',
  'arte/sombreron.svg',
  'arte/tambora.svg',
  'arte/tejo.svg',
  'arte/tintero.svg',
  'arte/trapiche.svg',
  'arte/tunda.svg',
  'arte/veranillo.svg',
  'arte/anima.svg',
  'arte/griton.svg',
  'arte/mojana.svg',
  'arte/bracamonte.svg',
  'arte/mancarita.svg',
  'arte/viudita.svg',
  'arte/tunjo.svg',
  'arte/acordeon.svg',
  'arte/caja.svg',
  'arte/guacharaca.svg',
  'arte/marimba.svg',
  'arte/cununos.svg',
  'arte/gaitas.svg',
  'arte/achiras.svg',
  'arte/tendero.svg',
  'arte/raspadero.svg',
  'arte/lechona.svg',
  'arte/bandeja.svg',
  'arte/vacaloca.svg',
  'arte/cumbiambera.svg',
  'arte/garabato.svg',
  'arte/polvorero.svg',
  'css/estilo.css',
  'js/amigos.js',
  'js/arte.js',
  'js/lobby.js',
  'js/cartas.js',
  'js/conexion.js',
  'js/config.js',
  'js/ia-dificil.js',
  'js/ia.js',
  'js/ia-grupo.js',
  'js/internet.js',
  'js/mazo.js',
  'js/motor.js',
  'js/red.js',
  'js/sala.js',
  'js/sonido.js',
  'js/torneo.js',
  'js/ui.js',
  'js/vista.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(nombres => Promise.all(nombres.filter(n => n.startsWith('candileja') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const red = fetch(request, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(request, r.clone());
    return r;
  });
  const guardada = () => caches.match(request, { ignoreSearch: true });
  const espera = new Promise(listo => setTimeout(listo, 3000)).then(guardada);
  e.respondWith(Promise.race([red, espera.then(r => r ?? red)]).catch(async () => (await guardada()) ?? Response.error()));
  e.waitUntil(red.catch(() => {}));
});
