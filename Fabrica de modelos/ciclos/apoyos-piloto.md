# Estudio de apoyos y alcance · Piloto del Mirador

Se leyeron las curvas originales de las escenas Blender a 30 fps y con muestras intermedias cada medio cuadro. Las alturas proceden de transformaciones de pivotes en la escena de autoría. La prueba de juego y las dos auditorías siguen abiertas.

| Fuente del expediente | Observación | Decisión para el juego |
|---|---|---|
| Iguana · [shiko](https://www.sumo.or.jp/images/sumo_taiso/sumo_taiso06.jpg), [base y transferencia](https://sumo.m-biotics.com/7289.html), 714–746 | La línea de hombros cae hacia la rodilla que soporta el peso. En 727–729 la punta sigue viajando. El tobillo llega a 0,16 m en 734 y la pelvis a 0,75 en 736. | Adelantar la transferencia, bajar sin deslizar y recibir antes de recuperar. Fases 0,18 / 0,39 / 0,49 / 0,61 / 0,69 / 1. |
| Iguana · 457–577, lámina de gancho de la ficha | Cruce y revés alternan una mano alta con la de corte. El ascendente sale de 0,75 m de pelvis en 502. La estocada adelanta el tronco en 532. La tijera lleva ambas uñas a 2,50 m en 557 y cae abierta. | Mantener los cinco intervalos y sus guardias. Enlazar los impulsos breves del cruce y revés, elevar con el ascendente, avanzar en estocada y cargar más la recepción doble. |
| Iguana · vuelo 182–204, salto 626–657, aterrizaje 658–671 | La punta baja de 2,68 a 0,98 m entre 187 y 197, la cadera aún asciende en 202. El salto recoge las piernas y el aterrizaje flexiona al apoyar. | Subir en diagonal con el controlador de alas durante la aproximación, frenar antes de la garra y descender con la misma física al terminar. |
| Chamán · 33–160 | El aro del ascendente viaja entre 0,22 y 2,30 m mientras sube la pelvis. El barrido alcanza 2,13 m. Ninguno llega desde el suelo al pecho del cabrío. | Usar el vuelo existente para salvar el desnivel, dirigir el aro desde la guardia y fijar la dirección al final de la carga. No extender el asta. |
| Baphomet · 193–230, 231–260, 261–308, 502–549, escala doble | El punto frontal de Espina baja de 5,34 a 4,73 m en la siega, se desplaza lateralmente 1,63 m y alcanza 4,48 m al clavar. En el acecho oscila cerca de 5,2 m. | Buscar piel y manto desde cada atacante tras la pose. Mantener el filo y sus ventanas independientes. El pisotón llega al suelo. |
| Cazadora · 278–344 y 375–395. Nigromante · 278–297, 422–481 | Las manos del arco suben hasta 1,56 m. La derecha de la varita recorre alturas de 1,34 a 1,46 m, con salidas distintas. | Conservar la salida animada y el arco de cada lanzamiento. Cruzar el torso durante el recorrido y permitir que el objetivo se aparte. |
| Wargo · 306–391, 528–552. Esqueleto · 185–268 | El colmillo sube de 0,60 a 1,14 m en la mordida, el apoyo trasero se despega 20 cm. La empuñadura alcanza 1,45 m en la caída y 1,43 en el ascenso. | Escalonar un salto de cuerpo entero hacia la zona inferior del tórax, con recepción en el apoyo inicial. Dejar pasar la oportunidad cuando cambie la guardia y el arma no alcance. |

Las fotos de sumo documentan posturas. El tiempo entre ellas procede del movimiento completo de la iguana. Queda para el visor la valoración de la silueta, el peso, la cobertura y la continuidad de cada enlace.

## Grupo A · 26 de diciembre de 2026

Lectura de los tres archivos `modelo.blend` a 30 fps y en medios cuadros. Coordenadas de los pivotes en metros del juego, con J3 a escala doble. Las distancias entre muestras describen la animación de autoría.

| Acción | Observación de la secuencia | Aplicación |
|---|---|---|
| Iguana · combo 457–577 | Entre 464 y 465 la uña central derecha cruza de X 0,62 a −0,20. A mitad de ese cuadro está en X 0,22 y Z −1,04. El pie derecho llega a 0,16 m. | Fechar la pausa dentro del barrido. En tijera conservar una sola respuesta para las ocho uñas. |
| Iguana · mortal 672–695 | De 686 a 688, Cola11 pasa de Z −0,16 a 1,60. Cola6 pasa de −0,10 a 0,85. El tobillo sigue a 2,33 m en 688. | Empezar la apertura en el sacro y terminarla en la punta antes del apoyo. |
| Iguana · aterrizaje 658–671 y Stomp 714–746 | De 661 a 664 el tobillo se queda a 0,16 mientras la pelvis baja de 0,97 a 0,83. En Stomp la planta ya está abajo en 734. | Dar prioridad al contacto de la planta durante la recepción. Conservar el apoyo propio del pisotón. |
| Baphomet · siega 193–230, guardia 487–501 y acecho 502–549 | Entre 211 y 215 el punto frontal del pecho pasa de X 0,13 a −1,14. La mano derecha cruza de 1,95 a −1,22 por delante del torso. Durante el giro el casco izquierdo cambia de apoyo. | Mantener el tórax como destino y resolver qué superficie recibe primero el ataque en ese intervalo. |
| Chamán · barrido 33–63, ascendente 97–127 y estocada 129–159 | El aro recorre 0,43 m laterales de 48 a 49, con ambas sandalias a 0,16 m. En 112 y 144 el aro vuelve al plano central a 1,12 m. | Orientar la entrada con la dirección del cuerpo al terminar la carga. Separar la recuperación de un golpe cubierto del enlace válido. |
| Chamán · mortal 602–629 y recepción 588–601 | Ambos tobillos llegan a 0,17 m en 629. De 591 a 594 la pelvis baja de 0,93 a 0,79 m. | Mantener apoyo al recibir el peso durante los primeros 100 ms sin detener el desplazamiento. |

### Iguana · estudio de los veinte gestos

La [lámina de movimiento](iguana-dragon-gestos.svg) reúne tres momentos de cada secuencia. Las líneas unen pivotes de la escena de autoría. Los puntos dorados señalan qué seguir de una postura a otra. La cola de esa escena precede a la corrección del eje en el juego. Para la reacción, que se superpone a la acción en curso, se trazaron las curvas de [pecho y cadera](../lib/reaccion.mjs).

| Tramo de Blender | Apoyo y dirección | Decisión de movimiento |
|---|---|---|
| Reposo · 1–121 | Los tobillos se mantienen a 16 cm. Cola11 sube de 45 a 65 cm y vuelve a 45. | Mantener quieta la base de los pies. Desfasar las anillas de la cola respecto al pecho en un ciclo de cuatro segundos. |
| Caminata · 122–153 | Entre 122 y 130 el tobillo derecho recorre 76 cm hacia atrás y la mano derecha unos 59 cm hacia delante. El cruce vuelve en 138–146. | Abrir la silueta entre brazo y pierna al apoyar, reducir el hueco al pasar la cadera y relevar el peso cada ocho cuadros. |
| Sprint · 154–181 | En 158 y 172 los tobillos pasan a 32 y 54 cm del suelo. El pecho avanza 14 cm respecto del eje del modelo. | Conservar la suspensión con el talón recogido y el ala hacia atrás. El siguiente pie recibe el peso siete cuadros después del anterior. |
| Mind Focus · 578–625 | En 600,5 el tobillo derecho sigue a 17 cm y el izquierdo sube a 28. En 623 la pelvis llega a 17 cm. | Mantener el apoyo derecho durante el primer cruce. Dejar que la cola termine de bajar una vez asentada la pelvis. |

Las medidas de la lámina usan medios cuadros, en metros a escala ×1. **Hombro** cubre las alturas de ambos pivotes. **Uñas** mide el radio máximo en el plano XZ desde la raíz hasta cualquiera de las ocho puntas. **Contacto** limita ese cálculo a la mano activa y a la ventana del 30 al 72 % de cada golpe, y suma 3,5 cm de radio de contacto. En el combo se usan los cinco intervalos de [la secuencia](../modelos/iguana-dragon/combo.mjs). Las mediciones de alcance ante un rival y las dos auditorías quedan para la partida.
