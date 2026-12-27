# Ciclo de movimiento · polilla-vitral

**Expediente** · [Ficha](../modelos/polilla-vitral/ficha.json) · [Lámina](../modelos/polilla-vitral/referencia.png)
**Alcance** · E2 · M4 · Polilla vitral · 9 ejemplares en el sector de los estanques. [Escena](../modelos/polilla-vitral/modelo.blend), [superficie](../modelos/polilla-vitral/modelo.glb), [poses](../modelos/polilla-vitral/cuerpo.mjs) y [encuentro](../../src/forest-encounter.js).
**Reanudación** · Vuelta 1 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#14--primeras-criaturas-del-bosque). Puntería en vuelo, luz al cruzar el vano, huecos del segundo pulso y apoyo tras el descenso.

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

- **Tres rasgos** · Cuatro paneles de vidrio vino · Ojos cerrados en las alas inferiores · Gorguera crema y antenas plumosas.
- **Ritmo y centro de masa** · Dos batidos cortos, subida del centro y planeo. El par posterior sigue al anterior y se repliega al bajar.
- **Firma de combate** · Emisor entre las antenas. Rosetón conserva el mismo centro y orientación entre pulsos.
- **Firma visual** · Mostrar los dos ojos cerrados de los paneles traseros, la luz entre antenas y los huecos en el suelo desde la cámara de combate.
- **Límites** · 36 pivotes. [Balance de M4](../../src/hunt-catalog.js) y [tiempos y alcances](../../src/forest-attacks.js).

## Escala y contacto

- **Medidas** · 3,218 × 1,910 × 0,955 m de ancho, alto y fondo en el cuadro 1. Incluye apéndices. Escala 1 y masa de 12 kg.
- **Como blanco** · Gorguera · (0, 0,039, 0) en el tórax. Conservar la referencia al plegar las alas.
- **Como atacante** · Emisor entre las antenas. Rosetón conserva el mismo centro y orientación entre pulsos. Tórax a 2,8 m en patrulla y 1,4 m en el disparo. Aguja puede alcanzar en vuelo. Los sectores solo alcanzan hasta 0,65 m del suelo.
- **Prueba de lectura** · Puntería en vuelo, luz al cruzar el vano, huecos del segundo pulso y apoyo tras el descenso. Revisar de frente, ambos perfiles y de espaldas.

## Acciones y variantes

[Estudios por acción](../modelos/polilla-vitral/ficha.json) y tomas 1–298 a 30 fps. El juego aplica los desplazamientos de raíz y la respuesta a impactos.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Lámina propia y cuadro 1 | Escucha en el aire y cae al agotar la luz. | Respiración y mirada. | Pendiente | Pendiente |
| vuelo | Última fila, dos ciclos de ala de iguana 182–204. | 0,72 s · Retrasar las alas traseras y alternar dos impulsos con un planeo. | Altura de patrulla de 2,8 m al centro del cuerpo. | Pendiente | Pendiente |
| aguja | Lámina de antenas y descenso. Iguana 292–340. | 1,1 s · Bajar el tórax a 1,4 m y disparar desde las antenas a 0,52 s. | 67 M a 0,52 s. Radio 0,2 m, 13 m/s hasta 15 m. La primera viga intercepta la aguja. | Pendiente | Pendiente |
| roseton | Paneles traseros y recepción de la última fila. Iguana 182–204 y 738. | 3,95 s · Dos destellos con los mismos cuatro huecos. Plegar las alas tras el segundo y recobrar altura al final. | 48 M a 1,10 s y a 1,75 s. Radio 6 m. Cuatro sectores de 45° y cuatro huecos fijos. | Pendiente | Pendiente |
| Rosetón · segundo pulso | Toma propia 183–184. | Repetir la figura y perder altura. | Repetir daño solo dentro de un sector. | Pendiente | Pendiente |
| alerta | Wargo 528–536 y lámina propia. | 0,4 s · Alzar la cabeza entre dos batidos. | Cambio de rumbo hacia la amenaza. | Pendiente | Pendiente |
| frenada | Wargo 542–552. | 0,24 s · Recoger el tórax entre los batidos antes del giro. | Devolver el peso a la base. | Pendiente | Pendiente |
| reaccion | Wargo 544–552. | 0,2 s · Inclinar el tórax y ceder con el cuello manteniendo el desplazamiento del impacto en el juego. | Impulso por masa y recuperación. | Pendiente | Pendiente |
| derrota | Bronce 304–379 y Wargo 542–546. | 0,64 s · Abatir las alas mientras el tórax baja al suelo. | Retirar de combate y comenzar el plazo de 15 s. | Pendiente | Pendiente |
| Regreso al territorio | Reutilizar vuelo. | Girar al origen y reanudar la guardia o patrulla. | Terminar la persecución al salir del territorio. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Vuelo 74–96, Aguja 97–130 y Rosetón 131–250. | Medidas de autoría en Blender. Falta observar el contacto en llano y en pendiente. | Pendiente de observación desde la cámara de juego. | C1–C5 implementadas. Puntería en vuelo, luz al cruzar el vano, huecos del segundo pulso y apoyo tras el descenso. |
