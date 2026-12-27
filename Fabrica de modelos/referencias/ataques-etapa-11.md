# Ataques de los modelos existentes · Etapa 11

Las medidas de esta vuelta corresponden a las escenas originales de Blender a 30 fps, con muestras cada medio cuadro. Las coordenadas se expresan en metros del modelo, antes de aplicar la escala de partida. Baphomet usa escala doble. El estudio de los [apoyos](../ciclos/apoyos-piloto.md) complementa este registro. Queda pendiente verificar el resultado en la partida.

| Modelo y acción | Fotogramas | Observación | Adaptación |
|---|---|---|---|
| [baphomet](../modelos/baphomet/modelo.blend) · siega | 193–230 | El bisel cruza de x 1,44 a −1,31 m entre la mitad y el 60 %. | Transmitir una componente lateral ancha y frenar al recobrar. |
| [baphomet](../modelos/baphomet/modelo.blend) · retorno | 231–260 | La hoja sube desde y 0,29 a 1,03 m y cruza en dirección inversa. | Devolver con menos empuje que la siega para conservar el enlace. |
| [baphomet](../modelos/baphomet/modelo.blend) · verdugo | 261–308 | El filo baja desde y 5,21 hasta 0,01 m a escala de autoría. | Usar la dirección radial cuando domina la caída. Reservar el mayor impulso para el golpe vertical. |
| [baphomet](../modelos/baphomet/modelo.blend) · media luna | 309–372 | La hoja cruza a 53 cm de altura antes de remontar. | Compartir el registro de víctimas entre filo y onda, con suelta en la fase exacta de la hoja. |
| [orco-chaman](../modelos/orco-chaman/modelo.blend) · barrido | 33–64 | El aro cruza de x −1,09 a 1,60 m cerca de la cintura. | Conservar la componente tangencial y una pausa corta. |
| [orco-chaman](../modelos/orco-chaman/modelo.blend) · martillo | 65–96 | El aro baja de 2,39 a 0,24 m. | Hundimiento, pausa larga y salida radial al tocar. |
| [orco-chaman](../modelos/orco-chaman/modelo.blend) · ascendente | 97–128 | El aro sube de 0,26 a 2,06 m por el flanco. | Levantar cuando el extremo viaja hacia arriba y reducir la pausa. |
| [orco-chaman](../modelos/orco-chaman/modelo.blend) · estocada | 129–160 | El extremo avanza hasta z −1,59 m. | Transmitir en el eje del paso, con menos retroceso del brazo. |
| [orco-chaman](../modelos/orco-chaman/modelo.blend) · remate | 33–64 y estudio del giro en ficha | La recuperación del barrido queda a un lado de la guardia. | Reservar el mayor empuje y la mayor pausa para la vuelta completa. |
| [blood-elf-hunter](../modelos/blood-elf-hunter/modelo.blend) · disparo | 278–297 | La mano derecha sube hacia 1,56 m antes de soltar. | Fijar un arco bajo desde la cuerda y calcular el impulso en la tangente de llegada. |
| [blood-elf-hunter](../modelos/blood-elf-hunter/modelo.blend) · doble | 298–323 | Dos máximos de mano separados por un retorno corto. | Rearmar sin enfriar entre flechas y dar menos retroceso a la segunda. |
| [blood-elf-hunter](../modelos/blood-elf-hunter/modelo.blend) · tripleShot | 324–344 | La mano sube de 0,93 a 1,55 m hacia el primer cuarto. | Esperar a fase 0,26, soltar en la muesca y abrir tres vuelos con acentos independientes. |
| [nigromante](../modelos/nigromante/modelo.blend) · ánima | 278–297 | El foco avanza hasta z −1,06 m. | Usar la salida frontal y un arco intermedio. |
| [nigromante](../modelos/nigromante/modelo.blend) · ánima lateral | 422–441 | El foco pasa de x −0,97 a 0,10 m. | Desviar el vuelo en el plano lateral y cruzar hacia el blanco. |
| [nigromante](../modelos/nigromante/modelo.blend) · ánima ascendente | 442–461 | El foco sube desde 1,64 a 2,22 m. | Salida baja, llegada ascendente y elevación del blanco. |
| [nigromante](../modelos/nigromante/modelo.blend) · ánima descendente | 462–481 | El foco desciende de 2,21 a 1,57 m. | Arco superior largo y llegada pesada hacia abajo. |
| [wargo](../modelos/wargo/modelo.blend) · zarpazo izquierdo | 325–343 | La garra izquierda baja de 0,88 a 0,44 m cruzando el frente. | Usar la diagonal hacia dentro con fuerza contenida. |
| [wargo](../modelos/wargo/modelo.blend) · arañazo | 306–324 | La garra derecha asciende de 0,55 a 0,90 m después de cruzar. | Invertir la diagonal y elevar ligeramente. |
| [wargo](../modelos/wargo/modelo.blend) · mordida | 344–366 | El colmillo adelanta 18 cm al extender el cuello. | Descargar de frente, sin añadir otra acometida al cerrar la mandíbula. |
| [wargo](../modelos/wargo/modelo.blend) · caída de garras | 528–552 | Las dos patas caen de 70 a 15 cm. | Resolver un único impacto de peso alto, aun si llegan ambas garras. |
| [guerrero-esqueletico](../modelos/guerrero-esqueletico/modelo.blend) · media luna | 185–212 | La empuñadura cruza de x 0,34 a 0,04 m. | Acercar el pie guía con un corte transversal ligero. |
| [guerrero-esqueletico](../modelos/guerrero-esqueletico/modelo.blend) · caída | 213–240 | La mano baja desde 1,45 a 0,75 m. | Acentuar la flexión al recibir y el retroceso frontal. |
| [guerrero-esqueletico](../modelos/guerrero-esqueletico/modelo.blend) · ascenso | 241–268 | La mano pasa de 0,79 a 1,43 m tras el contacto. | Subir desde una preparación baja y elevar el blanco antes de la guardia. |

