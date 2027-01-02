// Datos de las cartas (ver CARTAS.md).
// [nombre, copias, fuerza, filas, habilidad, reserva]
// Las de reserva empiezan fuera del mazo y se agregan en "Armar mazo".
const MITOS = [
  ['El Mohán', 1, 10, 'C', 'Héroe'], ['La Madremonte', 1, 9, 'D', 'Héroe+Moral'], ['La Patasola', 1, 10, 'C', 'Héroe'],
  ['La Llorona', 1, 4, 'D', 'Espía'], ['El Sombrerón', 1, 2, 'C', 'Espía'], ['El Silbón', 1, 7, 'D', 'Quema'],
  ['La Madre de Agua', 1, 3, 'D', 'Médico'], ['La Candileja', 1, 6, 'A', 'Quema'],
  ['Brujas', 3, 3, 'D', 'Vínculo'], ['Duendes', 3, 2, 'C', 'Reunión'], ['Perro Negro', 2, 4, 'C', 'Vínculo'],
  ['El Hojarasquín', 1, 2, 'C', 'Moral'], ['El Guando', 1, 5, 'A'], ['La Tunda', 1, 5, 'C', 'Espía'], ['La Muelona', 1, 4, 'C'],
  ['La Mula de Tres Patas', 1, 5, 'A'], ['El Cura sin Cabeza', 1, 5, 'D'], ['El Riviel', 1, 6, 'A'], ['El Hombre Caimán', 1, 2, 'C', 'Transformación'],
  // Reserva
  ['El Ánima Sola', 1, 3, 'D', 'Aparición', true], ['El Gritón', 1, 2, 'C', 'Aparición', true],
  ['La Mojana', 1, 7, 'D', '', true], ['El Bracamonte', 1, 7, 'C', '', true], ['La Mancarita', 1, 6, 'C', '', true],
  ['La Viudita', 1, 2, 'D', 'Moral', true], ['El Tunjo de Oro', 1, 4, 'CD', '', true],
];

const FIESTA = [
  ['Reina del Bambuco', 1, 10, 'D', 'Héroe'], ['El Congo Grande', 1, 8, 'C', 'Héroe+Moral'], ['El Castillo de Pólvora', 1, 10, 'A', 'Héroe'],
  ['El Cacique', 1, 6, 'D', 'Dinastía'], ['Hijo del Cacique', 4, 2, 'D'], ['Sancocho', 1, 7, 'A', 'Médico'],
  ['La Tambora', 1, 3, 'D', 'Moral'], ['Arepas', 3, 3, 'C', 'Vínculo'], ['Hormigas Culonas', 3, 2, 'C', 'Reunión'],
  ['El Tintero', 1, 1, 'C', 'Espía'], ['La Chismosa', 1, 4, 'D', 'Espía'], ['El Colado', 1, 2, 'C', 'Espía'],
  ['La Marimonda', 1, 5, 'CD', 'Médico'], ['El Gaitero', 1, 6, 'D', 'Moral'], ['El Campeón de Tejo', 1, 10, 'A'], ['El Trapiche', 1, 10, 'A'],
  ['Ají Bravo', 1, 4, 'C', 'Quema'],
  ['Acordeón', 1, 4, 'D', 'Reunión'], ['Caja Vallenata', 1, 4, 'D', 'Reunión'], ['Guacharaca', 1, 4, 'D', 'Reunión'],
  ['Marimba de Chonta', 1, 4, 'D', 'Reunión'], ['Cununos', 1, 4, 'D', 'Reunión'],
  ['Las Gaitas', 1, 2, 'D', 'Moral'], ['Achiras', 2, 2, 'C', 'Vínculo'],
  // Reserva
  ['El Tendero', 1, 2, 'C', 'Ñapa', true], ['El Raspadero', 1, 1, 'D', 'Ñapa', true],
  ['La Lechona', 1, 7, 'A', '', true], ['La Bandeja Paisa', 1, 7, 'C', '', true], ['La Vaca Loca', 1, 6, 'C', '', true],
  ['La Cumbiambera', 1, 2, 'D', 'Moral', true], ['El Garabato', 1, 4, 'CD', '', true],
];

