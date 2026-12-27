# Ciclo de movimiento · dragon-de-arenisca

**Expediente** · [Ficha](../modelos/dragon-de-arenisca/ficha.json) · [Lámina](../modelos/dragon-de-arenisca/referencia.png)
**Alcance** · Dragón de arenisca y lunar · [Control en partida](../../src/sandstone-dragons.js) · [Estudio del gesto](../referencias/ataques-etapa-11.md).
**Reanudación** · Iteración 2 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes). Comparar la maza en ladera, el cruce de la roca y la onda en el borde del agua a 20, 30 y 60 fps.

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

- **Tres rasgos de la lámina** · Cuello erguido, coraza de lajas y maza de roca.
- **Ritmo y centro de masa** · El cuello proyecta la roca. En el pisotón la cola compensa el cambio de apoyo.
- **Firma de combate** · La boca suelta tres rocas. La huella izquierda inicia la onda de 15 m.
- **Firma visual** · Revisar el aviso de perfil, la salida desde atrás y el contacto en tres cuartos.
- **Límites** · Mantener daño base, cadencia y recargas. Medir antes de dar por válidos el alcance y la recuperación.

## Escala y contacto

- **Medidas** · Pose de carga · 2,74 × 3,83 × 8,90 m · 360 y 460 kg. Queda medir la altura útil por postura.
- **Como blanco** · El pecho y el flanco están por delante de la maza.
- **Como atacante** · La boca suelta tres rocas. La huella izquierda inicia la onda de 15 m.
- **Diferencia de tamaño** · Comparar el slime, un rival de talla similar y el torso alto. Registrar también un fallo por altura o por pérdida del blanco.
- **Prueba de lectura** · Frente, flanco y espalda, primero con efectos y después sin ellos.

## Estudio y adaptación · 27 de diciembre de 2026

El [módulo de las dos variantes](../modelos/dragon-de-arenisca/modelo.mjs) genera la geometría y proyecta el perfil y el lomo de la lámina con el shader del material. El expediente carece de escena de Blender propia. En la ficha se registran dos ciclos de reposo, 120 intervalos de cada ataque y la lectura en Blender del aliento, la recepción y el pisotón de la [iguana](../modelos/iguana-dragon/modelo.blend). En la versión anterior la maza bajaba unos 12,6 cm bajo el plano durante el disparo. La nueva pose consulta el terreno en seis puntos de la cola y la maza.

La puntería entrante sigue la coraza en (0, 0,12, −0,88) m respecto a su pivote. Las superficies opacas participan en el contacto. La piedra que aparece en la boca queda fuera del barrido. La huella izquierda en reposo se apoya en X −1,01 y Z −1,92 m respecto al grupo. Al descargar debe quedar a 2,5 cm del suelo como máximo para iniciar la onda.

Detección a 12,5 m y represalia hasta 22 m. Intervalo de 1,35 s en arenisca y de 1,35 / 1,12 s en lunar. Cada roca inflige 34 o 46 de daño físico. El pisotón aplica 51 o 69 de daño mágico. El anillo avanza a 10 m/s hasta 15 m en ambas variantes. La [onda](../../src/physics/ground-wave.js) comprueba la continuidad del terreno hasta el punto de contacto. Los resultados en partida quedan pendientes.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Modelo · dos ciclos | Mantener erguido el cuello y repartir el peso en cuatro apoyos. | La maza conserva altura libre sobre la pendiente. | Pendiente | Pendiente |
| reposo · lunar | Mismo perfil de la lámina | Conservar el acabado azul y el balanceo al regresar. | Revisar la silueta a contraluz. | Pendiente | Pendiente |
| disparo | Aliento · 298–340 | Fijar la roca a 301,5 ms, extender el cuello y soltar a 450 ms. | Daño físico e impulso de 1,40. Retorno en 275 ms. | Pendiente | Pendiente |
| disparo · lunar | Mismo gesto a ×1,12 | Fijar a 269 ms y soltar a 402 ms. Retrasar el barrido de la maza hasta 0,70. | Impulso de 1,55. Retorno en 246 ms. | Pendiente | Pendiente |
| Esquiva y nueva carga · ambas | Arco de la roca | Conservar la orientación de la piedra al separarse de la boca. | Seguir el primer cruce con el héroe o un aliado. Cada roca mantiene su destino mientras se prepara la siguiente. | Pendiente | Pendiente |
| pisoton | Stomp · 714–746 | Tras tres rocas cargar a la derecha, levantar la izquierda en 0,38 y plantar a 575 ms. | Onda ámbar e impulso de 1,95. Ceder con el pecho en 0,62. | Pendiente | Pendiente |
| pisoton · lunar | Misma huella a ×1,12 | Plantar a 513 ms y retrasar la compensación de la maza. | Onda azul e impulso de 2,12. Conservar la velocidad del anillo. | Pendiente | Pendiente |
| Cruce del frente · ambas | Desde el contacto hasta 1,5 s | Recoger el apoyo mientras el anillo sigue expandiéndose. | Comprobar altura, suelo y primer contacto por blanco. Sin repetir el daño. | Pendiente | Pendiente |
| reacción al golpe | Recepción · 658–671 | Ceder con la coraza y contrarrestar con la maza. | Masa de 360 kg y retorno de 6,5 s⁻¹. | Pendiente | Pendiente |
| reacción al golpe · lunar | Misma recepción | Recoger menos el pecho y estabilizar antes. | Masa de 460 kg y retorno de 7,1 s⁻¹. | Pendiente | Pendiente |
| Frente y espalda · ambas | Empuje ±Z | Flexionar la unión del cuello y compensar con el arranque de la cola. | Conservar la suelta de la boca. | Pendiente | Pendiente |
| Flancos izquierdo y derecho · ambas | Empuje ±X | Inclinar la coraza hacia el lado receptor y abrir la cola al opuesto. | Mantener los tres apoyos durante el pisotón. | Pendiente | Pendiente |
| Reaparición · ambas | Encuentro · 15 s | Reiniciar la guardia y los cuatro apoyos. | Descartar onda y roca antiguas. Empezar de nuevo la serie de tres. | Pendiente | Pendiente |

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · ataques | disparo, pisoton | Medidas de la animación procedural en la ficha. Falta observar el contacto en partida. | Pendiente | Revisar la huella en pendiente, la continuidad de la onda y la recuperación de la cola en ambas variantes. |
| 2 · 27 de diciembre de 2026 | Roca, pisotón y reacción de ambas variantes | Estudio de las curvas de origen y controles de pose en la ficha. C6 pendiente en el terreno. | C7 pendiente de frente, flanco y espalda. | Comparar la maza en ladera, el cruce de la roca y la onda en el borde del agua a 20, 30 y 60 fps. |
