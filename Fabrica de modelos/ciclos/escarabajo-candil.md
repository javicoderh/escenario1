# Ciclo de movimiento · escarabajo-candil

**Expediente** · [Ficha](../modelos/escarabajo-candil/ficha.json) · [Lámina](../modelos/escarabajo-candil/referencia.png)
**Alcance** · E2 · M1 · Escarabajo candil · 9 ejemplares en el embarcadero. [Escena](../modelos/escarabajo-candil/modelo.blend), [superficie](../modelos/escarabajo-candil/modelo.glb), [poses](../modelos/escarabajo-candil/cuerpo.mjs) y [encuentro](../../src/forest-encounter.js).
**Reanudación** · Vuelta 1 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#14--primeras-criaturas-del-bosque). Fijación de la franja, flancos, lectura del farol y colisión con poste.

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

- **Tres rasgos** · Cuerno romo de ámbar fracturado · Élitros acanalados con cantos de cobre · Cabo húmedo en la pata delantera izquierda.
- **Ritmo y centro de masa** · Dos trípodes alternan apoyos. Las patas traseras sujetan la salida y el cabo izquierdo se retrasa.
- **Firma de combate** · Testa y Cabeza describen el arco del cuerno. Mecha fija la franja tras el giro y termina en carrera o vuelco.
- **Firma visual** · Farol bajo, borde de cobre y cuerda sobre la pata izquierda. Comparar la carga de perfil y el vientre tras chocar.
- **Límites** · 35 pivotes. [Balance de M1](../../src/hunt-catalog.js) y [tiempos y alcances](../../src/forest-attacks.js).

## Escala y contacto

- **Medidas** · 1,358 × 0,797 × 1,332 m de ancho, alto y fondo en el cuadro 1. Incluye apéndices. Escala 1 y masa de 34 kg.
- **Como blanco** · Coraza · (0, 0,035, 0). En el vuelco gira alrededor de Raiz y deja visible el farol.
- **Como atacante** · Testa y Cabeza describen el arco del cuerno. Mecha fija la franja tras el giro y termina en carrera o vuelco. El cuerno pasa de 0,40 a 0,97 m entre 103 y 107. Si pierde el alcance en altura, busca cubierta después de 3 s.
- **Prueba de lectura** · Fijación de la franja, flancos, lectura del farol y colisión con poste. Revisar de frente, ambos perfiles y de espaldas.

## Acciones y variantes

[Estudios por acción](../modelos/escarabajo-candil/ficha.json) y tomas 1–336 a 30 fps. El juego aplica los desplazamientos de raíz y la respuesta a impactos.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Lámina propia y cuadro 1 | Custodia el nudo y escarba antes de cargar. | Respiración y mirada. | Pendiente | Pendiente |
| marcha | Lámina de perfil y dos ciclos de apoyo de Bronce, cuadros 153–174 repetidos. | 0,42 s · Trípodes enfrentados, 0,504 m por ciclo. | Aproximación lenta. | Pendiente | Pendiente |
| carrera | Lámina de impulso y dos ciclos de trote de Bronce, 175–183 repetidos. | 0,21 s · Reducir la fase de apoyo y avanzar 0,861 m por vuelta. | Persecución hasta el alcance de ataque. | Pendiente | Pendiente |
| topetazo | Lámina inferior, apoyo y salida. Iguana 714–746, recepción. | 1 s · Bajar el farol, elevar el extremo de ámbar a 0,40 s y amortiguar. | 44 F a 0,40 s. Arco de 65° y 1,6 m. Un golpe por blanco. | Pendiente | Pendiente |
| mecha | Viñetas de carga y Bronce 184–303. | 2,75 s · Fijar la línea a los 0,45 s, correr 6 m entre 0,90 y 1,65 s. | 74 F. 6 m a 8 m/s, ancho 1,4 m. Parar en el primer pilote. | Pendiente | Pendiente |
| vuelco | Última viñeta del candil y Bronce 304–379. | 2,6 s · Girar sobre el dorso, exponer la lámpara dos segundos y hacer palanca para volver. | Dos segundos de vientre expuesto. Cancelar la carrera. | Pendiente | Pendiente |
| alerta | Wargo 528–536 y lámina propia. | 0,4 s · Separar las placas y buscar con el cuerno. | Cambio de rumbo hacia la amenaza. | Pendiente | Pendiente |
| frenada | Wargo 542–552. | 0,24 s · Frenar en los apoyos anteriores y devolver el peso al centro. | Devolver el peso a la base. | Pendiente | Pendiente |
| reaccion | Wargo 544–552. | 0,2 s · Inclinar la coraza y ceder con el cuello manteniendo el desplazamiento del impacto en el juego. | Impulso por masa y recuperación. | Pendiente | Pendiente |
| derrota | Bronce 304–379 y Wargo 542–546. | 0,64 s · Apagar el farol y dejar la coraza de lado. | Retirar de combate y comenzar el plazo de 15 s. | Pendiente | Pendiente |
| Regreso al territorio | Reutilizar marcha. | Girar al origen y reanudar la guardia o patrulla. | Terminar la persecución al salir del territorio. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Topetazo 95–125, Mecha 126–209 y vuelco 210–288. | Medidas de autoría en Blender. Falta observar el contacto en llano y en pendiente. | Pendiente de observación desde la cámara de juego. | C1–C5 implementadas. Fijación de la franja, flancos, lectura del farol y colisión con poste. |
