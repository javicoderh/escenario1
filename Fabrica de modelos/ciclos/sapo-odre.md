# Ciclo de movimiento · sapo-odre

**Expediente** · [Ficha](../modelos/sapo-odre/ficha.json) · [Lámina](../modelos/sapo-odre/referencia.png)
**Alcance** · E2 · M3 · Sapo odre · 6 ejemplares junto a las futuras compuertas. [Escena](../modelos/sapo-odre/modelo.blend), [superficie](../modelos/sapo-odre/modelo.glb), [poses](../modelos/sapo-odre/cuerpo.mjs) y [encuentro](../../src/forest-encounter.js).
**Reanudación** · Vuelta 1 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#14--primeras-criaturas-del-bosque). Sacos, choque del proyectil, fin de la ralentización, arco del salto y límite del daño.

## Tareas del modelo

- [x] **C1** Inventariar lámina, rig, dimensiones en juego, módulos, repertorio y variantes.
- [x] **C2** Planificar la identidad, los blancos anatómicos y las señales físicas y visuales.
- [x] **C3** Estudiar el movimiento y diseñar las poses, los apoyos y los tiempos.
- [x] **C4** Construir la actuación en el rig y los materiales.
- [x] **C5** Integrar desplazamiento, contacto, respuesta y efectos en el juego.
- [ ] **C6** Auditar el realismo físico y registrar la evidencia.
- [ ] **C7** Auditar la identidad y el impacto visual a distancia de juego.
- [ ] **C8** Resolver hallazgos, verificar la misma versión y cerrar el expediente.

## Identidad

- **Tres rasgos** · Verrugas sobre piel azul petróleo · Saco izquierdo mayor · Dedos de ventosa y barro ocre.
- **Ritmo y centro de masa** · El muslo se acorta antes del despegue. El lomo se ensancha al plantar las manos y los sacos oscilan al soltar.
- **Firma de combate** · Boca apunta a la posición vista. El salto aterriza en el centro marcado.
- **Firma visual** · Distinguir un saco de dos desde delante y de perfil. Comparar el nivel horizontal del agua con el borde del barro.
- **Límites** · 27 pivotes. [Balance de M3](../../src/hunt-catalog.js) y [tiempos y alcances](../../src/forest-attacks.js).

## Escala y contacto

- **Medidas** · 1,760 × 1,185 × 1,603 m de ancho, alto y fondo en el cuadro 1. Incluye apéndices. Escala 1 y masa de 126 kg.
- **Como blanco** · Lomo · (0, 0,055, 0) bajo la garganta. El volumen cambia al aterrizar.
- **Como atacante** · Boca apunta a la posición vista. El salto aterriza en el centro marcado. Boca a 0,93 m en 123. El disparo alcanza blancos elevados en tres dimensiones. La onda queda a ras de suelo hasta 0,65 m. Busca cubierta tras 3 s fuera de tiro.
- **Prueba de lectura** · Sacos, choque del proyectil, fin de la ralentización, arco del salto y límite del daño. Revisar de frente, ambos perfiles y de espaldas.

## Acciones y variantes

[Estudios por acción](../modelos/sapo-odre/ficha.json) y tomas 1–267 a 30 fps. El juego aplica los desplazamientos de raíz y la respuesta a impactos.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Lámina propia y cuadro 1 | Parpadea tarde y traga antes de saltar. | Respiración y mirada. | Pendiente | Pendiente |
| marcha | Lámina de perfil y dos ciclos de apoyo de Bronce, cuadros 153–174 repetidos. | 0,67 s · Avanzar 0,536 m con apoyo de los discos. | Aproximación lenta. | Pendiente | Pendiente |
| carrera | Lámina de impulso y dos ciclos de trote de Bronce, 175–183 repetidos. | 0,33 s · Recoger las ancas y empujar en saltos cortos de 1,122 m. | Persecución hasta el alcance de ataque. | Pendiente | Pendiente |
| escupitajo | Detalle del paladar y la garganta. Iguana 292–340. | 1,25 s · Inflar solo el saco izquierdo, adelantar la boca y disparar a 0,55 s. | 60 M a 0,55 s. Radio 0,3 m, 10 m/s, máximo 13 m. Barro de 1,8 m durante 3 s, marcha al 80 %. | Pendiente | Pendiente |
| desborde | Fila inferior del sapo e iguana 714–746. | 2,45 s · Hinchado bilateral de 0,55 s, vuelo de 0,60 s y recepción amplia. | 111 F al aterrizar a 1,15 s. Alcance de 7 m, radio 3,2 m. | Pendiente | Pendiente |
| alerta | Wargo 528–536 y lámina propia. | 0,4 s · Elevar la mirada sobre los sacos. | Cambio de rumbo hacia la amenaza. | Pendiente | Pendiente |
| frenada | Wargo 542–552. | 0,24 s · Frenar en los apoyos anteriores y devolver el peso al centro. | Devolver el peso a la base. | Pendiente | Pendiente |
| reaccion | Wargo 544–552. | 0,2 s · Inclinar el lomo y ceder con el cuello manteniendo el desplazamiento del impacto en el juego. | Impulso por masa y recuperación. | Pendiente | Pendiente |
| derrota | Bronce 304–379 y Wargo 542–546. | 0,64 s · Comprimir el cuerpo y cerrar los párpados. | Retirar de combate y comenzar el plazo de 15 s. | Pendiente | Pendiente |
| Regreso al territorio | Reutilizar marcha. | Girar al origen y reanudar la guardia o patrulla. | Terminar la persecución al salir del territorio. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Escupitajo 106–144 y Desborde 145–219. | Medidas de autoría en Blender. Falta observar el contacto en llano y en pendiente. | Pendiente de observación desde la cámara de juego. | C1–C5 implementadas. Sacos, choque del proyectil, fin de la ralentización, arco del salto y límite del daño. |
