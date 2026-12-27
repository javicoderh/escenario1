# Ciclo de movimiento · lobo-de-sombras

**Expediente** · [Ficha](../modelos/lobo-de-sombras/ficha.json) · [Lámina](../modelos/lobo-de-sombras/referencia.png)
**Alcance** · Lobo de sombras · [Modelo](../modelos/lobo-de-sombras/modelo.mjs) · [Pasos](../../src/shadow-wolf.js) · [Disparo](../../src/ranged-shot.js) · [Encuentro](../../src/shadow-wolves.js).
**Reanudación** · Iteración 2 · C6 y C7 · [Observar en partida](../../trama/PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes) la esquiva antes y después del pulso, el giro sobre la ladera y el golpe lateral durante la carga a 20, 30 y 60 fps.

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

- **Tres rasgos de la lámina** · Hocico corto, ojos violetas y cola arqueada.
- **Ritmo y centro de masa** · Cede sobre las cuatro patas, adelanta el cuello y absorbe el retorno con la cola.
- **Firma de combate** · El proyectil parte del hocico al 50 % de la pose. El rumbo se fija al completar el 74 % del aviso.
- **Firma visual** · Revisar el aviso de perfil, la salida desde atrás y el contacto en tres cuartos.
- **Límites** · 16 de daño físico cada 2,7 s, alcance base de 12 m y alerta de 22 m durante 5 s al recibir daño. El giro y los pasos de recuperación conservan el puesto de guardia.

## Escala y contacto

- **Medidas** · Pose de carga · 1,18 × 1,77 × 2,99 m · 36 kg. Queda medir la altura útil por postura.
- **Como blanco** · El punto de mira local (0, 0,72, −0,40) m sigue el pecho. El barrido de flechas, ánimas y orbes incluye las mallas opacas del cuerpo, la cabeza y la cola. Las patas y el halo quedan fuera.
- **Como atacante** · Frente −Z. La boca está en (0, −0,13, −0,65) m respecto a la cabeza. A los 481 ms el pulso del hocico señala la última posición seguida. A los 650 ms parte el proyectil a 19 m/s. El primer cruce con el blanco a 0,85 m de altura y 0,72 m de radio transmite un impulso de 0,80.
- **Diferencia de tamaño** · Comparar el slime, un rival de talla similar y el torso alto. Registrar también un fallo por altura o por pérdida del blanco.
- **Prueba de lectura** · Frente, flanco y espalda, primero con efectos y después sin ellos.

## Estudio del movimiento · 27 de diciembre de 2026

El módulo del cachorro genera la malla, las articulaciones y los materiales en código. El expediente carece de escena de Blender y fuentes GLSL propias. La [ficha](../modelos/lobo-de-sombras/ficha.json) conserva las medidas del módulo anterior y el estudio del [wargo](../modelos/wargo/modelo.blend) a 30 fps y medios cuadros. En el trote anterior una pata atravesaba el plano 1,2 cm. En el disparo el hocico pasaba de 0,584 m de altura en la recogida a 0,892 m en la suelta.

En esta vuelta cada almohadilla tiene un pivote independiente. El visor conserva la suelta en la fase 0,50 y divide el gesto de 1,05 s en 650 ms de preparación y 400 ms de recuperación. Las medidas anteriores corresponden a las fuentes. Las dos auditorías de la versión integrada siguen abiertas.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | Módulo · dos ciclos | Respirar y retrasar el balanceo de la cola. | Situar las cuatro almohadillas sobre la ladera. | Pendiente | Pendiente |
| trote | Wargo · 246–279 | Alternar las diagonales y amortiguar con el pecho. | Elevar las zarpas delanteras hasta 10,8 cm y las traseras hasta 9,1 cm en la mesa. | Pendiente | Pendiente |
| Giro y entrada en carga | Trote y disparo · fases 0–0,24 | Pivotar con pasos breves y contrapesar con la cola. | Conservar las huellas hasta 19 cm de extensión adicional. Recoger los apoyos al cargar. | Pendiente | Pendiente |
| disparo | Módulo · fases 0–0,50 | Recoger a 0,32, fijar a 0,37 y proyectar la cabeza a 0,50. | Interpolar la marca al fijar y lanzar desde el hocico, incluso si el lobo retrocede. | Pendiente | Pendiente |
| Esquiva o pérdida del blanco | Vuelo · desde la suelta | Terminar el gesto en la dirección anunciada. | Comprobar el cruce de ambos recorridos. Si el blanco desaparece, terminar el vuelo sin transferir el daño a otro rival. | Pendiente | Pendiente |
| Recuperación del disparo | Fases 0,50–1 | Frenar a 0,66 y volver a los pasos y la respiración en 400 ms. | El proyectil conserva el rumbo durante el retorno. | Pendiente | Pendiente |
| reacción al golpe | Wargo · 528–552 y resorte de 8,2 s⁻¹ | Ceder sobre las cuatro patas y estabilizar la cabeza. | Diagonal base de 0,8 s en la mesa. En partida manda el desplazamiento tras las colisiones. | Pendiente | Pendiente |
| De frente | Empuje local +Z | Recoger el pecho y cargar atrás. | Conservar el punto de suelta. | Pendiente | Pendiente |
| Flanco izquierdo | Empuje local +X | Ceder a la derecha y abrir la cola a la izquierda. | Recuperar la diagonal libre. | Pendiente | Pendiente |
| Flanco derecho | Empuje local −X | Ceder a la izquierda y abrir la cola a la derecha. | Recuperar la diagonal libre. | Pendiente | Pendiente |
| Por la espalda | Empuje local −Z | Desplazar el peso hacia las delanteras. | Recolocar los apoyos al volver al puesto. | Pendiente | Pendiente |
| Reaparición | Encuentro · 15 s | Reiniciar postura, huellas y giro. | Descartar el disparo anterior y reiniciar el seguimiento de las superficies. | Pendiente | Pendiente |

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · ataques | disparo | Medidas de la animación procedural en la ficha. Falta observar el contacto en partida. | Pendiente | Comparar el disparo con una evasión lateral y el retorno al trote. |
| 2 · 27 de diciembre de 2026 | Trote, carga, suelta, recuperación y cuatro direcciones de impacto | Estudio de origen y controles de altura en la ficha. C6 pendiente en terreno real. | C7 pendiente de frente, perfil y tres cuartos. | Comparar ambos lados del pulso, variar los fps y registrar contacto y reacción por variante. |
