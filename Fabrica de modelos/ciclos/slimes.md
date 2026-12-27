# Ciclo de movimiento · slimes

**Expediente** · [Modelo](../../src/ruby-slime-model.js) · [Acciones](../../src/ruby-hunt.js) · [Encuentro](../../src/ruby-encounter.js)
**Alcance** · Rubí y jade. Revisar cómo la deformación mueve el centro de contacto de cada variante.
**Reanudación** · Iteración 2 · C6 y C7 · Medir el apoyo en pendiente, la esquiva lateral y el contacto de los proyectiles durante la mordida. Revisar la transición a los restos y la reaparición en ambas variantes. [Guía de revisión](../../trama/PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes).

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

- **Tres rasgos de la lámina** · alas, masa translúcida y gota superior. Revisar ambos materiales.
- **Ritmo y centro de masa** · comprimir hasta el 66 % del aviso en rubí y el 72 % en jade. El núcleo avanza 65 cm.
- **Firma de combate** · fijar rumbo antes del salto. El jade se comprime más y sube 10 cm adicionales.
- **Firma visual** · medir la lectura de la boca y el desplazamiento del cuerpo contra hierba y agua.
- **Límites** · mantener parámetros de combate y reposición de cada especie.

## Escala y contacto

- **Medidas** · 2,25 × 1,52 × 1,55 m en la pose de carga, 10 kg. Completar alturas en compresión y en salto.
- **Como blanco** · núcleo de la masa viva. Registrar la superficie de la malla desplazada.
- **Como atacante** · boca en la mordida. Medir el instante de contacto y el alcance.
- **Diferencia de tamaño** · seguir los apoyos del adversario. Ajustar la guardia de los atacantes altos para llegar al núcleo.
- **Prueba de lectura** · mostrar al atacante inclinándose y el cuerpo del slime cediendo con alas libres.

## Estudio de la malla procedural · 27 de diciembre de 2026

El expediente de rubí y jade se genera en [ruby-slime-model.js](../../src/ruby-slime-model.js). La [lámina](../referencias/Referencias%20ya%20usadas/Slime%20rubí%20alado_%20hoja%20técnica.png) muestra la boca sobre la gota frontal, dos lóbulos bajos y alas de cobre con el borde exterior retrasado. Se estudiaron la lámina, la vista de tres cuartos de `.preview/ruby-model.png` y las curvas originales del módulo antes de la vuelta 2. La geometría y el sombreado nacen en el módulo. El eje frontal es +Z.

Se leyeron las transformaciones a 60 Hz y a medios cuadros, con fase inicial cero y suelo plano. Las alturas son las de los vértices del cuerpo. La boca se aproxima por el punto local (0, 0,55, 0,53) m, entre las filas 245 y 267 de la textura. Los tiempos de persecución y reposición proceden de [ruby-hunt.js](../../src/ruby-hunt.js).

| Acción · tramo de origen | Observación de la versión anterior | Adaptación e hitos |
|---|---|---|
| Flotación · 0–2,28 s | En dos batidos el borde inferior recorre 11–23 cm y el ala derecha pasa de unos −8° a 19°. La altura de la punta apenas varía. | Conservar el ciclo en reposo. A un cuarto subir y contraer, a medio ciclo cruzar la altura media, a tres cuartos bajar y extender, al final volver al inicio. |
| Persecución · dos ciclos de batido | Las alas repiten la flotación al cambiar de 0,85 a 2,3 m/s. El rumbo toma de inmediato la dirección del desplazamiento. | Inclinar el cuerpo al ganar velocidad y abrir la aleta exterior al girar. Descargar la inclinación al comprimir y retomar el avance tras la recepción. |
| Mordida · 0–0,52 s | En 0,20 s las alturas mínimas llegan a −6 y −7 cm. El rubí se recoge 16 cm y el jade 21. En 0,34 s el cuerpo avanza 65 cm y la boca queda a 1,32 m por delante de la raíz, a 79 y 89 cm del suelo. | Apoyar el borde antes de despegar. Fijar dirección al 66 o 72 % del aviso, resolver el contacto en 0,34 s y distinguir con las alas el frenado del acierto y el del fallo. Recuperar en 0,18 s. |
| Reacción · 0–0,625 s | La respuesta lateral de referencia con 12 m/s de salida inclina el cuerpo. Ambos lados conservan el mismo batido. La compresión por destello empieza en su máximo. | Separar la compresión del destello. Primero cede el cuerpo, luego se abren las alas de forma desigual. El apoyo sigue al lóbulo más bajo. Mantener el centro de puntería dentro de la masa al recibir otro golpe. |
| Derrota y reaparición · 0–0,65 s, 15 y 120 s | Los restos vuelven a la postura inicial aunque la boca esté adelantada. El borde queda 2 cm bajo el plano en 0,32 s y 27 cm por debajo al final de la caída. | Salir de la última postura visible, recoger alas y frenar el balanceo antes de 0,65 s. A los 15 s volver al batido sin impulso anterior. Conservar el reloj de 120 s del botín. |

