# El bosque de los dioses olvidados

**Flamming Lottus · Isla II · Zona I · Cuna del Alba**  
**Guion de la subtrama «El noveno remo» · Diseño para revisión · Versión 3**

**[Próximos pasos · 6–19](05-PROXIMOS-PASOS.md)** · La ruta principal llega hasta la cena y los dos finales de Q9. Los pasos 6–8 preparan el encuentro de desarrollo con Baphomet. El paso 18 lo habilita en la campaña de Q9.

> El personaje lanza el cabo desde su velero. Iria lo atrapa y lo ata a una columna de piedra cubierta de helechos. La marea baja. Aparece una uña del tamaño de un bote.  
> —¿Siempre amarran aquí?  
> —Solo cuando abre la mano.

En esta isla, los caminos recorren el cuerpo de cuatro dioses de piedra. La gente ha olvidado sus nombres, pero todavía sabe dónde les duele cuando llueve.

| Alcance propuesto | Contenido |
|---|---|
| Inicio | La Isla del Alba es el tutorial en tierra. Tras la campana, Sira presenta el velero y el orbe ilusorio. |
| Mapa | Las islas I y II comparten Cuna del Alba y su Gran Loto. Ocho zonas marítimas con un checkpoint por zona. |
| Progresión | Llegar a Bronce con nivel 10–15 y a Baphomet con nivel 25–35. El farmeo completa la XP de historia. El velero progresa al recibir carga. |
| Territorio | Un cuerpo de tierra recortado por dos entradas de mar, una caldera, tres islotes, cuevas y pasos a distintas alturas. |
| Arte | Cuatro templos, un coloso acostado, tres estatuas de escalas diferentes, cuatro construcciones civiles, tres personajes locales y seis láminas de paisaje. |
| Combate | En el Alba, siete especies existentes y un jefe nuevo. En el bosque, ocho especies, dos guardianes y Baphomet. Cuatro clases jugables. |
| Historia | Nueve misiones principales, cuatro secundarias, dos secretos y dos finales de igual recompensa. |

**Uso del documento.** Las cinco casillas de «Decisiones de diseño» recogen acuerdos previos. En las secciones de producción, marcar cada casilla cuando se cumpla su alcance. Las cifras, los nombres nuevos y las escenas son propuestas.

### Registro de implementación · 20 de diciembre de 2026

