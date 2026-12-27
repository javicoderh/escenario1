# Ciclo de movimiento · sakura-lobo

**Expediente** · [Ficha](../modelos/sakura-lobo/ficha.json) · [Lámina](../modelos/sakura-lobo/referencia.png)
**Alcance** · D3 · Árbol de la Isla del Alba, colisión, trepa, llegada en vuelo y meditación. C4 y C5 registran la integración existente.
**Reanudación** · Vuelta 1 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#13--loto-de-agua-y-sakura-lobo). Seguir los apoyos al invertir la trepa y la transición al asiento desde el aire.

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

- Cuatro raíces abiertas, lomo arqueado y cola de flores en cascada. La ficha conserva el morro de madera cerrado y sin dientes. La silueta de la lámina sirve de guía para el perfil y la distribución de las flores.
- El [modelo](../modelos/sakura-lobo/modelo.mjs) mantiene la estructura fija. La [brisa](../modelos/sakura-lobo/shaders/brisa.glsl) mueve la copa, los laterales altos y la cola. Los pétalos sueltos siguen el relieve de la isla.
- El árbol ofrece apoyo al personaje. El clic sobre la madera inicia una visita cuando procede. Queda fuera de los blancos de combate y carece de ataque, vida y retroceso.

## Escala y contacto

- [Escena de trabajo](../modelos/sakura-lobo/modelo.blend) · Fotogramas 1, 16 y 31 a 30 fps. La caja local mide 20,895 m de ancho y 42,368 m de fondo. El punto inferior llega a −1,255 m respecto a la base y el superior a 21,500 m. La caja de Blender excluye el movimiento del shader.
- [Anclaje](../../src/sakura-lobo.js) · Escala 1 sobre el terreno, 2 m al oeste y 19 m hacia −Z desde el centro de la isla. El giro de 90° deja el morro al oeste. Los volúmenes de madera y copa limitan la navegación.
- La [ruta](../../src/sakura-route.js) proyecta las presas sobre las raíces de la malla. El asiento del lomo se sitúa a 1,32 m en X, 15,58 m en Y y 1,38 m en Z respecto al anclaje en ejes de mundo.

## Acciones y variantes

La única pose propia del árbol es `reposo`. Las demás filas describen el contacto del personaje con el árbol en [Garden](../../src/Garden.jsx) y el [control de movimiento](../../src/character-motion.js).

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | modelo.mjs · 0–1 | Madera fija con brisa y desprendimiento de pétalos. | Revisar el encuentro de las cuatro raíces con la ladera. | Pendiente | Pendiente |
| selección y aproximación | approach · suelo | El clic y la distancia favorecen una entrada accesible. El personaje avanza sobre el terreno. | La visita cancela la orden de combate. La raíz elegida guía el primer agarre. | Pendiente | Pendiente |
| trepa delantera | climb · raíces delanteras | Cinco pasos automáticos desde el primer agarre salvo intervención. Un ciclo recorre 0,88 m. | La malla delantera determina las presas de manos y pies. | Pendiente | Pendiente |
| trepa trasera | climb · raíces traseras | La ruta ajusta el avance al perfil trasero, con dos pasos por ciclo. | Se usa la malla trasera al buscar la corteza. | Pendiente | Pendiente |
| descenso | climb · inversión y llegada al suelo | Recupera los apoyos del ascenso al invertir la dirección. | Devuelve al pie de entrada cuando el avance llega a cero. | Pendiente | Pendiente |
| llegada en vuelo | landing · bajo la copa o desde arriba | Desde debajo del dosel sale por un lateral antes de ganar altura. Al acercarse al asiento recoge el cuerpo. | La postura de loto entra en los últimos 2,6 m de la ruta aérea. | Pendiente | Pendiente |
| meditación | focus · lomo | La trepa prepara la postura desde el 91 % del recorrido. Al sentarse fija la orientación y detiene el avance. | Asiento entre las horquillas. Revisar silueta entre las flores. | Pendiente | Pendiente |
| despegue | takeoff · salida | Asciende desde la posición actual hasta liberar la copa. | Vuelve al control aéreo. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Escena y fuentes GLSL · árbol, apoyos y ruta vigente | Caja y distancias documentadas. Falta observar agarres, descenso y asiento. | Perfil y zonas de brisa identificados. Falta observar la copa desde la cámara de juego. | Corregida la descripción de uso en la ficha. C6 y C7 pendientes. |
