# Ciclo de movimiento · loto-de-agua

**Expediente** · [Ficha](../modelos/loto-de-agua/ficha.json) · [Lámina](../modelos/loto-de-agua/referencia.png)
**Alcance** · D3 · Flor de origen, fuentes, receptoras y loto de cubierta. C4 y C5 registran la animación y la integración existentes.
**Reanudación** · Vuelta 2 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#13--loto-de-agua-y-sakura-lobo). Seguir los sépalos al variar la carga y comparar color, apertura y viento de cerca y lejos.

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

- El capullo se convierte en copa y abre una estrella con centro de oro. Cada flor conserva su pigmento, giro, anchura y curvatura dentro de la familia brasa, sakura o luna. La apertura y la luz distinguen los estados.
- Los sépalos se apoyan en el centro de la hoja, sin tallo. El viento del mar flexiona y retuerce los 25 pétalos en tres capas de 9, 9 y 7. La hoja queda en el agua. En cubierta se ve la unión al mástil.
- Intercambia energía con el velero. No ataca, recibe daño ni responde al empuje. La selección informativa, la navegación y el vínculo de energía son independientes del combate.

## Escala y contacto

- [Escena de trabajo](../modelos/loto-de-agua/modelo.blend) · Fotogramas 1, 31 y 61 a 30 fps. El ancho pasa de 1,96 a 3,76 y 6,57 m. La altura baja de 3,62 a 3,10 y 2,60 m con el pie en cero. La flor abierta mide 6,42 m de fondo.
- La [escala](../../src/lotus-scale.js) divide el diámetro deseado por el círculo envolvente de 6,778455 m. La flor de origen mide 2 m de diámetro. Las [clases del campo](../../src/lotus-energy.js) usan 2, 3, 5, 8, 13 o 20 m por defecto.
- El [loto de cubierta](../../src/boat-lotus.js) parte de 1,40 m y sigue la escala del velero. El enlace se proyecta desde el centro local transformado al mundo. El [campo](../../src/lotus-field.js) orienta el pie con la normal del agua.

## Acciones y variantes

El [visor](../modelos/loto-de-agua/modelo.mjs) selecciona tres superficies en dos segundos. En partida, [cada pétalo](../../src/lotus.js) se flexiona según la apertura, el viento y el tiempo. Los dos segundos corresponden al estudio del taller.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | visor · fase 0–1 | Corola abierta con el receptáculo visible. | Los sépalos tocan el plano de apoyo. | Pendiente | Pendiente |
| apertura | visor · 0 → 0,50 → 1 | Capullo, copa y estrella. La superficie cambia al 25 % y al 75 %. | El centro crece al separarse las puntas. | Pendiente | Pendiente |
| origen | Garden.jsx · navegación y vista libre | En navegación sigue la fracción de energía. En vista libre usa la apertura de escena. | El anclaje sigue altura e inclinación de la ola. | Pendiente | Pendiente |
| fuente | lotus-energy.js · entrega y recarga | Se cierra al ceder energía. Una fuente agotada exige salir del radio antes de reconectar. | La transferencia va de la flor al velero. | Pendiente | Pendiente |
| receptora | lotus-field.js · carga y restauración | Se abre con la carga. Al completarse enciende el centro y refuerza el brillo. | El velero alimenta la flor hasta su capacidad. | Pendiente | Pendiente |
| cambio de detalle | lotus-field.js · cerca y lejos | Pasa de pétalos articulados a una instancia con la misma fracción de energía. | Comparar silueta, color, viento y halo al cambiar la distancia. | Pendiente | Pendiente |
| cubierta | boat-lotus.js · giro y escora | La carga del barco gobierna apertura y saturación. | Seguir la base en el mástil y el extremo del enlace en la corona. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Escena y fuentes GLSL · apertura y variantes en el código vigente | Dimensiones, apoyos y cálculo de escala documentados. Falta observar ola y escora. | Lámina y tres estados identificados. Falta observar luz y distancia. | C1–C5 registradas. C6 y C7 pendientes en agua y cubierta. |
| 2 · 27 de diciembre de 2026 | Capullo, copa y corola abierta en Blender, campo y cubierta | Eliminado el tallo. Inserción a 0,24 m y centro a 1,06 m en el modelo. Las puntas responden al viento y el anclaje sigue la normal de la ola. | Tres familias de color, variación por identidad y el mismo diseño de 9 + 9 + 7 pétalos en las instancias lejanas. | Comparar en partida el apoyo, el cambio de detalle y la lectura de la carga. C6 y C7 pendientes. |
