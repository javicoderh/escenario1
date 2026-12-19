# Personajes articulados

## Blender y GLSL

- Abre la escena de trabajo mediante `iniciar` o `abrir`. La referencia lateral de las escenas nuevas se empaqueta con el archivo. El origen es el suelo. El puente convierte (X,Y,Z) de Three.js en (X,−Z,Y) de Blender. Conserva los nombres únicos y los pivotes de cada objeto. Edita el volumen local en modo Edición y coloca las piezas nuevas bajo la articulación que las mueve.
- El perfil personaje trae un maniquí. Criaturas, espíritus y equipo empiezan con la lámina y la raíz, libres para una anatomía propia. Usa color de vértice activo o color base sólido. Para usar la referencia como atlas, crea UV y activa la propiedad de objeto `atlas`. `luz` marca una superficie sin sombreado y `grosor` fija el contorno en unidades locales. El puente de plantillas transporta estos datos y geometría. Materiales de nodos complejos requieren su implementación en Three.js.
- Blender abre las fuentes externas en su editor de texto. Selecciona el archivo en la cabecera y usa **Texto → Guardar** para escribir el GLSL en disco. Guarda aparte el .blend. Trabaja en sólido con Workbench por el historial de cierres de Eevee en este equipo. El shader se ejecuta en Three.js y Vite recoge los cambios. Los textos del directorio compartido afectan a todos los modelos que los importan.
- Cada nuevo expediente tiene `shaders/tinta.vert.glsl` y `shaders/tinta.frag.glsl` propios. Para un efecto nuevo crea un par con el mismo nombre y carga `materiales('nombre', opciones)` desde `modelo.mjs`. Cada instancia recibe sus uniformes. El ribete compartido y las hebras se encuentran en `lib/shaders`. En el chamán, `delineado.mjs` asigna grosor y orientación por zona. El pelo tiene contorno afinado, tinta y reflejos longitudinales que se suavizan a distancia.
- `exportar <id>` parte del .blend guardado y actualiza el GLB. Las plantillas recrean los materiales y asocian los nombres a `rig`. Los movimientos siguen en `cuerpo.mjs`. El chamán mantiene su puente propio con el atlas y las zonas de contacto. `npm run blender:vivo` abre su vista auxiliar. `npm run blender:poses` reescribe claves del original y se reserva para una actualización expresa con copia previa de las claves manuales.

## Movimiento y contacto

La [ficha del referente](../modelos/orco-chaman/ficha.json) da los hitos de cada acción. Mira las secuencias antes de programar. La fase se expresa entre 0 y 1. El reloj de los efectos sigue avanzando cuando la pose final se mantiene.

| Secuencia del chamán | Lectura y aplicación |
| --- | --- |
| 1–31 | Postura y espacio en reposo. Conserva gesto y peso aunque se quite el equipo. |
| 33–63, 65–95, 97–127, 129–159 | Cuatro frases de animación distintas. En `coreografia.mjs` se separan la transferencia de peso y la recuperación. Los acentos visuales de referencia están en 48, 80, 112 y 144. Coordina el movimiento con los eventos del juego y evita impactos duplicados por gesto. |
| 225–256 | Dos ciclos de caminata a 30 fps. Apoyo del 55 %, braceo opuesto, desfase de muñecas y compensación de pecho y cadera. |
| 257–284 | Dos ciclos de sprint a 30 fps. Apoyo del 25 %, suspensión, recogida de talón, rodilla alta, pecho inclinado y bombeo de brazos con codos flexionados. |
| 289–319 | La bandolera reparte el peso por la espalda. El equipo sigue un eje común a las dos presillas y libera las manos. Reserva espacio para la coleta y las alas durante el giro y con el arma ya guardada. |
| Salto y vuelo en `src/character.js` | El salto en carrera con Shift reutiliza la mortal del salto con objetivo. Respeta impulso, giro, apertura y recepción. Distribuye el batido entre hombro, muñeca y plumas, con espacio para el equipo dorsal y las estelas. |

