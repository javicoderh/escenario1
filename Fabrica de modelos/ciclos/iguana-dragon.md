# Ciclo de movimiento · iguana-dragon

**Expediente** · [Ficha](../modelos/iguana-dragon/ficha.json) · [Lámina](../modelos/iguana-dragon/referencia.png)
**Alcance** · 20 poses y sus enlaces. [Control del personaje](../../src/dragon-character.js), [combate](../../src/dragon-combat.js), [superficie de garras](../../src/dragon-contact.js), [rig y movimiento](../modelos/iguana-dragon/movimiento.mjs).
**Reanudación** · Iteración 26 · C6 · [Cuerpo de tormenta](#cuerpo-de-tormenta--vuelta-26) con revisión visual aprobada por el usuario. Siguiente paso en `src/dragon-combat.js` y `modelos/iguana-dragon/combate.mjs` · Medir la salida a guardia y el enlace al primer zarpazo después de Stomp y Aliento de tormenta a 20, 30 y 60 fps, con retroceso del receptor.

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

Este modelo provisional sirve para refinar el [estándar gráfico](../../trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#qué-define-el-piloto-del-estándar-gráfico). La silueta, los tiempos y las medidas de esta ficha corresponden a la iguana.

- **Tres rasgos de la lámina** · cresta en perfil, garras articuladas y cola larga que equilibra las alas.
- **Ritmo y centro de masa** · guardia de boxeo baja, pausa sobre una pierna y descarga de sumo. La pelvis inicia el giro y la cola corrige el final.
- **Firma de combate** · cinco acentos con entrada corta, revés pivotado, ascendente, estocada y tijera descendente. Escalonar la entrada vertical según el blanco.
- **Firma visual** · conservar el hueco entre garra y cara al preparar. Marcar la uña que llega primero. Reservar la estela más ancha para el remate.
- **Límites** · respetar las ventanas de contacto, la duración total del combo, el daño y la lentitud. El daño eléctrico adicional comparte el contacto.

## Escala y contacto

- **Medidas** · carga inicial a ×1, 1,71 × 2,08 × 2,30 m, 108 kg según la ficha. [Alturas de hombro y radios por pose](iguana-dragon-gestos.svg) y [método de lectura](apoyos-piloto.md#iguana--estudio-de-los-veinte-gestos). La reacción se superpone a la pose de entrada y no abre otra ventana de daño.
- **Como blanco** · tórax sobre Chest en tierra y vuelo. Las alas siguen la inclinación del torso.
- **Como atacante** · las puntas de las garras marcan el alcance de cada brazo. La onda de Stomp parte del pie plantado, llega a 7 m y avanza a 15 m/s.
- **Diferencia de tamaño** · bajar la guardia ante un slime, pivotar frente a otro bípedo y preparar un impulso alado para el [pecho de Baphomet](baphomet.md). En vuelo, separar giro, contacto y estabilización.
- **Prueba de lectura** · desde la espalda y en tres cuartos deben verse la mano activa, el blanco y la recepción. Repetir con y sin estela.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | [Blender 1–121](iguana-dragon-gestos.svg) | Respiración de cuatro segundos y respuesta tardía de la cola | Mantener los dos apoyos al cerrar el ciclo | Pendiente | Pendiente |
| caminata | Blender 122–153 y chamán 225–256 | Mano y pie del mismo lado en oposición. Pelvis alta en el paso medio | Relevo cada ocho cuadros | Pendiente | Pendiente |
| sprint | Blender 154–181 y chamán 257–284 | Pecho adelantado, talón recogido y ala hacia atrás | Suspensión en 158 y 172. Relevo cada siete cuadros | Pendiente | Pendiente |
| vuelo | [Estudio](apoyos-piloto.md) · 182–204 | Batido y planeo | Elevar el tronco después de empujar el aire | Pendiente | Pendiente |
| zarpazo | Blender 460–469 · cruce | Entrar con la derecha y contrapesar con la cola | Empuje corto hacia la izquierda del atacante | Pendiente · [contacto](#combo-de-garras--vuelta-18) y [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| reves | Blender 478–490 · revés | Pivotar sobre el apoyo contrario | Arco izquierdo con salida hacia la derecha | Pendiente · [contacto](#combo-de-garras--vuelta-18) y [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| languetazo | Blender 269–291 y secuencia d–i de la ficha | La pelvis arranca antes que el cuello. La punta se comprime sobre la piel y el pecho retrocede. | Contacto al 43 %. Retraer del 52 al 77 % desde el último punto fijado. Ralentizar solo con daño. | Pendiente · [Contacto y retirada ante el slime](#languetazo--vuelta-24) | Conforme · vuelta 24, aprobación del usuario |
| languetazo · Salida a guardia | Blender 280–291 y 457 | La izquierda sube del 72 al 91 %. La derecha protege el mentón del 79 al 98 %. | Conservar libre la trayectoria de la punta y separar el cierre de la boca del regreso a guardia. | Pendiente | Conforme · vuelta 24, aprobación del usuario |
| aliento | Blender 292–340 y lámina de la ficha | Sostener la carga de lado y lanzar cuatro impulsos, con el último más amplio. | Pulsos al 30, 45, 60 y 75 %. Golpear cada blanco por separado en orden aleatorio. | Pendiente · [Secuencia y contacto ante slimes](#aliento-de-tormenta--vuelta-25) | Conforme · vueltas 13 y 25, aprobación del usuario |
| aliento · Salida a guardia | Blender 328–340 y 457 | El cuello se recoge antes que las alas. La izquierda sube del 80 al 95 % y la derecha del 85 al 99 %. | Mantener la dirección hasta el último impacto y retomar el rumbo antes del cierre. | Pendiente · [Giro medido](#aliento-de-tormenta--vuelta-25) | Conforme · vueltas 13 y 25, aprobación del usuario |
| aliento · zarpazo | Blender 328–340 y 457–461 | Entrar desde la última guardia con el pie y la cadera, luego el pecho y el hombro derecho. | Si sigue el zarpazo, liberar el apoyo antes de que se eleve el pie derecho al 5,5 %. Mantener el orden del combo. | Pendiente | Conforme · vueltas 13 y 25, aprobación del usuario |
| tormenta | Blender 341–370 y despliegue alar de la ficha | Acercar las muñecas y elevar el torso. La carga se enciende del 12 al 48 %. | [Rayos blancos con halo azul eléctrico](../modelos/iguana-dragon/tormenta.mjs) desde los cuernos hasta los pies y la cola. Acento del 50 al 53 %. | Pendiente · [Activación y apoyo](#cuerpo-de-tormenta--vuelta-26) | Conforme · vuelta 26, aprobación del usuario |
| tormenta · Salida a guardia | Blender 355,5–370 y 457 | Recuperar la izquierda del 68 al 93 % y la derecha del 75 al 99 %. | El ala termina de plegarse y la carga permanece en los apoyos. | Pendiente · [Apoyo y giro](#cuerpo-de-tormenta--vuelta-26) | Conforme · vuelta 26, aprobación del usuario |
| tormenta · Renovar en combate | Misma secuencia con carga previa | Sostener el brillo de base al cerrar las muñecas. | Renovar la duración sin apagar el cuerpo entre gestos. | Pendiente · [Renovación y duración](#cuerpo-de-tormenta--vuelta-26) | Conforme · vuelta 26, aprobación del usuario |
| tormenta · combo de garras | Blender 341–370 y 457–577 | Entrar al golpe correspondiente desde el apoyo y la cadera. | Pausar la caducidad del combo durante la activación ante el mismo blanco. Al perderlo o cambiarlo, reiniciar el combo. | Pendiente · [Orden de las garras](#cuerpo-de-tormenta--vuelta-26) | Conforme · vuelta 26, aprobación del usuario |
| ascendente | Blender 496–514 · carga baja | Cargar talón y extender cadera | La elevación domina sobre el cruce | Pendiente · [contacto](#combo-de-garras--vuelta-18) y [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| estocada | Blender 520–538 · avance | Adelantar la mano y acompañar con la pelvis | Empujar por el eje de entrada | Pendiente · [contacto](#combo-de-garras--vuelta-18) y [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| tijera | Blender 544–577 · doble contacto | Adaptar la altura al bajar y levantar la cola | La primera de ocho uñas conduce la descarga. La cobertura devuelve cinco chispas hacia el arma. | Pendiente · [contacto](#combo-de-garras--vuelta-18) y [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| tijera · Tijera fallida | Blender 562–577 a 30 fps y medios cuadros | Completar el arco bajo. Sacar la izquierda sobre la derecha y recoger los pies por turnos. | Al cerrar el barrido al 72 % sin contacto, volver sin parada. Las alas frenan y la cola equilibra el cambio de apoyo. | Pendiente · [fallos y reinicio medidos](#fallo-y-recuperación--vuelta-20) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| combo de garras · Tijera fallida | Blender 457–577 | Volver a la guardia del primer zarpazo. Los hitos del 95,8 y 98,6 % corresponden al 85 y 95 % de la tijera. | Conservar los cinco intervalos de ataque y distinguir el fallo de una cobertura. | Pendiente · [fallos y reinicio medidos](#fallo-y-recuperación--vuelta-20) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| combo de garras | [Estudio](apoyos-piloto.md) · 457–577 | Enlazar cinco gestos desde la postura anterior | La primera uña determina el instante y la fase de frenado, incluso sobre cobertura. Medir alcance con y sin carga. | Pendiente · [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) y [ritmo corregido](#fallo-y-recuperación--vuelta-20) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| Mind Focus | Blender 578–625 y ficha, 1,55 s | Bajar la cadera. Cruzar primero el pie izquierdo al 48 % y después el derecho al 72 % | Asentar la faja al 96 %. Soltar las piernas al volver | Pendiente | Pendiente |
| salto | Ficha y Blender 626–657 | Alternar la altura de las rodillas y compensar con la cola. | Despegar al 13 % en la mesa. La física lleva la altura en partida. | Pendiente | Pendiente |
| aterrizaje | Ficha y Blender 658–671 | Abrir los dedos antes de apoyar y recibir el peso al volver a la marcha. | En la mesa, contacto al 20 % y flexión máxima al 46 %. En juego, apoyo según terreno y tiempo desde el contacto. | Pendiente · [recepción vertical medida](#aterrizaje-en-el-corte--vuelta-21). Falta con avance y giro. | Pendiente |
| aterrizaje · carrera | 661–667 y 154–181 | Recuperar el braceo de 40 a 180 ms | Conservar la fase de los pies | Pendiente | Pendiente |
| aterrizaje · guardia | 661–667 y 457 | Adelantar la izquierda y cerrar la derecha junto al mentón | Ceder con el pecho y sostener la mirada | Pendiente | Pendiente |
| aterrizaje · Stomp | 661–667 y 714–734 | Aprovechar la compresión para cargar la izquierda | Conservar la descarga al 61 % | Pendiente | Pendiente |
| mortal direccional | Ficha y Blender 672–695 | Abrir la base de la cola al 62 % del giro y soltar después la punta. | Eje de desplazamiento fijo. Consultar el relieve en los últimos 210 ms de caída. | Pendiente | Pendiente |
| giro | Ficha y Blender 696–713 | El pie derecho abre el giro de la mesa. En juego se invierte el lado al cambiar el sentido. | La mirada precede al pecho. La pelvis sigue el cambio de apoyo. | Pendiente | Pendiente |
| stomp | [Estudio](apoyos-piloto.md) · 714–746 y shiko | Fijar la guardia de entrada y descargar sobre el pie derecho | Onda desde la planta a 0,61 antes del punto más bajo de la pelvis | Pendiente · [apoyos, onda e impulso medidos](#stomp--vuelta-17). [Cruce móvil corregido](#stomp-en-movimiento--vuelta-23). Falta ante un obstáculo. | Pendiente · el usuario confirma que funciona. Falta valorar la lectura con y sin efectos. |
| stomp · Salida a guardia | Blender 739–746 y 457 | Elevar la izquierda del 72 al 91 % y la derecha del 79 al 98 % | Recoger el pie derecho y recuperar la guardia solo en combate | Pendiente | Pendiente |
| stomp · zarpazo | Blender 739–746 y 457–461 | Iniciar el cruce con la cadera y seguir con el pecho y el brazo | Liberar el pie antes del despegue al 5,5 % del zarpazo y sostener la izquierda | Pendiente | Pendiente |
| reacción al golpe | Blender 658–671 y [apoyos](../referencias/ataques-etapa-11.md#respuesta-de-las-clases-y-los-aliados) | Ceder con el pecho sin perder de vista al rival. Amortiguar en la cadera y abrir el ala contraria. | Las alas y la cola compensan antes de muestrear las uñas. Al saltar o aterrizar, mezclar la carga durante 100 ms. Atenuar la reacción al cerrar el mortal. | Pendiente | Pendiente |
| reacción al golpe · De frente | Visor · 94 y 158 ms | Ceder hacia atrás | Seguir el abanico del ala y las uñas | Pendiente | Pendiente |
| reacción al golpe · Flanco izquierdo | Visor · 94 y 158 ms | Compensar el desplazamiento a la derecha | Seguir el abanico del ala y las uñas | Pendiente | Pendiente |
| reacción al golpe · Flanco derecho | Visor · 94 y 158 ms | Compensar el desplazamiento a la izquierda | Seguir el abanico del ala y las uñas | Pendiente | Pendiente |
| reacción al golpe · Por la espalda | Visor · 94 y 158 ms | Ceder hacia delante | Seguir el abanico del ala y las uñas | Pendiente | Pendiente |
| Fallo y enlace de guardia | Blender 457–577 · salidas | Continuar el arco al fallar y enlazar desde la última pose | Sin pausa ni empuje al aire. La cobertura frena la mano | Pendiente · [fallos y reinicio medidos](#fallo-y-recuperación--vuelta-20) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| Combo contra blanco bajo | Blender 496–514 y 544–577 | Bajar la base hasta 11,4 cm. En el ascendente reservar 6,6 cm y en tijera esperar la caída | Fijar la altura al tocar. Recuperar sin seguir al blanco | Pendiente · [contacto](#combo-de-garras--vuelta-18) y [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) · [persecución y giro](#persecución-y-giro--vuelta-23) | Pendiente |
| combo de garras · En vuelo | Blender 182–204 y 457–577 | Mantener el batido de la física durante los cinco golpes. Estabilizar la mirada al cortar y proteger la cara en el recobro. | La cadera no repite la elevación de la tijera. La uña conserva su ventana de contacto. | Pendiente · [serie frontal en vuelo](#combo-en-vuelo--vuelta-22). [Giro y retroceso](#superficie-y-vuelo--vuelta-23). Falta con desplazamiento lateral de la iguana. | Pendiente |
| zarpazo · Aterrizaje en el corte | Blender 457–465 y 658–671 | Completar el arco del brazo y extender las piernas al aproximarse al suelo. | Visor al 50 %. En partida, contacto según el terreno y la velocidad de descenso. | Pendiente · [recepción vertical medida](#aterrizaje-en-el-corte--vuelta-21). Falta con avance y giro. | Pendiente |
| tijera · Aterrizaje en el corte | Blender 544–577 y 658–671 | Recibir el peso sobre las plantas sin repetir el salto ni los pasos de cierre. | Compartir la flexión del ataque y la recepción. La cola sigue el relieve. | Pendiente · [recepción vertical medida](#aterrizaje-en-el-corte--vuelta-21). Falta con avance y giro. | Pendiente |
| Combo en ascenso | Blender 182–204 y 457–577 | Batir, estabilizar el torso y extender desde la guardia | Centrar en el [pecho de J3](baphomet.md). Soltar la altura al terminar | Pendiente | Pendiente |
| Garras contra cobertura | Blender 460–469 y J3 487–501 | Frenar la mano hasta 30 ms. Soltar el hombro al recuperar | Cinco chispas hacia la mano. Cortar el enlace | Pendiente | Pendiente |
| Garras naturales · nivel 1 | [Efectos](../modelos/iguana-dragon/electricidad.mjs) y ficha de cada gesto | Conservar el arco de la mano. En reposo el brazal permanece apagado | Estela de la mano activa del 26 al 82 % del gesto | Pendiente · [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) | Pendiente |
| Garras eléctricas · nivel 6 | Mismos tramos y [contacto](../../src/dragon-combat.js) | Pulsos del brazal a los dedos. La primera uña fija el acento durante 100 ms | El daño adicional comparte el impacto y el empuje | Pendiente · [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) | Pendiente |
| Cuerpo de tormenta · nivel 10 | Blender 341–370 y [efectos](../modelos/iguana-dragon/electricidad.mjs) | Abrir las alas tras cruzar muñecas. Sostener el arco de cuerno a ala al retomar cada gesto | Conservar el acento de la mano activa y la duración de cada golpe | Pendiente · [retroceso con y sin carga](#combo-con-retroceso-y-electricidad--vuelta-19) y [continuidad del combo](#cuerpo-de-tormenta--vuelta-26) | Conforme · vuelta 26, aprobación del usuario |

Los tres niveles de carga se superponen al repertorio de la [mesa](../modelos/iguana-dragon/modelo.mjs). Cada uno comparte los hitos del gesto de origen. La dirección de la reacción se elige aparte. En la variante base, el empuje entra en diagonal.

## Ajustes del piloto

La [secuencia](../modelos/iguana-dragon/combo.mjs) conserva los cinco intervalos y los multiplicadores de daño. El daño eléctrico añadido comparte el contacto. El [frenado](../../src/impact-motion.js) multiplica la frecuencia de retorno del receptor. La elevación determina la altura de la trayectoria según el peso y el crítico.

| Acción | Empuje | Elevación | Cruce máximo en radianes | Pausa máxima | Frenado |
|---|---:|---:|---:|---:|---:|
| Zarpazo | 0,62 | 0,025 | −0,42 | 32 ms | ×1,16 |
| Revés | 0,70 | 0,055 | +0,49 | 36 ms | ×1,12 |
| Ascendente | 0,87 | 0,58 | −0,14 | 46 ms | ×1,08 |
| Estocada | 1,05 | 0,04 | 0 | 34 ms | ×1,04 |
| Tijera | 1,50 | 0,12 | 0 | 68 ms | ×0,92 |
| Stomp | 2,35 | 0,52 | Radial | 0 ms | ×0,94 |

En la [ficha](../modelos/iguana-dragon/ficha.json) constan los tramos observados en Blender. La derecha cruza de +0,96 a −0,72 m entre 463 y 466. La izquierda cruza de −0,84 a +0,42 m entre 481 y 484. El [barrido](../../src/dragon-contact.js) mide el recorrido relativo de la primera uña en tocar durante el 30–72 % de cada gesto. El cruce se aplica entre el 55 y el 100 % del ángulo registrado, positivo hacia la derecha de la iguana.

Ante un blanco bajo, la pelvis desciende hasta 11,4 cm adicionales, o 6,6 cm en el ascendente. La tijera espera al descenso. La pausa de contacto se limita al 8,5 % del gesto y a 30 ms ante una cobertura. La salida absorbe ese tiempo. El enlace con la siguiente acción dura hasta 120 ms o el 22 % del gesto entrante, lo que sea menor. Las estelas duran hasta 105 ms en una mano y 145 ms en la tijera.

La [onda](../../src/physics/ground-wave.js) sigue el terreno cada 0,35 m hasta el lado próximo de cada blanco. Interrumpir al encontrar agua o un escalón mayor de 0,65 m. El visor conserva el plano de estudio. La aproximación al cabrío usa la superficie del pecho y el vuelo del personaje.

## Revisión técnica del piloto · Vuelta 16

**Actuación y materiales (C4)** · Las 20 poses de la [ficha](../modelos/iguana-dragon/ficha.json) tienen estudio e implementación. El [módulo de poses](../modelos/iguana-dragon/movimiento.mjs) articula locomoción, acrobacias, guardia, garras, poderes y reacciones. El [modelo](../modelos/iguana-dragon/modelo.mjs) añade los materiales, la cola y los efectos.

**Integración (C5)** · El [controlador](../../src/dragon-character.js) recibe la física del personaje y resuelve los apoyos. El [combate](../../src/dragon-combat.js) toma boca, uñas y planta tras la pose. La reacción y los efectos usan el contacto resuelto.

- [x] **C6 parcial** · Medir en las curvas de Blender el apoyo de Stomp, la recepción y el alcance de las cinco garras durante sus ventanas activas.

### Apoyos y alcance en la escena de autoría

Muestras de `modelo.blend` a 30 fps cada medio cuadro, en los tramos del [estudio de apoyos](apoyos-piloto.md). El desplazamiento horizontal se mide en X y Z respecto de la primera muestra de cada tramo. Las medidas describen la animación de autoría. En el juego las plantas se ajustan al terreno.

| Tramo | Medición | Comprobación en partida |
|---|---|---|
| Inicio de Stomp, 714–715 | El tobillo izquierdo se aparta 23,7 mm en 714,5 y vuelve en 715. | Revisar esa transición a cámara lenta. La desviación queda entre dos cuadros enteros que coinciden. |
| Stomp, 720–734 | El tobillo izquierdo de apoyo se aparta como máximo 1,6 mm. | Comparar la planta en llano y pendiente mientras se levanta la derecha. |
| Stomp, 734–739 | El tobillo derecho se aparta como máximo 1,9 mm. La pelvis baja 52 mm en los primeros 67 ms. | Verificar el origen de la onda y el apoyo al recibir el peso. |
| Aterrizaje, 661–671 | Los tobillos se apartan hasta 4,2 mm a la izquierda y 4,0 mm a la derecha. La pelvis baja 135 mm en 100 ms. | Comparar el contacto al aterrizar en plena tijera con la recepción libre. |

En el combo 457–577 se tomó la mayor distancia horizontal desde el eje del personaje entre las cuatro uñas activas, ocho en tijera. Se usó el 30–72 % de cada gesto según los [cinco intervalos del combo](../modelos/iguana-dragon/combo.mjs). La altura corresponde al mismo instante. La primera uña que toque al rival en partida dependerá de su superficie y movimiento.

| Golpe | Cuadro | Punta | Alcance horizontal | Altura |
|---|---:|---|---:|---:|
| Zarpazo | 465 | Uña1R | 1,112 m | 1,283 m |
| Revés | 484 | Uña2L | 1,120 m | 1,249 m |
| Ascendente | 505 | Uña0R | 1,115 m | 1,255 m |
| Estocada | 529 | Uña1L | 1,191 m | 1,214 m |
| Tijera | 559 | Uña2R | 1,077 m | 1,786 m |

**Pendiente en C6 y C7.** Contrastar la separación real entre uña y blanco, el deslizamiento de la planta sobre terreno, el empuje de ambos cuerpos y la lectura visual según la [guía de partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#8--empuje-y-recuperación-en-combate). No hay resultados nuevos en partida para 20, 30 y 60 fps.

### Stomp · Vuelta 17

- [x] Contrastar el desvío de 714,5 con el tobillo izquierdo del [controlador](../../src/dragon-character.js). Registrar por separado la entrada, el apoyo y la descarga.
- [x] Registrar la confirmación de funcionamiento del usuario. Queda por observar la silueta y el origen del destello desde la cámara de juego.

Medición sin render con el rig de juego y el [ajuste de los pies al terreno](../../src/physics/shaman-feet.js). Raíz fija, rumbo 0, dos segundos en reposo y otros dos en reposo o guardia. Se midió en el muelle (170, −315) y en dos pendientes del Alba (170, −410 y 150, −431). Cada planta se muestreó a 16,3 cm bajo el tobillo y 10,4 cm hacia delante.

| Fase | Resultado |
|---|---|
| Entrada desde reposo o guardia | Desde reposo, 0,0 mm. Desde guardia, la planta izquierda se recoloca 8,4 / 6,5 / 7,6 mm a 20 / 30 / 60 fps al pasar del anclaje previo a la base de Stomp. |
| Carga y apoyo | En 64 intervalos iguales, el tobillo se apartó 0,0 mm en la fase 1/64, equivalente a 714,5. Los 23,7 mm de Blender no se reproducen. A las tres frecuencias, la izquierda se mantuvo fija del 0 al 80 % y la derecha del 61 al 80 %. |
| Impacto | La distancia vertical del centro de la planta derecha al terreno fue menor de 0,02 mm al 61 %. La pelvis bajó otros 75,1–75,3 mm antes del recobro. |

- [x] Medir la [onda](../../src/dragon-combat.js) de rango 1 y la [respuesta física](../../src/impact-motion.js) de dos slimes rubí a lados opuestos y de un gólem de madera. Comparar con un blanco elevado, uno fuera de radio y otro sobre agua.

En el muelle y en (170, −410), se colocaron los receptores a lo largo del eje Z. Se midió hasta el borde próximo de cada uno. Los tiempos en ms parten del inicio de Stomp. El contacto nominal se produce a los 658,8 ms. El controlador descuenta el tiempo entre el impacto y el primer cuadro que lo muestra.

| fps | Pie derecho | Slime a 1,50 m | Slime a 3,00 m | Gólem a 6,50 m | Fin a 7 m |
|---:|---:|---:|---:|---:|---:|
| 20 | 700 | 800 | 900 | 1100 | 1150 |
| 30 | 667 | 767 | 867 | 1100 | 1133 |
| 60 | 667 | 767 | 867 | 1100 | 1133 |

Cada blanco en tierra recibió un único impacto y ralentización. El blanco a 70 cm del suelo y el de borde a 7,10 m quedaron fuera. A 5 m hacia el este de la planta, el blanco recibió el impacto en la isla y quedó fuera sobre el agua del muelle.

Se integró cada impulso por separado, sin IA ni otros golpes. Los dos slimes de 10 kg se alejaron en sentidos opuestos. La elevación se mide desde el suelo local y el retorno termina al liberarse el impulso.

| Receptor | Desplazamiento máximo | Elevación máxima | Primer cuadro de retorno | Fin del impulso |
|---|---:|---:|---:|---:|
| Slime rubí | 89,9–90,3 cm | 43,7–44,1 cm | 150–167 ms | 1,57–1,60 s |
| Gólem de madera, 135 kg | 76,4 cm | 37,4 cm | 167–200 ms | 1,77–1,80 s |

### Combo de garras · Vuelta 18

- [x] Medir la primera uña, el punto de contacto y la respuesta aislada de un blanco bajo y uno grande en los cinco golpes.

Medición sin render, a 20, 30 y 60 fps. Iguana en (170, −315), dos segundos de reposo y dos de guardia. Intervalo base de 1 s, sin críticos ni carga. El [slime rubí](../../src/ruby-slime-model.js) y el [gólem de madera](../modelos/golem-de-madera/modelo.mjs) se mantuvieron en la pose inicial, de frente, a las distancias de parada de [las garras](../../src/dragon-contact.js) de 1,157 y 1,242 m entre raíces. Se integró el impulso de cada contacto aparte para mantener constante la geometría del siguiente golpe.

Las tres uñas de cada celda corresponden, en orden, a 20 / 30 / 60 fps. R es la derecha y L la izquierda. El alcance mide la distancia horizontal desde la raíz hasta la superficie, la altura parte del muelle. Las últimas columnas indican los máximos del receptor y el tiempo hasta liberar el impulso.

| Blanco y golpe | Primera uña | Fase (%) | Alcance (cm) | Altura (cm) | Empuje (cm) | Elevación (cm) | Fin (s) |
|---|---|---:|---:|---:|---:|---:|---:|
| Slime · zarpazo | 0R / 0R / 0R | 38,1–38,6 | 91,8–93,9 | 118,0–120,5 | 33,8–33,9 | 0,7–1,0 | 1,15–1,17 |
| Slime · revés | 2L / 2L / 0L | 37,8–39,6 | 85,3–97,9 | 116,6–120,3 | 39,4–39,7 | 2,3–2,4 | 1,22–1,25 |
| Slime · ascendente | 1R / 0R / 0R | 37,9–39,4 | 73,2–82,7 | 90,2–96,0 | 50,5–51,2 | 31,9–32,0 | 1,28–1,30 |
| Slime · estocada | 3L / 3L / 3L | 37,3–37,7 | 88,5–92,4 | 119,1–121,1 | 62,8–64,0 | 2,5–2,7 | 1,37–1,40 |
| Slime · tijera | 1R / 1R / 1R | 43,6–44,0 | 90,0–90,8 | 121,1–121,9 | 92,0–92,2 | 10,2 | 1,60 |
| Gólem · zarpazo | 0R / 0R / 0R | 37,2–37,3 | 86,9–88,2 | 156,0–156,9 | 16,1–16,3 | 0,0–0,4 | 1,22–1,25 |
| Gólem · revés | 2L / 2L / 0L | 37,5–39,5 | 81,1–85,2 | 157,9–162,8 | 19,0–19,1 | 1,0–1,2 | 1,28–1,30 |
| Gólem · ascendente | 1R / 1R / 0R | 38,6–39,8 | 90,0–100,9 | 133,0–144,6 | 24,5–24,6 | 15,1–15,4 | 1,37–1,40 |
| Gólem · estocada | 3L / 2L / 2L | 35,8–36,8 | 82,1–87,1 | 157,0–162,3 | 30,8 | 1,2–1,3 | 1,45–1,47 |
| Gólem · tijera | 2L / 2L / 2L | 39,1–39,7 | 85,9–92,7 | 223,3–229,7 | 49,8–49,9 | 5,1–5,5 | 1,72–1,75 |

Los 30 contactos cayeron sobre el cuerpo del slime o el torso del gólem, dentro de la ventana del 30 al 72 %. El centro de la punta interpolada quedó a 35,00–35,09 mm de la malla. El [barrido](../../src/melee-contact.js) usa un radio de 35 mm y una tolerancia de 0,10 mm. Cambió la primera uña en algunos cortes, pero se conservaron la mano y la zona. En el zarpazo al gólem, la elevación es tan breve que a 20 fps puede transcurrir entre cuadros.

### Combo con retroceso y electricidad · Vuelta 19

- [x] Integrar la respuesta física del blanco entre golpes y comparar las garras naturales, las eléctricas y Cuerpo de tormenta.
- [x] Separar el registro de daño físico y mágico. Medir el punto de la descarga y el cambio de velocidad que añade al receptor.

Se repitió la vuelta 18 con [retroceso y recuperación](../../src/impact-motion.js) continuos, respiración del gólem y oscilación del slime. Se mantuvo la raíz de la iguana quieta y se excluyeron IA, muerte y críticos. Se usaron garras de rango 1 en las dos variantes eléctricas. El intervalo base de 1 s pasó a 0,787 s con la [bonificación de tormenta de rango 1](../../src/dragon.js). Cada fila reúne los cinco cortes a 20, 30 y 60 fps.

| Blanco | Variante | Físicos | Mágicos | Fase de contacto (%) | Alcance (cm) | Altura (cm) |
|---|---|---:|---:|---:|---:|---:|
| Slime | Naturales | 15 | 0 | 37,2–43,6 | 71,7–97,8 | 84,5–125,2 |
| Slime | Eléctricas | 15 | 15 | 37,2–43,6 | 71,7–97,8 | 84,5–125,2 |
| Slime | Tormenta | 15 | 15 | 37,5–44,6 | 78,3–92,9 | 89,2–122,4 |
| Gólem | Naturales | 15 | 0 | 35,9–39,8 | 81,6–101,3 | 131,6–224,9 |
| Gólem | Eléctricas | 15 | 15 | 35,9–39,8 | 81,6–101,3 | 131,6–224,9 |
| Gólem | Tormenta | 15 | 15 | 35,9–43,7 | 80,9–96,4 | 138,3–229,1 |

Los 18 combos alcanzaron los cinco contactos físicos. Las 60 descargas secundarias coincidieron con el punto del golpe y en ninguna cambió la velocidad del receptor por segunda vez. Se midieron los eventos de [combate](../../src/dragon-combat.js) y la respuesta de las mallas. La lectura del destello sobre las garras queda en C7.

### Fallo y recuperación · Vuelta 20

- [x] Retirar el blanco durante cada uno de los cinco gestos y registrar el cierre del barrido y el siguiente ataque.
- [x] Corregir en C5 el cuadro adicional por redondeo y volver a medir en C6 la duración de la pose y la disponibilidad del siguiente golpe.
- [x] Repetir el contacto de las vueltas 18 y 19 con ambos relojes en la versión corregida.

En el muelle, el slime retrocedió 1,50 m en los primeros 300 ms del gesto seleccionado. Se restituyó su posición inicial antes de la siguiente orden. En los 15 fallos con garras eléctricas hubo cero eventos de daño, impulsos y pausas de contacto. El siguiente ataque empezó siempre en zarpazo. El barrido termina al 72 %. En la tijera, el controlador registró el fallo al 75,0 / 73,8 / 72,6 % y la pose recibió la señal en el cuadro siguiente, al 78,6 / 76,2 / 73,8 %.

Con intervalo base de 1 s a 30 fps, al terminar el zarpazo y el ascendente restaban fracciones de segundo del orden de 10⁻¹⁶. Los dos gestos consumían un cuadro de más. La [pose](../../src/dragon-combat.js) y el [temporizador del dragón](../../src/combat.js) ahora comparten un [margen de redondeo de 1 ns](../../src/dragon.js). Se mantienen los multiplicadores de ritmo y las ventanas de daño.

| Intervalo base | fps | Zarpazo | Revés | Ascendente | Estocada | Tijera |
|---|---:|---:|---:|---:|---:|---:|
| 1 s | 20 | 16 | 15 | 20 | 21 | 28 |
| 1 s | 30 | 24 | 23 | 30 | 32 | 42 |
| 1 s | 60 | 48 | 45 | 60 | 63 | 84 |
| 0,45 s | 20 | 8 | 7 | 9 | 10 | 13 |
| 0,45 s | 30 | 11 | 11 | 14 | 15 | 19 |
| 0,45 s | 60 | 22 | 21 | 27 | 29 | 38 |

Cada duración en cuadros incluye el primer cuadro del golpe. Cuando la duración no equivale a un número entero de cuadros se conserva el último cuadro parcial. La nueva medición mantuvo los 30 contactos sobre mallas quietas, los 90 con retroceso y las 60 descargas sin empuje adicional. En la tijera al gólem el mínimo de altura en reposo pasó de 223,3 a 223,4 cm. Los datos de las vueltas anteriores conservan su versión original.

**Versión de la vuelta 20** · Prefijos obtenidos con `git hash-object` sobre los archivos locales en `src/`. `dragon-combat.js` aac4e286, `combat.js` 3f44b60a, `dragon.js` a25d502f, `dragon-character.js` 968b9519, `dragon-contact.js` c3729805, `impact-motion.js` 5a06fac2 y `physics/shaman-feet.js` f2ab29e6.

### Aterrizaje en el corte · Vuelta 21

- [x] Comparar la recepción libre, el zarpazo y la tijera a 20, 30 y 60 fps en el muelle (170, −315) y en una pendiente del Alba (196, −447).

**Referencias** · En la secuencia 658–661 de `modelo.blend`, leída a 30 Hz y por medios cuadros, ambos tobillos bajan de 571 a 163 mm. Hasta 660 permanecen a 6 mm en Z. Al plantar, se separan a ±24 mm y la pelvis cede otros 135 mm hasta 664. La mano derecha cruza el eje entre 464,5 y 465 en el zarpazo y entre 558,5 y 559 en la tijera. Los apoyos deben prepararse durante el giro sin interrumpir el brazo.

**Hallazgo inicial** · En el último cuadro aéreo de la tijera, el centro de la planta llegó a quedar 97,8 mm bajo el muelle. La raíz recibía la oscilación del agua bajo la plataforma. En el zarpazo, la planta derecha cambió hasta 439,4 mm en el plano horizontal al pasar de la pose aérea al apoyo. La extensión de rodilla por sí sola no compensaba el giro y el avance de la cadera. Volver a C5 para ajustar la aproximación de las piernas al terreno.

- [x] Ajustar la llegada en [el controlador](../../src/dragon-character.js), la [apertura de los dedos](../modelos/iguana-dragon/movimiento.mjs) y el [apoyo](../../src/physics/shaman-feet.js). En la [escena](../../src/Garden.jsx), excluir el oleaje bajo los apoyos sólidos del dragón.
- [x] Repetir la medición de las plantas, las mallas de pies y dedos, la pelvis, el primer contacto de la uña y el fin de la suspensión.

**Serie corregida** · 72 descensos sin render, con la [física del personaje](../../src/character-motion.js) a 60 Hz y la pose a 20, 30 y 60 fps. En ambas zonas, mantener la raíz sin avance horizontal, rumbo 0, un segundo de vuelo y luego descenso continuo desde 0,20 / 0,60 / 1,00 / 1,50 m sobre el suelo. Intervalo de ataque de 1 s y gólem de madera frontal en reposo a distancia de parada. Para la tijera se enlazaron los cuatro golpes previos contra el mismo blanco. El reloj del corte se centró en el apoyo previsto desde 0,60 m. Cambiar la altura desplazó la recepción respecto del impacto.

| Altura inicial | Fase del golpe al aterrizar | Primer contacto de uña | Instante del impacto respecto del apoyo |
|---|---:|---:|---:|
| 0,20 m | 33,3–39,3 % | 36,4–38,5 % | −67 a +33 ms |
| 0,60 m | 45,8–46,7 % | 36,1–37,3 % | −183 a −100 ms |
| 1,00 m | 51,0–60,0 % | 35,6–37,2 % | −300 a −167 ms |
| 1,50 m | 58,6–73,3 % | 35,2–39,2 % | −350 a −267 ms |

Cada uno de los 48 cortes registró un único impacto dentro del barrido. En las 24 recepciones libres no hubo impacto. En las 72 series se mantuvo el contacto con el suelo tras aterrizar. La variación horizontal del centro de cada planta entre el último cuadro aéreo y el apoyo fue inferior a 0,01 mm. La penetración máxima de los vértices de los pies y dedos fue de 0,04 mm, sin contar el delineado.

Desde 0,60 m, la compresión física máxima fue de 38,0–39,1 mm en los tres casos. El descenso observado de la pelvis desde el primer cuadro en tierra incluye la flexión del ataque y el ajuste al terreno. En la tijera, el punto más bajo llegó a los 283–317 ms de la recepción.

| Suelo | Recepción libre | Zarpazo | Tijera |
|---|---:|---:|---:|
| Muelle | 29,2–39,1 mm | 72,7–75,7 mm | 126,2–132,5 mm |
| Pendiente | 23,0–24,0 mm | 70,0–72,6 mm | 171,4–181,7 mm |

**Alcance** · La posición horizontal fija permite aislar el ajuste al suelo. Falta revisar la llegada con avance, el giro y la lectura de la cola y el brazo en partida.

### Combo en vuelo · Vuelta 22

- [x] Medir los cinco golpes en vuelo contra la malla frontal del gólem de madera. Registrar el orden, la ventana de contacto, la altura del impacto y la continuidad del batido.

Se mantuvo el vuelo estacionario en las dos localizaciones de la vuelta 21. Tras un segundo de estabilización se inició el combo a la distancia de parada que calculan las garras para cada altura. Se usó un intervalo base de 1 s y la malla en reposo, sin IA ni retroceso. Cada fila reúne dos superficies, tres frecuencias y cinco cortes.

| Altura sobre el suelo | Distancia entre raíces | Primer contacto | Altura de impacto desde el suelo de la iguana | Contactos |
|---|---:|---:|---:|---:|
| 0,60 m | 1,135–1,151 m | 31,7–39,3 % | 1,539–2,646 m | 30 de 30 |
| 1,00 m | 1,177–1,184 m | 32,0–39,5 % | 1,900–2,872 m | 30 de 30 |
| 1,50 m | 1,367–1,390 m | 34,4–39,7 % | 2,440–3,260 m | 30 de 30 |

Los 18 combos conservaron el orden de las manos y un impacto por golpe. El reloj de batido avanzó sin reiniciarse. La pelvis alcanzó como máximo 0,938 m sobre la raíz en la tijera, sin el salto adicional de la versión terrestre. Falta comparar con giro, persecución y desplazamiento del receptor.

**Versión de las vueltas 21 y 22** · Prefijos de `git hash-object` de los archivos de trabajo. En `src/`, `dragon-character.js` 307f1cbd, `physics/shaman-feet.js` 5508f744 y `Garden.jsx` a8ff18d5. En el modelo, `movimiento.mjs` 7ec78f94 y `ficha.json` a51d7910.

### Persecución y giro · Vuelta 23

- [x] Medir los cinco cortes contra el slime rubí en movimiento, de frente y de flanco, con la [aproximación automática](../../src/auto-attack.js), el [giro](../../src/character-motion.js) y el [retroceso](../../src/impact-motion.js).
- [x] Contrastar los fallos de la tijera con la distancia entre las ocho puntas y los triángulos del blanco durante la ventana activa.

Medición sin render a 20 / 30 / 60 fps. Partida de la iguana en (170, −389), rumbo 0, y del slime 3 m por delante. Trayectorias controladas a las velocidades de paseo y alerta del [slime](../../src/ruby-hunt.js), con la malla animada, sin críticos ni muerte. Intervalo base de 1 s. El blanco de frente se acerca cuando la separación supera 1,25 m. La curva cambia la dirección del movimiento a 1,5 rad/s. Se registra el primer intento de cada uno de los cinco golpes por trayectoria y frecuencia.

| Trayectoria del blanco | Velocidad | Giro acumulado de la iguana | Contactos por serie a 20 / 30 / 60 fps | Fase de contacto |
|---|---:|---:|---|---:|
| De frente | 2,30 m/s | 30–31° | 5 / 5 / 5 | 36,5–42,6 % |
| Se aleja | 0,85 m/s | 25–26° | 5 / 5 / 5 | 37,6–48,6 % |
| Cruza hacia la derecha | 0,85 m/s | 89–90° | 5 / 5 / 5 | 37,7–48,6 % |
| En curva | 0,85 m/s | 180–181° | 5 / 5 / 5 | 36,3–42,6 % |
| Se aleja | 2,30 m/s | 13–16° | 4 / 4 / 4 | 43,5–48,0 % |
| Cruza hacia la derecha | 2,30 m/s | 91–93° | 4 / 4 / 4 | 43,2–45,4 % |
| Cruza hacia la izquierda | 2,30 m/s | 92–95° | 4 / 4 / 4 | 43,6–45,2 % |
| En curva | 2,30 m/s | 382–411° | 5 / 5 / 5 | 39,4–51,8 % |

En 24 series se registraron 111 contactos y nueve esquivas de la tijera. El [barrido](../../src/dragon-contact.js) no encontró intersección en las nueve. Al muestrear los cuadros, la punta más cercana fue Uña1R entre el 53,6 y el 54,8 %. Descontado el radio de 35 mm, quedaban 12,6–14,3 cm en retirada y 10,4–11,9 cm en los cruces laterales. Se conserva el fallo sin ampliar el alcance. En curva rápida el remate sí llegó, primero con Uña1L en las tres frecuencias.

### Stomp en movimiento · Vuelta 23

- [x] Medir el cruce de blancos móviles en el primer cuadro de la onda, en mitad del recorrido y en el límite de 7 m.
- [x] Corregir el desfase entre el movimiento del receptor y el anillo. Repetir a 20, 30 y 60 fps con posiciones de entrada y salida conocidas.

**Hallazgo** · Antes del ajuste, [el combate](../../src/dragon-combat.js) resolvía la onda antes de mover a los enemigos. A 20 y 30 fps fallaba contra un blanco que entraba por 4 cm y alcanzaba a otro que salía por 4 cm. A 60 fps acertaba ambos casos. El blanco que tocaba exactamente el radio máximo quedaba fuera a las tres frecuencias.

**C5 y C6** · Ahora se toma la posición antes y después del movimiento y se calcula el [primer cruce del disco del blanco con el anillo](../../src/physics/ground-wave.js). El intervalo empieza en la descarga del pie y termina cuando la onda llega a 7 m. Se conserva la velocidad de 15 m/s. La dirección, la altura de la planta sobre el suelo y la continuidad del terreno se evalúan en el cruce.

Para aislar el avance se fijó el origen en (170, −389). Se usaron discos de 0,93 m de radio y trayectorias lineales de 2,30 m/s, salvo la diagonal de 1,60 m/s por eje. Las distancias se miden hasta la superficie del blanco. El resultado fue idéntico a las tres frecuencias.

| Cruce previsto | Resultado por lanzamiento |
|---|---|
| 0,08 m · entrada y retirada | Dos contactos a 0,08 m dentro del cuadro de emisión |
| 3 m · entrada, retirada y ambos flancos | Cuatro contactos a 3 m |
| 6,90 m · diagonal | Un contacto a 6,90 m |
| A los 7 m de propagación, el borde entrante queda en 6,96 m | Contacto previo a 6,965 m |
| Borde entrante justo a 7 m | Un contacto a 7 m |
| Borde saliente a 7,04 m o planta a 75 cm de altura | Ningún contacto |

Los nueve blancos alcanzados en cada serie recibieron un impulso y una ralentización del 35 % con Stomp de rango 1. Se repitieron las posiciones fijas de la vuelta 17, incluido el corte por agua, con los mismos resultados.

### Superficie y vuelo · Vuelta 23

- [x] Igualar la altura de la huella prevista y la superficie de [navegación](../../src/sailing-controls.js). Repetir las mediciones afectadas de las vueltas 21 y 22.
- [x] Repetir los cinco cortes en vuelo con giro de seguimiento, respiración, inclinación y retroceso del gólem entre impactos.

La vuelta 21 usó la altura continua del terreno para la raíz. En la pendiente, la [malla de apoyo](../../src/physics/shaman-feet.js) difiere en 3,5 mm. Con esta última en ambas fases se mantienen los 48 contactos en 72 descensos y la penetración máxima de 0,04 mm. En la pendiente, desde 0,60 m, la pelvis desciende 26,5–27,5 mm en recepción libre, 70,0–72,6 mm en zarpazo y 170,7–181,0 mm en tijera. Se conservan los datos iniciales en su vuelta.

En vuelo, la serie de la pendiente conservó 45 de 45 impactos frente al gólem en reposo. Con el [retroceso](../../src/impact-motion.js) activo en ambos lugares se midieron 90 contactos de 90, del 32,0 al 39,7 % de cada gesto, sin reiniciar el batido. El giro sigue el desplazamiento provocado por los impactos. La iguana mantiene su posición horizontal.

**Versión de la vuelta 23** · Prefijos de `git hash-object` en `src/`. `dragon-character.js` 3fa5aa5f, `dragon-combat.js` b533ded0, `physics/ground-wave.js` 1676ca87 y `Garden.jsx` 4d4ffc3a.

### Languetazo · Vuelta 24

- [x] Separar el impulso de la pelvis, el latigazo y el retroceso del pecho. Sincronizar la [pose](../modelos/iguana-dragon/combate.mjs) con Blender 269–291.
- [x] Fijar el destello y la [punta](../modelos/iguana-dragon/movimiento.mjs) sobre la superficie del slime al 43 %. Reservar la compresión para el acierto.
- [x] Medir el alcance, el daño, la ralentización y la retirada al perder el blanco a 20, 30 y 60 fps.

**Actuación** · En la [secuencia d–i](../modelos/iguana-dragon/ficha.json) el extremo acelera hacia la presa y el filamento se curva al volver. En Blender, la pelvis baja de 97,4 a 86,1 cm entre 269 y 273, con los tobillos a 16,3 cm. Entre 279 y 280 la boca retrocede 5,85 cm y la punta permanece a 92 cm de altura y Z −5,27 m. En 286 vuelve a quedar junto al paladar. El gesto dura 0,72 s.

**Contacto** · El radio de selección de 0,93 m dejaba el centro de la punta y el destello entre 39,1 y 44,1 cm antes de la piel. Ahora el [rayo desde la boca](../../src/dragon-contact.js) busca la primera superficie visible hacia el centro. Se conserva la resolución de torso para quienes la tienen y el radio como respaldo si el rayo no encuentra malla. En los 12 aciertos, la distancia del centro de la punta a la malla al tocar fue inferior a 0,01 mm. La punta se ensancha un 24 % y se acorta un 30 % sin mover el punto de contacto. Lo mantiene hasta el 52 % y se recoge al 77 %.

**C6** · Ocho casos por frecuencia, sin render, en el muelle (170, −315), guardia en tierra, rango 1 e inteligencia 0. El [controlador](../../src/dragon-combat.js) dio el mismo resultado en las tres series.

| Blanco | Resultado por lanzamiento |
|---|---|
| Quieto a 4 m, cruce lateral a 2,30 m/s y límite exacto de 8 m entre raíces | Un golpe de 38, un destello y ralentización del 30 % con duración configurada de 4 s. |
| Muere al contacto | Un golpe y un destello. Sin ralentización. La lengua vuelve desde el lugar del golpe. |
| A 8,01 m al intentar lanzar | Fuera de alcance. Conserva el maná. |
| Se aleja desde 7,85 m, desaparece a los 250 ms o rechaza el daño | Retirada sin compresión, destello ni ralentización. Se conserva el último punto fijado. |

- [x] C7 · El usuario aprobó la revisión visual en partida de Languetazo y la salida a guardia.

### Aliento de tormenta · Vuelta 25

- [x] Revisar la [referencia y los hitos](../modelos/iguana-dragon/ficha.json). Sincronizar la carga, los cuatro acentos y la salida del rig con Blender 292–340.
- [x] Separar los [rayos](../modelos/iguana-dragon/electricidad.mjs) y el [daño](../../src/dragon-combat.js) en impactos aleatorios sin repetición dentro del pulso. Comprobar grupos de dos a ocho enemigos.
- [x] Medir los cuatro pulsos, la posición de los contactos y el regreso al rumbo con blanco fijo, en cruce y sin objetivo a 20, 30 y 60 fps, con y sin carga eléctrica.
- [x] C7 · Revisión visual del Aliento de tormenta y su salida aprobada por el usuario en la vuelta 25.

**Actuación** · Entre 300 y 302 la boca apenas se mueve 1,6 mm en Z. De 302 a 307 avanza 68,5 cm. En 328 llega a Z −0,749 m. Durante los dos cuadros siguientes retrocede 13,5 cm y la punta del ala derecha se abre otros 16,7 cm en X. Ambos tobillos se mantienen a 16,3 cm en esas claves. Los [acentos del cuello](../modelos/iguana-dragon/combate.mjs) se transmiten después a los hombros y a los abanicos. El destello se concentra delante de la boca antes del primer pulso.

**Reparto** · El [reloj de la habilidad](../../src/dragon.js) conserva 1,6 s y cuatro pulsos a los 480, 720, 960 y 1200 ms. Cada pulso sortea hasta cuatro blancos diferentes. Se agota la ronda de enemigos disponibles antes de volver a sortear y se evita empezar con el último enemigo golpeado si hay otro. Con un solo blanco se conservan sus cuatro impactos. Los rayos salen con 50 ms de separación nominal dentro de cada pulso. Se vuelve a medir el contacto en su turno y se descarta si el blanco desapareció, murió o quedó fuera de los 16 m.

**C6** · 78 lanzamientos sin render en el muelle (170, −315), en guardia, rango 1 e inteligencia 0. Se registraron 864 impactos con un receptor de daño instrumentado. En los 18 casos de pérdida de un blanco se canceló su turno. Sin daño letal, un objetivo único recibió cuatro impactos de 32,5 de daño base. A partir de cuatro blancos se repartieron 16 impactos en cuadros distintos. En el cruce a 2,30 m/s, el giro de vuelta fue de 65,8–66,6°. Sin objetivo, el paso de 170° a −170° recorrió 20°. Ninguna serie invirtió el giro ni terminó desviada del rumbo.

| Frecuencia | Cuadros del primer impacto de cada pulso | Último impacto con cuatro blancos | Primer cuadro de giro con cuatro blancos | Fin |
|---|---|---|---|---|
| 20 fps | 10, 15, 20, 24 | 27 | 28 | 32 |
| 30 fps | 15, 22, 29, 36 | 41 | 42 | 48 |
| 60 fps | 29, 44, 58, 72 | 81 | 82 | 96 |

**Contacto** · La esfera de selección dejaba algunos rayos a 45,9 cm del slime. El [contacto desde la boca](../../src/dragon-contact.js) sitúa el extremo en la superficie, con una separación medida inferior a 0,01 mm al golpear. Se conserva el radio como respaldo cuando falta una intersección. A 60 fps se corrigió un cuadro de más al cerrar el gesto. Queda por medir la reacción con retroceso real, otros tamaños de receptor y el enlace al zarpazo.

### Cuerpo de tormenta · Vuelta 26

- [x] Medir la activación y el retorno a guardia en el muelle y la pendiente. Conservar el apoyo al iniciar la carga y permitir el cambio de pie al girar.
- [x] Comprobar la renovación al cumplirse los 25 s de recarga, el brillo continuo y la duración de 600 s.
- [x] Comprobar qué garra sigue al activar o renovar tras cada golpe, al perder el contacto y al cambiar de blanco.
- [x] C7 · El usuario aprobó la revisión visual de Cuerpo de tormenta, el apoyo al girar, el brillo al abrir las alas y el enlace con las garras.

**Apoyo** · En guardia, la [entrada al gesto](../modelos/iguana-dragon/combate.mjs) sustituía la huella del terreno por la del ataque. Ambas diferían hasta 10,2 mm. Ahora el [controlador](../../src/dragon-character.js) conserva el anclaje del suelo si la iguana no viene de otro paso. Si interrumpe una garra, deja que la pierna complete la transición. En reposo y guardia se midieron 0,0 mm de desplazamiento horizontal de las plantas con la raíz quieta en el muelle (170, −315). En guardia se repitió en la pendiente (196, −447) con el mismo resultado.

**Activación** · 24 secuencias sin render con el rig de juego. En cada frecuencia se activó y renovó desde reposo, guardia en llano, guardia en pendiente y vuelo a 3 m sobre el muelle. En tierra, la pelvis bajó hasta 79,3 cm y el extremo del ala derecha llegó a 1,06 m del eje en X. La [carga](../modelos/iguana-dragon/modelo.mjs) pasa de 0 a 1 entre el 12 y el 48 % del gesto. Al renovar desde carga completa se mantuvo en 1 y la [malla de descargas](../modelos/iguana-dragon/electricidad.mjs) conservó vértices azules durante el gesto y al terminar. En otras seis series, al girar 60° en 0,4 s, al menos una planta tocó el suelo en cada cuadro. La planta que permaneció apoyada entre dos muestras no se deslizó.

| Frecuencia | Primer cuadro con carga positiva | Carga completa | Fin del gesto de 0,95 s | Renovación disponible | Fin sin renovar |
|---|---|---|---|---|---|
| 20 fps | 3 | 10 | 19 | 500 | 12 000 |
| 30 fps | 4 | 14 | 29 | 750 | 18 000 |
| 60 fps | 7 | 28 | 57 | 1 500 | 36 000 |

**Tiempos** · A 60 fps quedaban residuos de redondeo tras 25 y 600 s. Los [temporizadores del dragón](../../src/dragon.js) usan ahora la tolerancia de un nanosegundo del ataque. En las tres frecuencias, el intento un cuadro antes de los 25 s se rechazó sin coste y en el cuadro previsto se descontaron 40 de maná. La bonificación de rango 1 empezó al lanzar. En nivel 10, el intervalo base pasó de 717,4 a 564,9 ms.

**Combo** · 78 series con slime fijo, garras eléctricas y daño registrado sin restar vida ni desplazar al receptor. Se combinaron 13 casos, tres frecuencias y dos estados de carga. Al activar o renovar justo después del contacto, siguió la garra siguiente de la [secuencia](../modelos/iguana-dragon/combo.mjs). Tras la tijera se volvió al zarpazo. Una espera de 1,18 s después del primer corte conservó el revés durante la activación. Una de 2,30 s dejó caducar el combo. El fallo, el rechazo del daño, el bloqueo simulado en el barrido, la pérdida de visibilidad y el cambio de blanco reiniciaron el zarpazo, incluso al volver al blanco inicial. Hubo 216 contactos físicos y 216 descargas secundarias. La activación no añadió daño.

**Versión** · Prefijos de `git hash-object`. `dragon-character.js` bed08e5e, `dragon.js` 4e6be36d, `combate.mjs` e98a2093 y `tormenta.mjs` 4d2fa546.

## Prueba del piloto

1. Stomp ante dos slimes a lados opuestos, un gólem y un blanco elevado. Leer el pie, la propagación y el empuje de cada receptor cuando lo alcanza la onda.
2. Repetir el combo ante un blanco bajo, uno a altura de hombros y Baphomet en movimiento. Comparar el primer contacto de cada uña, el cambio de altura y el punto del destello. Ante una guarda cerrada, recuperar posición.
3. Completar las demás filas y transiciones antes de usar el piloto como ejemplo de calidad para otro modelo.

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · inventario | C1–C2 · pose de carga | Medidas iniciales y límites del controlador registrados | Dirección propuesta. Falta observar la ejecución | C3 · Stomp |
| 2 · Stomp y combo | Apoyo a 0,61 y enlace de las cinco manos | [Claves de autoría y transferencia](apoyos-piloto.md). Falta medir en terreno, con blancos y a distintas tasas de cuadros | Pendiente | C6 y C7 · revisar el apoyo, el borde de la onda y cada salida a guardia |
| 2 · entrada alta | Vuelo y contacto ante el Eco y J3 | El barrido distingue cobertura y torso. Falta medir distancia de parada y despegue en desnivel | Pendiente | Comprobar ambos flancos, fallo y aterrizaje |
| 3 · boca y alas | Languetazo, aliento y tormenta | Claves de Blender y efectos ligados a la postura final de cada cuadro. Se conserva el punto de retracción aunque muera el blanco | Pendiente | Revisar a 20, 30 y 60 fps, con la carga activa y sin ella |
| 4 · acrobacia | giro, salto, mortal direccional, aterrizaje | Curvas guardadas en Blender y conectadas al controlador. Falta medir los apoyos en terreno. | Pendiente | Revisar las uñas en los dos apoyos, la cola al invertir el eje y la vuelta a guardia o Stomp. |
| 5 · 25 de diciembre de 2026 | Stomp y combo, contacto y salida | Lectura de las curvas a 30 fps con medios cuadros. El tobillo baja de 0,40 a 0,16 m entre 732 y 734. La pelvis baja otros 5 cm hasta 736. Falta medir en partida. | Pendiente | C6 y C7 · revisar el pie, la caída de cada blanco, el cruce, la cola y el enlace tras acertar, fallar y golpear una cobertura. |
| 6 · 25 de diciembre de 2026 | Reacción en diagonal, frente, flancos y espalda | Recepción estudiada en Blender 658–671. Máximos previstos a 94 y 158 ms en el [control de respuesta](../lib/reaccion.mjs). | Pendiente | Comparar las alas, la cola y la planta de Stomp al recibir un impacto. |
| 7 · 26 de diciembre de 2026 | Combo de garras y apertura del mortal | En Blender, Uña1R avanza de 30 a 109 cm entre 457 y 465. El [barrido](../../src/dragon-contact.js) conserva la posición de cada punta entre muestras. | Pendiente | Revisar uñas y cobertura en movimiento, cola al abrir el mortal y primer apoyo al aterrizar. |
| 8 · 26 de diciembre de 2026 | Primer contacto del combo | La uña cruza el eje entre 464,5 y 465. El [controlador](../../src/dragon-combat.js) descuenta de la pausa el tiempo ya transcurrido tras el contacto. | Pendiente | Comparar pausa en cobertura, golpe y fallo a 20, 30 y 60 fps. |
| 8 · 26 de diciembre de 2026 | Apertura del mortal | [Cola](../modelos/iguana-dragon/cola.mjs) articulada según el ángulo local entre tangentes libres. La base abre del 62 al 90 % y la punta del 72,5 al 99,5 %. | Pendiente | Observar de perfil y por detrás al girar hacia una pendiente y al bajar un desnivel. |
| 8 · 26 de diciembre de 2026 | Recepción en carrera | [Apoyo](../../src/physics/shaman-feet.js) desde el contacto físico y recobro gradual del pie libre en 100 ms. Stomp y tijera conservan sus pisadas. | Pendiente | Revisar las uñas de perfil al enlazar con sprint y Stomp. |
| 8 · 26 de diciembre de 2026 | C3 · veinte gestos | [Estudio de autoría](iguana-dragon-gestos.svg) a 30 fps y medios cuadros. Diecinueve secuencias y dos curvas para la reacción superpuesta. | Pendiente en partida | Contrastar en C4 y C5 los enlaces y las variantes con el cuerpo apoyado. Mantener abiertas las dos auditorías. |
| 9 · 26 de diciembre de 2026 | 11.4 · aterrizaje a carrera, guardia y Stomp | Entre 661 y 664 la pelvis baja 14 cm. La carga de Stomp pide 13,8 cm y ahora descuenta la flexión ya aplicada. | Pendiente en partida | Comparar el braceo, el hueco entre mano y cara y la transferencia al pie izquierdo al llegar al suelo. |
| 10 · 26 de diciembre de 2026 | 11.4 · Stomp a guardia y primer zarpazo | En 746 las manos quedan a 1,03 m. Al cargar la derecha entre 457 y 461 la izquierda se mantiene por encima de 1,36 m. En el visor, elegir Stomp y Salida a guardia. | Pendiente en partida | Comparar el paso de vuelta con y sin guardia y la protección de la cara durante el primer cruce. |
| 11 · 26 de diciembre de 2026 | 11.4 · Tijera fallida y guardia | En 570 las manos bajan a 0,93 m. En la toma de autoría ambas plantas suben a la vez. En la variante de fallo, el pie derecho se recoge del 78 al 90 % y el izquierdo del 90 al 100 %. | Pendiente en partida | Comparar los cinco golpes al acertar, fallar y tocar una cobertura. En el visor, elegir «Tijera fallida» en «tijera» o «combo de garras». |
| 12 · 26 de diciembre de 2026 | 11.4 · Languetazo a reposo y guardia | En 286 la punta está a 1 cm de la boca en Z. La boca retrocede otros 15 cm hasta 290. La curva de regreso se reduce con la longitud visible. | Revisión visual cerrada en la [vuelta 24](#languetazo--vuelta-24) | Comparar «Base» y «Salida a guardia» de perfil y a tres cuartos. Observar si se entiende la secuencia de lengua, cuello y manos a distancia de juego. |
| 13 · 26 de diciembre de 2026 | 11.4 · Aliento a guardia y primer zarpazo | Entre 328 y 330 la boca retrocede 18 cm y el ala derecha aún se abre 3 cm. La [recuperación del rumbo](../../src/dragon-combat.js) ocupa el último 20 % del gesto, tras emitir los cuatro pulsos. | Conforme · el usuario dio por cerrada la evaluación visual en partida de la salida del aliento. | C6 pendiente. Medir el giro tras la cuarta descarga con blanco fijo, en cruce y sin objetivo a 20, 30 y 60 fps. |
| 14 · 26 de diciembre de 2026 | 11.4 · Cuerpo de tormenta y continuidad del combo | En Blender la pelvis baja a 0,79 m en 348. La mano alcanza X 0,81 m en 355,5 y el ala llega a X 1,07 m en 357. Los 37 tramos y los 20 emisores de chispas usan hasta 992 vértices adicionales en la misma malla de descargas. | Revisión visual cerrada en la [vuelta 26](#cuerpo-de-tormenta--vuelta-26) | Revisar la intensidad del blanco y la cobertura de torso, espalda, piernas, pies y cola al sol y a la sombra. Confirmar el siguiente golpe tras activar o renovar la habilidad. |
| 15 · 26 de diciembre de 2026 | 11.4 · Vuelo al combo y aterrizaje en el corte | Del cuadro 188 al 198 el extremo del ala desciende 1,90 m mientras la pelvis sube 8 cm. En 661–664 los tobillos se mantienen a 16 cm y la pelvis baja 14 cm. [El controlador](../../src/dragon-character.js) conserva la acción al cambiar de apoyo. | Pendiente en partida | Observar el batido al cambiar de garra, el descenso antes del apoyo y la cola sobre una pendiente. En el visor, comparar «En vuelo» en el combo y «Aterrizaje en el corte» en zarpazo y tijera. |
| 16 · 26 de diciembre de 2026 | C4 y C5 · C6 parcial | [Apoyos y alcance](#apoyos-y-alcance-en-la-escena-de-autoría) de la versión de autoría. Falta contrastar con la física en juego. | El usuario indicó marcar las cuatro casillas de 11.4 de tijera y combo, languetazo, Cuerpo de tormenta y vuelo. Se conserva la aprobación anterior del aliento. | Siguiente contraste en partida · pie izquierdo al iniciar Stomp y distancia de la onda a los receptores. |
| 17 · 26 de diciembre de 2026 | C6 · [Stomp](#stomp--vuelta-17) | El desvío de Blender no se reproduce. Onda y respuesta por masa registradas. | El usuario confirmó que funciona. Falta el contraste visual con y sin efectos. | Mantener pendiente el cruce de blancos en movimiento. |
| 18 · 26 de diciembre de 2026 | C6 · [Cinco garras](#combo-de-garras--vuelta-18) | Contactos en el cuerpo del slime y el torso del gólem. | Pendiente de cámara jugable | Comparar con retroceso continuo. |
| 19 · 26 de diciembre de 2026 | C6 · [Carga eléctrica](#combo-con-retroceso-y-electricidad--vuelta-19) | 18 combos completos. Cada descarga usó el punto del golpe sin duplicar el impulso. | Pendiente de la lectura de mano y destello | Separar la salida al fallar de la recuperación tras acertar. |
| 20 · 26 de diciembre de 2026 | C5 y C6 · [Fallos y reloj de garras](#fallo-y-recuperación--vuelta-20) | Se corrigió el redondeo y se repitieron ambas series. Los 15 fallos dejaron libre la recuperación. | Pendiente de revisión del ritmo a distancia de juego | Medir recepción libre y aterrizaje al cortar con zarpazo y tijera. |
| 21 · 26 de diciembre de 2026 | C5 y C6 · [Aterrizaje en el corte](#aterrizaje-en-el-corte--vuelta-21) | Se corrigió la aproximación al suelo y se separó la altura del muelle de las olas. 72 descensos, 48 con ataque. | Pendiente de revisar la cola, las uñas y el arco del brazo desde la cámara jugable. | Comparar los cinco golpes en vuelo sostenido. |
| 22 · 26 de diciembre de 2026 | C6 · [Combo en vuelo](#combo-en-vuelo--vuelta-22) | 90 impactos de 90 frente al gólem fijo. Batido continuo y sin segundo salto. | Pendiente de revisar la silueta al cambiar de mano. | Medir contacto con el blanco en movimiento, avance y giro. |
| 23 · 26 de diciembre de 2026 | C5 y C6 · [Persecución](#persecución-y-giro--vuelta-23), [onda](#stomp-en-movimiento--vuelta-23) y [vuelo](#superficie-y-vuelo--vuelta-23) | 111 aciertos y nueve esquivas. Corregidos el cruce en el límite de Stomp y la altura de aproximación en pendiente. Las tres frecuencias coinciden en qué blancos reciben la onda. | Pendiente de revisar el destello en el flanco y la salida de la tijera cuando el blanco escapa. | Medir Languetazo con el blanco en movimiento y al perderlo. |
| 24 · 26 de diciembre de 2026 | C4, C5 y C6 · [Languetazo](#languetazo--vuelta-24) | Se separaron el impulso y el retroceso. Se corrigió la distancia a la piel en los 12 aciertos. Las tres frecuencias coinciden en los ocho casos. | Conforme · revisión visual en partida aprobada por el usuario. | Medir los cuatro pulsos del aliento y la recuperación del rumbo. |
| 25 · 26 de diciembre de 2026 | C4, C5 y C6 · [Aliento de tormenta](#aliento-de-tormenta--vuelta-25) | Cuatro acentos con impactos escalonados en orden aleatorio. 78 lanzamientos y 864 contactos sin repetir enemigo dentro de un pulso. | Conforme · revisión visual aprobada por el usuario. | Medir activación, renovación y continuidad del combo con Cuerpo de tormenta. |
| 26 · 26 de diciembre de 2026 | C5 y C6 · [Cuerpo de tormenta](#cuerpo-de-tormenta--vuelta-26) | Corregidos el apoyo al cargar y el redondeo de los temporizadores. 24 activaciones y renovaciones, seis giros y 78 series de combo. | Conforme · revisión visual aprobada por el usuario. | Medir la vuelta a guardia y el primer zarpazo tras Stomp y Aliento de tormenta. |
