// Dibujo de cada carta (carpeta arte/). Las que no aparecen aquí se ven solo con texto.
const ARTE = {
  'El Mohán': 'mohan', 'La Madremonte': 'madremonte', 'La Patasola': 'patasola', 'La Llorona': 'llorona',
  'El Sombrerón': 'sombreron', 'El Silbón': 'silbon', 'La Madre de Agua': 'madre-de-agua', 'La Candileja': 'candileja',
  'Brujas': 'brujas', 'La Bruja Mayor': 'bruja-mayor', 'Duendes': 'duendes', 'Perro Negro': 'perro-negro', 'El Hojarasquín': 'hojarasquin',
  'El Guando': 'guando', 'La Tunda': 'tunda', 'La Muelona': 'muelona', 'La Mula de Tres Patas': 'mula',
  'El Cura sin Cabeza': 'cura', 'El Riviel': 'riviel', 'El Poira': 'poira',
  'El Hombre Caimán': 'hombre-caiman', 'Caimán transformado': 'hombre-caiman-2',
  'Helada del Páramo': 'helada', 'Neblina': 'neblina', 'Aguacero': 'aguacero', 'Veranillo': 'veranillo', 'Vendaval': 'vendaval',
  'Chiva con Papayera': 'chiva', 'Candelazo': 'candelazo', 'Máscara': 'mascara', 'La Papayera': 'papayera',
  'Reina del Bambuco': 'reina', 'El Congo Grande': 'congo', 'El Castillo de Pólvora': 'castillo', 'El Cacique': 'cacique',
  'Hijo del Cacique': 'hijo', 'Sancocho': 'sancocho', 'La Tambora': 'tambora', 'Arepas': 'arepas', 'Hormigas Culonas': 'hormigas',
  'El Tintero': 'tintero', 'La Chismosa': 'chismosa', 'El Colado': 'colado', 'La Marimonda': 'marimonda', 'El Gaitero': 'gaitero',
  'El Diablo': 'diablo', 'La Abuela Cuentera': 'abuela', 'La Reina del Carnaval': 'carnaval', 'El Culebrero': 'culebrero',
  'El Campeón de Tejo': 'tejo', 'El Trapiche': 'trapiche', 'Ají Bravo': 'aji',
  'El Ánima Sola': 'anima',
  'El Gritón': 'griton',
  'La Mojana': 'mojana',
  'El Bracamonte': 'bracamonte',
  'La Mancarita': 'mancarita',
  'La Viudita': 'viudita',
  'El Tunjo de Oro': 'tunjo',
  'Acordeón': 'acordeon',
  'Caja Vallenata': 'caja',
  'Guacharaca': 'guacharaca',
  'Marimba de Chonta': 'marimba',
  'Cununos': 'cununos',
  'Las Gaitas': 'gaitas',
  'Achiras': 'achiras',
  'El Tendero': 'tendero',
  'El Raspadero': 'raspadero',
  'La Lechona': 'lechona',
  'La Bandeja Paisa': 'bandeja',
  'La Vaca Loca': 'vacaloca',
  'La Cumbiambera': 'cumbiambera',
  'El Garabato': 'garabato',
  'El Polvorero': 'polvorero',
  'Espanto': 'espanto',
  // Legado
  'Antonio Nariño': 'narino',
  'Simón Bolívar': 'bolivar',
  'Débora Arango': 'arango',
  'El Pueblo': 'pueblo',
  'Expedición Botánica': 'botanica',
  'Jorge Eliécer Gaitán': 'gaitan',
  'Gabriel García Márquez': 'marquez',
  'Manuel Elkin Patarroyo': 'patarroyo',
  'Policarpa Salavarrieta': 'policarpa',
  'El Pregonero': 'pregonero',
  'El Tertuliano': 'tertuliano',
  'José Celestino Mutis': 'mutis',
  'Francisco José de Caldas': 'caldas',
  'Julio Garavito': 'garavito',
  'Rafael Pombo': 'pombo',
  'Soledad Acosta de Samper': 'acosta',
  'María Cano': 'cano',
  'Rufino José Cuervo': 'cuervo',
  'La Imprenta': 'imprenta',
  'El Ferrocarril': 'ferrocarril',
  'José Asunción Silva': 'silva',
  'Manuel Quintín Lame': 'lame',
  'Virginia Gutiérrez de Pineda': 'gutierrez',
  'Orlando Fals Borda': 'fals',
  'El Observatorio': 'observatorio',
  'La Cartilla': 'cartilla',
  'La Comisión Corográfica': 'corografica',
  'El Cronista': 'cronista',
  'La Maestra': 'maestra',
  'El Ingeniero': 'ingeniero',
  // Naturaleza
  'El Jaguar': 'jaguar',
  'El Cóndor de los Andes': 'condor',
  'La Anaconda': 'anaconda',
  'Chigüiros': 'chiguiros',
  'Guacamayas': 'guacamayas',
  'Titíes': 'tities',
  'Oso de Anteojos': 'oso-anteojos',
  'Rana Dorada': 'rana-dorada',
  'Frailejón': 'frailejon',
  'El Colibrí': 'colibri',
  'La Zarigüeya': 'zarigueya',
  'El Búho Currucutú': 'buho',
  'El Caimán Llanero': 'caiman',
  'La Danta': 'danta',
  'El Delfín Rosado': 'delfin',
  'El Puma': 'puma',
  'La Palma de Cera': 'palma',
  'El Volcán Galeras': 'galeras',
  'Venado de Páramo': 'venado',
  'Lagartija Paramuna': 'lagartija',
  'El Manatí': 'manati',
  'El Oso Hormiguero': 'hormiguero',
  'El Guadual': 'guadual',
  'El Turpial': 'turpial',
  'El Ocelote': 'ocelote',
  'La Guardabosques': 'guardabosques',
  'La Gran Ceiba': 'ceiba',
  'El Baquiano': 'baquiano',
  // Resistencia
  'Benkos Biohó': 'benkos',
  'El Cacique Calarcá': 'calarca',
  'El Cacique Tundama': 'tundama',
  'Cimarrones del Palenque': 'cimarrones',
  'Comuneros': 'comuneros',
  'Guerreros Pijaos': 'pijaos',
  'José Antonio Galán': 'galan',
  'Manuela Beltrán': 'beltran',
  'Vigía del Monte': 'vigia',
  'La Mensajera': 'mensajera',
  'El Arriero': 'arriero',
  'Curandera del Palenque': 'curandera',
  'Boga del Magdalena': 'boga',
  'Macheteros': 'macheteros',
  'Honderos': 'honderos',
  'Lanceros del Llano': 'lanceros',
  'Catapulta de Guadua': 'catapulta',
  'Derrumbe del Cerro': 'derrumbe',
  'Flecheros Yariguíes': 'yariguies',
  'Guerrilla de los Almeyda': 'almeyda',
  'Cacique Pipatón': 'pipaton',
  'Guerreros Panches': 'panches',
  'Cañón de Guadua': 'canon',
  'Tamborero del Palenque': 'tamborero',
  'Mercedes Ábrego': 'abrego',
  'La Cacica Gaitana': 'gaitana',
  'Pedro Romero': 'romero',
  'Antonia Santos': 'antonia-santos',
};
export const dibujo = nombre => ARTE[nombre] ? `arte/${ARTE[nombre]}.svg` : null;

