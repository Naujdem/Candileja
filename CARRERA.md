# Modo carrera: Las velas apagadas

Plan del modo carrera. El tutorial (opcional), los diálogos de jefes (`js/historia.js`) y los logros ya están hechos.

## Historia

El país se quedó a oscuras y cada territorio guarda una vela. El jugador sale a recuperarlas.

## Ruta

1. Elige una facción.
2. La primera vez puede jugar el tutorial (opcional).
3. Recorre los otros cuatro territorios en círculo, siguiendo el orden de la tabla.
4. Juega la final contra un espejo de su facción, con el mazo completo.

| Facción | Territorio |
|---|---|
| Mitos y leyendas | Las noches del Tolima Grande |
| Fiesta y cocina | La costa en carnaval |
| Resistencia | Los palenques |
| Naturaleza | Selva, llano y páramo |
| Legado | La sabana letrada |

Después de Legado sigue Mitos. Cada ruta tiene 21 duelos (más el tutorial, que es opcional) y hay una ruta por facción.

## Duelos y premios

En cada territorio hay 5 duelos:

| Duelo | Carta propia | Estampita rival | Otro premio |
|---|---|---|---|
| 1. Normal | 1 | 1 | |
| 2. Regla especial | | 1 | |
| 3. Regla especial | 1 | 1 | |
| 4. Primer líder | | 1 | |
| 5. Jefe | 1 | 1 | 1 especial; la carta rival también entra al mazo de esa facción |

La final da 1 carta propia. El premio se ve antes de jugar.

Ideas de reglas especiales: clima permanente, sin usar líder, empezar con 8 cartas, ganar sin héroes.

## Cartas

- Cada facción usa solo sus cartas, La Papayera y las especiales. El álbum es compartido entre rutas.
- Mazo inicial: 18 unidades de la facción (26 en Fiesta) más La Papayera, sin héroes, y 4 de las 8 especiales.
- En una ruta se ganan 13 cartas propias y 4 especiales: con eso se completa la facción, reserva incluida.
- La estampita rival solo llena el álbum. La del jefe, además, se puede usar al jugar esa facción.
- Si una carta propia ya se tiene, ese premio se cambia por un adorno (por ejemplo, un reverso de carta).

## Dificultad

- Cada ruta empieza fácil: los rivales tienen mazos recortados que mejoran duelo a duelo, de IA Normal a Difícil.
- Las rutas siguientes cambian las reglas especiales y el orden, no la fuerza.
- Al perder se repite sin castigo. Los duelos ganados se pueden volver a jugar.
- **Modo Leyenda** (opcional, tras terminar una ruta): mazo completo, IA Difícil, rivales fuertes y premios de adorno.

## Álbum de estampitas

- Logos de las facciones arriba y una pestaña **Comunes** (La Papayera y especiales).
- Fondo de papel, un color por facción, contador ("18 de 31") y sonido de pasar página.
- Las cartas que faltan se ven en silueta.
- Al tocar una: dibujo grande, quién o qué es, por qué importa, cómo se usa y etiqueta (historia, mito, animal, comida o tradición).
- Son cerca de 190 textos: hacerlos por facción y revisar los datos.

## Logros

| Logro | Cómo se gana |
|---|---|
| Primera vela | Completar el primer territorio |
| País encendido | Terminar una ruta |
| Las cinco llamas | Terminar las cinco rutas |
| Sin un rasguño | Ganar a un jefe 2 a 0 |
| Coleccionista | Llenar la página de una facción |
| Álbum completo | Tener todas las estampitas |

## Guardado y diálogos

- Una partida guardada por facción.
- Código para exportar e importar el progreso.
- Dos o tres líneas antes y después de cada jefe, que se puedan saltar.

La partida rápida y el online no cambian: siguen con todas las cartas.

## Etapas

1. Mazo de carrera, guardado y un territorio con sus 5 duelos.
2. Premios y álbum (primero sin textos).
3. Los demás territorios y la final, ajustando el balance con simulaciones.
4. Textos de las estampitas, por facción.
5. Tutorial, diálogos y logros.
6. Modo Leyenda.

## Notas técnicas

- `crearMazo` (en `js/cartas.js`) usa el mazo completo si hay menos de 23 unidades (31 en Fiesta). La carrera necesita un mínimo propio.
- `crearPartida` ya recibe las cartas quitadas de cada jugador: sirve para recortar los mazos rivales.

## Por definir al programar

- Qué cartas exactas trae cada mazo inicial y en qué orden se ganan.
- Si los tres líderes propios están disponibles desde el principio.
- Qué regla especial lleva cada duelo.
