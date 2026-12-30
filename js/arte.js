// Dibujo de cada carta (carpeta arte/). Las que no aparecen aquí se ven solo con texto.
const ARTE = {
  'El Mohán': 'mohan', 'La Madremonte': 'madremonte', 'La Patasola': 'patasola', 'La Llorona': 'llorona',
  'El Sombrerón': 'sombreron', 'El Silbón': 'silbon', 'La Madre de Agua': 'madre-de-agua', 'La Candileja': 'candileja',
  'Brujas': 'brujas', 'Duendes': 'duendes', 'Perro Negro': 'perro-negro', 'El Hojarasquín': 'hojarasquin',
  'El Guando': 'guando', 'La Tunda': 'tunda', 'La Muelona': 'muelona', 'La Mula de Tres Patas': 'mula',
  'El Cura sin Cabeza': 'cura', 'El Riviel': 'riviel', 'El Poira': 'poira',
  'Helada del Páramo': 'helada', 'Neblina': 'neblina', 'Aguacero': 'aguacero', 'Veranillo': 'veranillo',
  'Chiva con Papayera': 'chiva', 'Candelazo': 'candelazo', 'Máscara': 'mascara',
};
export const dibujo = nombre => ARTE[nombre] ? `arte/${ARTE[nombre]}.svg` : null;