// Iconos de las filas: espada, arco y flecha, y torre.
export const NOMBRE_FILA = { C: 'Cuerpo a cuerpo', D: 'Distancia', A: 'Asedio' };
const ICONO_FILA = {
  C: '<path transform="rotate(45 12 12)" d="M12 0l3 4v11h4v3h-5.5v3.5h1V24h-5v-2.5h1V18H5v-3h4V4Z"/>', // espada
  D: '<path d="M6 2c9 3 9 17 0 20v-2c6-3 6-13 0-16Z"/><path d="M2 11h15v-3l6 4-6 4v-3H2Z"/>', // arco y flecha
  A: '<path d="M4 3h4v3h2V3h4v3h2V3h4v7l-2 2v9h-4v-4a2 2 0 0 0-4 0v4H6v-9l-2-2Z"/>', // torre
};
export const icono = f => `<svg class="icono" viewBox="0 0 24 24" role="img" aria-label="${NOMBRE_FILA[f]}">${ICONO_FILA[f]}</svg>`;
export const iconos = filas => filas.map(icono).join('');

// Iconos de las habilidades: rellenos y simples, para que se lean en una carta pequeña.
const trazo = d => `<path fill="none" stroke="currentColor" stroke-width="3.5" d="${d}"/>`;
const ICONO_HABILIDAD = {
  'Moral': trazo('M12 3v18M3 12h18'), // más
  'Médico': '<path d="M12 21C0 13 3 3 9 4q2 0 3 3q1-3 3-3c6-1 9 9-3 17Z"/>', // corazón
  'Espía': '<path fill-rule="evenodd" d="M1 12Q12-1 23 12Q12 25 1 12ZM12 8a4 4 0 1 0 .1 0Z"/>', // ojo
  'Vínculo': trazo('M8 6a6 6 0 1 0 .1 0M16 6a6 6 0 1 0 .1 0'), // dos anillos
  'Quema': '<path d="M12 1c1 7 8 8 8 14a8 8 0 0 1-16 0c0-4 3-6 3-9q3 2 3 4q3-3 2-9Z"/>', // llama
  'Reunión': '<circle cx="12" cy="6" r="5"/><circle cx="6" cy="17" r="5"/><circle cx="18" cy="17" r="5"/>', // tres juntos
  'Dinastía': '<path d="M2 6l5 5 5-8 5 8 5-5-2 15H4Z"/>', // corona
  'Cuerno': '<path d="M2 4q1 13 20 9v8Q2 25 2 4Z"/>', // cuerno
  'Aparición': '<path fill-rule="evenodd" d="M4 23V10a8 8 0 0 1 16 0v13l-4-3-4 3-4-3ZM9 8a2 2 0 1 0 .1 0ZM15 8a2 2 0 1 0 .1 0Z"/>', // espanto
  'Ñapa': '<path d="M2 7h8V2h4v5h8v5H2ZM4 14h7v9H4ZM13 14h7v9h-7Z"/>', // regalo
  'Emboscada': '<path d="M12 1l11 21H1ZM10.5 8v7h3V8ZM10.5 17v3h3v-3Z" fill-rule="evenodd"/>', // alerta
  'Aclimatada': '<path d="M1 13a11 11 0 0 1 22 0ZM10.5 13h3v7a4 4 0 0 1-7 2l2-2q2 2 2-1Z"/>', // paraguas
  'Posteridad': '<path d="M4 1h16v4l-6 7 6 7v4H4v-4l6-7-6-7Z"/>', // reloj de arena
};
export const iconoHabilidad = h => ICONO_HABILIDAD[h] ? `<svg viewBox="0 0 24 24" role="img" aria-label="${h}">${ICONO_HABILIDAD[h]}</svg>` : '';
export const sello = h => ICONO_HABILIDAD[h] ? `<em class="hab">${iconoHabilidad(h)}</em>` : '';