Usa la altura de tobillo y las distancias de punta y talón del calzado real. Ajusta el paso a la distancia recorrida por el personaje. Durante un agarre, el brazo sigue su punto de sujeción y la mano libre conserva su balanceo. En la piel, el tatuaje del chamán toma las secciones del brazo y suma 2,2 mm de relieve radial. En otros cuerpos adapta el relieve a su curvatura y escala.

### Del visor al terreno

- **Pose de autoría.** Define el origen a nivel de la suela y marca las fases en que el peso pasa del talón a la punta. Distingue ciclos, transiciones sostenidas y acciones que terminan en otra postura. Incluye los bajos del traje al sentarse o agacharse.
- **Cuerpo en partida.** El [controlador del chamán](../../src/physics/shaman-body.js) integra impulsos a paso fijo de 1/60 s. Los 110 kg y el ritmo de salto pertenecen a ese personaje. Para otra anatomía decide quién mueve la raíz, cuándo se carga el peso, cuándo se libera y cómo se amortigua la llegada. Evita sumar dos veces el desplazamiento de la animación y el del controlador.
- **Apoyo.** El [ajuste de pies](../../src/physics/shaman-feet.js) considera el terreno bajo talón y punta y coordina pelvis, rodilla y tobillo. Distingue el pie plantado del que está en vuelo. La medida de suelo de la mesa usa un plano local. Pendientes, giros, cambios de superficie y deslizamiento necesitan observación en partida.
- **Contacto de combate.** Conserva el espacio entre el arma y el cuerpo para objetivos cercanos, altos y laterales. Declara el extremo activo, revisa el trayecto y coordina el instante de impacto con el juego. Un extremo decorativo puede quedar fuera de las zonas de golpe por decisión de diseño.

## Guardián y estados

Cada compañero conserva una instancia y una trayectoria propia. Declara los objetos persistentes, las piezas visibles y ocultas por fase y la distancia tridimensional al destino.

- **Jade.** El guardián orbita al 65 % de su tamaño independiente. Entre los cuadros 161 y 191 encaja en el aro al 78 % de la transición. Entre 193 y 223 llega al pecho al 70 %. El resplandor sigue al destino y la salida devuelve el mismo compañero a su órbita.
- **Fuego.** El zorro rojo descansa sobre el hombro tatuado. Sus nueve colas describen arcos separados con desfase y puntas luminosas. Se recogen en el viaje para dejar espacio al cuerpo, al pelo y al equipo. Las sandalias reciben el efecto entre 321 y 351. El engaste del ala izquierda lo recibe entre 353 y 383. El color y las estelas indican qué pieza está activa.
- **Progresión del chamán.** Según [las habilidades de clase](../../src/shaman.js), las sandalias requieren nivel de personaje 2 y un rango. Multiplican el salto por 1,4 y la velocidad terrestre por 2. Las alas requieren nivel de personaje 4 y un rango, y duplican la velocidad de vuelo. Conserva la aceleración con Shift y sincroniza el cambio con el estado del portador. El nivel individual de una partida no se hereda en la plantilla.
- **Mind Focus.** `src/character-lotus-pose.js` baja la pelvis y cruza una pierna después de la otra. Mantén la lectura de la barra de acierto, las zonas, el círculo móvil y la barra paralela de progreso real. Distingue el brillo del círculo grande y la rotulación animada de aciertos semiperfectos y perfectos.
- **Luz de Spirit.** `src/spirit-aura.js` envuelve los segmentos corporales con siete capas blancas. Cada nivel añade un cuarto a la siguiente capa desde dentro hacia fuera. A nivel 14 hay tres completas y media, desde 28 las siete están llenas. El efecto acompaña el volumen sin disco en el suelo.

Estas cifras describen al chamán. Para otro personaje define las habilidades solicitadas, sus condiciones, el portador, la paleta y la respuesta de cada estado.