const RESISTENCIA = [
  ['Benkos Biohó', 1, 8, 'C', 'Héroe+Moral'], ['El Cacique Calarcá', 1, 10, 'D', 'Héroe'], ['El Cacique Tundama', 1, 10, 'A', 'Héroe'],
  ['Cimarrones del Palenque', 3, 3, 'CD', 'Reunión'], ['Comuneros', 3, 4, 'C', 'Vínculo'], ['Guerreros Pijaos', 3, 5, 'CD'],
  ['José Antonio Galán', 1, 6, 'C', 'Moral'], ['Manuela Beltrán', 1, 5, 'D', 'Quema'],
  ['Vigía del Monte', 1, 2, 'C', 'Espía'], ['La Mensajera', 1, 4, 'D', 'Espía'], ['El Arriero', 1, 1, 'D', 'Espía'],
  ['Curandera del Palenque', 1, 1, 'D', 'Médico'], ['Boga del Magdalena', 1, 7, 'CD'], ['Macheteros', 1, 6, 'C'],
  ['Honderos', 1, 6, 'D'], ['Lanceros del Llano', 1, 8, 'C'], ['Catapulta de Guadua', 1, 8, 'A'], ['Derrumbe del Cerro', 1, 6, 'A'],
  // Reserva
  ['Flecheros Yariguíes', 1, 3, 'D', 'Emboscada', true], ['Guerrilla de los Almeyda', 1, 3, 'C', 'Emboscada', true],
  ['Cacique Pipatón', 1, 7, 'D', '', true], ['Guerreros Panches', 1, 7, 'C', '', true], ['Cañón de Guadua', 1, 6, 'A', '', true],
  ['Tamborero del Palenque', 1, 2, 'D', 'Moral', true], ['Mercedes Ábrego', 1, 4, 'CD', '', true],
];

const NATURALEZA = [
  ['El Jaguar', 1, 10, 'C', 'Héroe'], ['El Cóndor de los Andes', 1, 10, 'A', 'Héroe'], ['La Anaconda', 1, 8, 'D', 'Héroe+Médico'],
  ['Chigüiros', 3, 3, 'C', 'Reunión'], ['Guacamayas', 3, 3, 'D', 'Vínculo'], ['Titíes', 3, 3, 'CD'],
  ['Oso de Anteojos', 1, 5, 'C'], ['Rana Dorada', 1, 4, 'C'], ['Frailejón', 1, 1, 'A', 'Médico'],
  ['El Colibrí', 1, 1, 'D', 'Espía'], ['La Zarigüeya', 1, 2, 'C', 'Espía'], ['El Búho Currucutú', 1, 4, 'D', 'Espía'],
  ['El Caimán Llanero', 1, 8, 'C'], ['La Danta', 1, 7, 'CA'], ['El Delfín Rosado', 1, 5, 'CA'],
  ['El Puma', 1, 6, 'CD'], ['La Palma de Cera', 1, 7, 'A'], ['El Volcán Galeras', 1, 8, 'A'],
  // Reserva
  ['Venado de Páramo', 1, 3, 'C', 'Aclimatada', true], ['Lagartija Paramuna', 1, 3, 'D', 'Aclimatada', true],
  ['El Manatí', 1, 7, 'D', '', true], ['El Oso Hormiguero', 1, 7, 'C', '', true], ['El Guadual', 1, 6, 'A', '', true],
  ['El Turpial', 1, 2, 'D', 'Moral', true], ['El Ocelote', 1, 4, 'CD', '', true],
];

const LEGADO = [
  ['Antonio Nariño', 1, 10, 'C', 'Héroe'], ['Simón Bolívar', 1, 9, 'C', 'Héroe+Médico'], ['Débora Arango', 1, 10, 'D', 'Héroe'],
  ['El Pueblo', 3, 4, 'C', 'Vínculo'], ['Expedición Botánica', 3, 3, 'CD', 'Reunión'], ['Jorge Eliécer Gaitán', 1, 6, 'C', 'Moral'],
  ['Gabriel García Márquez', 1, 3, 'D', 'Médico'], ['Manuel Elkin Patarroyo', 1, 2, 'D', 'Médico'],
  ['Policarpa Salavarrieta', 1, 4, 'D', 'Espía'], ['El Pregonero', 1, 2, 'C', 'Espía'], ['El Tertuliano', 1, 1, 'D', 'Espía'],
  ['José Celestino Mutis', 1, 6, 'D'], ['Francisco José de Caldas', 1, 6, 'A'], ['Julio Garavito', 1, 7, 'A'],
  ['Rafael Pombo', 1, 5, 'D'], ['Soledad Acosta de Samper', 1, 5, 'D'], ['María Cano', 1, 5, 'C'],
  ['Rufino José Cuervo', 1, 5, 'CD'], ['La Imprenta', 1, 6, 'A'], ['El Ferrocarril', 1, 8, 'A'],
  // Reserva
  ['José Asunción Silva', 1, 3, 'D', 'Posteridad', true], ['Manuel Quintín Lame', 1, 3, 'C', 'Posteridad', true],
  ['Virginia Gutiérrez de Pineda', 1, 7, 'D', '', true], ['Orlando Fals Borda', 1, 7, 'C', '', true], ['El Observatorio', 1, 6, 'A', '', true],
  ['La Cartilla', 1, 2, 'D', 'Moral', true], ['La Comisión Corográfica', 1, 4, 'CD', '', true],
];

