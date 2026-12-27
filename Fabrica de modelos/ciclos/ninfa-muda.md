# Ciclo de movimiento · ninfa-muda

**Expediente** · [Ficha](../modelos/ninfa-muda/ficha.json) · [Lámina](../modelos/ninfa-muda/referencia.png)
**Alcance** · Ninfa de la muda · [Escena](../modelos/ninfa-muda/modelo.blend), [superficies](../modelos/ninfa-muda/modelo.glb), [actuación](../modelos/ninfa-muda/cuerpo.mjs) y [combate](../../src/forest-combat.js).
**Reanudación** · Vuelta 1 · C6 y C7 · Revisar en partida los contactos laterales, el apoyo y la señal de cada acción.

## Tareas del modelo

- [x] **C1** Inventariar lámina, rig, dimensiones en juego, módulos, repertorio y variantes.
- [x] **C2** Planificar la identidad, los blancos anatómicos y las señales físicas y visuales.
- [x] **C3** Estudiar el movimiento y diseñar las poses, los apoyos y los tiempos.
- [x] **C4** Construir la actuación en el rig y los materiales.
- [x] **C5** Integrar desplazamiento, contacto, respuesta y efectos en el juego.
- [ ] **C6** Auditar el realismo físico y registrar la evidencia.
- [ ] **C7** Auditar la identidad y el impacto visual a distancia de juego.
- [ ] **C8** Resolver hallazgos, verificar la misma versión y cerrar el expediente.

## Identidad y contacto

Escarba ocultando el cuerpo vivo. Tórax ancho dividido por una sutura carmín y dos palas dentadas. Ojos vino, mandíbulas curvas y frente perlada. Cubierta de ámbar y dos membranas malva plegadas. Cuatro patas empujan mientras las dos palas se alternan.

64 kg. Frente −Z. Izquierda anatómica a la derecha en vista frontal. Altura de referencia de 1,46 m. Punto móvil en Torax. Cuatro patas empujan mientras las dos palas se alternan. En el cuadro 1 la envolvente mide 2,277 × 1,448 × 2,623 m de ancho, alto y fondo, incluidos los apéndices.

## Acciones y variantes

Estudio de la lámina y de las curvas del taller por fotogramas. Las tomas de autoría son de 30 fps.

| Acción | Fuente | Gesto | Hito y fotogramas propios | Física | Visual |
|---|---|---|---|---|---|
| reposo | wargo 1–121 | Escarba ocultando el cuerpo vivo. | Inspira · 1–73 | Pendiente | Pendiente |
| marcha | mantis-bambu 74–88 | Cuatro patas empujan mientras las dos palas se alternan. | Cambia el apoyo · 74–89 | Pendiente | Pendiente |
| carrera | mantis-bambu 89–96 | Cerrar las palas hacia el pecho. | Empuje · 90–99 | Pendiente | Pendiente |
| alerta | mantis-bambu 191–203 | Dirigir la mirada hacia la amenaza con la base plantada. | Orienta · 100–112 | Pendiente | Pendiente |
| frenada | mantis-bambu 204–211 | Absorber el avance en el primer par de apoyos. | Carga · 113–120 | Pendiente | Pendiente |
| reaccion | mantis-bambu 212–218 | Respuesta local del pecho separada del impulso de raíz. | Repliegue · 121–127 | Pendiente | Pendiente |
| derrota | mantis-bambu 219–238 | Ceder sobre el costado y retirar el blanco. | Cede · 128–147 | Pendiente | Pendiente |
| palas | mantis-bambu 97–132 | Abrir el suelo con la derecha y cruzar desde el otro lado 0,30 s después. | Primer corte · 148–185 | Pendiente | Pendiente |
| muda | sapo-odre 145–219 y bronce 531–603 | Separar la piel, alternar las palas al enterrarse, pulsar ocho veces y salir tras la pausa. | Pausa · 186–264 | Pendiente | Pendiente |
| Regreso al territorio | Marcha | Recuperar la orientación del patio. | Volver al origen. | Pendiente | Pendiente |

## Bitácora de iteraciones

Vuelta 1 · 27 de diciembre de 2026. Geometría, actuación, efectos y encuentros integrados. C6–C8 quedan abiertos hasta la revisión en partida.