Seguir el [orden de implementación y compatibilidad](#orden-de-implementación-futura-y-compatibilidad) del apartado 10. Cada línea indica un avance que se puede retomar de forma independiente.

- [x] 1a · Despertar en el Alba, habilitar el diario y el combate desde el inicio y volver al muelle tras caer.
- [x] 1b · Desbloquear el velero y el orbe en el muelle tras resolver la campana. Mantener el Gran Loto como objetivo marítimo independiente.
- [x] 2a · Migrar el tutorial y las partidas antiguas por personaje sin perder el acceso al velero.
- [x] 2b · Calcular el nivel por energía recibida y conservar la reserva, las entregas y el nivel anterior.
- [x] 3a · Registrar las lecciones de navegación por acciones y conservar los avances fuera de orden.
- [x] 3b · Registrar ambas islas en Cuna del Alba y comprobar la revelación y los viajes entre zonas.
- [x] 4a · Habilitar Hide, Close y recuperación de las pistas desde el diario del personaje.
- [x] 4b · Revisar la presentación de los tres lotos, el panel unificado, el botín y el diario. Registrar el salto en el momento del traslado incluso con la ayuda cerrada.
- [x] 5 · Comprobar las cuatro clases y los dos finales hasta iniciar «El dedo del puerto», con guardados anteriores y visitas tempranas.

**Estado al 28 de diciembre.** La [ruta principal](#ruta-principal) llega hasta los dos finales de Q9. Las partidas que guardaron la victoria de J3 continúan en la cena de E2. Los encargos S1–S4 son opcionales y siguen disponibles después de la elección. [H1](PRUEBAS-ALBA-BOSQUE.md#20--huellas-pequeñas) se descubre desde la palma de A1 tras Q1. [H2](PRUEBAS-ALBA-BOSQUE.md#21--el-ala-que-falta) se descubre tras Q5 desde el islote del Viento. Queda la [revisión en partida](PRUEBAS-ALBA-BOSQUE.md#19--encargos-y-cena).

**Verificación.** [Las pruebas del recorrido](../tests/campaign.test.js) simulan las bajas y los desplazamientos a los recuerdos. Ejercitan la progresión, el guardado, la navegación, las transferencias, el salto, el amarre y el inicio de Q1. En Edge se revisaron escenas concretas en escritorio y con ancho móvil. La compilación terminó correctamente. Al inicio había 13 fallos. Tras adaptar las pruebas de lotos y nenúfares al modelo local en curso, quedaban siete fallos de personajes.

### Correcciones antes de retomar el bosque

- [x] Cazadora · Corregir codos, tensión del arco, movimiento de las muñecas en vuelo y apertura de las alas al apuntar.
- [x] Nigromante · Corregir el apoyo de las botas, la transición a Mind Focus y el balanceo de la trenza.
- [x] Fábrica · Completar los controles de Baphomet, la iguana dragón, el chamán y el loto de agua. Medir solo los triángulos que se dibujan en cada pose y comprobar la silueta de la iguana antes y después del aliento eléctrico.
- [x] Verificar las 221 pruebas de juego y las 246 pruebas en conjunto con la Fábrica. Cero fallos y cero omisiones. La compilación de producción conserva un aviso sobre el tamaño del paquete principal.

### Progresión de combate · 3/3

Las [tres tareas de progresión](#progresion) están completas. Las entregas del Alba tienen premio fijo y se cobran una sola vez. Cada baja usa el nivel previo a la victoria y el bono de práctica. El diario muestra la XP que falta y una presa de nivel cercano. El mapa destaca su zona si ya se descubrió. El séptimo recuerdo abre el Mirador sin exigir entrenamiento.

**Alcance.** Bronce ocupa el Mirador con 25.200 HP, nivel 12 y 1.800 XP base. La elección final añade 500 XP una vez. La ficha de Baphomet se conserva para J3. Las entregas de Q1–Q8 suman 7.900 XP fijos, aparte de las bajas del [catálogo](../src/hunt-catalog.js).

**Verificación.** Pasaron las 255 pruebas del juego y la Fábrica. Las [pruebas de progresión](../tests/progression.test.js) reproducen cinco rutas en ambos órdenes de Q4 y Q5. Las [pruebas de campaña](../tests/campaign.test.js) comprueban el acceso al Mirador al nivel 9 con las cuatro clases y los dos finales. En Edge se revisaron el diario en dos tamaños de pantalla, el mapa y una baja adicional que subió a la cazadora de nivel sin superar la cuota de 10/10. Compilación correcta con aviso de tamaño del paquete principal.

[Pruebas manuales de progresión](PRUEBAS-ALBA-BOSQUE.md#6--progresión-y-caza-libre).

### Reaparición y saqueo · 6/6

Las [seis tareas de reaparición](#reaparicion) están marcadas. Cada punto de aparición tiene un plazo de 15 s. El botín y el rastro invocable de cada baja duran hasta 120 s desde la muerte. El jugador puede saquear por unidades o recoger todo. El botón muestra el cuerpo elegido y el tiempo disponible. Las criaturas vivas tienen prioridad al apuntar.

**Alcance jugable.** Se aplicó el cambio a las siete especies del Alba y a Bronce en el Mirador. Los slimes rubí y de jade conservan sus tablas de botín. Se separó el plazo de Baphomet. Los [58 puntos del bosque](../src/forest-population.js) tienen estado y guardado por ejemplar. Se probaron mediante simulación, incluidos los ecos de Koru y Eira. Los centros se trasladaron en 13b. Queda revisar su ubicación en partida.

**Verificación.** Las [pruebas de reaparición](../tests/respawn.test.js) cubren los segundos 14, 15, 119, 120 y 140, además del saqueo parcial, la invocación en ambos órdenes y la recarga. Pasaron las 263 pruebas del juego y la Fábrica. Se comprobó en Edge con ancho móvil que se puede retirar una moneda, recoger el resto y alzar un solo esqueleto. La compilación conserva el aviso de tamaño del paquete principal.

**Pausa.** Se añadió el grupo a las [pruebas manuales acumuladas](PRUEBAS-ALBA-BOSQUE.md#7--reaparición-y-saqueo). [J0 · Bronce](../Fabrica%20de%20modelos/ciclos/bronce.md) ya está integrado. Las auditorías física y visual quedan abiertas.

### Referencias del bestiario · El noveno remo

- [x] Revisar las referencias del chamán, Baphomet, la iguana, el armamento y otras criaturas del Alba.
- [x] Reunir las [13 fichas de referencia](03-FICHAS-DEL-BESTIARIO.md#indice) en un archivo con contexto, comportamiento, atributos, materiales y dirección del shader de delineado grueso tipo anime.
- [x] Registrar en el índice el avance de cada ficha por separado.
- [x] Crear las [13 láminas de referencia](03-FICHAS-DEL-BESTIARIO.md#indice) de M1–M8, J0–J3 y Sárak y la [lámina de efectos](../Fabrica%20de%20modelos/referencias/bosque/FX-bosque.png).
- [x] Definir el [estándar de los modelos jugables](03-FICHAS-DEL-BESTIARIO.md#estandar-3d) con el orco chamán, el guerrero iguana dragón y Baphomet como referentes de rig, peso, velocidad, animación y acabado anime.

**Producción del bestiario.** Bronce, M1–M8, Koru y Eira tienen modelos, animaciones y combates en el mapa. Baphomet conserva su modelo y sus cuatro ataques en la caldera, en práctica y en Q9. [Sárak](../Fabrica%20de%20modelos/ciclos/sarak.md) interviene en el rito previo al duelo. Revisar la lectura física y visual por acción en la [guía de partida](PRUEBAS-ALBA-BOSQUE.md#17--criaturas-y-guardianes-del-bosque).

La [etapa 11](#impacto-y-ritmo) reúne el trabajo de empuje físico y coreografía para las cuatro clases, los acompañantes y todos los enemigos.

### Decisiones de diseño

- [x] Elegir un bosque vivo, dioses olvidados, arquitectura inspirada en Laos y estatuas monumentales absorbidas por la selva.
- [x] Mantener el acabado anime detallado de los personajes y del sakura lobo.
- [x] Compartir la zona I entre ambas islas y presentar el velero al terminar la aventura del Alba.
- [x] Reservar a Baphomet para la isla II con su nivel y potencia actuales y asignar el Mirador a Bronce. La [integración de J3 en el mapa](05-PROXIMOS-PASOS.md#primera-entrega--baphomet-en-la-caldera-de-desarrollo) está disponible en práctica. La campaña lo reserva para Q9.
- [x] Fijar reapariciones a 15 s y vencimiento de cuerpos sin saquear a 120 s en las dos islas.
- [ ] Aprobar los diez apartados antes de pasar a la construcción de la isla.

[01 Arte](#arte) · [02 Guion](#guion) · [03 Geografía](#geografia) · [04 Personajes](#personajes) · [05 Bestiario](#bestiario) · [06 Combate](#combate) · [07 Misiones](#misiones) · [08 Jefes](#jefes) · [09 Botín](#botin) · [10 Balance](#balance) · [11 Impacto y ritmo](#impacto-y-ritmo) · [12 Capas gráficas](#capas-graficas)

**Balance de las dos islas** · [Niveles y farmeo](#progresion) · [Jefes](#jefes) · [Habilidades y Spirit](#habilidades) · [Reaparición y saqueo](#reaparicion)

**Guía del plan** · [Inicio en tierra](#inicio) · [Primera travesía](#navegacion) · [Mapa y checkpoints](#mapa) · [Nivel del velero](#velero) · [Modelos de lotos](#lotos) · [Panel, loot y ayudas](#interfaz)

<a id="arte"></a>

## 01 · Identidad visual, cultura y atmósfera

**Idea rectora.** Desde el mar se ve una mujer de piedra tumbada. A pie, el jugador tarda en reunir las partes de ese cuerpo. El rompeolas es su mano, el puente natural es su brazo y el gran bosque de higueras crece en su pelo. Al volar sobre el acantilado descubre que lleva un remo bajo el pecho. En la cara inferior de la pala hay ocho huellas de manos humanas.

### Lenguaje visual

- [ ] **Escala.** El [sakura lobo](../Fabrica%20de%20modelos/modelos/sakura-lobo/estructura.mjs) alcanza 21,5 m. Solo la Barquera tiene una longitud colosal. Ninguna estatua nueva alcanza esa altura por sí sola. En los demás hitos, sumar la altura natural de terrazas y riscos. Mantener el detalle a escala de mano en todas las piezas. A lo largo de un sendero, alternar tramos cerrados de 3–5 m de ancho con vistas abiertas de 40–90 m.
- [ ] **Silueta.** Reservar para cada vista lejana una figura fácil de dibujar de memoria. Un perfil de mujer, dos colmillos blancos, una pata de garza o una corona de astas. Dejar huecos de cielo entre los volúmenes.
- [ ] **Luz.** Usar el sol del Alba, tres escalones de sombra, línea exterior color ciruela y reflejos pintados que sigan la veta. La sombra de una nube recorre la ladera y revela la escala. Los ojos tienen un punto de luz nítido incluso bajo el dosel.
- [ ] **Materia.** Modelar en volumen bordes de tejas, labios de piedra, raíces que abraza la mano y herrajes. Reservar relieve fino para cincel, escamas, poros y corteza. Pintar humedad y desgaste a favor de la gravedad. Una raíz gruesa entra en una junta, separa dos piezas y reaparece por detrás.
- [ ] **Color.** Selva en sombra `#163E3A`, jade mojado `#397865`, cielo de lluvia `#B3D1CC`, laca de semilla `#892F37`, oro mate `#DFAD56`, hongo malva `#BD89BC`. El turquesa `#6BF5DE` pulsa con los recuerdos. El peligro combina bermellón `#FF633E` con dientes triangulares y una señal sonora.
- [ ] **Atmósfera.** En la costa se oye el remo antes de ver el bote. Bajo los hongos, cada gota da una nota distinta según el diámetro del sombrero. A media altura se distinguen insectos y telares. En la cumbre desaparecen las cigarras durante ocho segundos. La novena nota se oye al volver la lluvia. También se siente en el mando y se ve en las ondas del agua.
- [ ] **Lectura en combate.** Despejar la franja de 0 a 2,5 m de altura en cada arena. Concentrar flores, telas y luciérnagas en los bordes. Evitar rótulos flotantes y recortes circulares en la vegetación. En una escalada, colocar la cámara del lado exterior de la roca o raíz.

### Referentes de arquitectura

La línea de los tejados parte de la [descripción de Wat Xieng Thong de Turismo de Luang Prabang](https://tourismluangprabang.org/things-to-do/buddhism/wat-xiengthong/). Tomar la caída baja de las tres cubiertas, la relación entre madera y oro y los mosaicos narrativos de vidrio. Para la silueta vertical del último templo, estudiar la proporción entre zócalo y remate de [Pha That Luang en Vientián](https://www.tourismlaos.org/central-provinces/vientiane-capital/).

Para los recorridos, estudiar el [paisaje cultural de Vat Phou en Champasak, documentado por UNESCO](https://whc.unesco.org/en/list/481/). Es una referencia de tradición jemer en el sur de Laos. Interesa su relación entre montaña, arquitectura y agua. En la isla, el canal de cada templo conduce físicamente a la siguiente pista.

- [ ] Mantener reconocibles esas decisiones arquitectónicas. Crear iconografía propia con remos, vainas, nervaduras de hoja y animales del bosque. Evitar reproducir santuarios reales, escrituras sagradas o imágenes religiosas como enemigos.
- [ ] Distinguir las ruinas de las viviendas. El musgo ha ganado la cara lluviosa de los templos. En el pueblo se ven barandas reparadas, ropa tendida y escalones recién frotados.

### Solicitudes de referencia para producción

Cada casilla **T**, **A** o **E** pide una lámina independiente. Combinar el encargo común con el texto completo de la pieza. Las medidas indican ancho × fondo × alto salvo que se especifique otra cosa. El porcentaje de vegetación indica superficie visible cubierta desde la vista principal.

> **Encargo común de entorno.** Crea una lámina horizontal 3:2 de diseño original para un RPG 3D de fantasía anime. Acabado del sakura lobo de Flamming Lottus, tinta fina color ciruela, sombras de tres tonos, luz húmeda de mañana, materiales pintados a mano y microdetalle legible. Reserva media lámina para la vista a tres cuartos a altura humana. En la otra mitad coloca alzado frontal, lateral, dorso y planta a escala coherente, una silueta humana de 1,75 m y un detalle constructivo. Añade una miniatura con la vegetación retirada para entender la estructura. Mostrar suelo, reversos, espesores y accesos. Mantener el mismo diseño entre vistas. Fondo de papel cálido, sin interfaz, letras ni marcas de agua.

#### Templos

- [ ] **T1 · Templo de la Lluvia Guardada** · 16 × 11 × 9 m · 45 %. Santuario de ribera sobre tres terrazas de arenisca rojiza. Tres faldones de teja verde descienden hasta casi tocar el agua. Fustes lacados, extremos de cobre con forma de hojas enrolladas. Una higuera abre la esquina norte y un canal atraviesa el salón. Mostrar la entrada desde el agua y un corte del mecanismo de tres compuertas. Una tiene una grieta reparada con bronce. Dejar un paso útil de 4 m hasta el patio del búfalo.
- [ ] **T2 · Templo del Cristal Llovido** · 13 × 16 × 8,5 m · 55 %. Dos naves escalonadas sobre un barranco, unidas por un corredor abierto. El muro de mosaico granate muestra ocho personas subiendo a una barca. Al reflejarse en el estanque aparece una novena silueta sujetando el remo. Orquídeas blancas, musgo turquesa y raíces que sustituyen dos columnas. Dibujar el mismo muro seco y mojado desde la misma cámara, con el recorrido de la luz.
- [ ] **T3 · Templo de las Astas Huecas** · 22 × 14 × 10 m · 60 %. Escalinata húmeda tallada en una cresta, pabellones bajos a ambos lados, cresterías de cobre verdoso y tres puertas sucesivas que encuadran una cornamenta en la distancia. El techo izquierdo ha cedido bajo los helechos. Las raíces sujetan el dintel caído. Vista a través de las tres puertas y detalle de un peldaño que también conduce agua. Patio posterior abierto para luchar y trepar.
- [ ] **T4 · Santuario de la Última Barca** · 18 × 18 × 15,5 m · 50 %. Basamento cuadrado escalonado fundido con un risco, cámara de laca oscura y remate dorado en forma de semilla cerrada. Una ceiba parte el costado oriental. Su corteza continúa las líneas de la cubierta. El interior contiene un telar de nueve pedales y una ventana dirigida a la caldera. Mostrar en sección la raíz transitable que baja al corazón de la isla. El acceso superior mide 5 m de ancho.

#### Estatuas ancestrales

- [ ] **Pedir primero una comparación de escala.** Dibujar sobre una misma línea de suelo a Iria, el elefante de 4,2 m, la garza de 9,4 m, el ciervo de 12,8 m y la Barquera de 13 m de alto por 58 m de largo. Usar la silueta gris del sakura lobo de 21,5 m como escala al fondo. Repetir en una segunda franja con el relieve real. Desde el barco se debe distinguir el ciervo en la cresta. El elefante queda oculto hasta entrar al dique.

> Añadir un primer plano del rostro y otro del punto donde se tocan piedra y corteza. Mantener el ojo dominante, la boca y al menos una mano, pata o garra reconocibles desde lejos. El desgaste debe respetar las cargas de la escultura.

- [ ] **A1 · La Barquera Recostada** · 58 m de largo, 13 m hasta la sien · 55 %. Mujer adulta de rasgos serenos y manos de remera, tallada en roca gris cálida. Tumbada de costado, mano izquierda abierta hacia el puerto, meñique izquierdo con una muesca de media luna. Trenzas convertidas en contrafuertes de higuera y líquenes en la mejilla. Una raíz sale de la oreja y rodea un remo de piedra. Incluir perfil desde el mar, palma accesible, hueco bajo el remo y detalle de ocho huellas.
- [ ] **A2 · El Elefante de las Tres Lluvias** · 6,8 × 4,6 × 4,2 m · 50 %. Elefante arrodillado con tres surcos de agua en la frente. Trompa alrededor de un depósito natural, colmillo derecho roto y un helecho arbóreo prendido en cada hombro. El marfil gastado enmarca una pequeña fuente al borde del sendero. Mostrar el canal desde la coronilla hasta T1 y una sección de la raíz que reemplazó parte del colmillo.
- [ ] **A3 · La Garza que Cose el Río** · 9,4 m de alto, 15 m de envergadura · 40 %. Garza de basalto claro apoyada en una sola pata. Un ala cubre el taller y la otra queda abierta al vacío. Pico largo con una hebra roja de 4 m que vibra sobre la cascada. Las plumas rotas forman peldaños. Dibujar perfil a contraluz, articulación del ala y primera plataforma de ascenso con un personaje de escala.
- [ ] **A4 · El Ciervo de los Cauces** · 16 m de largo, 12,8 m hasta la punta del asta · 65 %. Ciervo recostado en la cara norte de un risco. Una mitad del hocico conserva el brillo de la piedra pulida. La otra desaparece bajo líquenes y raíces. Astas asimétricas de seis ramales acanalados que recogen lluvia y la descargan en tres saltos. Mostrar la concavidad entre las astas donde se medita, su acceso por detrás y el reflejo del animal completo en el lago.

#### Construcciones civiles

- [ ] **E1 · Embarcadero del Pulgar** · 15 × 5 × 2,5 m · 15 %. Pasarela de tablones oscuros de largo desigual, dos niveles para la marea y amarras textiles color azafrán. Último tramo articulado junto al índice de A1. Mostrar cómo libera las cuerdas una sola barquera y dónde cabe el velero. Dejar 5 m libres para desembarcar.
- [ ] **E2 · Casa de los Ocho** · 13 × 9 × 7 m · 20 %. Casa comunal sobre pilotes con techumbre de hojas cosidas, entramado de bambú y galería ventilada. Ocho remos usados hacen de contraventanas, uno por superviviente. Un fogón, hamacas enrolladas y ocho cuencos distintos. Mostrar interior abierto, despensa de resina, escalera y cara sumergida de los pilotes.
- [ ] **E3 · Puente de la Costura** · 26 × 5 × 5 m · 35 %. Puente de madera con dos pórticos bajos de remate vegetal, cables trenzados y una raíz viva como larguero. La sección central de 8 m está plegada contra el borde oeste. Dibujar el mecanismo cerrado y tendido, uniones de cuerda y vista inferior desde la garganta. Mantener 4 m de paso útil.
- [ ] **E4 · Taller de la Hebra Roja** · 9 × 6 × 5,2 m · 25 %. Taller abierto cobijado bajo el ala de A3. Tejas de arcilla roja, un torno de pie, bastidores de seda, tintes en cuencos y cortinas que se recogen con la lluvia. Mostrar la entrada de clientes, el telar en uso y el canal que devuelve el agua teñida a una cubeta de filtrado.

<a id="lotos"></a>

### Nueva familia de lotos · Fábrica de modelos

- [ ] **Preparar las referencias en conjunto.** Pedir una lámina anime 3:2 con las tres funciones del loto a escala y otra con detalles de pétalo, nervadura, semilla, cáliz y unión con el agua. Frente, tres cuartos, perfil y planta, con un personaje de 1,75 m y el velero como comparación. Usar el dibujo de línea, las tres bandas de sombra y el detalle de materiales del sakura lobo. Conservar las paletas sakura, lunar y brasa. La forma y la dirección de la luz comunican la función incluso en escala de grises.
- [ ] **L1 · Loto fuente.** Pétalos exteriores abiertos y bajos como una mano que ofrece agua. Nervaduras que ascienden de la raíz al cáliz y gotas de luz que salen hacia el barco. Dibujar la flor llena, transfiriendo, agotada y recuperándose. Al agotarse, bajar el cáliz y plegar las puntas. Adaptar la silueta a los diámetros de 2, 3, 5, 8, 13 y 20 m. En el Alba predominan las tres tallas menores.
- [ ] **L2 · Loto de cubierta.** Roseta de 1,4 m de diámetro, cuna de madera oscura y filamentos de cobre sujetos al mástil. Mostrar el anclaje sobre la cubierta inclinada y la apertura por etapas. La luz entra desde L1, recorre el casco y sale hacia L3 al entregar. Mantener libre la vista del timón.
- [ ] **L3 · Gran Loto.** Ocho pétalos principales rodean una corona de semillas. Una ranura en cada pétalo recibe la luz desde su punta hacia el centro. Pedir vistas al 0 %, 50 %, 100 % y con el viaje disponible. Al encenderse, la flor se abre, aparece un anillo de reflejos sobre el agua y una onda recorre solo su zona en el mapa. La primera mide 20 m de diámetro. Respetar los diámetros propios de las otras siete.
- [ ] **Producir con la [Fábrica actual](../Fabrica%20de%20modelos/fabrica.mjs).** Crear fichas, revisar siluetas en el visor y trabajar los modelos en Blender. Separar cáliz, hojas flotantes, pétalos articulados por coronas, filamentos y puntos de transferencia. Dar a cada corona un pequeño retraso de apertura. El oleaje mueve la base y después las puntas. El loto de cubierta sigue al casco. Probar los materiales anime de día, en lluvia y de noche.
- [ ] **Sustituir y comprobar.** Preservar identificadores, posición, energía, capacidad, regeneración, radio de enlace y checkpoint al cambiar la geometría. Revisar la colisión en máxima apertura, el origen de los haces, el aterrizaje del orbe y el coste de dibujar las flores lejanas con menos detalle.

<a id="guion"></a>

## 02 · Historia y continuidad con el Alba

<a id="inicio"></a>

### Antes del bosque · La Isla del Alba es el tutorial

**Partida nueva.** Elegir personaje → despertar a pie en el Alba → completar los ocho capítulos → decidir el destino de la campana → conocer el velero → aprender a cargarlo y usar el orbe → encender el Gran Loto de Cuna del Alba → llegar al bosque sin cambiar de zona.

- [x] **AL0 · Despertar en tierra.** Las cuatro clases aparecen sobre suelo firme, de cara a la pradera, con una zona segura junto al extremo terrestre del muelle. Cámara a la espalda, pies apoyados, sin enemigos en alcance inmediato. La isla, sus colisiones, sus habitantes y el diario funcionan desde el primer fotograma. El mapa muestra la costa conocida del Alba. El resto de la zona conserva la niebla.
- [ ] **AL1 · Primeras acciones.** Enseñar movimiento, salto, selección, ataque y saqueo al llegar a los slimes. Usar la primera subida para mostrar atributos, habilidades y equipo. En el sakura, enseñar la escalada, el asiento y Mind Focus. Repartir las pistas entre los capítulos según se necesiten.
- [ ] **AL2 · Continuidad de la campana.** Sustituir en [Un faro de día](../src/alba.js) la frase que da por encendido el Gran Loto. Nueva pista sugerida, «El faro da ocho destellos a pleno sol. Los slimes de la playa contestan con un noveno». Mantener los recuerdos de la barca naufragada de Sira. Reservar la presentación del velero del jugador para el final. Al terminar «Los cuatro reflejos», cambiar la pista de la guadaña por un golpe de pinza sobre bronce. En «La octava campanada», encargar la liberación del cangrejo. Al romperse su coraza, el jugador encuentra la marca de una estrella que reconocerá en la isla II.
- [ ] **AL3 · Cierre del tutorial de tierra.** Derrotar al nuevo jefe del Mirador, propuesto como **Bronce, el cangrejo campanero**, y resolver la campana con alarma o pétalos. Guardar la elección y el premio antes de cambiar de escena. Con la alarma, una boya responde a lo lejos. Con los pétalos, una vela bordada entra en la bahía. En ambas variantes se abre el camino de vuelta al muelle.
- [ ] **AL4 · La entrega del velero.** Al llegar al muelle, Sira retira la lona de la cubierta. Bajo ella hay una flor cerrada. El personaje puede examinarla y subir a bordo. Habilitar timón, energía, orbe y embarque en ese momento. Permitir volver a tierra y retomar la lección desde el último paso.

> **Sira** —Pon la mano aquí. ¿Sientes cómo late?  
> **Personaje** —Apenas.  
> **Sira** —Entonces escucha al agua. Acerca la cubierta a esas flores. Cuando esta despierte, llevaremos su luz a la más grande.

<a id="navegacion"></a>

### Primera travesía · Lecciones a bordo

Cada paso se completa por lo que hace el jugador. Si ya logró el objetivo, reconocerlo al abrir la lección. Ninguna pista requiere permanecer abierta para avanzar.

- [x] **V1 · Navegar en calma.** Salir con el depósito vacío. Enseñar WASD y timón táctil. «Con la flor dormida todavía podemos navegar. Fíjate en la estela». Mostrar que a cero carga el velero conserva su velocidad base. Comparar el mismo rumbo después de cargarlo.
- [x] **V2 · Tomar luz.** Guiar hacia una fuente activa de la zona I. Al entrar en su radio, enlazar automáticamente L1 con L2. Mostrar la dirección del flujo, la carga actual, la capacidad y el avance permanente del velero. «Cada unidad que entra te acerca al siguiente nivel. Con cada nivel cabe más luz y gastas menos al navegar».
- [x] **V3 · Primera entrega.** Acercarse al Gran Loto. Ver cómo baja la reserva de cubierta mientras sube la de la flor. El progreso de nivel se conserva. En Cuna del Alba hay que reunir 160 unidades. La primera entrega puede ser parcial. Mostrar cuánto falta y conservar cada aporte al alejarse.
- [x] **V4 · Buscar con el orbe ilusorio.** Pulsar **T** o tocar el orbe en el panel del personaje. Apuntar y hacer clic o tocar el agua para lanzarlo. **H** cancela el apuntado. Comparar la señal de cubierta con la del orbe, que aumenta en tramos de 10 m cerca de una fuente con energía. Su alcance es de hasta 300 m a 20 m/s.
- [x] **V5 · Salto etéreo.** Durante el vuelo, **R** o un segundo toque en el icono transporta al velero hasta un punto de agua libre junto al orbe. Indicar el tiempo restante y la recarga de 1 s. Si el lugar está ocupado, mantener la posición y explicar el motivo. Si el orbe expira, volver a intentarlo o navegar hasta la fuente. Este salto local funciona antes de descubrir un segundo checkpoint.
- [ ] **V6 · Encender la zona.** Recargar y entregar hasta llegar a 160/160. Mostrar el despliegue de pétalos y abrir el mapa centrado en las dos islas. «Este Gran Loto recuerda toda Cuna del Alba. Cuando enciendas el de otra zona, podrás viajar entre los dos». Permitir cerrar el mapa y recuperar la explicación desde el diario.
- [x] **V7 · Rumbo al bosque.** Destacar E1 en el mapa y ofrecer una ruta por el oeste del Alba. Llegar en el velero, amarrar y comenzar Q1. La primera travesía se puede completar a velocidad base incluso si se entrega la última unidad de energía.

### El noveno remo

**Pregunta dramática.** ¿Qué le debe un pueblo a quien lo salvó si para seguir a salvo tiene que olvidarla?

### La verdad que conoce el equipo de guion

Hace nueve años, la barca de Sira se hundió. Ocho tripulantes llegaron al bosque en manos de la diosa de los cruces. La bruma podía encontrar a cualquiera cuyo nombre se pronunciara sobre el agua. Los cuatro dioses pidieron a los supervivientes que borraran sus nombres de los templos. Quedaron convertidos en piedra, y sus cuerpos vivos pasaron a ser parte del paisaje.

La última diosa dejó una parte humana en tierra para seguir remando. Es **Iria**. Recuerda cada corriente, pero ignora quién le enseñó a remar. La barca vacía que volvió al Alba seguía una ruta memorizada por las raíces. La voz duplicada de la hija de Sira fue uno de los primeros ensayos de la bruma. La hija se quedó con su madre.

**Baphomet** dirige el coro desde el Oído del Bosque. Ha unido su guadaña a las placas de una cigarra, **Sárak**, que conserva las voces de los ocho supervivientes. Baphomet necesita una novena para dar una orden al bosque entero. Iria canta sin darse cuenta cuando rema. La campana que llevaba Bronce en el Alba repetía los ensayos del insecto.

### Escenas y dirección

- [ ] **Prólogo · Dos maneras de llegar.** Si se tocó la alarma, la boya repite en el estrecho los ocho golpes que se oyeron desde el Alba. El noveno golpe viene del remo de Iria contra el casco. Si se encendieron los pétalos, la vela bordada atraca primero y su novena flor coincide con la muesca del dedo de piedra. En ambas rutas, Iria desata el cabo antes de que la mano se cierre. Conservar la variante en el diario.
- [ ] **Acto I · Una deuda en el agua · Q1–Q3.** Dentro de E2 están cenando los ocho náufragos. La mayor le sirve un plato a Iria solo después de que el jugador la señala. Al reparar el dique de T1, la corriente dibuja en el barro las marcas de nueve personas. **Cala** —Todas las noches pongo ocho platos. Todas las mañanas lavo nueve.
- [ ] **Acto II · Las dos orillas · Q4 y Q5 en cualquier orden.** En el estanque aparece la novena figura. En el taller, el jugador descubre una tela bordada por Sira que narra el viaje con puntadas en el reverso. Cada pista añade una mitad de una canción. **Iria** —Sé cómo sigue. Me da miedo saberlo.
- [ ] **Giro · Q6.** Tras calmar a la cierva, el jugador oye desde sus astas el mismo pulso que escuchó al meditar en el sakura lobo. Úmbar había guardado la pausa entre dos notas para que Sárak jamás aprendiera la canción completa. Reproducirla en silencio mediante Mind Focus revela que la novena persona era quien remaba.
- [ ] **Acto III · El derecho a olvidar · Q7–Q8.** Un mosaico de T4 muestra a los propios dioses ofreciendo los cinceles. Iria reconoce la cicatriz de A1. Baphomet obliga a Sárak a cantar con la voz de la farera y le pide a Iria que termine la melodía. El jugador retira los ocho nombres humanos del telar antes de que la caldera los repita. **Iria** —Si vuelvo a ser ella, ¿quién se va a acordar de mí?
- [ ] **Clímax · Q9.** Sárak abre las alas. En cada membrana se refleja una cocina. Los supervivientes apagan sus lámparas y el jugador libera a la cigarra en la pausa del noveno compás. Baphomet levanta la guadaña. La misma estrella tallada en el bronce del Mirador arde ahora entre sus cuernos. Al vencerlo, la última voz que se oye pertenece a Iria.
- [x] **Final «Quedarse».** Iria acepta volver a la piedra durante la noche para cuidar el paso. De día sigue cruzando el río. Cada viajero añade un hilo a su brazalete para devolverle un recuerdo al amanecer. A1 abre los ojos al anochecer. **Iria** —Mañana cuéntame cómo nos conocimos.
- [x] **Final «Repartir el remo».** Los ocho supervivientes aprenden el cruce. La carga pasa de una sola diosa al pueblo y el ferry cambia de manos cada noche. Iria conserva su vida humana y paga su primer pasaje. En A1 crece una higuera de hojas blancas. **Iria** —Hoy me toca mirar por la ventana.
- [x] **Epílogo.** En ambos finales, al desplegar la vela a contraluz se ve una costura que continúa fuera de la tela. El hilo entra en el mar. Nilo traza el próximo rumbo por **Jardín de Bruma**, zona II. La carta deja ver, más allá, la **Bahía de Seda**, zona III. El paisaje conserva la decisión. Los dos finales dejan todos los caminos y recompensas jugables disponibles.

<a id="geografia"></a>

## 03 · Geografía, rutas y composición del paisaje

<a id="mapa"></a>

### Dos islas en Cuna del Alba y ocho zonas de navegación

| Lugar | Zona del mapa | Posición mundial X, Z | Cuándo aparece en el mapa |
|---|---|---|---|
| Isla I · Isla del Alba | I · Cuna del Alba | 170, −410 | Inicio en tierra. Costa local y lugares conocidos. |
| Muelle del Alba | I · Cuna del Alba | 170, −307 | Costa inicial. La presentación del velero ocurre después de la campana. |
| Primer Gran Loto | I · Cuna del Alba | 61, −148 | Objetivo de la primera travesía. Es el checkpoint común a las dos islas. |
| Isla II · Bosque de los dioses olvidados | I · Cuna del Alba | 690, −1710 | Al iluminar la zona se ve completa, con E1 en 298, −1470. |

- [x] **Separar islas y zonas.** Mantener `zone-1-island-tutorial` para el Alba y proponer `zone-1-island-bosque` para el bosque. Ambas usan `zoneId = 1`. Jardín de Bruma sigue siendo la zona II. La numeración de las islas indica el orden de la aventura.
- [x] **Aplicar la misma regla a las ocho zonas.** I Cuna del Alba, II Jardín de Bruma, III Bahía de Seda, IV Mareas de Ámbar, V Santuario Esmeralda, VI Mar de los Colosos, VII Abismo Estelar y VIII Corona del Loto. Cada zona tiene un Gran Loto propio y un estado de iluminación persistente.
- [ ] **Revelar toda la zona.** Al completar su Gran Loto, despejar la niebla del sector entero en todas las capas del mapa. Mostrar las islas, fuentes, templos, estatuas, edificios, rutas, pasos de altura, zonas de caza, jefes, misiones, tesoros y secretos existentes. Dejar visibles las ubicaciones de H1 y H2 y reservar las soluciones para el descubrimiento. Distinguir revelado, visitado y completado. Ver un lugar conserva sus requisitos de acceso y sus premios pendientes. Mantener los nombres en el mapa sin agregar carteles flotantes al paisaje.
- [x] **Activar el checkpoint.** Al encenderse, registrar el Gran Loto como punto de viaje y guardar la revelación en la misma operación. Con solo uno activo, mostrar «Enciende otro Gran Loto para viajar». Al encender el segundo, enseñar el viaje de ida y vuelta.
- [x] **Viajar.** Desde el velero a un máximo de 30 m de un Gran Loto encendido, abrir el mapa, elegir otro Gran Loto encendido de una zona distinta y pulsar «Viajar». Conservar el [viaje gratuito](../src/checkpoint-travel.js) y la carga. Llegar a agua despejada junto al destino con el personaje a bordo. Si hay combate, pausa o falta de espacio, explicar el bloqueo y mantener el origen. Los lotos fuente y de cubierta quedan fuera de la lista de destinos.
- [ ] **Probar el recorrido.** Desde el primer Gran Loto, pasar por el oeste de la [Isla del Alba](../src/island.js) antes de girar hacia E1. Revisar la trayectoria con el casco de mayor tamaño, los islotes y las posiciones editadas. El itinerario guiado y el libre deben permitir regresar al Alba.

### Plano local del bosque

**Boceto de planta.** El norte queda arriba. Las letras son claves del plano de producción. En el juego, orientan el agua, los animales de piedra y el color.

```text
                              N ↑
               islote del Viento              /\    Cuernos
                ◇       _____T4_____    ____T3 A4___
     mar           ____/      ╲     \__/     ╲      \___
                 /   Escarpe   ╲              ╲         \
      Diente    / A2 T1       galería       Bosque alto  \     ◇ Aguja
  de piedra ___/   ╲           ╲                ╲        /
           \     diques      ( Q9 )──────T2     salto   /
    ensenada >     ╲         caldera       ╲      A3 E4  \__
           /   hongos ═══E3═══╯    \         ╲           __/
   ↓ Alba  \__ E2    ╲               \    manglar   ____/
            E1 ╲     cueva Q8         \___    ____/
               A1 ════ rostro___      mar  \__/
                  \_______/    ◇ Bajío
```

#### Paso 13b · Primera versión en la rama experimental

El [plano](../src/forest-plan.js) usa coordenadas locales de autoría. Para situar un centro en el mundo se calcula X = 690 + √10 × X local y Z = −1710 + √10 × Z local. Las alturas, los edificios, los radios de combate y los personajes mantienen sus dimensiones en metros.

- [x] **13b.1 · Implantación.** Multiplicar por diez la superficie en planta de la unión de los 19 discos, incluidos los tres islotes. De 50.324,33 m² a 503.243,31 m², aproximadamente 901 × 838 m entre extremos. Separar los centros de las dos islas 1.400 m. Ampliar el radio del mundo a 3.000 m, adaptar carta, editor, amarre y guardados.
- [x] **13b.2 · Terreno.** Construir el [relieve](../src/forest-terrain.js), los caminos, dos cauces con rápidos y cascadas, las terrazas y el suelo de combate de la caldera. Compartir la altura con el apoyo de pies.
- [x] **13b.3 · Vegetación.** Distribuir [arboledas](../src/forest-groves.js), praderas, flores al viento, pinos, raíces y afloramientos. Mantener despejados el recorrido y los claros de encuentro.
- [x] **13b.4 · Noche.** Acercar la luna coral al horizonte norte con una transición local, nubes, bruma entre las copas, partículas y reflejos en los cauces. Conservar el cielo del Alba.
- [x] **13b.5 · Hitos.** Construir una primera versión de [T1–T4, E2–E4 y el estanque de T2](../src/forest-architecture.js) y de [A1–A4](../src/forest-monuments.js). El espejo de T2 utiliza su propia cota. La novena silueta y los acertijos pertenecen a las misiones.
- [x] **13b.6 · Caldera.** Situar el [templo carmesí](../src/forest-caldera.js) de cinco niveles al norte de J3. Integrar escalinata, guardianes de piedra, arces, patio de 64 m y nueve círculos de cobre. Trasladar los 58 puntos de población conservando sus identificadores. La exploración incluye M1–M8, J1 y J2. J3 se activa en Q9 o desde la práctica aislada.
- [ ] **Revisión de 13b.** [Recorrer la isla](PRUEBAS-ALBA-BOSQUE.md#16--isla-ii-y-caldera), medir tiempos y rendimiento, revisar cámara, apoyos y coberturas. Terminar puntos seguros, geometría de cuevas y atajos con las misiones. Conservar los pendientes de diseño y artes finales de cada lugar.

#### Detalles del paisaje por completar

- [ ] **Silueta de tierra.** Dibujar una hoja rasgada por el río. Un cabo delgado al norte, costa oriental con dos puntas de roca caliza, entrada de mar de 55 m por el oeste y fiordo de 80 m desde el sur. Mantener una bahía de maniobra de 32 m ante E1. Dos playas pequeñas solo se ven al rodear el cabo. Unificar los tres islotes por color de roca, variar sus perfiles.
- [ ] **Relieve.** Romper la continuidad de las pendientes con fallas y terrazas. Construir arcos de caliza, voladizos y túneles con suelo y techo propios. La senda sobre la ceja de A1 cruza la cueva Q8 a distinta altura. El personaje dentro de la cueva conserva apoyo en el piso inferior. La lluvia se encauza en surcos visibles desde el norte hasta la costa.
- [ ] **Escala vertical.** Mantener los caminos por debajo de Y 44 y las siluetas principales por debajo de Y 55. Quedan al menos 5 m para pasar por arriba con el [techo de vuelo actual](../src/character-motion.js). Distribuir los tres puntos más altos entre crestas distintas. El borde sur se mantiene bajo para conservar la vista desde cubierta.

| Encuadre y clave | Centro local X, Z | Y del suelo | Dirección de arte y función |
|---|---:|---:|---|
| 1 · Bahía de la Mano | −124, +76 | 1–4 | E1 entre los dedos, E2 en −101, +63. A1 se tiende hacia −76, +99. La costa tapa su cara hasta el primer recodo. |
| 2 · Bosque de las Lámparas | −82, +31 | 5–13 | Hongos de 25 cm a 6 m, un único sombrero de 10 m. Camino en S. E3 va de −58 a −32 en Z +23, sobre una grieta de 11 m. |
| 3 · Cuenca de las Tres Lluvias | −97, −24 | 9–17 | A2 se descubre al doblar una pared de raíces. T1 en −77, −34. Patio de 34 × 28 m aguas abajo. |
| 4 · Estanques del Vidrio | +57, −17 | 17–21 | T2 reflejado en tres láminas de agua escalonadas. Se entra por la cubierta derrumbada o por la galería baja. |
| 5 · Ala de los Telares | +92, +46 | 8–14 | A3 sobre E4. Con la garza a la espalda, el hilo rojo apunta a la costura de E3. Los islotes se ven entre las plumas. |
| 6 · Cresta de la Sed | +50, −84 | 27–39 | T3 en +27, −75. A4 sobre un saliente a Y 39. Sus astas alcanzan Y 51,8. Patio de 42 × 34 m en la terraza inferior. |
| 7 · Espalda de la Ceiba | −36, −95 | 30–37 | T4 ocupa una arista. La semilla de oro llega a Y 52,5. Desde su cámara se ve el dorso de A1 entre dos raíces. |
| 8 · Bajo la Mejilla | −72, +88 | 3–6 | Cavidad con dos bocas, 7 m de gálibo y pared de ámbar translúcido. Luz rasante desde la playa. Salida al borde sur de la caldera. |
| 9 · Oído del Bosque | 0, −14 | 12 | Caldera de contorno irregular. Suelo útil de 64 m de diámetro, tres lomos de piedra, agua en el borde y garganta de salida al sur. |

### Itinerarios y lugares de concentración

- [ ] **A pie.** E1 → E2 → bosque → dique → E3. Desde ahí se elige el orden entre T2 y E4. Ambos caminos continúan al pie de T3. Escaleras de 4 m de ancho, raíces escalables con W/S y descansos cada 6–8 m de ascenso. Un camino paralelo de cornisa evita saltos obligatorios.
- [ ] **En vuelo.** Atravesar la cortina de agua de A3, reconocer el perfil de A1, llegar al lomo de A4 y bajar al patio. Volar ahorra recorrido. El acceso temprano a T4 permite ver el telar, pero todavía faltan los dos patrones para accionarlo.
- [ ] **Atajos.** T1 abre E3 y una senda de piedra por el lecho. Desde T4 una raíz hueca baja a la caldera y continúa al sur hasta Q8. Al abrir la cueva se puede regresar a E1 por la playa. Tras una derrota, reintentar desde el borde seguro del último patio descubierto.
- [ ] **Mindfull Spots.** La palma de A1, la base del colmillo de A2 y la horquilla de A4 admiten las cuatro clases. Clic a pie, cinco pasos automáticos cuando haya tramo suficiente, luego W/S. Desde el aire se aterriza en loto. En A2 se sube por la raíz corta sin forzar cinco pasos. En la palma, las hojas tapan las piernas y dejan la cara libre.
- [ ] **Regla de Spirit.** Aplicar [Mind Focus](../src/spirit-focus.js). Semiperfecta +2, perfectas consecutivas +4, +5, +6, +7 y después +7. Semiperfecta o fallo reinicia la racha. Fuera del lugar, +1 y secuencia +2, +3, +4. Fallar mantiene los 10 s de espera existentes. Las pistas de la trama se obtienen al sentarse, sin exigir perfectas.
- [ ] **Colisiones.** Los pilares, vigas, raíces gruesas y piernas de piedra frenan cuerpo, impulso y vuelo. Dejar pasar bajo los huecos reales. Conservar la cámara libre detrás de la silueta. En un paso elevado, comprobar desde los dos niveles que la onda de Stomp sigue el suelo correcto.

### Solicitudes de referencia de paisaje

Pedir una pintura panorámica anime 21:9 por casilla. Adjuntar una miniatura en tres valores, una silueta de personaje y un recorte de material. Conservar la misma orientación de la luz y los mismos hitos que en las fichas T, A y E.

- [ ] **P1 · El amarre.** Cámara a 1,6 m sobre el agua. Un cabo tenso cruza en diagonal el primer plano. Entre pilotes y juncos se descubre la uña de piedra. La silueta de T4 cabe exactamente entre dos dedos. Amanecer ámbar y espuma turquesa.
- [ ] **P2 · El suelo que alumbra.** Cámara a la altura de las botas. Sombreros malva en tres escalas, láminas inferiores luminosas, escarabajos sobre nervaduras y una franja de suelo oscuro que conduce a la única abertura seca entre las raíces.
- [ ] **P3 · Una estatua para encontrar de cerca.** Cámara al hombro. La cortina de helechos se abre y revela un ojo de elefante con agua acumulada bajo el párpado. Detrás se ve la riada partirse en tres delante del tejado de T1.
- [ ] **P4 · El río cosido.** Vista lateral desde el borde de la caída. Hilo carmesí entre niebla, ocho reflejos en los arrozales inundados, ala de piedra sobre E4 y una bandada que permite estimar el desnivel.
- [ ] **P5 · El perfil completo.** Vista de vuelo desde Y 54 hacia el suroeste. Enmarcar el rostro y la mano de A1 entre las astas de A4. Los brazos del río repiten las curvas de la trenza. Dejar un tercio del cuadro al mar.
- [ ] **P6 · El último compás.** Desde la entrada sur, caldera de noche. Tres rocas blancas contra el suelo oscuro, ocho manchas de luz en las alas de Sárak y la silueta de Baphomet con la guadaña en primer plano y una abertura de cielo sin vegetación a su espalda. Segunda miniatura en el instante de silencio, sin efectos.

<a id="personajes"></a>

## 04 · Personajes, comunidad y conflictos

Los ocho supervivientes se llaman **los de la Mesa**. Se reconocen por el dibujo de su cuenco. Nunca dicen sus nombres de nacimiento sobre el agua. Los **tejedores de ribera** llegaron después y comercian con puertos vecinos. Los primeros quieren mantener la costumbre. Los segundos necesitan una manera de identificar a sus pasajeros y avisar a sus familias. Los nombres usados en el pueblo son apodos.

### Encargos de personaje

> Una lámina por persona, anime 3D con anatomía natural, textura pintada y la precisión del orco chamán. Frente, ambos perfiles, tres cuartos y espalda a escala compartida. Rostro en reposo, preocupación y risa. Mano dominante sujetando su herramienta, pie en apoyo, tejidos por capas, cierres y detalle de uso. Dar a cada figura una silueta legible en sombra.

- [ ] **N1 · Iria, la remera** · E1 · 1,72 m. Adulta de edad aparente cercana a los treinta, hombros de remera, piel morena, ceja izquierda partida, cabello negro enrollado bajo una peineta de madera flotante. Chaleco índigo, falda cruzada sobre pantalón y un brazalete de hilos sin nudos. Dibuja con el pulgar la muesca del meñique izquierdo cuando miente. Mostrar el remo apoyado junto al cuerpo y en plena palada. Quiere elegir qué recordar.
- [ ] **N2 · Cala, la carpintera** · E2 y T1 · 1,54 m. La mayor de la Mesa, espalda robusta, sienes plateadas, nariz ancha, incisivo de oro y lentes de pulir al cuello. Delantal pesado con un bolsillo reparado ocho veces. Lleva una gubia de mango verde. Mostrarla cuadrando una tabla con el antebrazo. Reconoce a Iria por el sonido de su paso incluso cuando olvida su cara.
- [ ] **N3 · Nilo, el tejedor de mapas** · E4 · 1,83 m. Adulto de manos largas manchadas de tinte, cabeza rapada a los lados, dos mechones claros, túnica de algodón crudo y fajín que sostiene lanzaderas de cinco tamaños. Lleva un mapa enrollado que se lee al trasluz. Mostrar un pliegue de tela mojada sobre los nudillos. Desea abrir una ruta a Bahía de Seda y sospecha que el precio lo pagará Iria.
- [ ] **Continuidad.** Cada NPC presente durante una misión conserva una sola instancia. Tras Q3, Cala vuelve a E2. Iria acompaña Q7 y Q8 sin combatir. Después del final, un cuenco en el embarcadero permite repetir sus líneas aunque esté en la otra orilla.

<a id="bestiario"></a>

## 05 · Bestiario y solicitudes de referencia

### Parámetros de partida

Velocidades en m/s. La primera es de patrulla y la segunda de persecución. El ciclo es el intervalo mínimo entre inicios del golpe básico. La percepción y el límite de persecución se miden en metros. ARM mitiga daño físico y RES mitiga magia. Las cantidades indican ejemplares iniciales vivos. El nivel de esta tabla pertenece al enemigo y regula la XP. J0 corresponde al Alba. El resto habita en el bosque. Cada jefe tiene un solo ejemplar activo.

| ID · especie | Nivel | HP | ARM / RES | XP base | Marcha / carrera | Ciclo | Alerta / límite | Cant. | Reaparición |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| J0 · Bronce, el cangrejo campanero | 12 | 25.200 | 12 / 8 | 1.800 | 0,9 / 3,5 | 1,05 s | 10 / 14 | 1 | 15 s |
| M1 · Escarabajo candil | 13 | 1.450 | 10 / 6 | 340 | 1,2 / 4,1 | 1,65 s | 9 / 18 | 9 | 15 s |
| M2 · Mantis de bambú | 15 | 1.850 | 12 / 8 | 410 | 1,6 / 5,5 | 1,30 s | 12 / 22 | 7 | 15 s |
| M3 · Sapo odre | 17 | 2.450 | 15 / 7 | 600 | 0,8 / 3,4 | 2,20 s | 14 / 22 | 6 | 15 s |
| M4 · Polilla vitral | 19 | 2.150 | 8 / 15 | 480 | 2,4 / 5,8 | 1,80 s | 15 / 24 | 9 | 15 s |
| M5 · Pantera de líquenes | 21 | 3.100 | 14 / 12 | 690 | 1,7 / 6,4 | 1,35 s | 13 / 25 | 6 | 15 s |
| M6 · Ciervo del vaho | 23 | 3.550 | 14 / 17 | 740 | 1,8 / 6,0 | 1,90 s | 14 / 26 | 6 | 15 s |
| M7 · Custodio de laterita | 25 | 5.100 | 23 / 11 | 920 | 0,9 / 3,2 | 2,40 s | 12 / 20 | 5 | 15 s |
| M8 · Ninfa de la muda | 27 | 4.700 | 16 / 19 | 1.100 | 1,5 / 4,9 | 1,55 s | 13 / 24 | 7 | 15 s |
| J1 · Koru, el del dique | 17 | 11.500 | 17 / 10 | 1.800 | 1,0 / 4,8 | 2,10 s | 14 / 22 | 1 | 15 s |
| J2 · Eira, la de los cauces | 23 | 18.500 | 18 / 18 | 2.400 | 1,9 / 6,2 | 1,70 s | 16 / 26 | 1 | 15 s |
| J3 · Baphomet | 22 | 58.400 | 20 / 16 | 33.600 | Acecho actual | ×5 según ataque | 13,5 / 26 | 1 | 15 s |

### Encargo común para cada criatura y jefe

> Ilustra una hoja de producción original para modelado 3D en Blender. Fantasía anime de Flamming Lottus, detalle del orco chamán, articulaciones y peso de la iguana, expresividad y contraste de Baphomet. Seis vistas coherentes a escala, frente, perfil izquierdo, perfil derecho, dorso, tres cuartos anterior y posterior. Primer plano grande de la cara, ojo, boca, punto de apoyo, órgano de ataque y unión de materiales. Perspectiva mínima en las vistas técnicas. Marcar escala con humano de 1,75 m. Mostrar el mismo patrón de manchas y las mismas roturas en todas las vistas. Añadir tres miniaturas de carga, contacto y recuperación, sin tapar la anatomía con destellos. Fondo cálido liso, luz lateral suave, tinta de grosor variable. Entregar los efectos en una lámina aparte con fondo transparente.

**El pedido individual se suma al encargo común.** La altura se mide desde el suelo. En insectos se indica también largo o envergadura. Cada masa es una estimación para ajustar inercia y empuje en prototipo.

- [x] **M1 · 0,76 m alto, 1,35 m largo, 34 kg** · E1 y raíces del muelle. Escarabajo rinoceronte de seis patas cortas, élitros de esmalte verde botella con estrías cobrizas, cuerno romo de ámbar fracturado y abdomen que ilumina el suelo como una lámpara. Una pata delantera lleva una cuerda de amarre enredada. Mostrar abdomen apagado y encendido, membrana bajo élitros y patas recogidas para embestir. Avanza en trípodes alternos.
- [x] **M2 · 1,92 m, 52 kg** · sotobosque de P2. Mantis de cuatro patas de apoyo y dos brazos en hoz. Tórax de bambú hueco, interior violeta de los codos, ojos verde lima con dos reflejos, filo de sílice mellado solo a la derecha. Mostrar camuflaje vertical, apertura del brazo y salto lateral. La cabeza sigue al blanco antes de que gire el tórax.
- [x] **M3 · 1,18 m, 126 kg** · canales de T1. Anfibio de lomo azul petróleo con barro ocre en los muslos. Dos sacos de garganta translúcidos de distinto tamaño, dedos con discos húmedos y párpados pesados. Mostrar el nivel del agua dentro del saco, paladar, succión y patas traseras extendidas. Se aplasta antes de saltar y recupera volumen al caer.
- [x] **M4 · 1,05 m de cuerpo, 3,2 m de envergadura, 12 kg** · estanques de T2. Polilla de cuatro alas con celdas transparentes color vino, bordes de latón opaco, tórax peludo crema y dos antenas plumosas. La mancha de cada ala posterior parece un ojo cerrado. Mostrar contraluz sobre el suelo, placas plegadas y patas aferradas a un marco. Mantiene altura mediante dos batidos cortos y un planeo.
- [x] **M5 · 1,02 m a la cruz, 2,65 m sin cola, 112 kg** · tintorería y manglar. Felino largo de pelaje azul carbón. Rosetas con forma de islas, líquenes verdes sobre los omóplatos, bigotes blancos y cola prensil de punta desnuda. Mostrar la espalda arqueada, las almohadillas y la cola tensada contra una rama. Los omóplatos levantan el musgo al acechar.
- [x] **M6 · 1,55 m a la cruz, 2,2 m hasta las astas, 148 kg** · terrazas T3. Ciervo espectral de pelo marfil apelmazado por lluvia, ojos negros con pupila de luna fina, dos astas cortas con gotas suspendidas y costillas visibles solo por contraluz. Del pecho cuelgan semillas de bronce. Mantener sólidos los pies. Mostrar el rastro de vaho, el giro de orejas y la pezuña partida al frenar.
- [x] **M7 · 2,85 m, 690 kg** · escalinata T4. Guardián de placas de laterita porosa. Un brazo de contrapeso y otro de madera que gira como una rueda de compuerta. Los ojos son dos ranuras de luz bajo una ceja de roca. Musgo sobre el hombro izquierdo y soga tensa visible entre pelvis y rodilla. Mostrar los huecos que permiten cerrar el puño y la planta ancha que vuelca antes de cada paso.
- [x] **M8 · 1,46 m, 64 kg** · galería Q8. Ninfa de cigarra en su última muda. Seis patas, primer par excavador, dorso de ámbar lechoso partido longitudinalmente y dos membranas aún arrugadas. La piel nueva asoma color ciruela. Mostrar la máscara vacía junto al cuerpo vivo, polvo que cae por la sutura y perfil bajo tierra. La sombra del abdomen delata la dirección de salida.

<a id="combate"></a>

## 06 · Ataques, movimiento y contacto

**Cómo leer las fichas.** F significa físico y M mágico. El daño indicado es bruto, antes de aplicar las defensas. Los dos tiempos en segundos son el aviso previo al primer impacto y la recuperación tras terminar el ataque. CD se cuenta desde el inicio. El básico usa el ciclo de la tabla 05. Cada acción espera a que termine la anterior. Los ángulos expresan la apertura completa. Los radios se miden desde el centro marcado y el alcance de un golpe desde el borde del cuerpo atacante.

### Encuentros de camino

- [ ] **M1 · Escarabajo candil.** Enseñar a leer una carga en la primera amarra.
  - [x] **Topetazo** · 44 F · 0,40 / 0,60. Baja la luz, clava las patas traseras y levanta el cuerno. Arco de 65° y 1,6 m.
  - [x] **Mecha encendida** · 74 F · 0,90 / 1,10 · CD 6 s. La raya de luz del suelo se queda fija los últimos 0,45 s. Corre 6 m a 8 m/s en una franja de 1,4 m de ancho. Al chocar con un pilote vuelca y muestra el vientre durante 2 s. Desplazarse de lado.
- [ ] **M2 · Mantis de bambú.** Enseñar a esperar la segunda mano.
  - [x] **Tijera** · 32 + 37 F · 0,36 / 0,48. Abre los codos violetas. Dos arcos opuestos de 85° y 2,2 m separados por 0,32 s. El segundo mantiene la orientación del primero. Cruzar hacia el hombro de la hoz mellada.
  - [x] **Corte de tallo** · 91 F · 0,85 / 1,05 · CD 7 s. Recoge las cuatro patas, salta 4 m y corta una diagonal de 2,6 m de alto por 1,2 m de ancho. El bambú inclinado señala el destino. Entrar al espacio que dejó.
- [ ] **M3 · Sapo odre.** Enseñar la diferencia entre una trayectoria y una superficie.
  - [x] **Escupitajo** · 60 M · 0,55 / 0,70. Se hincha un saco. Bola de 0,3 m de radio lanzada a 10 m/s hacia la posición vista, hasta 13 m. Deja barro en 1,8 m de radio durante 3 s. Reduce la marcha un 20 % mientras se pise.
  - [x] **Desborde** · 111 F · 1,15 / 1,30 · CD 8 s. Infla ambos sacos durante 0,55 s. Tras 0,60 s en el aire, cae en un círculo de radio 3,2 m a un máximo de 7 m. El chapoteo exterior es inocuo. Salir del círculo al encogerse los muslos.
- [ ] **M4 · Polilla vitral.** Enseñar a bajar a un enemigo volador.
  - [x] **Aguja de luz** · 67 M · 0,52 / 0,58. Une las antenas. Una aguja de 0,2 m de radio viaja 15 m a 13 m/s. La interceptan los marcos de las ventanas.
  - [x] **Rosetón** · 48 M por pulso, máximo dos · 1,10 / 2,20 · CD 7 s. Cuatro sectores de 45° alternan con huecos de igual tamaño en 6 m de radio. Repite a los 0,65 s sin rotar. Termina en el suelo con las alas plegadas. Atacar desde un hueco. En patrulla vuela a 2,8 m, al disparar baja el tórax a 1,4 m.
- [ ] **M5 · Pantera de líquenes.** Enseñar a identificar el punto de llegada en el follaje.
  - [x] **Desgarro** · 78 F · 0,38 / 0,50. Recoge el hombro opuesto y barre con una pata, 100° y 2,3 m. La cola señala hacia el lado seguro.
  - [x] **Salto de musgo** · 132 F · 0,95 / 1,15 · CD 8 s. Se suelta de la rama. Hojas blancas delimitan un disco de radio 2 m hasta a 9 m. Fija destino 0,5 s antes del impacto. Salir hacia el origen y castigar el aterrizaje.
- [ ] **M6 · Ciervo del vaho.** Presentar los surcos que usa Eira.
  - [x] **Testuz** · 92 F · 0,52 / 0,65. Las semillas se balancean. Asta de lado a lado, 125° y 2,7 m. Avanza 0,8 m con el pie delantero.
  - [x] **Cauce doble** · 112 M por descarga · 1,05 / 1,25 · CD 8 s. Dos líneas de 12 × 1,6 m separadas por una franja seca de 2,4 m. El agua avanza a 9 m/s. Una sola aplicación por blanco aunque cruce ambas líneas. Aprovechar el centro.
- [ ] **M7 · Custodio de laterita.** Enseñar a provocar un fallo de un enemigo pesado.
  - [x] **Martillo de esclusa** · 124 F · 0,75 / 0,95. El contrapeso sube antes de caer en un rectángulo de 3,6 × 2 m. El pie opuesto aguanta la inercia. Rodear la cadera.
  - [x] **Rueda libre** · 160 F · 1,30 / 1,80 · CD 10 s. La cuerda de la rodilla se tensa y el brazo de madera recorre 270° en 0,85 s a 4,4 m de alcance. El cuarto trasero queda abierto. La rueda se frena al tocar un muro. Puede golpear a media altura.
- [ ] **M8 · Ninfa de la muda.** Ensayar la pausa que libera a Sárak antes del último combate.
  - [x] **Pala gemela** · 55 + 62 F · 0,40 / 0,54. Abre un surco de 2,4 × 1,3 m y cruza las palas 0,30 s después. Retroceder por fuera del surco.
  - [x] **Piel vacía** · 143 M · 1,40 / 1,20 · CD 9 s. La ninfa excava hasta 5 m y deja una máscara. Ocho pulsos rápidos tensan la sutura. En la pausa, la máscara estalla en un radio de 3,6 m. Seguir la sombra hasta la salida permite atacar al cuerpo real. La máscara no otorga XP.

### Criterios de producción y pruebas de impacto

- [ ] **Animación.** En Blender, preparar reposo, alerta, caminar, carrera, frenada, cada ataque, reacción, derrota y vuelta al territorio. Separar pelvis, columna, cuello, mandíbula, apoyos, alas o cola y extremidades ofensivas. Conservar límites de articulación y usar cinemática inversa en apoyos. Dibujar tres poses de intención distintas por ataque antes de interpolar.
- [ ] **Peso.** Plantar primero el apoyo que recibe la carga, desplazar la cadera sobre él y soltar el talón opuesto. Recuperar con un paso si el centro de masa sale de la base. En vuelo, el cuerpo sube después del batido descendente. Retrasar seda, antenas y plumaje de 2 a 4 fotogramas a 30 fps. Animar a tiempo real aunque cambie la tasa de renderizado.
- [ ] **Contacto.** Barrer entre las posiciones anterior y actual de punta, mitad y base de cada arma natural. Recortar la trayectoria en la primera superficie sólida. Un impacto por objetivo y golpe, salvo pulsos expresos. Probar contra el torso, los dos flancos y la espalda. La garra de la iguana se detiene en el contorno del blanco, con la cola libre para compensar el giro.
- [ ] **Efecto anime.** Usar una pincelada ancha y afilada en el contacto, un núcleo claro de 0,08 s y estela de tinta de hasta 0,22 s siguiendo el arco de la extremidad. Dar al temblor de cámara intensidad regulable. Para los efectos dañinos a distancia, mantener visible el borde real desde el aviso hasta que pase la onda.
- [ ] **Alturas.** Restringir ondas terrestres a la superficie conectada y a 0,65 m sobre ella. Proyectiles y saltos respetan el volumen tridimensional. M1, M3, M6 y M7 se refugian bajo la cubierta más cercana tras 3 s sin poder alcanzar al atacante aéreo. M3 primero intenta el disparo. M4 intercepta en vuelo. Los jefes disponen de respuestas dirigidas.
- [ ] **Encuentros.** Atraer como máximo dos criaturas por grupo al inicio. Separar sus primeros ataques fuertes al menos 0,9 s. Separar las áreas de farmeo de las arenas y puntos de diálogo. Las ralentizaciones usan el valor mayor, con duración propia. Tras un aturdimiento conceder 2 s de inmunidad al siguiente. En Bronce, Koru y Eira convertir el aturdimiento en un tropiezo de 0,4 s fuera de los ataques comprometidos, como máximo cada 6 s.

<a id="reaparicion"></a>

### Reaparición y cuerpos sin saquear · Ambas islas

- [x] **Reaparición a los 15 segundos.** Iniciar la cuenta al morir o resolverse el combate. Aplicar el mismo intervalo a las siete especies del Alba, las ocho del bosque, Bronce, Koru, Eira y Baphomet. Cada ejemplar vuelve a su punto de origen con vida completa y sin estados anteriores. Si el punto está ocupado, elegir un apoyo inmediato libre sin superponer cuerpos. Koru y Eira reaparecen como ecos tras ser liberados. Mantener un único ejemplar vivo por punto.
- [x] **Botín disponible durante 120 segundos.** Cada baja que deje botín crea un cuerpo o resto con identificador propio, posición, contenido y hora de muerte. Al cumplir 2 minutos desaparecen los restos y el botín pendiente. Saquearlo por completo lo retira antes. Con saqueo parcial, respetar el vencimiento original. Actualizar la pista del primer slime a «Tienes dos minutos para saquear el cuerpo».
- [x] **Mantener ambos relojes independientes.** El monstruo reaparece aunque su cuerpo anterior siga en el suelo. Ni reaparecer ni volver a morir borra botín anterior o renueva su plazo. Dentro de un grupo de cuerpos, identificar el que se va a saquear y priorizar el que antes caduque si hay empate. Los restos no bloquean el paso, los ataques ni la selección del monstruo vivo.
- [x] **Nigromante y recompensas.** Un mismo cadáver admite una sola invocación mientras sea válido. Alzarlo conserva el botín pendiente hasta el saqueo o el vencimiento. Si se saquea antes, el nigromante conserva el rastro invocable hasta el vencimiento original. Expirar un rastro no desinvoca un esqueleto ya alzado. Otorgar XP y objetivos al vencer, una vez por baja.
- [x] **Guardado.** Unificar los temporizadores de [caza](../src/ruby-hunt.js), [restos](../src/necromancy.js) y jefes. Guardar por separado el instante de regreso y la caducidad de cada resto. Al cargar, descontar el tiempo transcurrido, descartar restos vencidos y evitar que reaparezca botín ya recogido. No regenerar el contenido al recargar.
- [x] **Prueba de frontera.** Con una baja en el segundo 0, comprobar el cuerpo a los 14, 15 y 119 s. Verificar criatura viva desde el segundo 15 y retirada del resto a los 120 s. Con otra baja a los 20 s, el segundo cuerpo debe durar hasta el segundo 140. Repetir con saqueo parcial, alzado y recarga de partida.

<a id="misiones"></a>

## 07 · Misiones, pistas y premios

**Entrada.** Resolver la campana del Alba, conocer el velero, encender el Gran Loto de Cuna del Alba y amarrar en E1. Si se llega antes, conservar la exploración y mostrar en el diario el paso pendiente. No se exige viajar a otra zona para empezar Q1. Admitir partidas con cualquiera de los dos finales, incluso si el personaje supera el nivel recomendado. Las cifras de premio en esta sección corresponden a la entrega de la misión. La XP de los enemigos se cobra aparte, una vez por encuentro resuelto. Los objetos de historia se obtienen siempre.

<a id="interfaz"></a>

### Panel del personaje, botín y ayudas

**Boceto de distribución para escritorio.** Cada zona conserva su posición al recibir botín, cambiar de objetivo o embarcar.

```text
┌────────────────────────────────────────────────────────────────────────┐
│ Retrato · nivel · XP  │ Vida · maná · estados  │ Orbe ilusorio · T / R  │
│ Atajos de clase       │ Acciones del personaje │ Señal · vuelo · recarga│
│ A bordo               │ Nivel del velero       │ Carga · próximo nivel  │
├────────────────────────────────────────────────────────────────────────┤
│ Botín                 │ Últimos objetos obtenidos                      │
└────────────────────────────────────────────────────────────────────────┘

┌─ Misión o tutorial ─────────────────────────── [Hide] [Close] ─┐
│ Objetivo actual · progreso · acción disponible                │
└───────────────────────────────────────────────────────────────┘
```

- [x] **Orbe integrado.** Unificar [OrbHUD](../src/OrbHUD.jsx) con el [panel del personaje](../src/CombatBar.jsx). Darle un espacio propio, sin quitarle un atajo de clase. Antes de conocer el velero, reservar el espacio sin adelantar la explicación. Tras la entrega, mantener el orbe en el mismo sitio a pie y a bordo. Mostrar listo, apuntando, en vuelo, salto, recarga e indisponible con su motivo. Conservar la acción contextual sobre el personaje a pie y el velero al timón. Evitar un segundo botón flotante.
- [x] **Energía a bordo.** Separar la barra de depósito de la barra de nivel del velero. Al enlazar, indicar la fuente o el Gran Loto, una flecha de transferencia y la cantidad que falta. Mantener diferenciadas la XP del personaje y la progresión naval.
- [x] **Franja de loot permanente.** Reservar una fila de altura fija desde el inicio, también a bordo y cuando no haya botín. Vacía conserva el fondo y el título «Botín». Con objetos muestra icono, nombre y cantidad, agrupa repetidos y permite consultar el resto en «Equipo y botín». Al vaciarse, la fila conserva su tamaño. «Saquear cuerpo» es una acción independiente.
- [ ] **Dos botones en cada ayuda.** Incluir **Hide** y **Close** en todas las pistas de tutorial y de misiones principales, secundarias y secretas, en tierra y a bordo. Usar los mismos controles en el [diario del Alba](../src/Tutorial.jsx), los avisos de navegación y las ayudas del bosque. Ofrecer texto accesible en español y controles táctiles.
- [x] **Hide · Ocultar.** Plegar la ayuda a una pestaña discreta con el objetivo y un botón para volver a abrirla. Al cambiar de paso, actualizar el contenido sin forzar el despliegue.
- [x] **Close · Cerrar.** Retirar la ayuda y su pestaña. Recordar el cierre de esa pista por personaje y paso, incluso tras recargar. Permitir recuperarla en «Diario → Misiones y tutoriales». Una pista nueva se presenta una vez. Cerrar u ocultar conserva la misión, los contadores, los premios y las decisiones pendientes. Mantener disponibles las acciones necesarias al interactuar con el escenario o desde el diario.
- [ ] **Prueba de interfaz.** Revisar las cuatro clases en escritorio y móvil, con botín vacío y lleno, orbe en vuelo, diálogos y señales de combate. En pantallas estrechas compactar los textos y desplazar horizontalmente los objetos dentro de su franja. Evitar cubrir el timón, los controles de movimiento o el punto de impacto.

### Ruta principal

El [estado de cada misión](../src/forest-quests.js) se guarda por personaje junto con los premios. El [diario](../src/ForestMission.jsx) permite cambiar entre Q4 y Q5. El mapa y los aros dorados señalan el objetivo actual. Los objetos de la trama desbloquean acciones y se registran en el historial. Las cuatro piezas equipables van a la mochila. Las casillas de esta ruta indican implementación jugable. Las actuaciones y el acabado visual se revisan aparte.

- [x] **Q1 · El dedo del puerto** · nivel 13 · Iria en E1.
  - [x] Soltar cuatro amarras ocupadas por M1. Cada escarabajo derrotado libera su cabo. Tirar con Iria del último para dejar al descubierto la uña.
  - [x] Tocar la muesca de la mano. Iria se frota el mismo dedo. Recibir **500 XP**, el **cabo azafrán** para trepar a la palma y acceso al desembarco permanente.
- [x] **Q2 · La cena que sobra** · nivel 15 · Cala en E2 · requiere Q1.
  - [x] Contar los cuencos, seguir las gotas de sopa hasta el bosque y recuperar tres varillas del bastidor de tres M2.
  - [x] Montar el bastidor sobre la mesa. La sombra dibuja un noveno plato. Recibir **700 XP**, el **anillo de junco** y la manivela de T1.
- [x] **Q3 · Lo que se bebe el dique** · nivel 17 · Cala en T1 · requiere Q2.
  - [x] Apartar dos M3. Abrir las compuertas en el orden de los surcos de A2, corto, largo y reparado. Al equivocarse, el chorro vuelve al primer surco y permite repetir.
  - [x] Calmar a Koru y recoger el molde de las nueve pisadas. Recibir **800 XP**, **botas del dique** y paso por E3. Habilitar simultáneamente Q4 y Q5.
- [x] **Q4 · La pasajera del reflejo** · nivel 19 · encargo de Iria en E3.
  - [x] Apartar cuatro M4 de los marcos de T2. Orientar dos espejos hasta que sus reflejos cierren la línea de la borda. Una sombra inmóvil indica el ángulo correcto también con cielo cubierto.
  - [x] Calcar la mano de la novena figura sobre la lámina de agua. Recibir **900 XP**, la **estrofa del vidrio** y un **prisma de ala**.
- [x] **Q5 · El reverso de la vela** · nivel 21 · Nilo en E4.
  - [x] Recuperar tres ovillos de tres M5. Pasar la hebra roja por las plumas de A3 de abajo hacia arriba. Volver al taller por la cortina de agua o los peldaños.
  - [x] Girar el bordado de Sira. Se distingue un remo sostenido desde fuera de la barca. Recibir **1.000 XP**, la **estrofa del hilo** y un **carrete carmesí**.
- [x] **Q6 · El lugar donde calla Úmbar** · nivel 23 · Iria en T3 · requiere ambas estrofas.
  - [x] Seguir dos M6 hasta los surcos y vencerlos. Abrir las tres puertas copiando en el suelo las dos estrofas y dejando libre la última losa. Calmar a Eira.
  - [x] Sentarse en Mind Focus sobre A4. En la pausa se ve a Iria empujar la barca con el agua hasta el cuello. Recibir **1.100 XP**, **guantes de cauce** y el patrón de la **pausa** para T4.
- [x] **Q7 · Los dioses prestaron el cincel** · nivel 25 · Nilo en la entrada de T4 · requiere Q6.
  - [x] Detener a tres M7. Reunir las piezas del mosaico en orden de desgaste. El cincel en manos de los dioses aparece al final.
  - [x] Pisar los ocho pedales con dibujo de cuenco. Dejar quieto el del remo. La urdimbre desciende por la raíz hueca. Recibir **1.300 XP**, la **lanzadera de Cala** y el atajo a la playa.
- [x] **Q8 · La piel de los nombres** · nivel 27 · Iria bajo A1 · requiere Q7.
  - [x] Superar a tres M8 y usar la lanzadera para sacar ocho hebras del extremo inferior del telar. Asociarlas a las ocho huellas bajo el remo. La forma de cada cuenco coincide con una palma.
  - [x] Entregar el tejido a Cala en la salida sur. Iria comprueba que la muesca de A1 le encaja en la cicatriz. Recibir **1.600 XP**, el **amuleto del noveno asiento** y el acceso a la caldera de Baphomet.
- [x] **Q9 · El noveno remo** · nivel 25–35 · Iria en el Oído del Bosque · requiere Q8.
  - [x] Tocar el agua con el remo, liberar a Sárak y derrotar a Baphomet en la caldera. Guardar la victoria antes de volver al puerto.
  - [x] Sentarse con Iria ante el noveno plato en E2. Elegir «Quedarse» o «Repartir el remo» con la consecuencia visible en el diálogo. Recibir **1.200 XP**, la **apariencia de clase de la Última Barca**, el título **Testigo del silencio** y la **carta de la Bahía de Seda**.

### Desvíos opcionales

Los [encargos del diario](../src/forest-stories.js) se pueden alternar con la historia. El mapa sigue el seleccionado. Las cuatro entregas suman 2.200 XP. El [escenario](../src/forest-tale-visual.js) conserva la mesa reparada, los cauces y el cambio de la Barquera. Los premios de la cena incluyen el [acabado índigo por clase y la costura de la vela](../src/forest-rewards.js). Las láminas de objeto, el acabado carmesí y el taller siguen en el apartado 09.

| Paso | Inicio y condición | Resolución | Premio único |
|---|---|---|---|
| S1 · Bajo la mesa | Cala, tras Q2 | Encontrar las cuatro patas reparadas de la mesa y encajar las cuñas en orden de altura. Aparece una marca de Iria niña. | 400 XP y tintura azafrán para el cabo |
| S2 · Una carta que flota | Nilo, tras Q3 | Llevar un pliego seco desde E4 al islote Aguja en velero, a pie por el bajío de marea baja o volando. Secarlo de nuevo en el taller si se moja. | 500 XP y vela de garza para el barco |
| S3 · Agua para un ojo | Iria, tras Q6 | Destapar los tres surcos de A2 y conducir el rebose hasta el ojo seco. Sentarse junto al colmillo para ver la primera lluvia. | 600 XP y dos prismas de ala |
| S4 · Los ocho de guardia | Cala, tras Q8 | Repartir los ocho hilos en E2 siguiendo los dibujos de los cuencos. Oír a la Mesa ensayar el apagado de las lámparas. | 700 XP y animación de saludo con remo |
| H1 · Huellas pequeñas | Palma de A1, tras Q1 | Seguir ocho reflejos hacia el Bajío con la marea baja. Bajo la novena piedra duerme un cangrejo con la insignia de Sira. | Insignia para el velero y página de diario, 0 XP |
| H2 · El ala que falta | Islote del Viento, tras Q5 | Alinear el borde del ala rota de A3 con el hueco de una roca desde la orilla. El ala se completa con la espuma. | Estampa del paisaje y tinte nacarado, 0 XP |

- [x] **S1 · Bajo la mesa.** Registrar cuñas colocadas y el cambio permanente del tablero.
- [x] **S2 · Una carta que flota.** Esperar la bajamar tras Q1 en E1 o en el taller. Llevar el pliego a la Aguja en barco, a pie o en vuelo. El agua daña la tinta y Nilo la recupera.
  - [ ] Comprobar los tres recorridos desde el taller y al recargar.
- [x] **S3 · Agua para un ojo.** Conservar cada canal despejado al salir de la zona.
- [x] **S4 · Los ocho de guardia.** Si se completa después de Q9, escuchar el relato de la noche de la lucha. Sin S4, Cala reparte los hilos durante el inicio de Q9.
- [x] **H1 · Huellas pequeñas.** Con la bajamar, la palma de A1 muestra el [primer reflejo](../src/forest-footprints-visual.js) sin rótulo de misión. Se guardan los ocho reflejos en orden, la apertura de la novena piedra y la recogida de la insignia de Sira. El loto aparece en el mástil y se añade una página al diario. Otorga 0 XP.
- [x] **H2 · El ala que falta.** Tras Q5, la orilla sureste del islote del Viento permite [alinear el ala con el hueco](../src/forest-wind.js) a mano o con ayuda de cámara. La cresta tapa A3, así que el agua muestra su imagen sobre el rumbo de la estatua. La espuma completa las cinco plumas. El diario conserva la estampa descargable y el tinte nacarado de la vela y el gallardete. Otorga 0 XP.
- [x] **Persistencia.** Guardar por personaje la variante del Alba, los objetivos parciales, ambas estrofas independientes, los atajos, las entregas, la victoria y la decisión. Registrar cada entrega junto con su recompensa. Al reconectar entre victoria y final, cargar la cena. En partidas anteriores, iniciar el prólogo del bosque al llegar a E1 con los requisitos de entrada cumplidos. Conservar experiencia y equipo.

<a id="jefes"></a>

## 08 · Bronce en el Alba, los dos guardianes y Baphomet en el bosque

Las nuevas láminas usan el encargo común del apartado 05. Añadir una vista desde la cámara real de combate, una silueta al lado de la iguana y un dibujo del área peligrosa en planta. Las cifras de aviso, recuperación y daño siguen el apartado 06.

### J0 · Bronce, el cangrejo campanero · Isla I · nivel 12 · 25.200 HP

**Propuesta para el nuevo jefe.** Un cangrejo de arrecife ha crecido dentro de la campana de un pecio. Alguien grabó una estrella en el bronce. Cada noche la estrella vibra y la pinza del animal golpea involuntariamente el metal. Úmbar rompió la campana del Mirador para impedir que ambas sonaran juntas.

- [x] **[Referencia de Bronce](03-FICHAS-DEL-BESTIARIO.md#bronce).** Cangrejo de 2,4 m de alto y 4,8 m entre pinzas abiertas, 520 kg. Ocho patas de marcha, tenaza izquierda corta para anclarse y derecha grande, con borde de cobre mellado. Ojos ámbar sobre pedúnculos, cerámica índigo, algas húmedas y una campana naval verdosa sobre el lomo. Dibujar planta, vientre, articulaciones y el arco de la tenaza al golpear. Incluir al chamán para comparar escala.
- [x] **Crear el modelo de Bronce.** El [expediente de Blender](../Fabrica%20de%20modelos/ciclos/bronce.md) incluye nueve acciones, ocho cadenas de patas, la campana con inercia y dos grupos de apoyo. [Encuentro](../src/bronce.js) y [control de los ataques](../src/bronce-combat.js).
- [x] **Patio.** Conservar el Mirador del Alba en X local −33, Z +40. Usar el radio actual de 14 m. El marco y sus postes bloquean al jugador y al jefe. La campana fija permanece en su sitio cuando se desprende la del caparazón. Derrotar a Bronce es el último combate del tutorial. Después, elegir alarma o pétalos en Mind Focus.
- [x] **Pinza de amarre** · 84 F · 0,325 / 0,425 s. Eleva el lado derecho, arrastra las puntas por el suelo y corta 95° a 2,9 m. Salir hacia la pinza pequeña. Tras dos golpes comienza la carrera.
- [x] **Carrera de costado** · 136 F · 0,55 / 0,675 s · CD 4 s. Cruza 9 m a 12 m/s en una franja de 2,4 m. Fija el rumbo al plegar los ojos. Al chocar con un poste se queda de lado durante 2,5 s. El jugador aprende a aprovechar el escenario.
- [x] **Octava campanada** · 152 M · 0,675 / 0,90 s · CD 5 s. Al 50 % de vida intercala un anillo a ras del suelo que se expande hasta 10 m a 12 m/s. El borde de espuma mide 0,7 m. Saltar o entrar en la abertura que deja la grieta del bronce. Un golpe por objetivo.
- [x] **Chorro de sal** · 80 M · 0,45 / 0,45 s · CD 2,5 s. Contra vuelo o distancia superior a 7 m, abre la pinza pequeña y dispara al punto marcado, hasta 16 m a 22 m/s. El poste intercepta la descarga.
- [x] **Victoria.** Al romperse la campana postiza, liberar al animal y dejar en el suelo una placa marcada por una guadaña. La primera derrota otorga 1.800 XP base y la resolución del capítulo otras 500 XP fijas. La placa se registra en el diario aunque el jugador deje el botín en el suelo. Reaparece a los 15 s para repetir el combate sin interrumpir la elección final.

### J1 · Koru, el del dique · nivel 17 · 11.500 HP

- [x] **[Referencia de Koru](03-FICHAS-DEL-BESTIARIO.md#koru).** Búfalo de agua de 2,25 m a la cruz, 4,6 m de largo y 1.180 kg. Frente ancha, pelo corto empapado en mechones, cuernos de esmalte oscuro de 3,9 m entre puntas. Un yugo de madera roja aprieta la nuca. Lleva tres compuertas en miniatura como cencerros, una de bronce. Ojo izquierdo redondo, derecho cubierto de limo. Mostrar la cruz levantando el yugo y el cuello al quedar libre. Primer plano del agua que se acumula en la cara cóncava del cuerno.
- [ ] **Patio de T1.** Dejar dos contrafuertes firmes y un poste de yugo quebradizo en cada lateral. El búfalo protege la salida del agua. Al aproximarse Cala, intenta romper el yugo contra la puerta y rebota. El jugador puede aprovechar esa conducta.
- [x] **Cornada de arrastre** · 84 F · 0,55 / 0,82. Entierra el cuerno en el barro y barre 135° a 3,2 m. El cuello se estira hasta alinear el ojo con la punta. Salir hacia la pata trasera.
- [x] **Abrir el dique** · 145 F · 1,35 / 1,50 · CD 9 s. Rasca dos veces. Carga 15 m a 10 m/s en una franja de 3,4 m. Fija dirección al segundo raspado. Si choca, pierde un cencerro y queda 3 s de costado con el cuello expuesto a un 25 % más de daño.
- [x] **Chorro del cuerno** · 92 M · 0,95 / 1,10 · CD 6 s. Inclina la cabeza y proyecta agua en una línea de 1,4 m de ancho a 14 m/s, hasta 22 m en tres dimensiones. Esquivar de lado o cubrirse con un contrafuerte.
- [ ] **Secuencia.** Dos cornadas → carga → vuelta a la puerta. Por debajo del 55 % de HP añadir un chorro antes de la carga. Contra vuelo sostenido, usar el chorro en cuanto esté disponible. Al perder los tres cencerros o agotar HP se abre el yugo. Ambos métodos conceden la misma victoria una sola vez. Koru se queda dormido bajo el canal.

### J2 · Eira, la de los cauces · nivel 23 · 18.500 HP

- [x] **[Referencia de Eira](03-FICHAS-DEL-BESTIARIO.md#eira).** Cierva viva de 1,95 m a la cruz, 3,65 m hasta las astas y 310 kg. Pelaje de crema a gris lluvia, largas patas oscuras, garganta de pelo rizado y pupila horizontal jade. Seis candiles de semilla cuelgan de las astas huecas como gotas pesadas. Una cinta roja atada al tobillo denuncia una antigua herida. Mostrar salto con patas plegadas, aterrizaje asimétrico, interior de un asta y reflejo invertido. Diferenciarla de A4 por la calidez del pelaje, los candiles y la escala.
- [ ] **Patio de T3.** Tres canales a ras del suelo y dos plataformas secas. Los reflejos señalan la siguiente carrera. Cada salto termina en una zona que se alcanza caminando.
- [x] **Aguja de asta** · 102 F · 0,50 / 0,75. Dos patas se abren y la testuz avanza por un corredor de 4,2 × 1,6 m. Dejar pasar la punta y entrar junto al cuello.
- [x] **Salto del afluente** · 158 F · 1,15 / 1,45 · CD 8 s. Salta hasta 11 m y aterriza en un radio de 3,4 m. El primer casco produce polvo. El segundo activa el impacto. Un reguero de semillas anticipa la dirección.
- [x] **Seis brazos de agua** · 126 M · 1,40 / 1,60 · CD 10 s. Seis radios de 16 × 1,8 m se iluminan de dos en dos y descargan juntos a 11 m/s. Un impacto por blanco. Un corredor despejado apunta al costado de la cierva.
- [x] **Gota al cielo** · 99 M · 0,90 / 0,80 · CD 6 s. Una semilla se eleva, fija la posición del blanco y sale a 15 m/s, radio 0,45 m, recorrido máximo 26 m. Volar perpendicular a la línea de polen.
- [ ] **Secuencia.** Aguja → salto → seis brazos. Gota reemplaza a la aguja si el blanco se aleja más de 8 m. Al 50 % de HP los reflejos de los canales secos imitan el salto con 0,6 s de retraso. Solo la figura con cinta arroja sombra, desplaza agua y hace daño. A cero HP se corta la cinta y Eira guía a Iria hacia el asiento de A4.

### J3 · Baphomet · Isla II · nivel propio 22 · 58.400 HP

**Integrar a Baphomet en el Oído del Bosque.** Bronce ya ocupa el Mirador. El [catálogo de caza](../src/hunt-catalog.js) fija el nivel de J3 en 22. El personaje llega entre los niveles 25 y 35, con una referencia de 30. Conservar la ficha aunque cambie el orden de las misiones. La [ruta de trabajo](05-PROXIMOS-PASOS.md) separa el acceso de desarrollo del encuentro de Q9.

**Avance 6a y 6c–8c.** El [controlador de J3](../src/baphomet.js) utiliza el ejemplar y el reloj de la [población](../src/forest-population.js). La caldera tiene tres lomos de roca y una entrada segura al sur. En desarrollo, elige «Desafiar a Baphomet» desde el selector de personaje. La práctica lee el perfil elegido y descarta su progreso al salir. El paso 8d requiere revisión en partida. En campaña, entregar el tejido a Cala y liberar a Sárak en el pórtico sur habilita a J3 al cruzar al patio.

**Avance 6b · Revisión del código.** Los valores de la [ficha J3](03-FICHAS-DEL-BESTIARIO.md#baphomet) coinciden con los del encuentro. Se mantienen los siguientes vínculos.

- **Identidad.** En el [catálogo](../src/hunt-catalog.js), `J3`, `echo` y `baphomet` remiten a `BAPHOMET`. El controlador registra al rival con la especie `echo`. La conversión de `chapterId` de `echo` a `bronce` en [readStory](../src/island-story.js) solo migra el antiguo capítulo del Alba. J0 conserva su [ficha propia](../src/alba.js) de nivel 12, 25.200 HP y 1.800 XP base.
- **Combate.** [El controlador](../src/baphomet.js) aplica la escala ×2, fija la masa en 390 kg y toma del catálogo 58.400 HP, 115 de daño base, ARM 20 y RES 16. Las duraciones de la [guadaña](../Fabrica%20de%20modelos/modelos/baphomet/ficha.json) divididas por la velocidad ×5 coinciden con los cuatro tiempos de la tabla.
- **Experiencia.** La [vista del objetivo](../src/Garden.jsx) y el [pago al derrotarlo](../src/combat.js) usan [huntReward](../src/island-story.js) con nivel de jefe 22 y 33.600 XP base. La fórmula da 10.500 XP para un personaje de nivel 30 sin entrenamiento. Las 1.200 XP de Q9 corresponden a la entrega de la misión.

- [x] **Encuentro.** Centro local de la caldera en X 0, Z −14, punto mundial aproximado X 690, Z −1754. Mantener la zona de maniobra despejada en el centro. Colocar los tres lomos de roca fuera del barrido normal. Sustituir las referencias al suelo del Alba, el índice de su octava zona de caza y los postes del Mirador por el terreno, límites y colisiones de la caldera. Conservar 10 m de radio de patrulla respecto del origen, incluso en retroceso.
- [x] **Conservar el [modelo](../Fabrica%20de%20modelos/modelos/baphomet/modelo.mjs) y el [combate](../src/baphomet.js).** Escala ×2, masa 390 kg, 115 de daño base, ARM 20, RES 16, 33.600 XP base, velocidad de ataque ×5. Misma guadaña, ojos turquesa, llama, estelas anime, extensión de brazos, apoyo de pezuñas, pasos laterales y cambios de guardia. La reaparición solicitada pasa de 10 a 15 s.
- [ ] **Comparar el contacto.** Respetar el alcance preferido de 6,10 m, el paso de acecho de hasta 2 m y la detección inicial a 13,5 m con persecución hasta 26 m. Conservar la elección de media luna ante distancia o altura, la fijación del rumbo al 48 % de la animación y el registro de blancos por corte. Probar contactos en pendiente, bajo el filo y al esquivar hacia un costado.

| Acción actual | Multiplicador | Daño bruto redondeado | Duración de la animación a ×5 |
|---|---:|---:|---:|
| Siega | 1,00 | 115 F | 0,248 s |
| Retorno | 0,86 | 99 F | 0,190 s |
| Verdugo | 1,55 | 178 F | 0,316 s |
| Media luna | 1,50 | 173 M | 0,420 s |

La secuencia física suma 0,754 s. Los tiempos de la tabla excluyen acercamientos, giros y esperas. Conservar el comportamiento de ralentización y aturdimiento que ya tiene Baphomet. La onda y el filo de una misma media luna comparten los impactos para evitar daño doble.

### Sárak · La cigarra de las ocho voces · Escena anterior al combate

- [x] **Conservar la referencia de Sárak como criatura del relato.** Cigarra de 3,1 m de alto, 5,8 m de largo y 11,6 m de envergadura. Seis patas, cuatro alas de vidrio color vino y placas negras con forma de remo. Ocho celdas reflejan las cocinas de la Mesa. La novena es un hueco. Dibujar la hebra de cobre que une las placas al mango de la guadaña y la posición de las alas al soltarse.
- [x] **El noveno compás.** Iria alza el remo. Cada una de las ocho lámparas se apaga con una vibración del agua. Durante el silencio, el jugador suelta la hebra y Sárak vuela. Señalar la acción con la postura de Iria y una marca visible, también sin sonido. Permitir repetir el gesto sin daño. La escena se guarda una vez. Sárak carece de barra de vida, botín, XP y temporizador de reaparición.
- [x] **Inicio y retorno.** Esperar a que el jugador entre en el patio antes de iniciar la lucha. Si cae, reintentar desde el borde seguro sin repetir la escena. Al vencer, marcar Q9 como ganada antes de la cena. A los 15 s vuelve a aparecer Baphomet en su punto, listo para otro combate. Mantener la salida del patio y la conversación en E2 fuera de su alcance.

<a id="botin"></a>

## 09 · Botín, equipo y motivos visuales

### Recompensas equipables

- [x] Entregar una vez las cuatro piezas de [equipo](../src/equipment.js) en la mochila. Al equiparlas, sus valores reemplazan a los de la pieza retirada.

Las cuatro casillas siguientes corresponden al diseño visual de cada pieza.

- [ ] **Q2 · Anillo de junco** · anillo 1 o 2 · +4 AGI, +2 INT. Tres juncos trenzados en bronce con una gota de resina atrapada en el cierre. Pedir vista exterior, interior y escala en la mano abierta. El anillo de seda del Alba conserva la ventaja de alcance.
- [ ] **Q3 · Botas del dique** · pies · +6 ARM, +2 FUE. Cuero oscuro, suela de caucho tallada como los surcos de A2 y cordón azafrán. Pedir versión para planta humana y para pie digitígrado con dedos libres. Mostrar flexión completa al caer de un salto.
- [ ] **Q6 · Guantes de cauce** · manos · +4 ARM, +4 AGI. Vendas de algodón bajo tres placas de jade de río con bordes pulidos. Dibujar palma, puño, dedos extendidos y versión de garra con nudillos al aire. Mantener visibles el destello y la trayectoria de las uñas.
- [ ] **Q8 · Amuleto del noveno asiento** · cuello · +6 FUE, +4 INT, +14 RES. Semilla calada, ocho cuentas oscuras y una abertura central. Dibujar colgando y apoyado en el pecho. Frente al amuleto del Alba, se ganan 20 HP y 6 RES a cambio de su multiplicador de daño de 1,10.

### Materiales y taller

Cada victoria normal deja una unidad garantizada del material de su grupo. Los ingredientes de misión se reservan en el diario. La fabricación del taller usa existencias aparte. Saquear todas las presas de las misiones aporta las unidades de la tabla. Cada baja adicional permite recuperar ingredientes perdidos o fabricar más adelante.

| Material | Procedencia | Unidades por objetivos de historia | Uso visual |
|---|---|---:|---|
| Resina de candil | M1 y M3 | 6 | Costuras de luz cálida y suela |
| Fibra de ribera | M2 y M5 | 6 | Trenza, borlas y amarres |
| Prisma de ala | M4, M6 y entrega de Q4 | 7 | Reflejo de vidrio sobre jade |
| Ámbar de muda | M7 y M8 | 6 | Inserciones rígidas, contorno de tinta |
| Carrete carmesí | Entrega de Q5 | 1 | Hilo rojo visible en el arma o los brazales |

- [ ] **Mejora del taller de Nilo.** Tras Q6, gastar 3 resinas, 3 fibras y 2 prismas en recoser las botas. Añadir +2 RES a esa pieza una vez. Mostrar una hebra blanca atravesando la suela.
- [ ] **Acabado de la Última Barca.** Tras Q9, gastar 2 fibras, 3 prismas, 4 ámbares y el carrete en una variante carmesí de la apariencia ganada. Permitir alternar entre ambos colores sin nuevo coste. El acabado base siempre se obtiene en Q9.
- [ ] **Repeticiones.** En el primer eco de Koru y Eira otorgar respectivamente el motivo de yugo y el de seis gotas para la vela. Tras liberar a Sárak, entregar el motivo de ventana. Para las repeticiones de Bronce, Koru y Eira probar un 20 % de la XP base antes del ajuste de caza. Baphomet conserva sus 33.600 XP base por victoria con el ajuste habitual de nivel y entrenamiento. Ninguna repetición vuelve a pagar la entrega de la misión.

### Solicitudes por clase para Q9

> Pedir una lámina anime de objeto por clase. Vistas frontal, lateral y de canto, detalle de agarre, uso en reposo y al final del golpe. Mostrar las variantes índigo y carmesí bajo la misma luz. Tomar la mano del modelo jugable como medida. Conservar el pivote, longitud, alcance y puntos de contacto del objeto original.

- [ ] **Cazadora · Arco de la orilla.** Palas de bambú lacado que evocan una barca reflejada. Ocho incrustaciones de vidrio y empuñadura de junco. Mostrar la cuerda a máxima apertura sin tocar las borlas.
- [ ] **Nigromante · Varita de los ausentes.** Madera flotante con una semilla hueca suspendida entre dos astillas. Dos hilos de luz verde rodean el vacío sin cerrar el círculo. Dibujar el origen del proyectil.
- [ ] **Orco chamán · Bastón de los tres cauces.** Remate de cobre con tres canales, mango de madera oscura y una cuenta que vibra al contacto. Conservar el bastón de jade como objeto equipado para la posesión. Mostrar el barrido a dos manos.
- [ ] **Guerrero dragón iguana · Brazales de palada.** Escamas lacadas sobre el antebrazo y regueros de luz entre placas. Terminar antes de la muñeca. Mostrar puño de boxeo, palma abierta y garra en extensión. Aplicar la apariencia sobre las vendas sin ocupar las ranuras de arma.

<a id="balance"></a>

## 10 · Progresión, balance y plan de validación

<a id="velero"></a>

### Nivel del velero y economía de carga

La [lógica de energía actual](../src/lotus-energy.js) calcula el nivel con la energía entregada. El cambio pedido usa la **carga acumulada que entra al velero desde fuentes**. Separar tres valores por partida.

| Contador | Sube cuando… | Baja cuando… |
|---|---|---|
| Reserva de cubierta | Una fuente transfiere energía al depósito. | Se navega consumiendo energía o se entrega luz a un Gran Loto. |
| Carga acumulada del velero | Entra energía real desde una fuente. Cada unidad cuenta una vez. | Nunca. Determina el nivel permanente del velero. |
| Luz de cada Gran Loto | El velero entrega parte de su reserva a esa flor. | Nunca. Al completar su capacidad revela la zona y activa el checkpoint. |

**Curva de prueba.** Conservar los ocho umbrales y capacidades actuales. Proponer un consumo por segundo cada vez menor, medido durante navegación sin enlace. Ajustar la autonomía de cada nivel como capacidad dividida por consumo. Con las autonomías actuales, el consumo vuelve a subir en los últimos niveles.

| Nivel del velero | Carga acumulada mínima | Capacidad | Consumo propuesto por segundo |
|---:|---:|---:|---:|
| 1 | 0 | 100 | 2,50 |
| 2 | 100 | 140 | 1,55 |
| 3 | 250 | 190 | 1,35 |
| 4 | 500 | 250 | 1,25 |
| 5 | 900 | 330 | 1,20 |
| 6 | 1.600 | 430 | 1,15 |
| 7 | 2.600 | 560 | 1,10 |
| 8 | 4.200 | 720 | 1,05 |

- [x] **Comprobar el primer nivel ganado.** Al absorber 100 unidades desde cero, pasar al nivel 2 con 100/140 de reserva. Llenar el espacio nuevo requiere recibir más energía. Si se entregan 60 en ese instante, quedan 40/140, el avance permanece en 100 y el Gran Loto marca 60/160. Una fuente junto a un depósito lleno deja de aportar progreso.
- [ ] **Comprobar la velocidad.** Conservar la [relación con la fracción de carga](../src/boat-motion.js). A igual nivel y mando, el velero vacío navega a velocidad base, con media reserva a 1,5 veces y lleno al doble. Mostrar la diferencia en la estela y los filamentos de cubierta. Verificar que siempre se pueda volver a una fuente sin depender del orbe.
- [x] **Separar progresiones.** Las lecciones del muelle y los viajes no alteran la XP de combate. El nivel del personaje, el nivel del velero y el número de zonas iluminadas se guardan por separado.

### Orden de implementación futura y compatibilidad

- [x] **1 · Inicio y campaña.** Revisar [tutorial](../src/tutorial.js), [escena](../src/Garden.jsx) y [contenido del mapa](../src/world-content.js). Separar la disponibilidad física del Alba, la resolución de la campana, el acceso al velero y el encendido del Gran Loto. Retirar las condiciones que exigen avanzar por el antiguo tutorial marítimo o cerrar un aviso para librar combates, registrar objetivos o resolver capítulos.
- [x] **2 · Guardado por personaje.** Versionar las etapas de tierra y navegación con identificadores estables. En partidas anteriores conservar capítulo, equipo, experiencia, velero ya obtenido, energía, mapa y checkpoints. Si falta el historial de carga recibida, usar una sola vez la energía entregada más la reserva actual como mínimo conocido, respetando como piso el umbral del nivel que ya tenía. Conservar los hitos marítimos existentes sin dar por terminada la historia del Alba. Si el primer Gran Loto ya estaba encendido, revelar también el bosque al cargar.
- [x] **3 · Navegación y mapa.** Integrar carga acumulada, consumo, tutorial del orbe, revelado de [lugares y checkpoints](../src/world-progress.js) y ruta a E1. Comprobar 159/160 frente a 160/160, guardar y recargar, encender otra zona y viajar en ambos sentidos. Verificar que cada activación revela solo su zona y conserva las reveladas antes.
- [x] **4 · Presentación.** Validar las tres variantes de loto, el panel unificado y las ayudas. Ocultar y cerrar pistas durante el primer combate, la decisión final y el salto etéreo. Reanudar cada paso sin perder la misión ni conceder premios dos veces.
- [x] **5 · Recorrido completo.** Con cada clase, empezar en tierra, terminar el Alba, tomar el timón, encender la zona I y amarrar en el bosque. Probar también con una partida antigua y con otra que haya llegado por exploración antes de recibir la ruta. Conservar descubrimientos tempranos y permitir iniciar Q1 al cumplir los requisitos.

La [lista de pasos 6–19](05-PROXIMOS-PASOS.md#orden-de-trabajo) continúa este registro. Marcar cada tarea en esa lista y actualizar los hitos de este documento al completar su alcance.

<a id="progresion"></a>

### Nivel de llegada a cada jefe y peso del farmeo

**El nivel se mide antes del combate.** Los rangos son objetivos de diseño. Se puede intentar antes, volver a entrenar tras una derrota o llegar por encima. Conservar el umbral de [experiencia del personaje](../src/alba.js), `100 × (nivel − 1)²`. Los premios del jefe y la entrega posterior quedan fuera de su nivel de llegada.

| Antes de luchar contra | Nivel del jugador | XP acumulada dentro de la banda | Referencia | Nivel del enemigo |
|---|---:|---:|---:|---:|
| Bronce · Isla I | 10–15 | 8.100–22.499 | 12.100 XP · nivel 12 | 12 propuesto |
| Baphomet · Isla II | 25–35 | 57.600–122.499 | 84.100 XP · nivel 30 | 22 actual |

- [x] **Dar valor a la caza libre.** Reemplazar la fórmula de recompensa que rellena tres niveles por capítulo del Alba por las entregas fijas de las tablas. Separar en el diario las bajas exigidas por la historia, el nivel recomendado del siguiente tramo y los lugares donde entrenar. Al completar la cuota, las bajas adicionales siguen otorgando XP, práctica y botín. Permitir elegir la especie y combinar caza con secundarias.
- [x] **Aplicar la diferencia de nivel a cada baja.** Usar [huntXp](../src/island-story.js) con el nivel del personaje antes de cobrar. Calcular `desfase = máx(0, nivelEnemigo − nivelPersonaje − 2, nivelPersonaje − nivelEnemigo − 4)`. Redondear `XP base × (1 + bono/100) / (1 + 0,55 × desfase)` con mínimo 1. Registrar las dos islas en el catálogo. Los premios de entrega se pagan una sola vez y quedan fuera del multiplicador de caza.
- [x] **Separar acceso y recomendación.** Evitar exigir una cantidad extra de bajas para abrir la arena. Si el jugador va retrasado, indicar su distancia al nivel sugerido y destacar presas de su nivel. Tras una subida, actualizar la recomendación. Las cantidades de farmeo siguientes son ejemplos de cálculo.

#### Isla I · Del primer slime al Mirador

Usar estas cifras para las siete especies de la [campaña del Alba](../src/alba.js). Mantener sus ataques y siluetas. Ajustar los niveles, la vida y el daño base a la nueva duración del tutorial. Todas reaparecen a los 15 s.

| Presa | Nivel | HP | Daño base | ARM / RES | XP por baja | Bajas de historia | XP de entrega | Bajas extra de ejemplo | XP acumulada | Nivel al salir |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Slime rubí | 1 | 82 | 9 | 2 / 0 | 24 | 10 | 120 | 0 | 360 | 2 |
| Lobo de sombras | 3 | 245 | 16 | 4 / 1 | 65 | 5 | 220 | 2 | 1.035 | 4 |
| Gólem de madera | 4 | 420 | 22 | 7 / 3 | 120 | 4 | 300 | 4 | 2.295 | 5 |
| Dragón de arenisca | 5 | 880 | 34 | 9 / 4 | 280 | 2 | 350 | 4 | 4.325 | 7 |
| Slime de jade | 7 | 340 | 20 | 4 / 7 | 50 | 12 | 400 | 6 | 5.625 | 8 |
| Gólem de obsidiana | 8 | 970 | 34 | 11 / 6 | 155 | 6 | 475 | 7 | 8.115 | 10 |
| Dragón lunar | 10 | 1.650 | 46 | 12 / 9 | 315 | 4 | 520 | 7 | 12.100 | 12 |

**Antes de Bronce.** Las siete entregas suman 2.385 XP. Las 43 bajas de historia aportan 4.395 XP. Juntas dejan 6.780 XP, nivel 9. Las 30 bajas adicionales de ejemplo añaden 5.320 XP, un 44 % del total. En la ruta de referencia, Bronce entrega 1.800 XP y cerrar la campana añade 500. Se zarpa con **14.400 XP, nivel 13**. Sustituir el antiguo premio de 8.700 XP del Mirador.

#### Isla II · Del muelle a la guadaña

En la ruta de referencia se parte de 14.400 XP. La columna de combate incluye solo los objetivos de historia. La XP de Koru y Eira se concede también al resolver su mecánica de rendición.

| Paso | Objetivos | XP de combate | XP de entrega | Caza adicional | XP de caza adicional | XP acumulada | Nivel al salir |
|---|---|---:|---:|---|---:|---:|---:|
| Q1 | 4 M1 | 1.360 | 500 | 8 M1 | 2.720 | 18.980 | 14 |
| Q2 | 3 M2 | 1.230 | 700 | 8 M2 | 3.280 | 24.190 | 16 |
| Q3 | 2 M3 y Koru | 3.000 | 800 | 9 M3 | 5.400 | 33.390 | 19 |
| Q4 | 4 M4 | 1.920 | 900 | 8 M4 | 3.840 | 40.050 | 21 |
| Q5 | 3 M5 | 2.070 | 1.000 | 8 M5 | 5.520 | 48.640 | 23 |
| Q6 | 2 M6 y Eira | 3.880 | 1.100 | 7 M6 | 5.180 | 58.800 | 25 |
| Q7 | 3 M7 | 2.760 | 1.300 | 7 M7 | 6.440 | 69.300 | 27 |
| Q8 | 3 M8 | 3.300 | 1.600 | 9 M8 | 9.900 | 84.100 | 30 |

**Antes de Baphomet.** De las 69.700 XP ganadas en el bosque, las ocho entregas aportan 7.900, los 26 encuentros de historia aportan 19.520 y las 64 bajas adicionales aportan 42.280, cerca del 61 %. Hacer Q5 primero da 41.980 XP tras esa entrega y las mismas 48.640 al completar ambas. Las secundarias S1–S4 aportan hasta 2.200 XP fijas adicionales. El viaje y el prólogo de Sárak no dan XP de combate.

**Después de Baphomet.** La ficha mantiene 33.600 XP base. Un personaje de nivel 30 sin entrenamiento gana 10.500 XP de caza por el desfase de cuatro niveles que queda después del margen de tolerancia. Q9 suma 1.200 XP de entrega. El resultado es **95.800 XP, nivel 31**. Mostrar en el panel la ganancia efectiva y el motivo de la reducción.

#### Comprobaciones de la curva

Simulación aritmética con las fórmulas del proyecto, sin modificar partidas. Se cobra la XP tras cada victoria. En cada tramo se cuentan primero las presas normales, luego el guardián si lo hay y por último la entrega. Las rutas excluyen secundarias y repeticiones de jefes.

| Ruta | Bajas extra Alba / bosque | Antes de Bronce | Antes de Baphomet con Q4 primero | Antes de Baphomet con Q5 primero |
|---|---:|---:|---:|---:|
| Solo objetivos, sin entrenamiento | 0 / 0 | 6.780 · nv. 9 | 21.268 · nv. 15 | 21.294 · nv. 15 |
| Poca caza | 9 / 45 | 8.285 · nv. 10 | 61.951 · nv. 25 | 58.070 · nv. 25 |
| Referencia | 30 / 64 | 12.100 · nv. 12 | 84.100 · nv. 30 | 84.100 · nv. 30 |
| Referencia con bono constante de +10 % | 30 / 64 | 13.083 · nv. 12 | 91.443 · nv. 31 | 91.443 · nv. 31 |
| Caza intensiva | 70 / 131 | 20.090 · nv. 15 | 120.038 · nv. 35 | 119.898 · nv. 35 |

Para reproducir la ruta corta, repartir las bajas adicionales por especie en el orden de las tablas, `0/1/1/1/2/2/2` y `7/8/10/5/2/4/5/4`. Para la intensiva usar `0/5/8/10/12/15/20` y `8/8/8/10/12/18/25/42`. El +10 % constante es una prueba de límite. La práctica real aumenta por tramos.

- [ ] **Revisar dos riesgos en juego.** Una ruta sin caza se aleja mucho del nivel recomendado porque también pierde XP ante enemigos demasiado avanzados. Mostrar pronto dónde recuperarse, antes de Q3 y Q6. A nivel 25, Baphomet concede las 33.600 XP completas sin bono y puede hacer saltar varios niveles. Medir el efecto de repetirlo cada 15 s antes de ajustar la economía posterior. Preservar su ficha en esta revisión.

<a id="habilidades"></a>

### Atributos, habilidades, daño y espiritualidad

La primera iteración conserva la subida de [atributos](../src/combat.js) de +2 FUE, +3 AGI y +2 INT por nivel, más 5 puntos libres. Mantener 1 punto de habilidad al inicio, 1 por subida y 2 adicionales en los múltiplos de cinco. Separar los rangos gratuitos de los puntos que se pueden gastar.

| Nivel del jugador | Puntos libres acumulados | Puntos de habilidad generados | HP de control | Maná de control | ARM de control |
|---|---:|---:|---:|---:|---:|
| 10 | 45 | 14 | 550 | 349 | 14 |
| 12 | 55 | 16 | 650 | 413 | 16 |
| 15 | 70 | 21 | 800 | 509 | 20 |
| 25 | 120 | 35 | 1.300 | 829 | 33 |
| 30 | 145 | 42 | 1.550 | 989 | 39 |
| 35 | 170 | 49 | 1.800 | 1.149 | 45 |

El personaje de control reparte 2/2/1 en FUE/AGI/INT cada nivel y no equipa bonificaciones. Vida máxima = `60 + 5 × FUE + 30 × (nivel − 1)`. Maná = `25 + 4 × INT + 20 × (nivel − 1)`. ARM base = parte entera de `AGI / 4`. Mantener las fórmulas al redistribuir puntos en partidas antiguas.

**Pruebas de ajuste propuestas.** Aislar una variable por prueba y conservar la ficha de Baphomet como referencia común. Los siguientes valores de habilidades requieren validación en juego.

- [ ] **Spirit y destrezas.** Conservar la [bonificación de caza](../src/proficiencies.js) de +0,5 % por rango de Spirit y por rango de la destreza ofensiva usada, con límite de +5 % de cada una. Probar un coste acumulado de Spirit de `12R² + 13R` frente al actual de `15R² + 10R`. El primer rango sigue costando 25 puntos, el segundo se alcanza a 74 y el quinto a 365. Objetivo orientativo de rango 1–2 ante Bronce y 4–6 ante Baphomet. Conservar puntos previos, rendimientos decrecientes del aura y las rachas de Mind Focus del apartado 03. Meditar debe ayudar sin sustituir la caza.
- [ ] **Cazadora.** Probar Disparo doble desde 14 % con +2 puntos porcentuales por rango posterior, 52 % al rango 20. Mantener las tres flechas de Triple Shot cada 10 s. Medir daño de la cazadora y del lobo por separado, sobre todo desde nivel 6. Comprobar que antes de nivel 15 puede superar a Bronce sin la pasiva Focus.
- [ ] **Nigromante.** Probar el límite de vida de cada [esqueleto](../src/necromancy.js) como el menor de 150 % de la vida de origen, 2.250 HP y 150 % de la vida máxima del invocador. Con 650 HP, el límite temporal es 975. Probar compañías de 0, 4 y 12, con y sin Pacto de hueso. Mantener el rendimiento decreciente por tamaño. Excluir jefes, ecos y máscaras vacías. Registrar restos en el piso correcto de la cueva.
- [ ] **Orco chamán.** Probar en [Posesión](../src/shaman.js) un componente físico de `26 + 8 × (rango − 1)`, de 26 a 98, en lugar del intervalo actual de 32 a 113. Mantener el componente mágico. Comparar con Fusión por separado y revisar el contacto del bastón en la cara interna de la guadaña. Verificar la transición de nivel 10 contra Bronce.
- [ ] **Dragón iguana.** Probar [Stomp](../src/dragon.js) con `30 + 11 × rango + INT` y Aliento de tormenta con `85 + 27 × rango + 3,5 × INT` repartido entre cuatro pulsos. Al nivel 30 con 96 INT, Stomp al 20 pasaría de 392 a 346 F y Aliento al 10 de 784 a 691 M en total por blanco alcanzado cuatro veces. Conservar radio de 7 m, ralentización, recarga de 7 s y duración de 600 s de Cuerpo de tormenta. Comprobar el efecto del aturdimiento de las garras en la duración real de ambos duelos.
- [ ] **Defensa.** Con defensa positiva aplicar `100 / (100 + defensa)` al daño correspondiente. El aura defensiva usa su propio factor. Sin aura, la pinza de 84 F quita unos 72 HP al nivel 12 con 16 ARM. Si conectan los tres cortes físicos de Baphomet, quitan unos 282 HP al nivel 30 con 39 ARM. La media luna añade 173 HP con RES cero. Probar también las configuraciones de poca FUE y la mitigación del equipo de Q8.

### Tiempo de combate de referencia

Segundos teóricos contra un blanco quieto con los ataques básicos actuales. Se usaron las estadísticas de cada clase, el promedio de 200 tiradas equidistantes de crítico y el intervalo de ataque. Se incluyeron el bastón inicial del chamán y los cinco golpes de la [secuencia de garras](../Fabrica%20de%20modelos/modelos/iguana-dragon/combo.mjs) con su rayo inicial. Reparto 2/2/1 salvo 2/0/3 para el nigromante. Sin compañeros, habilidades activas, práctica ni puntos de habilidad gastados. Los tiempos reales incluyen movimiento, esquivas y ventanas de ataque.

| Enemigo | Nivel del jugador | Cazadora | Nigromante | Chamán | Iguana |
|---|---:|---:|---:|---:|---:|
| Bronce | 10 | 176,1 | 205,2 | 144,3 | 105,0 |
| Bronce | 12 | 144,6 | 168,0 | 119,1 | 87,0 |
| Bronce | 15 | 112,8 | 130,8 | 93,3 | 68,1 |
| Koru | 17 | 46,8 | 54,0 | 38,8 | 28,3 |
| Eira | 23 | 53,8 | 61,7 | 44,8 | 32,9 |
| Baphomet | 25 | 157,0 | 179,4 | 131,0 | 95,9 |
| Baphomet | 30 | 127,5 | 144,7 | 106,6 | 78,1 |
| Baphomet | 35 | 106,9 | 120,5 | 89,6 | 65,7 |

Las estimaciones de Bronce se han multiplicado por tres en proporción a sus 25.200 HP. La meta inicial de 25–60 s queda pendiente de revisión con la nueva cadencia y el daño duplicado.

- [ ] **Validación jugable.** Medir cinco intentos por clase en los extremos y en el centro de cada banda. Buscar inicialmente medianas de 25–60 s ante Bronce al nivel 12 y 75–150 s ante Baphomet al nivel 30. Registrar tiempo de farmeo por nivel, XP por minuto, muertes, tiempo en alcance, ataques fallidos y daño por fuente. Revisar si las reapariciones cada 15 s permiten recuperar el botín antes de la siguiente pelea.
- [ ] **Orden de ajuste.** Corregir impactos y apoyos antes de tocar el daño. Si una clase queda rezagada, revisar su acceso a habilidades, alcance y escalado. Si todas llegan antes o después de lo previsto, ajustar primero la XP de presas cercanas al tramo en pasos de 5 % y repetir las rutas. Mantener fijos el nivel, daño, HP y ritmo de Baphomet.
- [ ] **Compatibilidad.** Conservar XP ya ganada, habilidades, Spirit, equipo, elección de la campana y acceso al velero. Si el Alba ya se completó, permitir repetir a Bronce sin volver a cobrar el cierre. El antiguo registro de Baphomet en el Alba no completa Q9. Separar contadores, premios y reapariciones por isla, especie e instancia.
- [ ] **Aceptación.** Recorrer ambos órdenes de Q4/Q5 y ambos finales con las cuatro clases. Probar impactos a 20, 30 y 60 fps. Verificar el farmeo por rutas alternativas y la recuperación de cuerpos tras guardar. Ningún tramo exige comprar equipo, volar o acertar una meditación perfecta.

> **Último plano si Iria se queda.** A la mañana siguiente, Iria tiene un hilo nuevo en la muñeca. Ve al jugador, recoge el cabo y sonríe.  
> —¿Cómo nos conocimos?  
> —Me dijiste que esperara a que abriera la mano.
>
> **Último plano si se reparte el remo.** Iria ocupa el asiento del pasajero por primera vez. Apoya las manos en las rodillas. Mientras se aleja el puerto, sus dedos siguen remando.

<a id="impacto-y-ritmo"></a>

## 11 · Impacto físico y ritmo de combate

### Ciclo por modelo · [Tareas, cola y auditorías](04-CICLO-DE-IDENTIDAD-Y-COMBATE.md)

- [x] Organizar el trabajo en ocho fases por modelo con un registro reanudable y dos auditorías independientes.
- [x] Registrar las [dimensiones y zonas de contacto](04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#escala) disponibles para cada especie, separando tamaños medidos y tamaños de diseño.
- [ ] Completar el piloto de la [iguana dragón](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md) empezando por Stomp y el combo de cinco golpes.
- [ ] Implementar el [acceso al pecho de Baphomet](../Fabrica%20de%20modelos/ciclos/baphomet.md) en las cuatro clases y sus aliados. Coordinar aproximación, altura de entrada, contacto, daño y respuesta. El Mirador usa el rig propio de Bronce desde la integración de J0.
- [ ] Recorrer los grupos restantes y aplicar el mismo ciclo a cada alta futura. Cerrar por separado el realismo físico y el impacto visual de todas las acciones de cada versión.

### Avance del piloto

Los cuatro personajes jugables actuales sirven de ejemplo. La iguana dragón concentra el estudio del [estándar gráfico](04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#qué-define-el-piloto-del-estándar-gráfico) que guiará a los futuros personajes de la historia.

El [estudio de apoyos](../Fabrica%20de%20modelos/ciclos/apoyos-piloto.md) registra las posturas de autoría. Están implementados los impulsos de los cinco golpes, el corte de la onda de Stomp en discontinuidades y el [acceso al torso](../src/torso-contact.js) de J3 mediante aproximación aérea, proyectiles y saltos de aliados. Quedan abiertas la comprobación del alcance en cada postura, las auditorías por variante y la revisión en partida.

### Ataques de los modelos existentes · 21 de diciembre de 2026

Primera vuelta de 11.3 y 11.4. Se ajustaron Languetazo, Aliento y Cuerpo de tormenta, cinco golpes del bastón, el arco y el orbe, las cuatro salidas de la varita, el wargo y los tres cortes de espada. Los siete enemigos del Alba tienen ajustes de ataque y recuperación por especie. J3 conserva su propio controlador y el Mirador sigue usando a Bronce.

Los [registros por modelo](04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#grupos-de-trabajo-y-seguimiento) y el [estudio de las acciones](../Fabrica%20de%20modelos/referencias/ataques-etapa-11.md) separan las curvas originales, los cambios y las comprobaciones abiertas. Quedan la [revisión en partida](PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes), los enlaces de ataque y los gestos que cada registro indica pendientes. La presencia de J3 en el bosque depende de su propio encuentro.

### Giros, saltos y transiciones acrobáticas · 21 de diciembre de 2026

Segunda vuelta de 11.4. La iguana, el chamán, la cazadora y la nigromante comparten las [fases de movimiento](../Fabrica%20de%20modelos/lib/acrobacia.mjs). Cada cuerpo tiene su propia apertura de hombros, rodilla adelantada y contrapeso. En partida manda el desplazamiento del controlador. Si el terreno sube, el mortal puede abrirse antes sin cambiar la distancia recorrida ni el tiempo de control. En el visor se puede recorrer el giro, el salto, la recepción y la vuelta completa por separado.

El wargo recoge las patas por pares, frena con el pecho y vuelve al galope. Un salto pedido durante un ataque espera a que termine el golpe. Los guerreros esqueléticos giran la pelvis y recogen las piernas al atacar un torso alto. Los tres cortes conservan el contacto en la fase 0,56. En la mesa, **salto con espada** usa el ascenso como ejemplo.

Quedan la [revisión en partida](PRUEBAS-ALBA-BOSQUE.md#11--giros-saltos-y-transiciones-acrobáticas), las dos auditorías y el trabajo por especie del resto de 11.4.

### Contacto de la iguana y recuperación · 25 de diciembre de 2026

Avance parcial de 11.3 y 11.4. En la [quinta vuelta de la iguana](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md#ajustes-del-piloto) el zarpazo y el revés empujan hacia lados opuestos. Cada golpe tiene su propio frenado y pausa de contacto. La pelvis sigue a los blancos bajos, la cola compensa el giro y la guardia enlaza desde la postura anterior. La onda de Stomp nace en la planta derecha tras resolver el apoyo.

El [registro de empuje y recuperación](../Fabrica%20de%20modelos/referencias/ataques-etapa-11.md#empuje-y-recuperación--25-de-diciembre-de-2026) recoge los valores de los enemigos actuales y la respuesta de las cuatro clases y sus aliados. Quedan pendientes las [mediciones a 20, 30 y 60 fps](PRUEBAS-ALBA-BOSQUE.md#8--empuje-y-recuperación-en-combate), las auditorías por acción y los encuentros del bosque que aún faltan por integrar.

### Reacciones de las cuatro clases y sus aliados · 25 de diciembre de 2026

En 11.3 y 11.4 el chamán, la iguana dragón, la cazadora, la nigromante, el wargo y cada guerrero esquelético ya tienen [tiempos de frenado, flexión y recuperación propios](../Fabrica%20de%20modelos/referencias/ataques-etapa-11.md#respuesta-de-las-clases-y-los-aliados). En el visor de la Fábrica la acción **reacción al golpe** permite comparar cinco direcciones de impacto. Los esqueletos también orientan la espada hacia el objetivo con el eje frontal del modelo.

Siguen abiertas la [revisión de apoyos y armas](PRUEBAS-ALBA-BOSQUE.md#8--empuje-y-recuperación-en-combate), la comparación de golpes consecutivos y la coreografía individual de los enemigos pendientes.

### Contacto y salida de los ataques · 26 de diciembre de 2026

Avance de 11.3 y 11.4 en las cuatro clases, el wargo y los guerreros esqueléticos. El bastón y las garras comparan el recorrido del arma y del blanco durante la misma fracción de cada cuadro. Si el rival cae o queda oculto, las flechas y ánimas ya lanzadas terminan el vuelo sin otro impacto. El wargo recoge la extensión de su propio ataque y los esqueletos completan la guardia antes de perseguir.

La flexión por impacto entra y sale en 100 ms al aterrizar o despegar. La reacción se atenúa mientras se recoge el mortal. Quedan pendientes las [mediciones en partida](PRUEBAS-ALBA-BOSQUE.md#8--empuje-y-recuperación-en-combate) y las auditorías por modelo.

### Grupo A · Contacto en movimiento y recepción · 26 de diciembre de 2026

Estas casillas registran cambios concretos de 11.3 y 11.4. Las comprobaciones de juego de 11.5 se registran aparte.

- [x] Estudiar el cruce de uñas y bastón, la apertura de la cola, los apoyos y el giro de J3 en las [curvas originales de Blender](../Fabrica%20de%20modelos/ciclos/apoyos-piloto.md#grupo-a--26-de-diciembre-de-2026).
- [x] A1 · Sincronizar la [pausa de las garras](../src/dragon-combat.js) con la primera uña que toca, incluido el bloqueo.
- [x] A1 · Escalonar la [apertura de la cola](../Fabrica%20de%20modelos/modelos/iguana-dragon/cola.mjs) y preparar su contacto con el terreno antes de aterrizar.
- [x] A2 · Distinguir el pecho de la [cobertura móvil de Baphomet](../Fabrica%20de%20modelos/ciclos/baphomet.md#primeras-superficies-en-blender--escala-doble) desde ambos flancos y al girar.
- [x] A3 · Corregir la [entrada del bastón](../src/shaman-melee.js) en un giro y la [salida tras un bloqueo](../Fabrica%20de%20modelos/modelos/orco-chaman/baston.mjs).
- [x] A3 · Mostrar el barrido libre, el contacto limpio y el bloqueo en el [visor del chamán](../Fabrica%20de%20modelos/visor.html).
- [x] A1 y A3 · Coordinar el [primer apoyo](../src/physics/shaman-feet.js) de las dos clases con la compresión de las piernas y la vuelta a la marcha.
- [x] A1 · Vincular el [destello a la primera uña](../Fabrica%20de%20modelos/modelos/iguana-dragon/electricidad.mjs) y separar el efecto de bloqueo del acierto.
- [x] A1 · Documentar la postura, los apoyos y el alcance de cada gesto de la iguana en el [estudio del piloto](../Fabrica%20de%20modelos/ciclos/apoyos-piloto.md#iguana--estudio-de-los-veinte-gestos). La [lámina de gestos](../Fabrica%20de%20modelos/ciclos/iguana-dragon-gestos.svg) se abre desde el visor.
- [ ] 11.5 · Medir en partida y registrar los veredictos de física y lectura visual por acción.

### 11.4 · Enlaces del aterrizaje de la iguana

- [x] Recuperar el [braceo de carrera](../src/dragon-character.js) entre 40 y 180 ms después del primer apoyo sin reiniciar el paso.
- [x] Sostener la [guardia](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs) durante la compresión, con la izquierda adelantada y la derecha protegiendo la cara.
- [x] Compartir la [flexión de las piernas](../Fabrica%20de%20modelos/modelos/iguana-dragon/movimiento.mjs) entre el aterrizaje y la carga de Stomp. Conservar el impacto al 61 %.

### 11.4 · Salida de Stomp de la iguana

- [x] Recuperar la [guardia](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs) al recoger el pie derecho. Subir la izquierda antes que la derecha y conservar la salida relajada fuera de combate.
- [x] Enlazar Stomp con el [primer zarpazo](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs). Iniciar el giro desde el apoyo y la cadera antes de cargar el hombro derecho.

### 11.4 · Recuperación de la tijera de la iguana

- [x] Distinguir la [tijera fallida](../src/dragon-combat.js) de un impacto o bloqueo. Dejar que el torso y las garras sigan el corte sin añadir una pausa de contacto.
- [x] Recuperar la [guardia](../Fabrica%20de%20modelos/modelos/iguana-dragon/combo.mjs) tras el fallo. Separar las garras a distinta altura, con la izquierda delante y la derecha junto al mentón.
- [x] Coordinar los [apoyos](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs), las alas y la [cola](../Fabrica%20de%20modelos/modelos/iguana-dragon/cola.mjs) durante los dos pasos de vuelta.
- [x] Revisar en partida la continuidad visual de los cinco golpes y el regreso a la guardia tras acertar, fallar y golpear una cobertura.

### 11.4 · Recuperación del languetazo de la iguana

- [x] Dirigir la [curva de retracción](../Fabrica%20de%20modelos/modelos/iguana-dragon/movimiento.mjs) desde la punta hacia la boca. Conservar el contacto al 43 % y soltar el blanco al 52 %.
- [x] Escalonar el [frenado de la pelvis, el cuello y la gola](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs) con los pies apoyados en tierra.
- [x] Enlazar el cierre de la boca con la [guardia de combate](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs). Conservar la salida relajada y ofrecer ambas en el visor.
- [x] Revisar de perfil y a tres cuartos la retracción hacia la boca, la posición de las manos y el apoyo al volver a guardia. Repetir con el blanco en movimiento y al perderlo.

### 11.4 · Salida del aliento eléctrico de la iguana

- [x] Sostener la [apertura de las alas](../Fabrica%20de%20modelos/modelos/iguana-dragon/movimiento.mjs) mientras se recoge el cuello tras el cuarto pulso. Conservar las cuatro descargas.
- [x] Recuperar la [guardia](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs) sin tapar el rayo. Adelantar la izquierda antes de cerrar la derecha y mantener la salida relajada fuera de combate.
- [x] Devolver el [rumbo al personaje](../src/dragon-combat.js) al disiparse el aliento y enlazar el primer zarpazo desde el pie y la cadera, sin forzar el ataque.
- [x] Evaluación visual en partida del último pulso, la vuelta a guardia y la entrada al zarpazo. Aprobada por el usuario en la vuelta 13 y tras los [impactos escalonados de la vuelta 25](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md#aliento-de-tormenta--vuelta-25).

### 11.4 · Cuerpo de tormenta de la iguana

- [x] Sincronizar la [activación de Cuerpo de tormenta](../Fabrica%20de%20modelos/modelos/iguana-dragon/modelo.mjs) con las muñecas y el despliegue de las alas. Mantener la carga al terminar y al renovar la habilidad.
- [x] Extender las [chispas de cuerpo entero](../Fabrica%20de%20modelos/modelos/iguana-dragon/tormenta.mjs) por pecho, espalda, extremidades y cola. Dar a los rayos un núcleo blanco y un halo azul eléctrico.
- [x] Recuperar la [guardia](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs) y retomar el combo contra el mismo blanco sin repetir el daño de un golpe ya resuelto.
- [x] Revisar en partida la activación, las chispas y el combo de frente, de perfil y de espaldas, tanto al sol como a la sombra. Comprobar el apoyo al girar, saltar y aterrizar.

### 11.4 · Vuelo, ataque y aterrizaje de la iguana

- [x] Enlazar el [vuelo y las garras](../Fabrica%20de%20modelos/modelos/iguana-dragon/combate.mjs) sin congelar el batido al atacar o recuperar la guardia. Mantener la mano libre junto al rostro.
- [x] Preparar las [piernas para el descenso](../Fabrica%20de%20modelos/modelos/iguana-dragon/movimiento.mjs) durante el combo. Conservar el recorrido de las garras y la protección de la cola cerca del terreno.
- [x] Recibir un [ataque iniciado en el aire](../src/dragon-character.js) con el apoyo físico del terreno. Compartir la flexión con el golpe y evitar un segundo salto al aterrizar durante la tijera.
- [x] Revisión visual del vuelo, el ataque y el aterrizaje con blanco fijo y en movimiento. El contraste en llano y pendiente a 20, 30 y 60 fps sigue en 11.5.

En la [vuelta 16](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md#revisión-técnica-del-piloto--vuelta-16) se cerraron por indicación del usuario las cuatro casillas visuales de tijera y combo, languetazo, Cuerpo de tormenta y vuelo. Las mediciones en partida y los veredictos por variante de C6 y C7 se registran aparte.

### Grupo C · Slimes rubí y jade · 27 de diciembre de 2026

Primera especie del grupo C en la vuelta de 11.3 y 11.4. El [registro de las dos variantes](../Fabrica%20de%20modelos/ciclos/slimes.md) incluye las curvas de partida, el apoyo de los lóbulos y los tiempos de cada gesto.

- [x] Enlazar la flotación con la persecución y compensar los giros con las alas.
- [x] Fijar el rumbo de la mordida al 66 % del aviso en rubí y al 72 % en jade. Resolver el alcance en el instante del golpe y distinguir la salida al fallar.
- [x] Seguir la [malla en movimiento](../src/torso-contact.js) con flechas, ánimas y orbes. Mantener los impulsos de mordida y el frenado de cada variante.
- [x] Conservar la postura al caer, apoyar los restos sobre la pendiente y reiniciar el movimiento al reaparecer.
- [ ] 11.5 · [Medir ambos slimes en partida](PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes) y registrar los dos veredictos por acción.

### Grupo C · Lobo de sombras · 27 de diciembre de 2026

El [registro del lobo](../Fabrica%20de%20modelos/ciclos/lobo-de-sombras.md) reúne los apoyos, el disparo y las cuatro direcciones de impacto de 11.3 y 11.4.

- [x] Integrar los pasos diagonales en los giros y la recuperación tras el empuje. Apoyar cada zarpa sobre el terreno y compensar el giro con la cola.
- [x] Señalar la fijación con un pulso a los 481 ms. Soltar desde el hocico a los 650 ms y recuperar la guardia en 400 ms. Sincronizar el visor con esos tiempos.
- [x] Resolver el [cruce del proyectil y su blanco](../src/ranged-shot.js) durante el vuelo. Conservar la última marca al esquivar y descartar el daño si el blanco desaparece.
- [x] Seguir el pecho en movimiento con flechas, ánimas y orbes. Reiniciar huellas, contacto y disparo al reaparecer.
- [ ] 11.5 · [Revisar al lobo en partida](PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes) y registrar el resultado físico y visual de cada acción.

### Grupo C · Gólems de madera y obsidiana · 27 de diciembre de 2026

- [x] Separar las dos bases del tronco y repartir la carga según la dirección del impacto. Conservar la diferencia de masa y la respuesta a críticos.
- [x] Contrastar la apertura y el frenado amplio de madera con la extensión corta y los dos acentos de obsidiana. Mostrar ambas variantes en el visor a su ritmo.
- [x] Fijar la marca al 64 % del aviso, lanzar desde el núcleo y resolver el cruce con el blanco en movimiento. Hacer que los proyectiles recibidos sigan las placas y los brazos.
- [ ] 11.5 · [Revisar las dos variantes](PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes) y registrar contacto, respuesta y lectura en el [ciclo de los gólems](../Fabrica%20de%20modelos/ciclos/golem-de-madera.md).

### Grupo C · Dragones de arenisca y lunar · 27 de diciembre de 2026

- [x] Hacer que el cuello y la maza compensen el empuje sin inclinar las cuatro plantas. Seguir el terreno bajo la cola y adaptar cada pie a la pendiente.
- [x] Fijar el destino al 67 % de la carga y soltar la roca desde la boca. Separar el arco de vuelo y la marca de la siguiente acción. Resolver el primer cruce con un blanco en movimiento.
- [x] Tras tres rocas, cargar el costado derecho, plantar el pie delantero izquierdo y originar la onda en la huella. Verificar altura y continuidad del suelo al cruzar a cada blanco una sola vez.
- [x] Integrar la puntería sobre la coraza animada y las reacciones al impacto. Mostrar las dos variantes en el visor con sus tiempos de disparo y pisotón.
- [ ] 11.5 · [Revisar las rocas y las ondas en partida](PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes) y registrar los dos veredictos por acción en el [ciclo de los dragones](../Fabrica%20de%20modelos/ciclos/dragon-de-arenisca.md).

Las siete criaturas del grupo C tienen implementación hasta C5 en cuatro expedientes. Siguen pendientes las auditorías físicas y visuales de C6 y C7 y el cierre de C8 para cada expediente.

### Grupo D · Guardián espectral · 27 de diciembre de 2026

El [guardián del chamán](../Fabrica%20de%20modelos/ciclos/guardian-espectral.md) acompaña al portador en órbita, en el arma o en el pecho. El contacto y el empuje pertenecen al ataque del chamán.

- [x] Animar la aparición, el viraje y la inercia de la esfera, el penacho y las llamas. Hacer que las ascuas sigan la bajada de la órbita frente al chamán.
- [x] Conservar el sentido del giro hacia el aro, el encaje al 78 % y la entrada al pecho al 70 %. Tomar el último anclaje al retirar el arma y resolver el vínculo tras la postura de trepa.
- [x] Incorporar al visor el viraje inverso, la entrada desde el flanco, la salida de cada destino y la combinación con el bastón guardado, vuelo, mortal y reacción al golpe.
- [ ] 11.5 · [Revisar el vínculo en partida](PRUEBAS-ALBA-BOSQUE.md#12--guardián-espectral) y registrar los resultados físicos y visuales del guardián y el chamán.

### Grupo D · Archivo y entorno · 27 de diciembre de 2026

- [x] D2 · Catalogar las tres acciones del [lobo juvenil feroz](../Fabrica%20de%20modelos/ciclos/lobo-juvenil-feroz.md) y las nueve del [lobo espíritu negro](../Fabrica%20de%20modelos/ciclos/lobo-espiritu-negro.md). Se conservan en archivo. El wargo y el lobo de sombras mantienen sus funciones en partida.
- [x] D3 · Medir la apertura del [loto de agua](../Fabrica%20de%20modelos/ciclos/loto-de-agua.md) en Blender y documentar la escala y los anclajes de la flor de origen, el campo y la cubierta.
- [x] D3 · Quitar el tallo, apoyar los sépalos en el nenúfar y variar el tono y la forma por flor. Compartir el viento y las tres coronas entre el modelo cercano y el lejano. Reubicar la luz y el enlace de energía.
- [x] D3 · Registrar las raíces, la colisión, la trepa, el acceso aéreo y la meditación del [sakura lobo](../Fabrica%20de%20modelos/ciclos/sakura-lobo.md). Corregir la descripción de uso de la ficha. El árbol y la flor quedan fuera del combate.
- [ ] 11.5 · [Revisar en partida](PRUEBAS-ALBA-BOSQUE.md#13--loto-de-agua-y-sakura-lobo) el apoyo y la apertura del loto, la inversión de la trepa, el asiento y la lectura del personaje entre las ramas. Registrar ambas auditorías.

### Grupo E · E1 · Bronce en el Mirador · 27 de diciembre de 2026

- [x] Separar la aproximación al caparazón del contacto con las tenazas. Al llegar por el costado, orientar la pinza dentro de su alcance de 2,9 m y fijar el sector al emitir el aviso.
- [x] Resolver el contacto del barrido y la carrera con el volumen de cada víctima. Mantener el arco de 95°, la franja de 2,4 × 9 m y un impacto por víctima y ataque.
- [ ] 11.5 · [Revisar los flancos en partida](PRUEBAS-ALBA-BOSQUE.md#9--bronce-en-el-mirador). Registrar los resultados de contacto, esquiva, choque y lectura visual en el [ciclo de Bronce](../Fabrica%20de%20modelos/ciclos/bronce.md).

### Grupo E · E2 · Primeras criaturas del bosque · 27 de diciembre de 2026

- [x] **Tanda 1.** [M1 · Escarabajo candil](../Fabrica%20de%20modelos/ciclos/escarabajo-candil.md) y [M2 · Mantis de bambú](../Fabrica%20de%20modelos/ciclos/mantis-bambu.md). Construir los modelos, integrar el topetazo, la carga y el vuelco ante un pilote, los dos cortes con rumbo fijo y el salto de la mantis.
- [x] **Tanda 2.** [M3 · Sapo odre](../Fabrica%20de%20modelos/ciclos/sapo-odre.md) y [M4 · Polilla vitral](../Fabrica%20de%20modelos/ciclos/polilla-vitral.md). Integrar sacos y barro, recepción de Desborde, tiro entre marcos y dos pulsos con los mismos huecos.
- [x] Vincular los [31 ejemplares](../src/forest-encounter.js) a los puntos provisionales, las defensas, el empuje, la experiencia y la reaparición a los 15 s. Las ocho acciones de 06 quedan implementadas. Las casillas de encuentro siguen abiertas hasta revisar su lectura en las misiones.
- [ ] **11.5.** [Revisar las dos tandas en partida](PRUEBAS-ALBA-BOSQUE.md#14--primeras-criaturas-del-bosque) y registrar C6–C8 por especie. Revisar apoyos, cobertura y distancias en la costa ampliada de 13b.

### Grupo E · E3, E4 y caldera · 27 de diciembre de 2026

- [x] **Tanda 1 · E3.** [Pantera de líquenes](../Fabrica%20de%20modelos/ciclos/pantera-liquenes.md) y [Ciervo del vaho](../Fabrica%20de%20modelos/ciclos/ciervo-vaho.md). Seis ejemplares por especie. Integrar desgarro, salto, testuz y cauce doble.
- [x] **Tanda 2 · E3.** Cinco [Custodios de laterita](../Fabrica%20de%20modelos/ciclos/custodio-laterita.md) y siete [Ninfas de la muda](../Fabrica%20de%20modelos/ciclos/ninfa-muda.md). Integrar puño, rueda, palas y muda. El centro de M7 queda unos 25 m al sur de T4.
- [x] **Tanda 3 · E4.** [Koru](../Fabrica%20de%20modelos/ciclos/koru.md) y el dique. Resolver la victoria por daño o por tres cencerros y registrar la liberación.
- [x] **Tanda 4 · E4.** [Eira](../Fabrica%20de%20modelos/ciclos/eira.md) y los canales. Integrar los cuatro ataques y el reflejo retardado. Ambos guardianes vuelven como ecos tras 15 s.
- [x] **Tanda 5 · J3.** [Baphomet](../Fabrica%20de%20modelos/ciclos/baphomet.md) en práctica aislada. Mantener a Bronce en el Mirador.
- [ ] **Revisión en partida.** [Comprobar las cinco tandas](PRUEBAS-ALBA-BOSQUE.md#17--criaturas-y-guardianes-del-bosque), anotar hallazgos de física y lectura visual y revisar la integración de las secuencias con Cala, Iria y Sárak cuando se implementen sus misiones.

### Seguimiento de combate

El [sistema de empuje](../src/impact-motion.js) está conectado al combate actual. Las [pruebas automáticas de impacto](../tests/impact-motion.test.js) cubren la onda, el peso, los impactos secundarios, las cuatro clases y el frenado ante obstáculos. Los valores por especie son iniciales y quedan sujetos a [revisión manual](PRUEBAS-ALBA-BOSQUE.md#8--empuje-y-recuperación-en-combate).

Tomar el golpe al muñeco de entrenamiento como referencia de respuesta inmediata y las [láminas del bestiario](03-FICHAS-DEL-BESTIARIO.md#indice) como guía de silueta, materiales y anatomía. Al acertar deben leerse el contacto, la fuerza transmitida, el desplazamiento del blanco y su recuperación.

- [x] **11.1 · Impulso en ambos sentidos.** Aplicar el empuje en el contacto confirmado, tanto del atacante al monstruo como del monstruo al personaje y sus aliados. Resolver la dirección, la masa, el impulso máximo, el rozamiento y los obstáculos. Una evasión o el daño elemental añadido al mismo contacto no generan otro empuje.
- [x] **11.2 · Habilidades de impacto.** Stomp expande la onda desde el pie de la iguana y desplaza y eleva a cada blanco cuando lo alcanza, una vez por lanzamiento. Conservar daño y ralentización. Diferenciar el peso del remate, el roce de las garras, los pulsos de aliento, los proyectiles y los ataques de área enemigos.
- [ ] **11.3 · Ajuste individual del empuje.** Probar las cuatro clases, el wargo, los esqueletos, los monstruos del Alba, M1–M8 y J0–J3 con cada ataque básico y habilidad ofensiva. Ajustar por acción cuánto retrocede cada cuerpo, cuánto se levanta y cuándo recupera el apoyo. Las mejoras pasivas acompañan al golpe que modifican. Registrar los valores elegidos y conservar el alcance de los combos.
- [ ] **11.4 · Coreografía acrobática.** Estudiar los movimientos de cada especie y preparar anticipación, entrada explosiva, contacto y salida enlazada. Exagerar el desplazamiento del atacante con giros, saltos, barridos y cambios de nivel adecuados a su anatomía. Encadenar el paso de recuperación con la siguiente guardia. Mantener la dirección de ataque legible, los apoyos y la silueta fieles a cada lámina.
- [ ] **11.5 · Revisión en juego.** Comparar frontal, flanco y espalda a 20, 30 y 60 fps en llano, pendiente, frente a un obstáculo y cerca de un borde. Medir desplazamiento máximo y tiempo hasta recuperar el control. Verificar varios blancos en Stomp, golpes consecutivos, evasión, vuelo, pausa, muerte y reaparición. Evitar desplazamientos a través del escenario y cadenas que impidan al jugador responder.

<a id="capas-graficas"></a>

## 12 · Doce capas gráficas para todo Flamming Lottus

**Objetivo artístico.** Dar profundidad a la luz, el agua y los materiales conservando el acabado anime. Mantener el delineado de tinta de grosor variable, las líneas interiores finas, las tres bandas de luz y sombra, las sombras cromáticas, los brillos dibujados y las pinceladas de combate. La expresión del rostro y la anticipación de un ataque deben leerse tanto a pleno sol como a contraluz.

**Alcance.** Cubrir el contenido existente y futuro de todas las islas, las zonas marítimas, los interiores y las escenas del relato. Revisar las doce capas para cada familia de elementos. Definir por material qué efectos recibe, cuáles produce y con qué intensidad. Por ejemplo, el agua refleja un templo y proyecta cáusticas sobre sus pilares sumergidos. La tinta del personaje y el texto del diario conservan su contraste.

**Punto de partida.** El [renderizador](../src/Garden.jsx) ya configura ACES. El [agua](../src/pond.js) usa normales procedurales, Fresnel y reflexión planar. La [atmósfera](../src/atmosphere.js) tiene sol, luna y niebla de distancia. El [entorno](../src/alba-ink.js) y las [criaturas del bosque](../Fabrica%20de%20modelos/lib/shaders/selva.frag.glsl) usan direcciones de luz fijas distintas. Algunos [materiales de la Fábrica](../Fabrica%20de%20modelos/lib/glsl.mjs) omiten el mapeo de tonos. Las casillas siguientes miden la integración en todo el juego, incluida la revisión de lo que ya existe.

### Avance en la rama experimental

La rama `experimental/12-capas-graficas` parte de `4a478de`. Estas casillas registran el código integrado. Las casillas numeradas de las fases 1–4 conservan su alcance de revisión global. Quedan abiertas hasta comprobar cada efecto en las escenas correspondientes.

- [x] **12.1–12.3** · Proyectar sombras locales filtradas desde el sol o la luna, graduar el borde según la superficie y aplicar ACES al componer la escena lineal. [Implementación](../src/graphics/pipeline.js) · `c4975e2`.
- [x] **12.4–12.7** · Generar el [mapa compartido](../src/graphics/grain.js) de pigmento, normales y rugosidad con perfiles por material. Calcular oclusión a partir de la profundidad de pantalla. `74ad26e`.
- [x] **12.8–12.9** · Aproximar la dispersión por contraluz y grosor artístico. Extraer y filtrar el [halo](../src/graphics/glow.js) antes de ACES, conservando la emisión de origen. `1bcbddb`.
- [x] **12.10–12.12** · Regular el reflejo del [mar](../src/pond.js), proyectar cáusticas con las olas y calcular la [bruma](../src/graphics/mist.glsl) por altura, zona y luz visible. `1a7a757`.
- [x] **D3** · Actualizar el loto de origen, el campo y la cubierta. El nuevo modelo, la variación de color y la brisa permanecen en ambos modos de comparación. `c276e12`.
- [x] **Controles** · Integrar el [panel](../src/graphics/GraphicsPanel.jsx) en el menú, las tres calidades, las métricas en partida, el selector de personaje y el retorno a Original si la GPU rechaza un shader experimental.
- [ ] **Revisión en partida** · Registrar los resultados de los [apartados 13 y 15](PRUEBAS-ALBA-BOSQUE.md#15--comparación-gráfica) y repetir las vistas afectadas por correcciones.

| Familia | Tratamiento en esta rama | Límites de la revisión |
|---|---|---|
| Personajes, criaturas, equipo y objetos sólidos | Luz, relieve, rugosidad, bandas y borde en materiales estándar y shaders compatibles. Sombras locales y oclusión en pantalla. | Las líneas interiores pintadas mantienen su diseño. Comparar las cuatro clases y E2 en movimiento. |
| Vegetación, pétalos, alas, membranas y vela | Contraluz por material. Las instancias lejanas de lotos priorizan color, forma y movimiento. | La flor lejana prescinde del relieve fino y del esqueleto. Los objetos translúcidos no proyectan sombras opacas. |
| Terreno, construcciones y mar | Perfiles de tierra, madera y metal. El mar usa sus propios mapas y reflejo. Las cáusticas llegan a superficies sumergidas compatibles. | El estanque de T2 y las cascadas tienen su primera versión. Quedan la pista de la novena silueta y las cuevas. |
| Cielo, magia, partículas y avisos | Composición de luz, niebla, halo y color. Se conservan los shaders aditivos de los efectos. | Revisar en combate el contraste de las señales y la visibilidad de los huecos seguros. |
| Selector 3D e interfaz | El selector comparte el acabado del personaje y la luz de estudio. Los textos, iconos y menús HTML quedan fuera de los efectos 3D. | El selector carece de mar y bruma ambiental. Comparar la legibilidad sobre escenas claras y oscuras. |

### Fase 1 · Luz común, color y silueta

- [ ] **12.1 · Sombras direccionales suaves.** Compartir la dirección y el color del sol y la luna entre escenario, personajes, objetos y agua. Proyectar sombras suaves y mantener el contacto bajo pies, patas y objetos. Al saltar o volar debe apreciarse la separación del suelo.
- [ ] **12.2 · Luz de borde Fresnel.** Graduar el borde según la vista, la luz y el material. Distinguir piel, cabello, metal, vidrio y agua. Conservar la línea de tinta cuando el fondo sea claro y evitar que el borde borre ojos o dedos.
- [ ] **12.3 · Mapeo de tonos ACES.** Revisar exposición y conversión de color de los materiales propios. Aplicar el mapeo una sola vez donde corresponda. Conservar la paleta de la interfaz y comprobar blancos, piel, sombras y destellos de día y de noche.

### Fase 2 · Relieve y acabado de superficies

- [ ] **12.4 · Ruido procedural.** Variar piedra, corteza, musgo, suelo, tela, oleaje y espuma a la escala de cada superficie. Fijar el patrón al objeto o al terreno para que permanezca estable durante el movimiento.
- [ ] **12.5 · Mapas de normales.** Añadir relieve a escamas, nervaduras, tallas, tablones y armaduras. Atenuar el detalle a distancia para conservar las bandas de sombra y evitar parpadeos.
- [ ] **12.6 · Mapas de rugosidad.** Controlar la anchura y la forma de los brillos. Diferenciar bronce pulido, cuero, pelo, tela y roca húmeda. Comparar el mosaico seco y mojado del Templo del Cristal Llovido desde la misma cámara.
- [ ] **12.7 · Oclusión ambiental.** Reforzar el contacto en pliegues, juntas de armadura, raíces, grietas y uniones de edificios. Evitar que la oclusión duplique el contorno o ensucie rostros y superficies transparentes.

### Fase 3 · Luz a través de los materiales y emisión

- [ ] **12.8 · Dispersión subsuperficial.** Graduar la difusión de luz en piel, pétalos, hojas y membranas según su grosor. Comparar el sakura, los lotos y las orejas de los personajes a contraluz. Mantener la separación de colores en las alas de la polilla vitral.
- [ ] **12.9 · Resplandor emisivo.** Separar el núcleo luminoso del halo en magia, ojos, faroles, cristales, armas y lotos. Graduar ambos durante carga, impacto y recuperación. La franja del escarabajo y los huecos seguros del Rosetón deben seguir visibles.

### Fase 4 · Agua y profundidad atmosférica

- [ ] **12.10 · Reflejos planares.** Extender la reflexión existente a los estanques y otras superficies reflectantes. Ajustar resolución y frecuencia según distancia y calidad. Proteger la pista de la novena silueta en el estanque de T2 incluso en calidad baja.
- [ ] **12.11 · Cáusticas.** Proyectar la luz ondulante sobre fondos, rocas, pilares y cuerpos sumergidos. Sincronizarla con el oleaje y atenuarla según profundidad, sombra y hora del día. Respetar la línea de agua al entrar y salir.
- [ ] **12.12 · Niebla volumétrica.** Graduar la bruma por altura y zona. Mostrar haces entre las copas, humedad junto a cascadas y profundidad en cuevas. Mantener reconocibles las rutas, los enemigos, las señales de peligro y los puntos de navegación.

### Fase 5 · Cobertura, rendimiento y revisión en partida

Registrar por familia las capas aplicadas, los ajustes de estilo y la escena revisada. Cuando una capa quede fuera de un material, anotar el motivo. Incorporar estos criterios al [estándar de producción](03-FICHAS-DEL-BESTIARIO.md#estandar-3d) para las altas futuras.

- [ ] **Personajes y criaturas.** Cubrir las cuatro clases, personajes del relato, acompañantes, invocaciones, fauna, enemigos, jefes y variantes. Comparar rostro, silueta, cabello, alas, equipo y armas en el visor y en partida.
- [ ] **Mundo y navegación.** Cubrir cielo, mar, aguas interiores, fondos, costas, relieve, vegetación, arquitectura, estatuas, interiores, embarcaciones, muelles y las tres funciones del loto. Revisar desde tierra, cubierta, vuelo y bajo el agua.
- [ ] **Objetos, efectos e interfaz.** Cubrir botín, objetos interactivos, proyectiles, partículas, estelas, avisos de área, escenas narrativas y previsualizaciones. Comprobar la legibilidad de mapa, diario, menús, barras, iconos y cifras de daño sobre fondos claros y oscuros.
- [ ] **Calidad baja, media y alta.** Medir tiempo por fotograma, llamadas de dibujo y memoria de texturas en los mismos recorridos. Ajustar sombras, reflejos, oclusión, niebla y halos junto con la resolución adaptativa. Conservar en los tres niveles el delineado, la lectura del combate y las pistas de misión.
- [ ] **Cierre visual.** Comparar las mismas cámaras antes y después, de día, al atardecer y de noche. Revisar el muelle del Alba, la navegación entre lotos, un combate con varios enemigos y el estanque de T2. Registrar las observaciones del jugador y repetir las vistas afectadas tras cada corrección.
