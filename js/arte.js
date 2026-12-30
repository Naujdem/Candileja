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
