// Datos de las cartas (ver CARTAS.md). Las habilidades se guardan pero se activan en la etapa 4.
// [nombre, copias, fuerza, filas, habilidad]
const MITOS = [
  ['El Mohán', 1, 10, 'C', 'Héroe'], ['La Madremonte', 1, 10, 'D', 'Héroe'], ['La Patasola', 1, 10, 'C', 'Héroe'],
  ['La Llorona', 1, 4, 'D', 'Espía'], ['El Sombrerón', 1, 2, 'C', 'Espía'], ['El Silbón', 1, 1, 'D', 'Espía'],
  ['La Madre de Agua', 1, 3, 'D', 'Médico'], ['La Candileja', 1, 6, 'A', 'Quema'],
  ['Brujas', 3, 4, 'D', 'Vínculo'], ['Duendes', 3, 2, 'C', 'Reunión'], ['Perro Negro', 2, 4, 'C', 'Vínculo'],
  ['El Hojarasquín', 1, 2, 'C', 'Moral'], ['El Guando', 1, 6, 'A'], ['La Tunda', 1, 6, 'C'], ['La Muelona', 1, 5, 'C'],
  ['La Mula de Tres Patas', 1, 5, 'A'], ['El Cura sin Cabeza', 1, 5, 'D'], ['El Riviel', 1, 8, 'A'], ['El Poira', 1, 4, 'CD'],
];

const FIESTA = [
  ['Reina del Bambuco', 1, 10, 'D', 'Héroe'], ['El Congo Grande', 1, 10, 'C', 'Héroe'], ['El Castillo de Pólvora', 1, 10, 'A', 'Héroe'],
  ['El Cacique', 1, 6, 'D', 'Dinastía'], ['Hijo del Cacique', 4, 3, 'D'], ['Sancocho', 1, 5, 'A', 'Médico'],
  ['La Tambora', 1, 3, 'D', 'Moral'], ['Arepas', 3, 3, 'C', 'Vínculo'], ['Hormigas Culonas', 3, 2, 'C', 'Reunión'],
  ['El Tintero', 1, 1, 'C', 'Espía'], ['La Chismosa', 1, 4, 'D', 'Espía'], ['El Colado', 1, 2, 'C', 'Espía'],
  ['La Marimonda', 1, 5, 'CD'], ['El Gaitero', 1, 6, 'D'], ['El Campeón de Tejo', 1, 7, 'A'], ['El Trapiche', 1, 8, 'A'],
  ['Ají Bravo', 1, 3, 'C', 'Quema'],
];

export const FACCIONES = {
  mitos: { nombre: 'Mitos y leyendas', cartas: MITOS },
  fiesta: { nombre: 'Fiesta y cocina', cartas: FIESTA },
};

export function crearMazo(faccion, prefijo) {
  let n = 0;
  return FACCIONES[faccion].cartas.flatMap(([nombre, copias, fuerza, filas, habilidad = '']) =>
    Array.from({ length: copias }, () => ({
      id: `${prefijo}-${n++}`, nombre, fuerza, filas: filas.split(''), habilidad,
    })));
}
