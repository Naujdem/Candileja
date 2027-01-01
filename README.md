# Candileja

Juego de cartas para celular, con mitos, leyendas y cultura de Colombia. Sus reglas se inspiran en el minijuego de cartas de The Witcher 3, con nombre, personajes y dibujos propios. Es para uso personal y entre amigos.

## Reglas base

- Cada jugador empieza con 10 cartas y puede cambiar 2.
- En su turno juega una carta o pasa. Quien pasa no juega más en esa ronda.
- Tres filas: cuerpo a cuerpo, distancia y asedio.
- Gana la ronda quien sume más puntos. Gana la partida quien se lleve 2 de 3 rondas.

## Facciones

| Facción | Ventaja | Líderes |
|---|---|---|
| Mitos y leyendas | Noche de espantos: tras cada ronda, una unidad tuya se queda en la mesa | El Diablo, La Abuela Cuentera, La Bruja Mayor |
| Fiesta y cocina | Remate de fiesta: al ganar una ronda robas 1 carta | La Reina del Carnaval, El Culebrero, El Polvorero |
| Resistencia | Primer golpe: decides quién empieza | La Cacica Gaitana, Pedro Romero, Antonia Santos |
| Naturaleza | Retoño: en la tercera ronda vuelve 1 unidad de tu descarte | La Guardabosques, La Gran Ceiba, El Baquiano |
| Legado | Memoria: ganas las rondas empatadas | El Cronista, La Maestra, El Ingeniero |

Todas las cartas, habilidades y reglas de detalle están en [CARTAS.md](CARTAS.md).

## Modos de juego

- **Un solo jugador:** partida rápida contra la IA (con selector de nivel), torneo y partidas en grupo.
- **En el mismo celular:** dos jugadores, torneo de 2 a 8 personas y partidas en grupo.
- **En grupo (3 o 4):** todos contra todos, todos contra uno y duelo en equipo.
- **Entre celulares:** por zona WiFi sin datos o a distancia con código, con torneo cercano (zona WiFi) y a distancia, y lista de amigos.

## Ruta

- [x] 1. **Diseño:** facciones y lista de unas 60 cartas, sin programar.
- [x] 2. **Motor básico:** tablero, turnos, pasar y 3 rondas, con cartas sin dibujos.
- [x] 3. **IA sencilla:** para poder jugar y probar.
- [x] 4. **Habilidades:** por grupos, probando cada una.
- [x] 5. **Arte SVG:** todas las cartas tienen dibujo; cada dibujo está en `arte/`.
- [x] 6. **Extras**, en este orden:
  - [x] Líderes, con sus dibujos.
  - [x] IA difícil, con selector de nivel en la pantalla de inicio.
  - [x] Sonidos, que se puedan apagar en Ajustes.
  - [x] Armar mazo (pantalla nueva), por sesiones:
    - [x] 1. Quitar y devolver cartas, mínimo de 23 unidades (31 en Fiesta), guardado en el celular y usado al jugar.
    - [x] 2. Filtros por fila y tipo, resumen del mazo y mejor vista en horizontal.
- [ ] 7. **Online**, en este orden:
  - [ ] Partida entre dos celulares con QR por zona WiFi, sin gastar datos (hecha; falta probarla en celulares).
  - [ ] Online a distancia con código (Supabase): hecho; falta probarlo en celulares.
  - [ ] Lista de amigos: hecha; falta probarla en celulares.
  - [ ] APK para conectarse sin QR: por definir, en varias etapas.

## Forma de trabajo

- Se avanza por etapas, y cada una termina en algo que se pueda probar en el celular.
- Reglas, cartas, IA y dibujos van en archivos separados.

## Para después

- Modo carrera, con un tutorial que también sirva de primera partida.

## Instalar y jugar sin datos

Abrir https://candilejaa.vercel.app/ una vez con internet y, en Chrome, menú ⋮ → **Instalar aplicación** (o **Agregar a pantalla principal**). Después funciona sin conexión.

## Dos celulares sin datos

Uno comparte zona WiFi y el otro se conecta. En el inicio, **Zona WiFi (sin datos)**: uno toca Crear y el otro Unirme, y se escanean los dos códigos QR (WebRTC, sin servidor). Si se corta, se vuelven a enlazar y la partida sigue, siempre que no se haya cerrado el juego en quien toque Crear.

## Jugar a distancia

En el inicio, **A distancia (con código)**: uno crea la sala y le manda el código al otro. Usa el tiempo real de Supabase; la dirección y la clave pública van en `js/config.js`. Si se corta la señal, se reconecta solo, siempre que no se haya cerrado el juego en quien creó la sala.

## Probar

Sirve cualquier servidor de archivos, sin instalar nada: `python3 -m http.server` y abrir `http://localhost:8000`. Mantén presionada una carta para verla en grande. En ⚙ Ajustes se elige la orientación y se apaga el sonido. Pruebas del motor: `node --test`.

Antes de empezar se elige líder; en la partida se toca su retrato para usarlo.
