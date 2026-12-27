# Ciclo de movimiento · mantis-bambu

**Expediente** · [Ficha](../modelos/mantis-bambu/ficha.json) · [Lámina](../modelos/mantis-bambu/referencia.png)
**Alcance** · E2 · M2 · Mantis de bambú · 7 ejemplares en la zona de Q2. [Escena](../modelos/mantis-bambu/modelo.blend), [superficie](../modelos/mantis-bambu/modelo.glb), [poses](../modelos/mantis-bambu/cuerpo.mjs) y [encuentro](../../src/forest-encounter.js).
**Reanudación** · Vuelta 1 · C6 y C7 · [Revisión en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#14--primeras-criaturas-del-bosque). Cruce de las dos hojas, separación del suelo al caer y reacción al entrar por el costado.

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

- **Tres rasgos** · Tórax de caña con anillos dorados · Cuatro patas de apoyo · Mella solo en la hoz derecha.
- **Ritmo y centro de masa** · Las cuatro patas alternan diagonales. La máscara apunta antes que los brazos. La cadera se recoge antes del salto.
- **Firma de combate** · Barrido entre Hoz y Filo de cada brazo por separado. Conservar el mismo rumbo para el cruce de vuelta.
- **Firma visual** · Codos violetas abiertos y mella en la derecha. Desde el hombro mellado deben distinguirse las dos entradas y la inclinación del tallo.
- **Límites** · 33 pivotes. [Balance de M2](../../src/hunt-catalog.js) y [tiempos y alcances](../../src/forest-attacks.js).

## Escala y contacto

- **Medidas** · 1,559 × 1,924 × 1,522 m de ancho, alto y fondo en el cuadro 1. Incluye apéndices. Escala 1 y masa de 52 kg.
- **Como blanco** · Caña · (0, 0,22, −0,075) sobre Torax, entre ambas hoces.
- **Como atacante** · Barrido entre Hoz y Filo de cada brazo por separado. Conservar el mismo rumbo para el cruce de vuelta. El paso acerca o separa la raíz del blanco. La segunda toma lleva los filos a 1,30 y 1,34 m por delante en 108 y 117. El corte de llegada cubre hasta 2,6 m de alto.
- **Prueba de lectura** · Cruce de las dos hojas, separación del suelo al caer y reacción al entrar por el costado. Revisar de frente, ambos perfiles y de espaldas.

## Acciones y variantes

[Estudios por acción](../modelos/mantis-bambu/ficha.json) y tomas 1–238 a 30 fps. El juego aplica los desplazamientos de raíz y la respuesta a impactos.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Lámina propia y cuadro 1 | Sigue primero con la cabeza y espera inmóvil. | Respiración y mirada. | Pendiente | Pendiente |
| marcha | Lámina de perfil y dos ciclos de apoyo de Bronce, cuadros 153–174 repetidos. | 0,46 s · Alternar diagonales sobre 0,736 m. | Aproximación lenta. | Pendiente | Pendiente |
| carrera | Lámina de impulso y dos ciclos de trote de Bronce, 175–183 repetidos. | 0,24 s · Inclinar la caña y alargar a 1,32 m por ciclo. | Persecución hasta el alcance de ataque. | Pendiente | Pendiente |
| tijera | Viñeta inferior de cruce e iguana 544–577. | 1,16 s · Separar las hojas en altura y diferir el segundo corte 0,32 s sobre el mismo rumbo. | 32 F a 0,36 s y 37 F a 0,68 s. Dos arcos de 85° y 2,2 m. | Pendiente | Pendiente |
| Tijera · segunda mano | Iguana 544–577 y toma propia 117. | Conservar el rumbo, cruzar la izquierda. | Reabrir el contacto para el segundo golpe. | Pendiente | Pendiente |
| tallo | Última viñeta de la mantis e iguana 714–746. | 1,9 s · Inclinar el tórax, salvar cuatro metros en salto y cerrar en diagonal al llegar. | 91 F a 0,85 s. Salto de 4 m. La hoz cae sobre el aviso de 1,2 × 2,6 m. | Pendiente | Pendiente |
| alerta | Wargo 528–536 y lámina propia. | 0,4 s · Alzar la máscara sin mover las hoces. | Cambio de rumbo hacia la amenaza. | Pendiente | Pendiente |
| frenada | Wargo 542–552. | 0,24 s · Frenar en los apoyos anteriores y devolver el peso al centro. | Devolver el peso a la base. | Pendiente | Pendiente |
| reaccion | Wargo 544–552. | 0,2 s · Inclinar el tallo y ceder con el cuello manteniendo el desplazamiento del impacto en el juego. | Impulso por masa y recuperación. | Pendiente | Pendiente |
| derrota | Bronce 304–379 y Wargo 542–546. | 0,64 s · Abatir el tallo de lado y bajar la máscara. | Retirar de combate y comenzar el plazo de 15 s. | Pendiente | Pendiente |
| Regreso al territorio | Reutilizar marcha. | Girar al origen y reanudar la guardia o patrulla. | Terminar la persecución al salir del territorio. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Tijera 97–132 y Corte de tallo 133–190. | Medidas de autoría en Blender. Falta observar el contacto en llano y en pendiente. | Pendiente de observación desde la cámara de juego. | C1–C5 implementadas. Cruce de las dos hojas, separación del suelo al caer y reacción al entrar por el costado. |
