# Próximos pasos · Del movimiento al Oído del Bosque

**Flamming Lottus · 28 de diciembre de 2026**
[Plan de la isla II](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md) · [Ciclo de movimiento](04-CICLO-DE-IDENTIDAD-Y-COMBATE.md) · [Bestiario](03-FICHAS-DEL-BESTIARIO.md#indice) · [Revisión en partida](PRUEBAS-ALBA-BOSQUE.md)

**Prioridad actual.** Revisar [Q1–Q9](PRUEBAS-ALBA-BOSQUE.md#18--campaña-del-bosque) y [los encargos y la cena](PRUEBAS-ALBA-BOSQUE.md#19--encargos-y-cena). [H1 · Huellas pequeñas](PRUEBAS-ALBA-BOSQUE.md#20--huellas-pequeñas) y [H2 · El ala que falta](PRUEBAS-ALBA-BOSQUE.md#21--el-ala-que-falta) quedan para revisión en partida. El paso 19b cubre equipo, materiales, taller y botín. Quedan abiertas la revisión de 13b, la práctica de 8d y las auditorías de los encuentros.

Esta ruta continúa los pasos 1–5 del plan principal. Los números con letra identifican entregas de esta lista. Las referencias 11.3–11.5 corresponden al apartado de combate. Al terminar una entrega, marcar su casilla y anotar la evidencia en el expediente del modelo o en el apartado de producción correspondiente. Actualizar el siguiente paso al interrumpir la sesión. Conservar abiertas las comprobaciones que dependen de la revisión del jugador.

## Punto de partida

| Área | Hecho | Pendiente |
|---|---|---|
| Campaña | Q1–Q9, cena con Iria, ambos finales, cuatro encargos opcionales y ambos secretos | Revisión por clase |
| Etapa 11 | 11.1 y 11.2 completos. [Nueve tareas del grupo A](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#grupo-a--contacto-en-movimiento-y-recepción--26-de-diciembre-de-2026) terminadas | 11.3 y 11.4 en curso. 11.5 requiere revisión en juego |
| Modelos | [Iguana](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md) C1–C3. [Baphomet](../Fabrica%20de%20modelos/ciclos/baphomet.md) y [chamán](../Fabrica%20de%20modelos/ciclos/orco-chaman.md) C1–C2 | Completar las fases por acción y variante. Registrar física y lectura visual por separado |
| Jefes | Bronce en el Mirador, Koru y Eira en el bosque y [Baphomet](../src/baphomet.js) en la caldera de Q9 y en práctica | Revisar 8d, los ecos, los reintentos y la primera victoria |
| Bosque | Costa ampliada ×10, templos, caldera y 58 puntos. Encuentros vinculados a la ruta principal | Revisar 13b y las interacciones en partida |

## Orden de trabajo

| Pasos | Qué estará disponible al terminar |
|---|---|
| [6–8](#primera-entrega--baphomet-en-la-caldera-de-desarrollo) | Baphomet en la caldera para revisar el combate durante el desarrollo |
| [9–12](#segunda-entrega--identidad-y-contacto-del-grupo-a) | Posturas, contacto y recuperación revisados por modelo |
| [13–16](#tercera-entrega--abrir-la-isla-ii-misión-por-misión) | Bosque jugable desde las cuatro amarras de Q1 hasta el acceso a la caldera en Q8 |
| [17–18](#paso-17--preparar-el-noveno-compás) | Sárak, combate de campaña contra J3 y desenlaces de Q9 |
| [19](#paso-19--completar-contenido-y-validación) | Contenido opcional, balance y revisión final |

## Primera entrega · Baphomet en la caldera de desarrollo

En el servidor de desarrollo selecciona un personaje y pulsa **Desafiar a Baphomet · Práctica sin guardar**. La sesión lleva al personaje al borde sur del patio, 29 m al sur del jefe. El nivel y el equipo proceden de su perfil. Salir al selector descarta los cambios. La partida normal conserva su posición y progreso.

### Paso 6 · Separar a J3 del Mirador

- [x] **6a** Tomar el origen de J3 de la [población del bosque](../src/forest-population.js). [Baphomet](../src/baphomet.js) usa `forestHome('J3')` para aparecer, regresar y reaparecer. El punto local (0, −14) corresponde al mundial (690, −1754,27). La altura procede del bosque y la patrulla conserva 10 m de radio.
- [x] **6b** Conservar el identificador histórico `echo` y los [valores del jefe](../src/hunt-catalog.js). Nivel 22, 58.400 HP, escala ×2, masa 390 kg, daño 115, ARM 20, RES 16, velocidad de ataque ×5 y 33.600 XP base. [Revisión de identidad, combate y experiencia](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#j3--baphomet--isla-ii--nivel-propio-22--58400-hp).
- [x] **6c** Unificar el estado del ejemplar J3 y el reloj `baphometRespawnAt`. Impedir que el controlador y la población creen dos jefes o concedan dos recompensas. Conservar aparte a Bronce y `miradorRespawnAt`.

### Paso 7 · Darle suelo y espacio de combate

- [x] **7a** Usar el [suelo del bosque](../src/forest.js) para la raíz, las dos pezuñas, el apoyo de la guadaña y el recorrido de la media luna. Revisar el paso entre coordenadas locales y mundiales a escala doble.
- [x] **7b** Sustituir los postes del Mirador por los límites de la caldera. Mantener el centro despejado y situar los tres lomos de roca fuera del barrido normal.
- [x] **7c** Aplicar los mismos obstáculos al acecho, al [retroceso](../src/impact-motion.js) y a la [reaparición](../src/respawn.js). Mantener al jefe dentro de los 10 m de patrulla y reservar un borde seguro para reintentar.

### Paso 8 · Hacer visible un único J3 en desarrollo

- [x] **8a** Preparar un acceso de desarrollo a la caldera con una partida aislada. Mantener intactos los guardados de campaña, las misiones, los premios y la entrada normal desde el puerto.
- [x] **8b** Conectar `createBaphomet` a [Garden.jsx](../src/Garden.jsx). Cargar el modelo, añadirlo a la escena, mostrar la barra de vida y registrar el blanco cuando esté disponible. Desactivar el encuentro al salir y liberar los recursos al desmontar la escena.
- [x] **8c** Conectar al jugador, el wargo y los esqueletos como posibles objetivos. Impedir ataques desde el velero, durante una pausa o contra un actor oculto. Retirar los objetivos inválidos al caer o salir.
- [ ] **8d** Revisar en el mapa que se pueda entrar, ver al jefe completo, seleccionarlo, combatir, retirarse y regresar sin duplicados. Confirmar que Bronce continúa en el Alba y que en campaña J3 solo se activa con Q8 resuelta y Sárak libre.

## Segunda entrega · Identidad y contacto del grupo A

### Paso 9 · Completar las poses pendientes

- [ ] **9a · Iguana, C4.** Usar la [lámina de veinte gestos](../Fabrica%20de%20modelos/ciclos/iguana-dragon-gestos.svg). Resolver los enlaces del aterrizaje con carrera, guardia y Stomp. Seguir la planta, el descenso de la pelvis y la apertura de la cola desde la base.
- [ ] **9b · Baphomet, C3–C4.** Estudiar el reposo y las respuestas a golpes de frente, flanco y dorso. Dar la primera reacción al tórax, después a los hombros y por último a la melena. Mantener las pezuñas y las manos sobre el mango.
- [ ] **9c · Chamán, C3–C4.** Completar el estudio del reposo y los enlaces del bastón. Comparar en el [visor](../Fabrica%20de%20modelos/visor.html) el barrido libre, el contacto limpio y el bloqueo. Revisar el agarre con posesión, fusión y alas.
- [ ] **9d** Completar las demás filas de cada expediente. Marcar C3 y C4 por modelo al cubrir su repertorio completo, incluidos los cambios de dirección, fallos y recuperaciones.

### Paso 10 · Integrar el combate por pareja, C5

- [ ] **10a** Comparar Stomp y los cinco golpes de la iguana contra un slime, un blanco a la altura del hombro y J3. Registrar qué uña toca primero, dónde nace el destello y cómo vuelve la guardia tras acierto, fallo o bloqueo.
- [ ] **10b** Revisar la subida de iguana y chamán hacia el [tórax de J3](../src/torso-contact.js). Separar impulso, frenada, golpe y descenso. Una cobertura debe detener el arma sin transferir daño al pecho.
- [ ] **10c** Repetir con flechas de la cazadora, ánimas de la nigromante, mordida del wargo y armas de los esqueletos. Verificar que un giro de J3 pueda provocar un fallo y que el contacto coincida con la superficie visible.
- [ ] **10d** Revisar siega, retorno, verdugo y media luna desde el lado del jugador. Conservar fijación del rumbo al 48 %, alcance preferido de 6,10 m, detección a 13,5 m y persecución hasta 26 m. Filo y onda comparten el registro de víctimas.
- [ ] **10e** Resolver pausa, caída, retirada y reaparición. Tras la derrota deben desaparecer las estelas y las ondas activas. A los 15 s debe volver un solo jefe con vida completa, sin estados anteriores y con espacio libre para apoyarse.

### Paso 11 · Revisar el resultado en la misma versión, C6–C8

- [ ] **11a · Física.** Medir contacto, retroceso máximo, elevación, duración hasta recuperar el control y deslizamiento de pies. Repetir a 20, 30 y 60 fps en llano, pendiente, borde y obstáculo.
- [ ] **11b · Dirección visual.** Comparar frente, perfil, espalda y tres cuartos a distancia de juego. Con los efectos apagados debe entenderse quién ataca, hacia dónde y cuándo esquivar. Al activarlos deben seguir visibles la mano, el arma y el blanco.
- [ ] **11c · Cierre.** Registrar el resultado por acción y variante con la revisión del jugador. Corregir los hallazgos y repetir las dos revisiones de las acciones afectadas. Cerrar A1, A2 y A3 por separado cuando cada expediente llegue a C8.

### Paso 12 · Extender la revisión al resto del elenco

- [ ] **12a · Grupo B.** Completar los ciclos de cazadora, wargo, nigromante y esqueletos. Priorizar el lanzamiento, la trayectoria y el regreso a posición.
- [ ] **12b · Grupo C.** Revisar slimes, lobo, gólems y dragones del Alba, incluidas sus variantes. Diferenciar masa, apoyos y reacción entre especies.
- [ ] **12c · Grupo D y Bronce.** Revisar guardián, lobos de archivo, loto y sakura según su uso. Completar C6–C8 de Bronce en el Mirador. Seguir la [cola por modelo](04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#grupo-b--movimiento-a-distancia-y-aliados).

## Tercera entrega · Abrir la isla II misión por misión

El usuario adelantó la primera versión de 13b en la rama experimental y confirmó el aumento de superficie. Las decisiones abiertas de 13a siguen pendientes. Cada criatura nueva lleva su propio ciclo de movimiento.

### Paso 13 · Preparar el bosque y el progreso de campaña

- [ ] **13a** Revisar y registrar la aprobación pendiente de los [diez apartados de diseño](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#decisiones-de-diseño) antes de la construcción definitiva. Distinguir los acuerdos de las propuestas abiertas.
- [x] **13b · Primera versión de la isla.** Completar las [seis tandas de terreno, ambientación y caldera](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#paso-13b--primera-versión-en-la-rama-experimental). La isla ocupa 503.243 m² en planta con los islotes. El itinerario por el oeste desde el amarre del Alba suma unos 1.236 m, unos 4 min 17 s a 4,8 m/s. Del Pulgar al patio por M2 y el Puente de la Costura hay unos 592 m, unos 2 min 9 s a 4,6 m/s. Estimaciones sin paradas, combate ni desvíos.
- [ ] **13b · Revisión en partida.** Medir los [recorridos](PRUEBAS-ALBA-BOSQUE.md#16--isla-ii-y-caldera), perfilar los puntos seguros y las rutas alternativas, comprobar cámara y colisiones y ajustar los 58 puntos por especie. Quedan los interiores y la revisión de los accesos y atajos de la campaña.
- [x] **13c** Guardar por personaje objetivos parciales, recompensas ya cobradas, estrofas, atajos y decisiones. Conservar viajes, inventario y progreso de las partidas anteriores. Vincular diario, mapa y ayudas al estado real.

### Paso 14 · Entregar el primer tramo jugable, Q1–Q3

- [x] **14a · Q1.** Integrar a Iria, el embarcadero y los escarabajos M1. Vincular cuatro enemigos a cuatro amarras distintas. Reemplazar el 0/4 fijo de [Tutorial.jsx](../src/Tutorial.jsx) por el progreso guardado. Reaparecer o recargar no debe liberar dos veces un cabo.
- [x] **14b · Q1.** Tirar con Iria del último cabo, revelar la uña y tocar la muesca. Entregar una vez 500 XP, el cabo azafrán y el desembarco permanente. Abrir Q2.
- [x] **14c · Q2.** Introducir a Cala y las mantis M2. Recuperar tres varillas, montar el bastidor y revelar el noveno plato. Dar el anillo de junco y la manivela de T1.
- [x] **14d · Q3.** Integrar sapos M3, compuertas y Koru. Guardar la liberación del guardián, permitir sus encuentros posteriores como eco y abrir Q4 y Q5 a la vez.

### Paso 15 · Permitir ambos órdenes de investigación, Q4–Q6

- [x] **15a · Q4.** Integrar polillas M4, espejos de T2 y la estrofa del vidrio. Conservar la pista con cielo cubierto.
- [x] **15b · Q5.** Integrar a Nilo, panteras M5 y el bordado de Sira. Guardar la estrofa del hilo de forma independiente.
- [x] **15c · Q6.** Exigir ambas estrofas en cualquier orden. Integrar ciervos M6, puertas de T3, Eira y su eco. Activar Mind Focus en A4 y entregar el patrón de la pausa.

### Paso 16 · Abrir la caldera en campaña, Q7–Q8

- [x] **16a · Q7.** Integrar custodios M7, mosaico y pedales de T4. Entregar la lanzadera y abrir el atajo a la playa.
- [x] **16b · Q8.** Integrar ninfas M8 y el telar bajo A1. Asociar las ocho hebras a las huellas, entregar el tejido a Cala y guardar el acceso a la caldera.

### Paso 17 · Preparar el noveno compás

- [x] **17a** Integrar a Sárak y la hebra de cobre. Mostrar los ocho pulsos y el silencio mediante lámparas, agua y postura de Iria. Permitir repetir la acción sin daño y sin depender del sonido.
- [x] **17b** Guardar la liberación de Sárak una sola vez. Mantenerla fuera del registro de enemigos, recompensas y reapariciones.

### Paso 18 · Activar a Baphomet y cerrar Q9

- [x] **18a** Habilitar el encuentro normal con Q8 resuelta y Sárak libre al entrar en el patio. Reutilizar el encuentro revisado en el paso 8. En caso de caída, reintentar desde el borde seguro sin repetir la escena.
- [x] **18b** Guardar la primera victoria antes de volver al puerto. Separar la recompensa de cada combate de la entrega única de Q9. Permitir salir del patio sin que la reaparición interrumpa el regreso.
- [x] **18c** Resolver la cena con Iria y ambos finales. Conservar la consecuencia de la elección y entregar una vez 1.200 XP, la apariencia de clase, el título y la carta.

### Paso 19 · Completar contenido y validación

- [x] **19a** Integrar [S1–S4 y H1–H2](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#desvíos-opcionales) al abrirse sus requisitos. Mantenerlos opcionales y conservar sus efectos tras recargar.
  - [x] **S1–S4.** Cuñas de la mesa, pliego de la Aguja, ojo del elefante y ocho hilos de la Mesa. Premios y progreso por personaje.
  - [x] **H1 · Huellas pequeñas.** Bajamar desde A1, ocho reflejos y novena piedra. Insignia de Sira en el mástil y página del diario por personaje.
  - [x] **H2 · El ala que falta.** Mirador del Viento tras Q5, encuadre manual o asistido, ala de espuma, estampa y tinte nacarado por personaje.
- [ ] **19b** Completar equipo por clase, materiales, taller y botín. Separar los ingredientes de misión de las existencias del taller. Revisar los [premios por misión](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#ruta-principal).
- [ ] **19c** Recorrer la campaña con las cuatro clases, guardados nuevos y anteriores, ambos órdenes de Q4 y Q5 y ambos finales. Comparar nivel de llegada a Bronce (10–15) y Baphomet (25–35), tiempo de combate y necesidad de farmeo.
- [ ] **19d** Cerrar las tareas globales [11.3, 11.4 y 11.5](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#seguimiento-de-combate) solo al cubrir también M1–M8 y J0–J3. Tras cualquier cambio del terreno definitivo, repetir las revisiones de contacto y cámara afectadas.

## Trabajo transversal · Acabado anime de todo el juego

Seguir las [doce capas gráficas del apartado 12 del plan oficial](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#capas-graficas) para el contenido existente y futuro. Registrar allí el avance por capa, la cobertura de cada familia de elementos y la revisión en los tres niveles de calidad.