// Unidades neutrales: van en todos los mazos.
const NEUTRALES = [['La Papayera', 1, 2, 'C', 'Cuerno']];

// [nombre, copias, efecto]. Van en los dos mazos.
const ESPECIALES = [
  ['Helada del Páramo', 1, 'helada'], ['Neblina', 1, 'neblina'], ['Aguacero', 1, 'aguacero'], ['Vendaval', 1, 'vendaval'], ['Veranillo', 1, 'veranillo'],
  ['Chiva con Papayera', 2, 'chiva'], ['Candelazo', 1, 'candelazo'], ['Máscara', 1, 'mascara'],
];

// Cada facción tiene dos líderes; se elige uno antes de empezar y se usa una vez por partida.
export const LIDERES = {
  'El Diablo': { faccion: 'mitos', poder: 'diablo', ayuda: 'Juega un clima desde tu mazo.' },
  'La Abuela Cuentera': { faccion: 'mitos', poder: 'abuela', ayuda: 'Recupera a la mano una carta de tu cementerio (no héroes ni espías).' },
  'La Reina del Carnaval': { faccion: 'fiesta', poder: 'carnaval', ayuda: 'Duplica tu fila de distancia en esta ronda.' },
  'El Culebrero': { faccion: 'fiesta', poder: 'culebrero', ayuda: 'Mira 3 cartas al azar de la mano rival y cambias tu unidad sin habilidad más floja por otra del mazo.' },
};
Object.assign(LIDERES, {
  'La Cacica Gaitana': { faccion: 'resistencia', poder: 'gaitana', ayuda: 'Si el cuerpo a cuerpo rival suma 10 o más, destruye su unidad más fuerte.' },
  'Pedro Romero': { faccion: 'resistencia', poder: 'romero', ayuda: 'Duplica tu fila de cuerpo a cuerpo en esta ronda.' },
});
Object.assign(LIDERES, {
  'La Guardabosques': { faccion: 'naturaleza', poder: 'abuela', tope: 5, ayuda: 'Recupera a la mano una carta de fuerza 5 o menos de tu cementerio (no héroes ni espías).' },
  'La Gran Ceiba': { faccion: 'naturaleza', poder: 'ceiba', ayuda: 'Duplica tu fila de asedio en esta ronda.' },
});
Object.assign(LIDERES, {
  'El Cronista': { faccion: 'legado', poder: 'despejar', ayuda: 'Quita todos los climas.' },
  'La Maestra': { faccion: 'legado', poder: 'carnaval', ayuda: 'Duplica tu fila de distancia en esta ronda.' },
});
LIDERES['La Bruja Mayor'] = { faccion: 'mitos', poder: 'romero', ayuda: 'Duplica tu fila de cuerpo a cuerpo en esta ronda.' };
LIDERES['El Polvorero'] = { faccion: 'fiesta', poder: 'ceiba', roba: 1, ayuda: 'Duplica tu fila de asedio en esta ronda y robas 1 carta.' };
LIDERES['Antonia Santos'] = { faccion: 'resistencia', poder: 'anular', ayuda: 'Anula el líder rival, si aún no lo ha usado.' };
LIDERES['El Baquiano'] = { faccion: 'naturaleza', poder: 'romero', ayuda: 'Duplica tu fila de cuerpo a cuerpo en esta ronda.' };
LIDERES['El Ingeniero'] = { faccion: 'legado', poder: 'ceiba', ayuda: 'Duplica tu fila de asedio en esta ronda.' };
export const lideresDe = faccion => Object.keys(LIDERES).filter(n => LIDERES[n].faccion === faccion);

// Reunión por grupo: estas cartas se llaman entre sí aunque tengan distinto nombre.
export const GRUPOS = {
  'Acordeón': 'vallenato', 'Caja Vallenata': 'vallenato', 'Guacharaca': 'vallenato',
  'Marimba de Chonta': 'pacifico', 'Cununos': 'pacifico',
};

export const CLIMAS = { helada: 'C', neblina: 'D', aguacero: 'A', vendaval: 'DA' }; // el Vendaval cae en dos filas

