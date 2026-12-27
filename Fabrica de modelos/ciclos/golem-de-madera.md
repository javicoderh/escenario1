# Ciclo de movimiento · golem-de-madera

**Expediente** · [Ficha](../modelos/golem-de-madera/ficha.json) · [Lámina](../modelos/golem-de-madera/referencia.png)
**Alcance** · Gólem de madera y de obsidiana · [Control en partida](../../src/shadow-wolves.js) · [Estudio del gesto](../referencias/ataques-etapa-11.md).
**Reanudación** · Iteración 2 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes). Medir la esquiva, las bases y el doble frenado con golpes laterales a 20, 30 y 60 fps.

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

- **Tres rasgos de la lámina** · Tronco macizo, brazos de placas y núcleo brillante.
- **Ritmo y centro de masa** · Baja entre los dos apoyos y abre los brazos con el impulso del núcleo.
- **Firma de combate** · El núcleo se libera al 50 % de la pose. Fija rumbo al 64 % del aviso.
- **Firma visual** · Revisar el aviso de perfil, la salida desde atrás y el contacto en tres cuartos.
- **Límites** · Mantener daño base, cadencia y recargas. Medir antes de dar por válidos el alcance y la recuperación.

## Escala y contacto

- **Medidas** · Pose de carga · 3,23 × 3,35 × 1,18 m · 135 y 250 kg. Queda medir la altura útil por postura.
- **Como blanco** · La placa central está entre los puños.
- **Como atacante** · El núcleo se libera al 50 % de la pose. Fija rumbo al 64 % del aviso.
- **Diferencia de tamaño** · Comparar el slime, un rival de talla similar y el torso alto. Registrar también un fallo por altura o por pérdida del blanco.
- **Prueba de lectura** · Frente, flanco y espalda, primero con efectos y después sin ellos.

## Estudio y adaptación · 27 de diciembre de 2026

El [módulo de las dos variantes](../modelos/golem-de-madera/modelo.mjs) genera geometría y materiales en código. El expediente carece de Blender y GLSL propios. La ficha conserva la lectura de dos ciclos de reposo, el lanzamiento en 120 intervalos y la comparación con la apertura y la recepción de la [iguana](../modelos/iguana-dragon/modelo.blend). En la versión anterior las plantas quedaban a 1 cm del suelo y el núcleo avanzaba 37,4 cm al soltar.

El [disparo](../../src/ranged-shot.js) parte del núcleo local (0, 0,32, −0,60) m del torso. La puntería entrante sigue el interior de la coraza en (0, 0,22, 0) m. El primer contacto puede ser con un brazo. Alcance de 13 m, ampliado a 22 m durante 5 s tras un golpe. Daño mágico de 22 y 34, intervalos de 2,7 y 2,25 s. Los datos de la fuente no sustituyen las dos auditorías.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Dos ciclos del módulo | Respirar sobre dos bases independientes. | Apoyar las plantas al girar. | Pendiente | Pendiente |
| reposo · obsidiana | Dos ciclos del módulo | Conservar las placas oscuras y el núcleo violeta. | Repartir los 250 kg entre las bases. | Pendiente | Pendiente |
| disparo | Apertura · 342–365 | Fijar a 416 ms, abrir hombros, soltar a 650 ms y frenar en 0,67. | Velocidad de 19 m/s e impulso de 1,18. Recobro de 400 ms. | Pendiente | Pendiente |
| disparo · obsidiana | Apertura a ×1,2 | Fijar a 347 ms, soltar a 542 ms y frenar en 0,61 y 0,81. | Velocidad de 22,8 m/s e impulso de 1,38. Recobro de 333 ms. | Pendiente | Pendiente |
| Esquiva o pérdida de objetivo · ambas | Vuelo | Conservar la marca aunque cambie el rival más próximo. | Calcular el cruce con el blanco original. Sin daño al perderlo. | Pendiente | Pendiente |
| reacción al golpe | Recepción · 658–671 | Flexionar con el pecho y soltar el codo libre. | Retorno base de 6,8 s⁻¹ y masa de 135 kg. | Pendiente | Pendiente |
| reacción al golpe · obsidiana | Recepción · 658–671 | Limitar la inclinación y acortar el retorno. | Retorno base de 7,6 s⁻¹ y masa de 250 kg. | Pendiente | Pendiente |
| Frente y espalda · ambas | Empuje ±Z | Alternar el peso entre punteras y talones. | Conservar la salida del disparo. | Pendiente | Pendiente |
| Flancos izquierdo y derecho · ambas | Empuje ±X | Cargar la pierna receptora y abrir el brazo opuesto. | Comparar el desplazamiento de cada lado. | Pendiente | Pendiente |
| Reaparición · ambas | Encuentro · 15 s | Volver a la guardia del puesto libre. | Reiniciar giro, marca, vuelo y superficies. | Pendiente | Pendiente |

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · ataques | disparo | Medidas de la animación procedural en la ficha. Falta observar el contacto en partida. | Pendiente | Contrastar el frenado del tronco de madera con el doble acento de la obsidiana. |
| 2 · 27 de diciembre de 2026 | Núcleo, recuperación y apoyos de ambas variantes | Estudio de las curvas de origen y controles de pose en la ficha. C6 pendiente en el terreno. | C7 pendiente de frente, flanco y espalda. | Medir la esquiva, las bases y el doble frenado con golpes laterales a 20, 30 y 60 fps. |
