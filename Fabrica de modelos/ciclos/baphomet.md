# Ciclo de movimiento · baphomet

**Expediente** · [Ficha](../modelos/baphomet/ficha.json) · [Lámina](../modelos/baphomet/referencia.png)
**Alcance** · [J3](../../src/baphomet.js) conserva su rig. El [Mirador](bronce.md) tiene el de Bronce. [Anatomía](../modelos/baphomet/cuerpo.mjs), [filo](../modelos/baphomet/filo.mjs) y [lámina de combate](../referencias/bosque/J3-baphomet.png). Conservar separados los valores de los dos jefes.
**Reanudación** · Iteración 4 · C6 y C7 · comparar entrada alta y baja, fallo y cobertura durante el giro en J3. Queda C3 para las acciones restantes.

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

- **Tres rasgos de la lámina** · cuernos arqueados con llama central, melena granate y hoja curva con dos cobras.
- **Ritmo y centro de masa** · paso corto de acecho y descarga de guadaña sostenida con la cadera. Los hombros siguen la rotación de la base.
- **Firma de combate** · la siega abre, el retorno cambia el apoyo y el verdugo descarga. Tras el esfuerzo, una inclinación puede exponer el pecho.
- **Firma visual** · ojos turquesa, filo incandescente y manos separadas en el mango. El impacto recibido se lee en el tórax y llega después a la melena.
- **Límites** · conservar el modelo, la escala ×2, las estadísticas, la cadencia, las ventanas y las reglas de cada encuentro. Mantener la zona corporal separada del barrido del arma.

## Escala y contacto

- **Medidas** · 6,44 × 8,17 × 5,67 m de silueta inicial con equipo, 390 kg. Cadera a 3,98 m, Espina a 4,10 m y hombro izquierdo a 5,71 m sobre la raíz de la instancia.
- **Como blanco** · pecho sobre Espina. Buscar la superficie torácica desde el atacante. En el flanco y la espalda usar costado y dorso a la misma altura anatómica.
- **Como atacante** · conservar los puntos que recorren la hoja y el origen de media luna. No cambiar su alcance al ajustar la zona receptora.
- **Diferencia de tamaño** · las clases bajas necesitan entrada vertical, arma larga, ataque a distancia o apertura del jefe. Resolver el alcance real antes de transferir daño.
- **Prueba de lectura** · la cámara muestra al atacante, su punto de apoyo o vuelo, el pecho y la reacción de hombros. No ocultar el arma del jefe ni atravesar el suelo.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Estudio por revisar | Respiración del torso | Seguir el pecho durante el vaivén | Pendiente | Pendiente |
| siega | Blender 193–230 | El bisel cruza de x 1,44 a −1,31 m entre la mitad y el 60 %. | Transmitir una componente lateral ancha y frenar al recobrar. | Pendiente | Pendiente |
| retorno | Blender 231–260 | La hoja sube desde y 0,29 a 1,03 m y cruza en dirección inversa. | Devolver con menos empuje que la siega para conservar el enlace. | Pendiente | Pendiente |
| verdugo | Blender 261–308 | El filo baja desde y 5,21 hasta 0,01 m a escala de autoría. | Usar la dirección radial cuando domina la caída. Reservar el mayor impulso para el golpe vertical. | Pendiente | Pendiente |
| media luna | Blender 309–372 | La hoja cruza a 53 cm de altura antes de remontar. | Compartir el registro de víctimas entre filo y onda, con suelta en la fase exacta de la hoja. | Pendiente | Pendiente |
| combo de guadaña | Blender 373–486 | Enlazar tres gestos | Conservar duración y reacción al recibir golpes | Pendiente | Pendiente |
| orientar guardia | Blender 487–501 | Girar desde los cascos | Distinguir perilla y bíceps del torso. Buscar una entrada visible antes de parar ante la cobertura. | Pendiente | Pendiente |
| paso de acecho | Blender 502–549 | Transferir el peso al casco adelantado | Actualizar el eje de Espina en cada pose. En 514 los dos flancos están cubiertos a la altura del esternón. | Pendiente | Pendiente |