## Valores iniciales para la revisión

El empuje multiplica la velocidad antes de aplicar masa, crítico y límites. La elevación determina la altura de salida según la fórmula de recuperación. El daño secundario del mismo contacto no añade otro impulso. Ningún valor de esta tabla supone una auditoría aprobada.

| Acción | Empuje | Elevación o pausa |
|---|---|---|
| Iguana · lengua, pulso de aliento, Stomp | 0,80 · 0,42 · 2,35 | Stomp eleva 0,52. Las garras conservan [su perfil](../ciclos/iguana-dragon.md). |
| Chamán · barrido, martillo, ascendente, estocada, remate | 0,94 · 1,22 · 1,08 · 1,12 · 1,55 sobre la fuerza de contacto | Pausas de hasta 38, 58, 40, 32 y 75 ms, limitadas al 8,5 % del intervalo. Elevación según la componente ascendente. |
| Cazadora · primera flecha, segunda, cada flecha de la salva, orbe | 0,69 · 0,58 · 0,51 · 1,15 | Salva al 26 % de 0,67 s. Radio del núcleo del orbe de 0,32 m. |
| Nigromante · frontal, lateral, ascendente, descendente | 0,86 · 0,78 · 0,82 · 1,08 | 0 · 0,05 · 0,36 · 0 |
| Wargo · izquierda, derecha, mordida, caída | 0,68 · 0,73 · 0,91 · 1,21 | 0,04 · 0,18 · 0,03 · 0 |
| Esqueleto · media luna, caída, ascenso | 0,57 · 0,84 · 0,69 | 0,02 · 0 · 0,29 |
| Rubí, jade, lobo, madera, obsidiana | 0,58 · 0,82 · 0,80 · 1,18 · 1,38 | Sin elevación añadida |
| Arenisca, lunar · roca y onda | 1,40 y 1,95 · 1,55 y 2,12 | La huella debe alcanzar suelo continuo. |
| Bronce · pinza, carrera, campanada, chorro | 1,12 · 1,82 · 1,46 · 0,83 | [Valores de cada acción](../modelos/bronce/acciones.mjs) |
| Baphomet · siega, retorno, verdugo, media luna | 1,12 · 0,88 · 1,82 · 1,45 | Verdugo empuja desde el jefe hacia la víctima. |

## Empuje y recuperación · 25 de diciembre de 2026

El [sistema de impacto](../../src/impact-motion.js) usa las siguientes frecuencias base para el retorno horizontal de los enemigos.

| Receptor | Rubí | Jade | Lobo | Madera | Obsidiana | Arenisca | Lunar | Bronce | Baphomet |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frecuencia en s⁻¹ | 7,8 | 7,3 | 8,2 | 6,8 | 7,6 | 6,5 | 7,1 | 8 | 7,5 |

