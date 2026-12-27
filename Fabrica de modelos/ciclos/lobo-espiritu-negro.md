# Ciclo de movimiento · lobo-espiritu-negro

**Expediente** · [Ficha](../modelos/lobo-espiritu-negro/ficha.json) · [Lámina](../modelos/lobo-espiritu-negro/referencia.png)
**Alcance** · D2 · Archivo. Nueve acciones y dos lados de ataque en el esqueleto de `modelo.mjs`.
**Reanudación** · Catálogo completo. C4 y C5 quedan fuera del encargo de archivo. Si se reactiva, revisar primero las diagonales del trote y el cruce de la garra en ambos sentidos.

## Tareas del modelo

- [x] **C1** Inventariar lámina, rig, dimensiones en juego, módulos, repertorio y variantes.
- [x] **C2** Planificar la identidad, los blancos anatómicos y las señales físicas y visuales.
- [x] **C3** Estudiar el movimiento y diseñar las poses, los apoyos y los tiempos.
- [ ] **C4** Construir la actuación en el rig y los materiales.
- [ ] **C5** Integrar desplazamiento, contacto, respuesta y efectos en el juego.
- [ ] **C6** Auditar el realismo físico y registrar la evidencia.
- [ ] **C7** Auditar la identidad y el impacto visual a distancia de juego.
- [ ] **C8** Resolver hallazgos, verificar la misma versión y cerrar el expediente.

## Identidad

- Hocico largo, marca frontal dorada entre las orejas y acentos turquesa sobre pelaje negro. Los ojos ámbar y las bandas rojizas de la cola separan ambos extremos del perfil.
- El apoyo pasa de cuatro tiempos a diagonales y luego a impulsos de los cuartos traseros. La cadera guía el cambio de altura. El cuello baja en acecho y sube al cargar la garra.
- Las seis acciones adicionales respecto al juvenil son caminata, acecho, galope, arañazo, dash y echado. El [compañero](../../src/wolf-companion.js) y los [lobos de sombras](../../src/shadow-wolves.js) conservan sus modelos propios.

## Escala y contacto

- Caja local en reposo, fase 0, a escala 1 · 0,560 × 1,236 × 1,775 m de ancho, alto y fondo, incluida la cola. Sin masa ni escala jugable asignadas.
- La nariz y el mentón permiten separar la entrada y el cierre de la boca. Al morder, la nariz recorre 0,410 m sobre Z y pasa por alturas entre 0,881 y 1,143 m.
- Seguir las huellas de perfil para los apoyos y de frente para el barrido. La huella delantera derecha del arañazo por defecto alcanza 1,535 m de altura y cruza el eje central. Sin blancos, alcance de daño ni desplazamiento del actor en partida.

## Acciones y variantes

Lectura de `posar` en [modelo.mjs](../modelos/lobo-espiritu-negro/modelo.mjs) y de las fases de la ficha. Se tomaron 121 muestras por acción, de 0 a 1 con los parámetros por defecto. Las medidas son locales, con el frente hacia −Z. Las columnas de auditoría quedan pendientes mientras el modelo esté en archivo.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | cuello y cola · 0–1 | Oscilación leve con el tronco a 0,664 m. | Huella delantera derecha a nivel del suelo. | Pendiente | Pendiente |
| caminata | patas · 0,125 y 0,625 | Alterna las delanteras. Cada trasera inicia antes que la delantera del mismo lado. | Apoyo del 76 % del ciclo. Alzada delantera derecha de 5,2 cm. | Pendiente | Pendiente |
| acecho | cuello · 0,125–0,875 | Mismo orden de paso. La nariz desciende hasta 0,701 m. | Mantiene el paso bajo con balanceo de cola reducido. | Pendiente | Pendiente |
| trote | patas · 0,25 y 0,75 | Sincroniza delantera derecha con trasera izquierda y luego invierte. | Apoyo del 50 %. Alzada delantera derecha de 12,5 cm. | Pendiente | Pendiente |
| galope | cadera · 0,10 y 0,60 | Impulso trasero y recepción delantera con cabeceo. | Apoyo del 32 % y desfase lateral de 0,045 ciclos. | Pendiente | Pendiente |
| mordida | mentón · 0,25 → 0,34 → 0,49 → 0,55 | Se recoge, abre la boca, salta y extiende la cabeza. | Cierra al 62 % y recoge las patas al volver. | Pendiente | Pendiente |
| arañazo | ladoAtaque = 1 · 0,30 → 0,54 → 0,70 | Yergue el pecho, abre la derecha y barre hacia la izquierda. | La cadera sostiene el giro y la garra sigue tras el cruce. | Pendiente | Pendiente |
| arañazo izquierdo | ladoAtaque = −1 · 0,30 → 0,54 → 0,70 | Invierte la garra activa y la torsión del cuello. | La izquierda cruza hacia la derecha. | Pendiente | Pendiente |
| dash | tronco · 0,25 → 0,51 → 0,75 | Agacha el pecho, proyecta el cuerpo y amortigua. | Recoge las patas durante el salto. | Pendiente | Pendiente |
| echado | patas y cola · 0–1 | Extiende las delanteras, pliega las traseras y rodea el costado con la cola. | La nariz respira entre 0,131 y 0,168 m del suelo. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Lámina y módulo original · nueve acciones y lectura de la variante izquierda | Alturas del tronco y las huellas y excursión de la nariz registradas. C6 pendiente. | Señales de acecho, salto y barrido identificadas. C7 pendiente. | C1–C3 documentadas. Conservar en archivo. |
