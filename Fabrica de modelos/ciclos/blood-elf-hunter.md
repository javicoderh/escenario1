# Ciclo de movimiento · blood-elf-hunter

**Expediente** · [Ficha](../modelos/blood-elf-hunter/ficha.json) · [Lámina](../modelos/blood-elf-hunter/referencia.png)
**Alcance** · Cazadora · [Control en partida](../../src/archery.js) · [Estudio del gesto](../referencias/ataques-etapa-11.md).
**Reanudación** · Iteración 4 · C6 y C7 · Perder el blanco entre flechas y comprobar la cuerda al aterrizar bajo ataque. [Guía de revisión](../../trama/PRUEBAS-ALBA-BOSQUE.md#11--giros-saltos-y-transiciones-acrobáticas).

## Tareas del modelo

- [x] **C1** Inventariar lámina, rig, dimensiones en juego, módulos, repertorio y variantes.
- [x] **C2** Planificar la identidad, los blancos anatómicos y las señales físicas y visuales.
- [ ] **C3** Estudiar el movimiento y diseñar las poses, los apoyos y los tiempos.
- [ ] **C4** Construir la actuación en el rig y los materiales.
- [ ] **C5** Integrar desplazamiento, contacto, respuesta y efectos en el juego.
- [ ] **C6** Auditar el realismo físico y registrar la evidencia.
- [ ] **C7** Auditar la identidad y el impacto visual a distancia de juego.
- [ ] **C8** Resolver hallazgos, verificar la misma versión y cerrar el expediente.

## Identidad

- **Tres rasgos de la lámina** · Orejas largas, alas rojas y arco fénix.
- **Ritmo y centro de masa** · El hombro sostiene la cuerda, los dedos se separan y el pecho absorbe el retroceso.
- **Firma de combate** · La muesca inicia la trayectoria de cada flecha.
- **Firma visual** · Revisar el aviso de perfil, la salida desde atrás y el contacto en tres cuartos.
- **Límites** · Mantener daño base, cadencia y recargas. Medir antes de dar por válidos el alcance y la recuperación.

## Escala y contacto

- **Medidas** · Pose de carga · 2,65 × 2,58 × 1,52 m · 75 kg. Queda medir la altura útil por postura.
- **Como blanco** · El torso queda entre el arco y las alas.
- **Como atacante** · La muesca inicia la trayectoria de cada flecha.
- **Diferencia de tamaño** · Comparar el slime, un rival de talla similar y el torso alto. Registrar también un fallo por altura o por pérdida del blanco.
- **Prueba de lectura** · Frente, flanco y espalda, primero con efectos y después sin ellos.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Pose de carga | Recuperar el apoyo y mantener la respiración. | Sin contacto ofensivo. | Pendiente | Pendiente |
| caminata | Ficha · 225–256 del chamán y 122–153 de la elfa a 30 fps | Doble apoyo. El tobillo avanza mientras se retrasa la mano del mismo lado. En la vuelta del brazo la mano derecha llega a quedar detrás del codo. | Conservar oposición, mantener el antebrazo flexionado durante el recobro y respetar el ancho de las botas. | Pendiente | Pendiente |
| sprint | Ficha · 257–284 del chamán y 154–181 de la elfa a 30 fps | En media fase el tobillo derecho alcanza 71 cm y la mano contraria bombea junto al pecho. | Bajar el torso, sostener la flexión del codo en el barrido hacia atrás y despejar faldones. | Pendiente | Pendiente |
| vuelo | Ficha · Vuelo de la elfa 182–277 a 30 fps | La raíz inicia la elevación y las puntas suben con retraso. La muñeca del arco apenas oscila durante los dos ciclos. | Extender membranas entre radios. Retrasar la muñeca libre con respecto al batido. | Pendiente | Pendiente |
| disparo | Blender 278–297 | La mano derecha sube hacia 1,56 m antes de soltar. | Fijar un arco bajo desde la cuerda y calcular el impulso en la tangente de llegada. Retirar la flecha aún tensada si cambia el arma. | Pendiente | Pendiente |
| doble | Blender 298–323 | Dos máximos de mano separados por un retorno corto. | Rearmar sin enfriar entre flechas y dar menos retroceso a la segunda. Cancelar la segunda suelta si cae el rival. La segunda suelta tiene menos retroceso aunque se prepare durante la recuperación de la primera. | Pendiente | Pendiente |
| tripleShot | Blender 324–344 | La mano sube de 0,93 a 1,55 m hacia el primer cuarto. | Esperar a fase 0,26, soltar en la muesca y abrir tres vuelos con acentos independientes. Cada flecha en vuelo conserva su último destino si se pierde el blanco. | Pendiente | Pendiente |
| heal | Ficha · 97–127 y 193–223 · compresión, ascenso y expansión | El peso baja en el primer tercio y se recupera antes que la mano. La luz crece desde un punto concreto. | Recoger las manos al pecho, extender una flor de luz y soltar. | Pendiente | Pendiente |
| orb | Ficha · 97–127 y 193–223 · compresión, ascenso y expansión | El peso baja en el primer tercio y se recupera antes que la mano. La luz crece desde un punto concreto. | El núcleo de 0,32 m cruza a 1,5 m sobre la ruta. Un impacto por blanco. | Pendiente | Pendiente |
| evasion | Ficha · 97–127 y 193–223 · compresión, ascenso y expansión | El peso baja en el primer tercio y se recupera antes que la mano. La luz crece desde un punto concreto. | Cargar un lado con rapidez y regresar al eje. | Pendiente | Pendiente |
| giro | Ficha y Blender 411–428 | El pie derecho abre el giro de la mesa. En juego se invierte el lado al cambiar el sentido. | La mirada precede al pecho. La pelvis sigue el cambio de apoyo. | Pendiente | Pendiente |
| salto | Ficha y Blender 429–460 | Rodilla derecha adelantada y brazo libre abierto. | Despegar al 13 % en la mesa. La física lleva la altura en partida. | Pendiente | Pendiente |
| mortal direccional | Ficha y Blender 475–502 | Plegar, acelerar en la inversión y abrir antes de tocar el suelo. | Eje de desplazamiento fijo. La pendiente puede adelantar la apertura. | Pendiente | Pendiente |
| aterrizaje | Ficha y Blender 461–474 | Extender, recibir el peso y volver a la postura del arma. | Contacto al 20 % y flexión máxima al 46 % en la mesa. | Pendiente | Pendiente |
| reacción al golpe | Blender 461–474 y [apoyos](../referencias/ataques-etapa-11.md#respuesta-de-las-clases-y-los-aliados) | Girar el hombro derecho y doblar las rodillas y compensar con las alas | La cuerda se ajusta tras el giro del hombro. Al saltar o aterrizar, mezclar la carga durante 100 ms. Atenuar la reacción al cerrar el mortal. | Pendiente | Pendiente |
| reacción al golpe · De frente | Visor · 76 y 137 ms | Ceder hacia atrás | Seguir la cuerda y el carcaj | Pendiente | Pendiente |
| reacción al golpe · Flanco izquierdo | Visor · 76 y 137 ms | Compensar el desplazamiento a la derecha | Seguir la cuerda y el carcaj | Pendiente | Pendiente |
| reacción al golpe · Flanco derecho | Visor · 76 y 137 ms | Compensar el desplazamiento a la izquierda | Seguir la cuerda y el carcaj | Pendiente | Pendiente |
| reacción al golpe · Por la espalda | Visor · 76 y 137 ms | Ceder hacia delante | Seguir la cuerda y el carcaj | Pendiente | Pendiente |

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · ataques | disparo, doble, tripleShot | Curvas de Blender y tiempos en el controlador. Falta observar el contacto en partida. | Pendiente | Revisar la cuerda durante el segundo disparo y al combinarlo con la salva. Medir el contacto del orbe y completar las transiciones de vuelo. |
| 2 · acrobacia | giro, salto, mortal direccional, aterrizaje | Curvas guardadas en Blender y conectadas al controlador. Falta medir los apoyos en terreno. | Pendiente | Comparar giro libre y giro con blanco. Observar la muesca al retomar la salva y la apertura del arco al aterrizar. |
| 3 · 25 de diciembre de 2026 | Reacción en diagonal, frente, flancos y espalda | Recepción estudiada en Blender 461–474. Máximos previstos a 76 y 137 ms en el [control de respuesta](../lib/reaccion.mjs). | Pendiente | Seguir la muesca y la mano derecha si el impacto coincide con la suelta. |
| 4 · 26 de diciembre de 2026 | Disparo, doble y tripleShot | En Blender, la segunda suelta adelanta la muesca de 18 a 33 cm entre 316 y 318,5. El [control de disparo](../../src/archery.js) comprueba por separado las sueltas y los vuelos. | Pendiente | Perder el blanco entre flechas y comprobar la cuerda al aterrizar bajo ataque. |