- **Críticos contra enemigos.** El [control de impacto](../../src/impact-motion.js) multiplica el empuje por 1,2 en críticos y ancestrales y por 1,4 en excepcionales. La velocidad inicial tiene un tope de 18 m/s. El muñeco de entrenamiento, los golpes letales y el daño secundario del mismo contacto quedan fuera de este cálculo.
- **Frenado por golpe.** Aplicar los [factores de las garras y Stomp](../ciclos/iguana-dragon.md#ajustes-del-piloto). Las demás acciones usan `1 + 0,2 × (1 − empuje)`, limitado a 0,87–1,14. Si llega otro golpe, ponderar ambos frenados por la velocidad horizontal que queda y la del nuevo impulso.
- **Retorno horizontal del enemigo.** Para un impacto aislado desde reposo y sin obstáculos, el desplazamiento máximo se alcanza en `1 / (frecuencia base × frenado)` segundos. El retorno amortiguado acompaña la posición de la criatura mientras se mueve.
- **Elevación del enemigo.** La altura de referencia es `velocidad de salida × elevación / (e × frecuencia base)`, con la constante de Euler e. Usar la gravedad del personaje de 18 m/s² en subida y caída. El límite acumulado es de 0,62 m y la velocidad total se limita a 20 m/s.
- **Personajes y aliados.** El desplazamiento se frena en la nueva posición con velocidad máxima de 14 m/s. Cada receptor usa la frecuencia de su perfil multiplicada por el frenado del golpe recibido.

### Respuesta de las clases y los aliados

La [figura 41-6 sobre apoyos](https://wisc.pb.unizin.org/kines531/chapter/posture-balance/) muestra posturas con dos y cuatro apoyos. La [figura 5 sobre equilibrio](https://www.mdpi.com/2306-5354/10/12/1398#fig_body_display_bioengineering-10-01398-f005) ilustra la diferencia entre inclinarse desde los tobillos y flexionar la cadera. El ritmo de cada personaje se diseñó a partir de las recepciones de su propio archivo de Blender, leídas a 30 fps y a medios cuadros.

| Receptor | Curvas de Blender | Frenado base en s⁻¹ | Torso | Flexión máxima | Gesto |
|---|---|---:|---:|---:|---|
| Chamán | 588–601 | 9,65 | 95 ms | 167 ms | Bajar la pelvis y ajustar el agarre del bastón. |
| Iguana dragón | 658–671 | 9,35 | 94 ms | 158 ms | Abrir el ala contraria y compensar con la cola. |
| Cazadora | 461–474 | 8,70 | 76 ms | 137 ms | Ceder con el hombro de la cuerda y desplegar las alas. |
| Nigromante | 552–565 | 9,15 | 85 ms | 152 ms | Girar hacia el costado del escudo y conservar el agarre de la varita. |
| Wargo | 528–552 | 10,20 | 72 ms | 128 ms | Bajar el pecho y compensar con la grupa antes de resolver las patas. |
| Guerrero esquelético | 269–296 | 8,45 | 65 ms | 122 ms | Recoger el escudo y contragirar el cráneo. |

Los tiempos son los máximos de los dos pulsos de una [reacción aislada](../lib/reaccion.mjs). En el visor, **reacción al golpe** reproduce 0,65 s. La variante base usa una diagonal y las otras cuatro reciben el golpe desde el frente, cada flanco o la espalda. En partida, la dirección de cada impulso permanece en el mundo y se proyecta sobre el rumbo actual. Los golpes opuestos pueden cancelar el desplazamiento y sumar flexión. Se conserva el control del personaje durante la recuperación.

La punta de la espada del esqueleto alcanza Z −1,05, −0,94 y −0,84 m en los cuadros 200, 228 y 256. La aproximación orienta el eje −Z hacia el objetivo. La reacción de las costillas se desvanece al contacto de la hoja, en la fase 0,56.

### Contacto y recuperación · 26 de diciembre de 2026

El [barrido compartido](../../src/melee-contact.js) recorta el recorrido del atacante y el del blanco al mismo intervalo. El bastón y las garras admiten contacto entre el 30 y el 72 % del gesto. El remate del chamán empieza a admitirlo al 43 %. La pausa del bastón empieza en la fracción de contacto.

En los cuatro personajes, la pelvis baja entre 13 y 14 cm durante los tres cuadros que siguen al apoyo en las recepciones de Blender. En partida, la flexión por impacto se mezcla durante 100 ms al entrar o salir del suelo. El cierre del mortal atenúa el gesto. El impulso horizontal de personajes y aliados se integra hasta que la velocidad llega a 0,05 m/s, incluso si eso sucede entre dos cuadros.

El wargo conserva la extensión local que alcanzó al morder o arañar. Al interrumpirse la acción, la mezcla con la marcha devuelve cuerpo y extremidades en 160 ms. Los esqueletos completan el ciclo tras el corte a 0,56, incluso si el rival retrocede o cae.

Al perder el blanco durante la carga, la mano de la cazadora o la nigromante se relaja en 160 ms. Las flechas y ánimas en vuelo siguen hacia el último punto conocido y terminan sin destello ni daño. En el disparo doble, el primer retroceso conserva su intensidad mientras empieza la segunda tensión. La segunda suelta tiene una recuperación más corta de muñeca.

Queda pendiente la [medición en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#8--empuje-y-recuperación-en-combate) de distancia, altura y tiempo de recuperación por pareja de combatientes. Los valores anteriores son parámetros de implementación.
