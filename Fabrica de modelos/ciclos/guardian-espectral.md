# Ciclo de movimiento · guardian-espectral

**Expediente** · [Ficha](../modelos/guardian-espectral/ficha.json) · [Lámina](../modelos/guardian-espectral/referencia.png) · [Modelo](../modelos/guardian-espectral/modelo.mjs) · [Vuelo](../modelos/guardian-espectral/vuelo.mjs)
**Alcance** · D1 · Guardián del chamán. Aparición, órbita, viraje, inercia, posesión, fusión, salida y convivencia con equipo y acciones.
**Reanudación** · Iteración 1 · C6 y C7 · En [posesión del chamán](../modelos/orco-chaman/guardian.mjs), observar «Entrada desde el flanco» alrededor de 0,558. Repetir al invertir el recorrido y durante el barrido. [Guía de revisión](../../trama/PRUEBAS-ALBA-BOSQUE.md#12--guardián-espectral).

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

- **Silueta** · Esfera celeste con colmillos cortos, penacho blanco asimétrico sujeto por oro y dos lenguas laterales de fuego turquesa.
- **Ritmo** · La mirada guía el giro. La coleta y la punta de la llama se retrasan. Las doce ascuas siguen el descenso frontal de la órbita.
- **Vínculo** · Un solo objeto acompaña al chamán. El aro conserva el rostro y la espada recibe un sello. El pecho absorbe la esfera antes de desplegar el aura de jade.
- **Lectura** · Distinguir cabello, cara y luz al cruzar las alas. La luz de jade debe permitir leer la trayectoria del bastón y la respuesta del blanco.
- **Límites** · Mantener el presupuesto independiente de 7.900 triángulos, 7 pasadas y 5 materiales. El cambio de la llama usa la envolvente existente. El presupuesto del portador incluye sus propios sellos y efectos.

## Escala y contacto

- **Medidas de origen** · En reposo, fase 0, la envolvente independiente mide 0,642 × 0,710 × 0,689 m. Con el chamán mide 0,417 × 0,461 × 0,448 m en los ejes del mundo. La esfera de 33,6 cm de diámetro pasa a 21,84 cm en la órbita y 10,92 cm en el aro.
- **Movimiento** · Elipse local con semiejes de 94 y 73 cm y periodo de 4,028 s. El arrastre se limita a 16 cm en total y 9,5 cm en vertical. Al llegar al destino el peso de la órbita se anula.
- **Anclajes** · El pivote Guardián coincide con Punto de impacto al 78 % de 1,15 s y con Chest al 70 % de 1,2 s. El rostro en el aro conserva su centro local en (0, −0,0275, 0) m. La ficha del chamán fija una tolerancia de 1 mm para el pivote.
- **Exclusiones** · Espíritu sin masa de combate, apoyo, salud, objetivo ni ataque propio. La distancia al enemigo, la cobertura y el impulso corresponden al ataque del portador. [Las habilidades](../../src/shaman.js) gobiernan el paso por la órbita, la duración y los beneficios. El brillo y las ascuas carecen de daño adicional.

## Estudio de origen · 27 de diciembre de 2026

La malla independiente se genera en código. Se abrió en Blender la [escena del portador](../modelos/orco-chaman/modelo.blend), que contiene al guardián, y se leyeron las fuentes [GLSL](../modelos/guardian-espectral/shaders). El GLB conserva las superficies del chamán y el módulo actualiza los pivotes en juego. La [ficha](../modelos/guardian-espectral/ficha.json) registra los hitos del espíritu y la [ficha del portador](../modelos/orco-chaman/ficha.json) los anclajes y estados.

Se estudiaron cuadros y medios cuadros a 30 fps y las curvas del módulo antes de esta vuelta. En 25 el pivote bajaba a 1,449 m. La primera ascua llegaba a pasar 37 cm sobre el centro de la cara. En 184,5 la separación al aro alcanzaba cero. En 211 la distancia al pecho era de 8,6 cm y en 214 se anulaba. Durante el barrido de 0,8 s el rostro bajaba de 1,723 a 1,377 m al 40 %. El giro anterior cambiaba hasta 164° entre dos muestras consecutivas de la posesión con desfase inicial de 3,25 s. Son medidas previas a la integración.

## Acciones y variantes

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Lámina y Blender 1–31 | Mantener el rostro libre y oscilar la coleta desde el aro de oro. | Llama turquesa continua al cerrar el ciclo. | Pendiente | Pendiente |
| aparición | Salida inversa de 193–223 | Subir y abrir la esfera durante 360 ms al aparecer. | Desplegar las ascuas con retraso. | Pendiente | Pendiente |
| viraje | Giro y barrido de 0,8 s | Liderar con la cara, inclinar el penacho y recuperar. | Desviar la punta de la llama. | Pendiente | Pendiente |
| viraje · Giro inverso | Mismo recorrido reflejado | Invertir el desplazamiento de la esfera. | Mantener la asimetría del peinado. | Pendiente | Pendiente |
| Órbita, sprint y vuelo | Dos vueltas en 120 intervalos cada una | Seguir la cadera y amortiguar la traslación y el cambio de rumbo. | Abrir el paso al volar y bajar las ascuas al cruzar por delante. | Pendiente | Pendiente |
| Barrido, combo y remate | Blender 33–63 y curva de remate | Abrir la elipse al atacar y recogerla al volver a guardia. | Mantener el contacto del arma y despejar la cara del chamán. | Pendiente | Pendiente |
| Posesión · aro | Blender 161–191 | Arco de ascenso, giro continuo y encaje a 897 ms. | Sustituir el jade y propagar la luz tras el encaje. | Pendiente | Pendiente |
| Posesión · sello de espada | Arma principal y fase 0,91 | Recogerse en el foco de la hoja. | Conservar el sello sin encender el aura del bastón. | Pendiente | Pendiente |
| Regreso del arma y cambio de equipo | Trayecto inverso · 1,15 s | Salir del último destino antes de recuperar la órbita. | Evitar que el rostro salte al arma recién equipada. | Pendiente | Pendiente |
| Fusión | Blender 193–223 | Disminuir la elevación al acercarse al pecho y recoger el volumen. | Apagar cara y ascuas a 840 ms. Encender el aura después. | Pendiente | Pendiente |
| Salida del pecho y cambio de destino | Trayecto inverso · 1,2 s | Reaparecer desde el pecho y cruzar la órbita antes de ir al arma. | Mantener una sola instancia, también al cancelar o morir. | Pendiente | Pendiente |
| Guardado, trepa y Mind Focus | Blender 289–319 y postura final del portador | Seguir el arma a la espalda y el pecho tras la flexión. | Alinear antes de actualizar el aura. | Pendiente | Pendiente |
| Mortal, aterrizaje y retroceso | Curvas del mortal y Blender 593–601 | Ceder al girar y frenar al recuperar el apoyo del portador. | Comparar órbita, aro ocupado y fusión con las alas desplegadas. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Cruce frontal, viraje, posesión y fusión | Medidas de origen y controles de fase en ambas fichas. C6 pendiente. | C7 pendiente de frente, flanco y espalda. | Repetir la entrada desde el flanco, los regresos y los ataques a 20, 30 y 60 fps. |