Las medidas corresponden a la fuente de movimiento. Quedan abiertas las dos auditorías de la versión integrada.

## Acciones y variantes

Una fila por acción o transición jugable. Separar variantes si cambia el ritmo, la colisión o el efecto. Conservar los datos de poses y estudios en la ficha técnica.

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| Flotación · rubí | Malla · 0–2,28 s | Conservar los dos batidos y la expansión de los lóbulos. | Apoyar según la pendiente bajo el borde inferior. | Pendiente | Pendiente |
| Flotación · jade | Malla · 0–2,28 s | Conservar la fase individual del balanceo y el color de jade. | Seguir el centro de la masa al tensar la cuerda. | Pendiente | Pendiente |
| Persecución · rubí | Controlador y dos batidos | Inclinar el cuerpo hasta 0,13 rad al acelerar. | Compensar el giro con las alas y frenar antes de saltar. | Pendiente | Pendiente |
| Persecución · jade | Controlador y dos batidos | Limitar la inclinación de avance a 0,09 rad. | Mantener la línea del salto tras la compresión más larga. | Pendiente | Pendiente |
| Mordisco · rubí | Malla · 0–0,52 s | Recoger 16 cm, fijar rumbo al 66 % del aviso y adelantar 65 cm. | Resolver en 0,34 s. Abrir más las alas al fallar. | Pendiente | Pendiente |
| Mordisco · jade | Malla · 0–0,52 s | Recoger 21 cm, fijar rumbo al 72 % del aviso y elevar el cuerpo 10 cm más. | Marcar el impacto en la boca y recuperar en 0,18 s. | Pendiente | Pendiente |
| Reacción y retroceso · rubí | Resorte y malla · 0–0,625 s | Alcanzar la compresión en 52 ms y contrapesar con las alas. | Frenado base de 7,8 s⁻¹. Barrer la malla al recibir flechas, ánimas y orbes. | Pendiente | Pendiente |
| Reacción y retroceso · jade | Resorte y malla · 0–0,625 s | Alcanzar la compresión en 68 ms e inclinarse según el flanco. | Frenado base de 7,3 s⁻¹. El apoyo respeta la elevación del impulso. | Pendiente | Pendiente |
| Derrota y reaparición · rubí | Restos · 0–0,65 s y 15 s | Continuar desde la postura visible al morir y plegar las alas desde 90 ms. | Descartar la trayectoria anterior al reaparecer. | Pendiente | Pendiente |
| Derrota y reaparición · jade | Restos · 0–0,65 s y 15 s | Recoger el salto alto antes de aplanarse y conservar el material. | Mantener los restos independientes de la reposición. | Pendiente | Pendiente |

## Bitácora de iteraciones

Anotar la versión de los archivos, la acción y fase observada, la evidencia, el resultado de cada auditoría y el siguiente paso. Conservar las entradas anteriores.

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · mordisco | Aviso de 0,34 s y recepción de 0,18 s | La raíz se detiene. El objetivo debe quedar delante, a menos de 2 m, a menos de 0,76 m del eje y con menos de 0,95 m de desnivel. Empuje de 0,58 en rubí y 0,82 en jade | Pendiente | Comprobar la esquiva lateral y el enlace con la persecución |
| 2 · 27 de diciembre de 2026 | C3–C5 · ambas variantes, del batido a la reaparición | [Estudio original](#estudio-de-la-malla-procedural--27-de-diciembre-de-2026). La malla aporta el apoyo y el [contacto de proyectiles](../../src/torso-contact.js). El aviso y el golpe usan muestras relativas del objetivo. | Pendiente | Medir la entrada lateral, la recepción en desnivel y la caída en el aire a 20, 30 y 60 fps. |
