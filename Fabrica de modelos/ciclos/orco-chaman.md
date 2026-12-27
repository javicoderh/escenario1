# Ciclo de movimiento · orco-chaman

**Expediente** · [Ficha](../modelos/orco-chaman/ficha.json) · [Lámina](../modelos/orco-chaman/referencia.png)
**Alcance** · Chamán · [Control en partida](../../src/shaman-melee.js) · [Estudio del gesto](../referencias/ataques-etapa-11.md).
**Reanudación** · Iteración 6 · C6 y C7 · Contrastar barrido libre, acierto y bloqueo. Observar el agarre y el apoyo al salir del mortal. Repetir con el [guardián](../../trama/PRUEBAS-ALBA-BOSQUE.md#12--guardián-espectral) en órbita, en el aro y en el pecho.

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

- **Tres rasgos de la lámina** · Hombros anchos, coleta blanca y bandolera azul.
- **Ritmo y centro de masa** · La cadera abre el giro. El aro compromete el golpe y las alas frenan durante la salida.
- **Firma de combate** · El aro del bastón y el avance de la sandalia. La posesión y la fusión comparten el contacto.
- **Firma visual** · Revisar el aviso de perfil, la salida desde atrás y el contacto en tres cuartos.
- **Límites** · Mantener daño base, cadencia y recargas. Medir antes de dar por válidos el alcance y la recuperación.

## Escala y contacto

- **Medidas** · Pose de carga · 2,69 × 2,44 × 0,96 m · 110 kg. Queda medir la altura útil por postura.
- **Como blanco** · El pecho queda detrás del bastón.
- **Como atacante** · El aro del bastón y el avance de la sandalia. La posesión y la fusión comparten el contacto.
- **Diferencia de tamaño** · Comparar el slime, un rival de talla similar y el torso alto. Registrar también un fallo por altura o por pérdida del blanco.
- **Prueba de lectura** · Frente, flanco y espalda, primero con efectos y después sin ellos.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Pose de carga | Recuperar el apoyo y mantener la respiración. | Sin contacto ofensivo. | Pendiente | Pendiente |
| bastón guardado | Ficha · 289–319 | La pieza rodea el hombro antes de deslizarse por las presillas. | Apartar la coleta y alinear las dos sujeciones con un solo eje. | Pendiente | Pendiente |
| paso ígneo | Ficha · 321–351 | Las nueve colas se recogen antes de viajar. La luz aparece al acercarse al destino. | Desviar el vuelo por fuera de la pierna, ocultar al zorro y encender ambas sandalias. | Pendiente | Pendiente |
| alas de fuego | Ficha · 353–383 | Las nueve colas se recogen antes de viajar. La luz aparece al acercarse al destino. | Sobrevolar el borde, orientar la cara hacia el dorso y desplegar las colas en el engaste izquierdo. | Pendiente | Pendiente |
| caminata | Ficha · 225–256 · dos ciclos de 16 cuadros, articulaciones de frente y perfil | El tobillo derecho pasa de delante de la cadera a detrás mientras la mano izquierda retrocede. Hay doble apoyo y la pelvis se traslada hacia el pie que carga el peso. | Conservar el braceo y el relevo. Fijar la sandalia en el terreno mientras el cuerpo avanza y reducir el tiempo de apoyo al ganar velocidad. | Pendiente | Pendiente |
| sprint | Ficha · 257–284 · dos ciclos de 14 cuadros, articulaciones de frente y perfil | En 262 el tobillo derecho sigue 59 cm detrás de la pelvis mientras el izquierdo alcanza 43 cm delante. En 269 se invierte la separación. El talón se recoge después de extender la pierna atrás y el pie adelantado ya vuelve hacia el cuerpo al tocar tierra. Los codos acompañan la pierna contraria. | Recuperar en el juego el recorrido longitudinal del taller. Prolongar el empuje atrás, bajar el recobro del talón y extender la pierna al frente antes de barrer hacia atrás. Suavizar el rebote de la pelvis y espaciar los apoyos a la misma velocidad. | Pendiente | Pendiente |
| Mind Focus | Ficha · poseLotus · entrada y asentamiento | Primero baja el peso y después se cruzan los tobillos en dos tiempos. | Deslizar el bastón por las presillas y separar la tela de las rodillas. Mantener la respiración. | Pendiente | Pendiente |
| giro | Ficha y Blender 538–555 | El pie derecho abre el giro de la mesa. En juego se invierte el lado al cambiar el sentido. | La mirada precede al pecho. La pelvis sigue el cambio de apoyo. | Pendiente | Pendiente |
| salto | Ficha y Blender 556–587 | Cargar las sandalias y adelantar el hombro contrario a la rodilla. | Despegar al 13 % en la mesa. La física lleva la altura en partida. | Pendiente | Pendiente |
| mortal direccional | Ficha y Blender 602–629 | Plegar, acelerar en la inversión y abrir antes de tocar el suelo. | Eje de desplazamiento fijo. La pendiente puede adelantar la apertura. | Pendiente | Pendiente |
| aterrizaje | Ficha y Blender 588–601 | Recibir el peso con la sandalia plana y liberar el pie de recobro. | En la mesa, contacto al 20 % y flexión máxima al 46 %. En juego, vuelta gradual al paso durante 100 ms. | Pendiente | Pendiente |
| vuelo | Ficha · Secuencia 1–7 de perfil y cadena del ala de modelos/orco-chaman/guardian.mjs | De 1 a 3 las alas pasan de altas a extendidas hacia abajo. En 4 la raíz empieza a subir con las puntas aún bajas. De 5 a 7 recuperan altura. | Compensar el ángulo ascendente del ala del orco solo en vuelo. Bajar la muñeca por debajo del hombro, retrasar las puntas al recoger y concentrar el empuje durante el descenso. | Pendiente | Pendiente |
| fusión | Ficha · 193–223 | La espiral converge en el pecho antes de que se ilumine la piel. | Ocultar al compañero al llegar y extender el aura por el mismo cuerpo. | Pendiente | Pendiente |
| posesión | Ficha · 161–191 | El guardián abandona su órbita y gira hacia el aro. | Retirar el disco al entrar el rostro y propagar la luz de jade por el objeto. | Pendiente | Pendiente |
| posesión · Entrada desde el flanco | [D1](guardian-espectral.md) · desfase de 3,25 s | Mantener el sentido del giro alrededor de 0,558. | Alinear aro y pivote a 0,78. | Pendiente | Pendiente |
| posesión · Regreso del aro y sello de espada | D1 · trayectos de 1,15 s | Soltar el anclaje al regresar o al retirar el equipo. | Revisar por separado el sello y la desaparición de la luz del bastón. | Pendiente | Pendiente |
| fusión · Salida del pecho | D1 · trayecto de 1,2 s | Reducir el aura y desplegar de nuevo la esfera. | Seguir el centro del pecho incluso tras la trepa. | Pendiente | Pendiente |
| Órbita, aro ocupado y fusión durante el movimiento | D1 · sprint, vuelo, guardado, mortal, Mind Focus y retroceso | Comparar el retraso de la esfera libre y el ajuste al portador. | Distinguir guardián, hechizo y contacto del arma durante el combo. | Pendiente | Pendiente |
| combo de bastón | Ficha · Lámina 2–5 y 9A–9B. Primer clip 0–1,5 s y 5,6–7,6 s. Boceto 2,67–4 s. | El extremo bajo vuelve a subir antes de que se cierre la base. En el boceto, la mano guía recobra el bastón desde la extensión y el cuerpo entra al giro sin detenerse en reposo. | Enlazar las guardias de barrido, ascendente y estocada antes de la vuelta final. En la mesa el blanco está fijo y la secuencia tiene cuatro tiempos iguales. En partida los contactos reales deciden la continuidad. La ventana empieza al 30 % y termina al 72 % en los golpes de entrada. | Pendiente | Pendiente |
| remate | Blender 33–64 y estudio del giro en ficha | La recuperación del barrido queda a un lado de la guardia. | Reservar el mayor empuje y la mayor pausa para la vuelta completa. En el remate se admite contacto del 43 al 72 %. | Pendiente | Pendiente |
| barrido | Blender 33–64 | El aro cruza de x −1,09 a 1,60 m cerca de la cintura. | Conservar la componente tangencial y una pausa corta. | Pendiente | Pendiente |
| barrido · Contacto limpio | Blender 46–50 · referencia de cruce | Recibir el contacto y terminar en guardia lateral | La estela termina en el contacto y el cuerpo acaba la transferencia de peso. | Pendiente | Pendiente |
| barrido · Bloqueo y repliegue | Blender 46–50 · adaptación del cruce y [cobertura de J3](baphomet.md) | Elevar el aro, ceder con los hombros y recuperar el frente | Chispas ámbar en la normal de la defensa. Sin daño ni enlace. | Pendiente | Pendiente |
| martillo | Blender 65–96 | El aro baja de 2,39 a 0,24 m. | Hundimiento, pausa larga y salida radial al tocar. | Pendiente | Pendiente |
| ascendente | Blender 97–128 | El aro sube de 0,26 a 2,06 m por el flanco. | Levantar cuando el extremo viaja hacia arriba y reducir la pausa. | Pendiente | Pendiente |
| estocada | Blender 129–160 | El extremo avanza hasta z −1,59 m. | Transmitir en el eje del paso, con menos retroceso del brazo. | Pendiente | Pendiente |
| reacción al golpe | Blender 588–601 y [apoyos](../referencias/ataques-etapa-11.md#respuesta-de-las-clases-y-los-aliados) | Inclinar el pecho sobre las sandalias y bajar la pelvis antes de extender los brazos | El agarre se resuelve tras el torso y las sandalias. Al saltar o aterrizar, mezclar la carga durante 100 ms. Atenuar la reacción al cerrar el mortal. | Pendiente | Pendiente |
| reacción al golpe · De frente | Visor · 95 y 167 ms | Ceder hacia atrás | Seguir el bastón y la bandolera | Pendiente | Pendiente |
| reacción al golpe · Flanco izquierdo | Visor · 95 y 167 ms | Compensar el desplazamiento a la derecha | Seguir el bastón y la bandolera | Pendiente | Pendiente |
| reacción al golpe · Flanco derecho | Visor · 95 y 167 ms | Compensar el desplazamiento a la izquierda | Seguir el bastón y la bandolera | Pendiente | Pendiente |
| reacción al golpe · Por la espalda | Visor · 95 y 167 ms | Ceder hacia delante | Seguir el bastón y la bandolera | Pendiente | Pendiente |

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · ataques | barrido, martillo, ascendente, estocada, remate | Curvas de Blender y tiempos en el controlador. Falta observar el contacto en partida. | Pendiente | Medir cada ventana con posesión, fusión y alas. Revisar el apoyo en la estocada. |
| 2 · acrobacia | giro, salto, mortal direccional, aterrizaje | Se limitó la extensión hasta despegar la suela. La nueva exportación eliminó los cuatro avisos de sandalias en salto y aterrizaje. Quedan 33 avisos en reposo, efectos, Mind Focus y acciones de bastón. Falta medir sobre terreno. | Pendiente | Revisar el extremo del bastón en la inversión, con alas de fuego, y la estocada al recuperar el apoyo. |
| 3 · 25 de diciembre de 2026 | Reacción en diagonal, frente, flancos y espalda | Recepción estudiada en Blender 588–601. Máximos previstos a 95 y 167 ms en el [control de respuesta](../lib/reaccion.mjs). | Pendiente | Comprobar que el bastón y las dos sandalias conservan el apoyo durante el retroceso. |
| 4 · 26 de diciembre de 2026 | Barrido, estocada y remate | En Blender, Contacto_00 sigue avanzando entre 146 y 150,5. El [barrido](../../src/shaman-melee.js) cuenta las fracciones del paso dentro de la ventana. La pausa parte del toque. | Pendiente | Comprobar la entrada y la salida del bastón al girar el rival y el apoyo al salir del mortal. |
| 5 · 26 de diciembre de 2026 | Giro y defensa | El ángulo de ataque se conserva respecto al portador tras la carga. En bloqueo, el aro alcanza el máximo de recogida al 19 % de la salida y los hombros al 31 %. | Pendiente | Comparar los agarres a tres cuartos, el contragiro de la mirada y la vuelta a la guardia. |
| 5 · 26 de diciembre de 2026 | Apoyo tras el mortal | El reloj de [recepción](../../src/physics/shaman-body.js) modula la inclinación de las sandalias y el recobro del pie libre. Se conserva la pisada del ataque. | Pendiente | Seguir una sandalia al aterrizar, girar y retomar carrera con Paso ígneo. |
| 6 · 27 de diciembre de 2026 | Vínculo con el guardián | Estudio del trayecto anterior en [D1](guardian-espectral.md). Añadido control de encaje al 78 %. | Pendiente | Revisar la transición en ambos sentidos y durante ataque, retroceso y vuelo. |
