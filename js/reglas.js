// Texto de la pantalla "Cómo jugar". Las reglas completas están en CARTAS.md.
const tema = (titulo, puntos, abierto = false) =>
  `<details class="regla"${abierto ? ' open' : ''}><summary>${titulo}</summary><ul>${puntos.map(t => `<li>${t}</li>`).join('')}</ul></details>`;

export const REGLAS = [
  tema('Lo básico', [
    'Empiezas con <b>10 cartas</b> y puedes cambiar 2.',
    'En tu turno <b>juegas una carta, usas tu líder o pasas</b>.',
    'Si pasas, no juegas más en esa ronda.',
    'Gana la ronda quien sume más puntos.',
    'Guarda cartas: no se reparten 10 nuevas en cada ronda.',
    'Las cartas nuevas salen de tu <b>mazo</b>. Las que dejan la mesa van al <b>cementerio</b>: tócalo para verlo.',
  ], true),
  tema('Velas y rondas', [
    'Cada uno tiene <b>2 velas</b>. Al perder una ronda se apaga una.',
    'En un empate las dos partes pierden una vela, salvo que gane el Legado.',
    'En Todos contra todos y Todos contra uno no hay velas: gana quien se lleve 2 rondas y, si nadie llega, quien sume más puntos en las 3.',
    'En Equipos, cada pareja comparte mesa y velas.',
  ]),
  tema('Filas y climas', [
    'Hay tres filas: <b>cuerpo a cuerpo, distancia y asedio</b>.',
    '<b>Helada</b> (cuerpo a cuerpo), <b>Neblina</b> (distancia) y <b>Aguacero</b> (asedio) dejan en 1 las unidades de esa fila. <b>Vendaval</b> afecta distancia y asedio a la vez.',
    '<b>Veranillo</b> quita los climas.',
  ]),
  tema('Cartas especiales', [
    '<b>Chiva con Papayera:</b> duplica una fila tuya.',
    '<b>Candelazo:</b> destruye la unidad más fuerte de la mesa (todas si empatan).',
    '<b>Máscara:</b> ocupa el puesto de una unidad tuya de la mesa y la devuelve a tu mano.',
  ]),
  tema('Habilidades', [
    '<b>Héroe:</b> no la afecta nada.',
    '<b>Transformación:</b> con lluvia en asedio, el Hombre Caimán vale 9.',
    '<b>Espía:</b> va al lado rival y robas 2 cartas.',
    '<b>Médico:</b> revive una unidad de tu cementerio.',
    '<b>Vínculo:</b> las cartas iguales en una fila multiplican su fuerza.',
    '<b>Moral:</b> +1 a las demás de su fila.',
    '<b>Cuerno:</b> duplica las demás de su fila.',
    '<b>Reunión:</b> trae todas sus copias.',
    '<b>Dinastía:</b> el Cacique trae a sus hijos.',
    '<b>Aparición:</b> al salir de la mesa deja un Espanto de fuerza 6.',
    '<b>Ñapa:</b> si vas perdiendo, robas 1 carta.',
    '<b>Aclimatada:</b> el clima no la afecta.',
    '<b>Emboscada:</b> +4 si la fila rival de enfrente tiene más cartas.',
    '<b>Posteridad:</b> +3 por cada ronda jugada.',
    '<b>Quema:</b> si la fila rival igual suma 10 o más, destruye su unidad más fuerte.',
  ]),
  tema('Facciones y líderes', [
    '<b>Mitos:</b> una unidad tuya se queda en la mesa tras cada ronda.',
    '<b>Fiesta:</b> al ganar una ronda robas 1 carta.',
    '<b>Resistencia:</b> decides quién empieza.',
    '<b>Naturaleza:</b> en la tercera ronda vuelve 1 unidad de tu cementerio.',
    '<b>Legado:</b> ganas las rondas empatadas.',
    'El <b>líder</b> se usa una sola vez por partida: toca su retrato.',
  ]),
  '<p class="explica">Mantén presionada una carta para verla en grande.</p>',
].join('');