export const AYUDA = {
  'Transformación': 'Mientras llueva en asedio (Aguacero o Vendaval) se vuelve caimán y su fuerza pasa a 9.',
  'Héroe': 'No la afecta ninguna carta ni habilidad.',
  'Aparición': 'Cuando sale de la mesa (quemada o al acabar la ronda), deja un Espanto de fuerza 6 en su fila.',
  'Ñapa': 'Si al jugarla vas perdiendo la ronda, robas 1 carta.',
  'Emboscada': '+4 mientras la fila rival de enfrente tenga más cartas que la tuya.',
  'Aclimatada': 'El clima no la afecta.',
  'Posteridad': '+3 por cada ronda ya jugada.',
  'Espía': 'Va al lado rival y robas 2 cartas.',
  'Médico': 'Revive una unidad de tu cementerio.',
  'Vínculo': 'Las iguales en la fila multiplican su fuerza.',
  'Moral': '+1 a las demás unidades de su fila.',
  'Cuerno': 'Duplica las demás unidades de su fila.',
  'Reunión': 'Trae de la mano y del mazo sus copias y las cartas de su grupo.',
  'Dinastía': 'Trae a todos sus hijos de la mano y del mazo.',
  'Quema': 'Si la fila rival de enfrente suma 10 o más, destruye su unidad más fuerte.',
  helada: 'Las unidades de cuerpo a cuerpo de ambos lados quedan en 1.',
  neblina: 'Las unidades a distancia de ambos lados quedan en 1.',
  aguacero: 'Las unidades de asedio de ambos lados quedan en 1.',
  vendaval: 'Las unidades a distancia y de asedio de ambos lados quedan en 1.',
  veranillo: 'Quita todos los climas.',
  chiva: 'Duplica la fuerza de una fila tuya.',
  candelazo: 'Destruye la unidad más fuerte de la mesa (todas si empatan).',
  mascara: 'Señuelo: ocupa el puesto de una unidad tuya de la mesa y la devuelve a tu mano.',
};

export const FACCIONES = {
  mitos: { nombre: 'Mitos y leyendas', cartas: MITOS, ventaja: 'Noche de espantos', explica: 'al terminar cada ronda, una unidad tuya al azar se queda en la mesa.' },
  fiesta: { nombre: 'Fiesta y cocina', cartas: FIESTA, ventaja: 'Remate de fiesta', explica: 'al ganar una ronda robas 1 carta.' },
  resistencia: { nombre: 'Resistencia', cartas: RESISTENCIA, ventaja: 'Primer golpe', explica: 'decides quién empieza la partida.' },
  naturaleza: { nombre: 'Naturaleza', cartas: NATURALEZA, ventaja: 'Retoño', explica: 'al empezar la tercera ronda vuelve 1 unidad de tu cementerio a la mesa.' },
  legado: { nombre: 'Legado', cartas: LEGADO, ventaja: 'Memoria', explica: 'ganas las rondas empatadas.' },
};

// Todas las cartas que puede llevar el mazo de una facción: las suyas y las especiales.
export const catalogo = faccion => [
  // 'Héroe+Moral' es un héroe que además tiene habilidad.
  ...[...FACCIONES[faccion].cartas, ...NEUTRALES].map(([nombre, copias, fuerza, filas, texto = '', reserva = false]) => {
    const [primera, segunda] = texto.split('+');
    return { nombre, copias, fuerza, filas: filas.split(''), habilidad: segunda ?? primera, heroe: primera === 'Héroe', reserva };
  }),
  ...ESPECIALES.map(([nombre, copias, efecto]) =>
    ({ nombre, copias, fuerza: 0, filas: [], habilidad: '', efecto })),
];

// Armar mazo. Solo se guardan las copias quitadas: { nombre: cuántas }.
// Sin dato guardado, las de reserva están fuera y las demás dentro.
export const MIN_UNIDADES = 23;
// Fiesta tiene más unidades base: con el mínimo general podía botar todo lo flojo y ganaba demasiado.
export const minUnidades = faccion => faccion === 'fiesta' ? 31 : MIN_UNIDADES;
export const copiasEnMazo = (carta, quitadas) => Math.max(0, carta.copias - (quitadas[carta.nombre] ?? (carta.reserva ? carta.copias : 0)));

export function contarMazo(faccion, quitadas = {}) {
  let unidades = 0, especiales = 0, fuerza = 0;
  for (const c of catalogo(faccion)) {
    const n = copiasEnMazo(c, quitadas);
    if (c.efecto) especiales += n; else unidades += n;
    fuerza += n * c.fuerza;
  }
  return { unidades, especiales, total: unidades + especiales, fuerza, valido: unidades >= minUnidades(faccion) };
}

// Si el mazo guardado no cumple el mínimo, se usa el completo.
export function crearMazo(faccion, prefijo, quitadas = {}) {
  let n = 0;
  const usar = quitadas['*'] || contarMazo(faccion, quitadas).valido ? quitadas : {};
  return catalogo(faccion).flatMap(({ copias, ...datos }) =>
    Array.from({ length: copiasEnMazo({ copias, ...datos }, usar) }, () => ({ id: `${prefijo}-${n++}`, ...datos })));
}