| Recibir un golpe frontal | Por estudiar | Ceder desde el esternón | Flash en la intersección y reacción del torso | Pendiente | Pendiente |
| Recibir desde costado o dorso | Por estudiar | Rotar desde la carga recibida | Evitar efectos en la cara oculta | Pendiente | Pendiente |

## Configuración de contacto de J3

**Diagnóstico inicial.** La instancia usa `centerY = 1.82 × escala`, que a ×2 apunta a 3,64 m. [La garra](../../src/dragon-contact.js) recorta la búsqueda a 1,52 m sobre el atacante y llega a buscar a los lados de las piernas. [El bastón](../../src/shaman-melee.js) limita su apuntado a 1,60 m. Subir solo el centro de selección dejaría esos dos límites intactos.

**Medición inicial.** Un rayo frontal hacia el esternón sobre la malla `Pellejo` en la pose de carga intersectó la superficie a 5,338 m sobre la raíz. Conservar como semilla en coordenadas locales de `Espina` el punto `[0, 0.6395, -0.3250]`. Volver a calcular su posición con la matriz mundial del hueso en cada pose, incluida la escala de la instancia. El punto de superficie definitivo depende del ángulo y la postura.

- [x] **Blanco compartido.** El [perfil del torso](../../src/torso-contact.js) separa el radio de selección, la distancia de parada y las superficies de daño en J3. Solo se vincula a la anatomía del cabrío.
- [ ] **Aproximación.** Coordinar selección, distancia de parada, mirada, trayectoria del arma y daño con el mismo blanco en [Garden](../../src/Garden.jsx), [autoataque](../../src/auto-attack.js) y [contacto](../../src/melee-contact.js). Actualizar el anclaje tras la pose del jefe y antes del barrido. Interceptar cobertura real y evitar que un rayo de pecho termine eligiendo una rodilla.
- [ ] **Iguana y chamán.** Estudiar ascenso con batido, entrada en diagonal y salida de la iguana. Para el chamán, estudiar pértiga, salto y arco ascendente del bastón. Calcular el desnivel restante a partir del máximo alcanzable en la pose. Resolver el despegue, el recorrido y la recepción sin alargar huesos ni teletransportar la raíz.
- [ ] **Cazadora y nigromante.** Alinear arco, flecha, varita, ánima y orbe con la superficie visible. Medir el impacto a la llegada del proyectil. Conservar el arco de vuelo y la posibilidad de fallar.
- [ ] **Wargo y esqueletos.** Buscar una entrada alcanzable cuando el jefe incline el torso o prepare una defensa baja. Evitar persecución perpetua. Definir una oportunidad de ataque real por ciclo para los aliados sin vuelo.
- [ ] **Excepciones físicas.** El pisotón desplaza desde el suelo. Si se diseña un tropiezo deliberado, el contacto se ve en el apoyo y provoca la apertura del torso. Un golpe ordinario al pecho que queda corto no puede producir daño ni remate a través de la pierna.
- [ ] **Cierre.** Verificar frente, perfiles y espalda, en desnivel, guardia, giro, siega y recuperación. Registrar clase, arma, fase, altura, malla interceptada y distancia del efecto al contacto. Confirmar que el golpe final directo se lee en el torso y que los ataques a slimes siguen apuntando abajo.

### Primera implementación

[Estudio de posturas y puntos de contacto](apoyos-piloto.md). El eje interior de Espina queda a 0,6395 m locales. Desde ese eje se busca la cara próxima de Pellejo, Esclavina o Manto posterior. La cobertura de otros miembros puede interrumpir el golpe. La guadaña conserva su sección ofensiva independiente.

| Atacante | Entrada | Condición de impacto |
|---|---|---|
| Iguana | Vuelo, altura de la raíz 1,35 m bajo el punto y separación de 0,73 m | Primera uña en el tórax. Stomp viaja por el suelo |
| Chamán | Vuelo existente, altura de referencia de 1,19 m con bastón y 1,35 m a puño limpio | Barrido de las piezas del arma o mano. La cobertura interrumpe el enlace |
| Cazadora y nigromante | Apuntar al soltar la flecha, el ánima o el orbe dirigido | Intersección en el tramo ya recorrido. El proyectil puede fallar |
| Wargo y guerreros | Entrada desde el suelo hacia la zona inferior del pecho a 0,31 m locales | Salto limitado a 4,10 m de elevación y 1,05 m en horizontal. Contacto a menos de 0,12 m en la fase propia del colmillo, garra o filo |

