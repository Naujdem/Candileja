// Dibujo de cada carta (carpeta arte/). Las que no aparecen aquí se ven solo con texto.
const ARTE = {
  'El Mohán': 'mohan', 'La Madremonte': 'madremonte', 'La Patasola': 'patasola', 'La Llorona': 'llorona',
  'El Sombrerón': 'sombreron', 'El Silbón': 'silbon', 'La Madre de Agua': 'madre-de-agua', 'La Candileja': 'candileja',
  'Brujas': 'brujas', 'Duendes': 'duendes', 'Perro Negro': 'perro-negro', 'El Hojarasquín': 'hojarasquin',
  'El Guando': 'guando', 'La Tunda': 'tunda', 'La Muelona': 'muelona', 'La Mula de Tres Patas': 'mula',
  'El Cura sin Cabeza': 'cura', 'El Riviel': 'riviel', 'El Poira': 'poira',
  'Helada del Páramo': 'helada', 'Neblina': 'neblina', 'Aguacero': 'aguacero', 'Veranillo': 'veranillo',
  'Chiva con Papayera': 'chiva', 'Candelazo': 'candelazo', 'Máscara': 'mascara',
  'Reina del Bambuco': 'reina', 'El Congo Grande': 'congo', 'El Castillo de Pólvora': 'castillo', 'El Cacique': 'cacique',
  'Hijo del Cacique': 'hijo', 'Sancocho': 'sancocho', 'La Tambora': 'tambora', 'Arepas': 'arepas', 'Hormigas Culonas': 'hormigas',
  'El Tintero': 'tintero', 'La Chismosa': 'chismosa', 'El Colado': 'colado', 'La Marimonda': 'marimonda', 'El Gaitero': 'gaitero',
  'El Diablo': 'diablo', 'La Abuela Cuentera': 'abuela', 'La Reina del Carnaval': 'carnaval', 'El Culebrero': 'culebrero',
  'El Campeón de Tejo': 'tejo', 'El Trapiche': 'trapiche', 'Ají Bravo': 'aji',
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