// Iconos de los menús, dibujados con trazo.
const ICONO_MENU = {
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  personas: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14c3 .5 4 3 4 6"/>',
  cartas: '<rect x="3" y="6" width="11" height="15" rx="2"/><path d="M9 3h9a2 2 0 0 1 2 2v12"/>',
  ajustes: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
  rayo: '<path d="M13 2 4 14h7l-1 8 10-13h-7Z"/>',
  copa: '<path d="M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v5M8 21h8"/>',
  celular: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/>',
  wifi: '<path d="M3 9a13 13 0 0 1 18 0M6 13a9 9 0 0 1 12 0M9 17a4 4 0 0 1 6 0M12 20v.5"/>',
  vela: '<path d="M12 2c4 4 2 8 0 8s-4-4 0-8ZM9 13h6v8H9Z"/>',
  fuego: '<path d="M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 1-3 0-6 2-10Z"/>',
  diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6Z"/>',
};
export const dibujoMenu = n => `<svg class="trazo" viewBox="0 0 24 24" aria-hidden="true">${ICONO_MENU[n]}</svg>`;

// Escudo de cada facción: [color del campo, figura].
const ESCUDOS = {
  // luna y ojos en la noche
  mitos: ['#3b2a63', '<path d="M62 24a20 20 0 1 0 14 32 17 17 0 0 1-14-32Z" fill="#f6e7b0"/><ellipse cx="38" cy="72" rx="6" ry="4" fill="#ffb02e"/><ellipse cx="60" cy="72" rx="6" ry="4" fill="#ffb02e"/><path d="M38 68v8M60 68v8" stroke="#2a1b10" stroke-width="2"/>'],
  // tambora con sus baquetas
  fiesta: ['#b8461f', '<path d="M30 46v30c0 11 40 11 40 0V46Z" fill="#c98a45"/><path d="M30 52l10 26 10-24 10 24 10-26" fill="none" stroke="#fff0d0" stroke-width="2.5"/><ellipse cx="50" cy="46" rx="20" ry="8" fill="#fff0d0" stroke="#7a4a20" stroke-width="3"/><path d="M26 22l22 22M74 22L52 44" stroke="#ffe3a0" stroke-width="5" stroke-linecap="round"/>'],
  // lanzas cruzadas y cadena rota
  resistencia: ['#8d2323', '<path d="M27 76L68 30M73 76L32 30" stroke="#d9a35c" stroke-width="5" stroke-linecap="round"/><path d="M63 24l14-5-4 15ZM37 24l-14-5 4 15Z" fill="#e8eef2"/><path d="M42 80h-6a7 7 0 0 1 0-14h6M58 66h6a7 7 0 0 1 0 14h-6" fill="none" stroke="#f6e7b0" stroke-width="4" stroke-linecap="round"/>'],
  // palma de cera y montañas
  naturaleza: ['#1f6b45', '<path d="M18 80l20-24 12 14 12-18 20 28Z" fill="#0f4a30"/><path d="M50 84V36" stroke="#e9d9a8" stroke-width="5" stroke-linecap="round"/><path d="M50 36C38 22 26 26 22 40c10-8 18-8 28-4C62 22 74 26 78 40c-10-8-18-8-28-4C46 22 50 18 50 14c4 6 6 12 0 22Z" fill="#a8d86a"/>'],
  // libro abierto y pluma
  legado: ['#1f4a78', '<path d="M20 56q15-8 30 2 15-10 30-2v24q-15-7-30 2-15-9-30-2Z" fill="#f4e6c4"/><path d="M50 58v24M27 63q8-2 16 1M27 70q8-2 16 1M57 64q8-3 16-1M57 71q8-3 16-1" stroke="#8a6a3f" stroke-width="2" fill="none"/><path d="M46 52C48 34 60 20 76 18c0 16-10 28-24 30Z" fill="#ffd36b"/><path d="M46 56L66 30" stroke="#7a3118" stroke-width="2.5" stroke-linecap="round"/>'],
};
export const escudo = faccion => {
  const [color, figura] = ESCUDOS[faccion];
  return `<svg class="escudo" viewBox="0 0 100 110" aria-hidden="true"><path d="M50 3L94 14v40c0 27-20 43-44 53C26 97 6 81 6 54V14Z" fill="${color}" stroke="#e9ad4f" stroke-width="5" stroke-linejoin="round"/>${figura}</svg>`;
};