El jefe cede según la dirección local y la potencia del primer impacto. La parte elemental del mismo contacto queda fuera de la reacción. Faltan mediciones de cobertura, alcance y tiempo de respuesta en cada postura. El chamán usa las alas del controlador actual. El salto con pértiga sigue sin estudiar.

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · diagnóstico | Pose inicial ×2 · frente | Pecho a 5,338 m, búsqueda de garra hasta 1,52 m y bastón hasta 1,60 m | El jugador observa ataques a la pierna | C3 · estudiar el acceso al torso |
| 2 · Eco del Mirador | Entrada alta, cruce de proyectiles y salto de aliados | Pico de 5,34 m en las claves estudiadas. Falta observar un encuentro real | Pendiente | C6 y C7 · comprobar aviso, contacto, recuperación y muerte |
| 2 · J3 | Mismo rig y perfil, cadencia de J3 | Referencias de escala y superficies compartidas con el Eco | Pendiente | Verificar por separado con su velocidad y escenario |
| 3 · hoja y onda | [Curvas de los cuatro ataques](../referencias/ataques-etapa-11.md) | Muestreo en apertura, acento y cierre del filo. Verdugo empuja desde el jefe. La onda conserva los blancos ya tocados | Pendiente | J3 requiere su encuentro en el bosque. El Mirador sigue reservado a Bronce |
| 4 · 26 de diciembre de 2026 | [Entrada al pecho](../../src/torso-contact.js) y giro | Rayos sobre las mallas en Blender a escala doble. En 487 la perilla cubre la esclavina a 5,38 m de altura. A 5,20 m hay entrada frontal. En 495 el esternón queda libre en los cuatro sentidos. | Pendiente | Repetir con el arma en movimiento durante la siega. |

### Primeras superficies en Blender · escala doble

Eje interior de Espina a 0,6395 m locales. Se lanzaron rayos horizontales desde 4 m hacia el eje en la escena de autoría. Izquierda y derecha corresponden a −X y +X. En una guardia cerrada, el acercamiento comprueba también 0,55 y 0,46 m. Los saltos de los aliados conservan la referencia inferior de 0,31 m.

| Cuadro | Altura | Frente | Izquierda | Derecha | Dorso |
|---|---:|---|---|---|---|
| 487 · inicio de guardia | 5,38 m | Perilla | BicepsL | BicepsR | Pellejo |
| 495 · cambio de apoyo | 5,23 m | Pellejo | Pellejo | Manto posterior | Pellejo |
| 501 · cierre | 5,39 m | MelenaR | Pellejo | Pellejo | MelenaL |
| 213 · siega | 5,14 m | Belfo | MelenaL | Pellejo | Pellejo |

La preparación determina el rumbo y la distancia de parada. El primer contacto real durante el barrido resuelve el bloqueo o el daño. Falta medir el desfase del efecto en partida.

### Caldera de desarrollo · 27 de diciembre de 2026

[Pasos 6c–8c](../../trama/05-PROXIMOS-PASOS.md#primera-entrega--baphomet-en-la-caldera-de-desarrollo). El [controlador](../../src/baphomet.js) usa el ejemplar J3 de la población y su reloj de 15 s. Los apoyos se proyectan sobre el suelo local a escala ×2. El acecho y el retroceso quedan dentro de 10 m. La media luna se corta ante los tres lomos de roca. Se mantiene el repertorio anterior.

Acceso de práctica desde el selector de personaje en desarrollo. El [apartado 17](../../trama/PRUEBAS-ALBA-BOSQUE.md#17--criaturas-y-guardianes-del-bosque) recoge la revisión pendiente. Se mantienen abiertas las fases C3–C8.
