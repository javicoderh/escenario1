# Ciclo de movimiento · guerrero-esqueletico

**Expediente** · [Ficha](../modelos/guerrero-esqueletico/ficha.json) · [Lámina](../modelos/guerrero-esqueletico/referencia.png)
**Alcance** · Guerrero esquelético · [Control en partida](../../src/skeleton-company.js) · [Estudio del gesto](../referencias/ataques-etapa-11.md).
**Reanudación** · Iteración 4 · C6 y C7 · Comprobar la guardia tras empujar o abatir al rival y la recepción del salto si desaparece el blanco. [Guía de revisión](../../trama/PRUEBAS-ALBA-BOSQUE.md#11--giros-saltos-y-transiciones-acrobáticas).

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

- **Tres rasgos de la lámina** · Costillar expuesto, espada y escudo pequeño.
- **Ritmo y centro de masa** · El escudo se aparta antes del corte. La muñeca vuelve después de que las rodillas reciban la caída.
- **Firma de combate** · El filo entre la guarda y la punta se mide al 56 % del ciclo.
- **Firma visual** · Revisar el aviso de perfil, la salida desde atrás y el contacto en tres cuartos.
- **Límites** · Mantener daño base, cadencia y recargas. Medir antes de dar por válidos el alcance y la recuperación.

## Escala y contacto

- **Medidas** · Pose de carga · 0,96 × 1,61 × 0,95 m · 45 kg. Queda medir la altura útil por postura.
- **Como blanco** · El costillar gira con el eje de la columna.
- **Como atacante** · El filo entre la guarda y la punta se mide al 56 % del ciclo.
- **Diferencia de tamaño** · Comparar el slime, un rival de talla similar y el torso alto. Registrar también un fallo por altura o por pérdida del blanco.
- **Prueba de lectura** · Frente, flanco y espalda, primero con efectos y después sin ellos.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Pose de carga | Recuperar el apoyo y mantener la respiración. | Sin contacto ofensivo. | Pendiente | Pendiente |
| carrera | Chamán 257–284 y guerrero 122–147 | El apoyo adelantado alterna entre Z −0,34 y −0,33 m. | Orientar el eje −Z hacia el objetivo antes del corte o del salto. | Pendiente | Pendiente |
| alzar | Ficha · 193–223 en sentido inverso | El efecto aparece en el destino de la transformación. | El sello reúne primero los huesos, se encienden los ojos y cae el paño. | Pendiente | Pendiente |
| media luna | Blender 185–212 | La empuñadura cruza de x 0,34 a 0,04 m. | Acercar el pie guía con un corte transversal ligero. Completar la vuelta del filo aunque el golpe aleje al rival. | Pendiente | Pendiente |
| caída | Blender 213–240 | La mano baja desde 1,45 a 0,75 m. | Acentuar la flexión al recibir y el retroceso frontal. Recuperar la guardia antes de correr. | Pendiente | Pendiente |
| ascenso | Blender 241–268 | La mano pasa de 0,79 a 1,43 m tras el contacto. | Subir desde una preparación baja y elevar el blanco antes de la guardia. Dejar bajar la espada antes de elegir otro rival. | Pendiente | Pendiente |
| salto con espada | Ficha y Blender 269–296 | Cargar el escudo, recoger las piernas y girar costillas y pelvis en sentidos opuestos. | Los tres cortes conservan el contacto a 0,56. La mesa muestra el ascenso con 1,10 m de elevación. Conservar la recepción si desaparece el blanco. | Pendiente | Pendiente |
| reacción al golpe | Blender 269–296 y [apoyos](../referencias/ataques-etapa-11.md#respuesta-de-las-clases-y-los-aliados) | Ceder con las costillas y recoger el escudo junto al costado | El escudo se recoge. A 0,56 el filo conserva el eje del ataque. | Pendiente | Pendiente |
| reacción al golpe · De frente | Visor · 65 y 122 ms | Ceder hacia atrás | Seguir la hoja y el borde del escudo | Pendiente | Pendiente |
| reacción al golpe · Flanco izquierdo | Visor · 65 y 122 ms | Compensar el desplazamiento a la derecha | Seguir la hoja y el borde del escudo | Pendiente | Pendiente |
| reacción al golpe · Flanco derecho | Visor · 65 y 122 ms | Compensar el desplazamiento a la izquierda | Seguir la hoja y el borde del escudo | Pendiente | Pendiente |
| reacción al golpe · Por la espalda | Visor · 65 y 122 ms | Ceder hacia delante | Seguir la hoja y el borde del escudo | Pendiente | Pendiente |

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · ataques | media luna, caída, ascenso | Curvas de Blender y tiempos en el controlador. Falta observar el contacto en partida. | Pendiente | Revisar el filo a corta y máxima distancia. Comparar un guerrero con la compañía entera, incluida su alzada. |
| 2 · acrobacia | salto con espada | Curvas guardadas en Blender y conectadas al controlador. Falta medir los apoyos en terreno. | Pendiente | Comparar las tres trayectorias del filo en altura, en solitario y en compañía. Revisar la recepción si el blanco desaparece. |
| 3 · 25 de diciembre de 2026 | Reacción en diagonal, frente, flancos y espalda | Recepción estudiada en Blender 269–296. Máximos previstos a 65 y 122 ms en el [control de respuesta](../lib/reaccion.mjs). | Pendiente | Revisar la orientación hacia el blanco y el primer contacto de los tres cortes al recibir un golpe. |
| 4 · 26 de diciembre de 2026 | Recuperación de los tres cortes y salto con espada | En Blender, la mano de espada retrocede 45 cm de 200 a 212. La [compañía](../../src/skeleton-company.js) termina el ciclo tras el acento a 0,56 antes de volver a perseguir. | Pendiente | Comprobar la guardia tras empujar o abatir al rival y la recepción del salto si desaparece el blanco. |
