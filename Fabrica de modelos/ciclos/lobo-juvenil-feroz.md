# Ciclo de movimiento · lobo-juvenil-feroz

**Expediente** · [Ficha](../modelos/lobo-juvenil-feroz/ficha.json) · [Lámina](../modelos/lobo-juvenil-feroz/referencia.png)
**Alcance** · D2 · Archivo. Tres acciones propias del expediente con pivotes rígidos en `modelo.mjs`.
**Reanudación** · Catálogo completo. C4 y C5 quedan fuera del encargo de archivo. Si se reactiva, revisar primero el apoyo del trote y la altura de la mandíbula al cerrar.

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

- El rombo de la frente, las marcas marfil en la melena amatista y la cola ancha con bandas distinguen al juvenil.
- El cuerpo oscila sobre las patas. La cabeza adelanta la mordida y la cola la compensa. El hocico y los ojos violetas deben seguir visibles de tres cuartos.
- El juego emplea al [wargo](../../src/wolf-companion.js) como compañero y al [lobo de sombras](../../src/shadow-wolves.js) como enemigo. Este modelo queda fuera de ambos sistemas.

## Escala y contacto

- Caja local en reposo, fase 0, a escala 1 · 1,240 × 1,793 × 2,927 m de ancho, alto y fondo. La medición incluye el pelo y la cola. Sin escala jugable ni masa asignadas.
- La punta de la mandíbula y el hocico delimitan la boca. El hocico recorre 0,322 m en Z durante la mordida, entre −1,144 y −1,466 m. Su altura varía entre 0,946 y 1,173 m.
- El pivote de la zarpa está por encima de la suela. Para leer el apoyo de perfil hay que mirar los dedos. Sin blanco, daño, proyectil ni reacción en partida.

## Acciones y variantes

Lectura de `posar` en [modelo.mjs](../modelos/lobo-juvenil-feroz/modelo.mjs) y de las fases de la ficha. Se tomaron 121 muestras por acción, de 0 a 1 con los parámetros por defecto. Las medidas son locales, con el frente hacia −Z. Las columnas de auditoría quedan pendientes mientras el modelo esté en archivo.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | cuerpo · 0,25 y 0,75 | Respira ±1,9 cm. La cola lleva un desfase. | Las patas compensan el movimiento del tronco. | Pendiente | Pendiente |
| trote | patas · 0 y 0,50 | Alterna diagonal delantera derecha y trasera izquierda con la opuesta. | El pivote delantero derecho sube de 0,106 a 0,189 m. El grupo permanece en el sitio. | Pendiente | Pendiente |
| mordida | mandíbula · 0,265 → 0,50 → 0,665 → 1 | Recoge la cabeza, baja el cuerpo, lanza el hocico y vuelve. | El identificador `disparo` activa esta misma curva de mordida. | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · 27 de diciembre de 2026 | Lámina y módulo original · tres ciclos locales | Recorrido del hocico y alzada de la zarpa registrados. C6 pendiente. | Rombo, perfil y cola identificados en la lámina. C7 pendiente. | C1–C3 documentadas. Conservar en archivo. |
