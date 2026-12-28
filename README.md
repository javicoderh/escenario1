# Flamming Lottus

## Gráficos de la rama experimental

Abre **Menú → Gráficos · Experimental** para comparar **Original** y **Experimental** desde la misma cámara. Elige calidad baja, media o alta y regula las doce capas, el delineado y las bandas de sombra. Desmarcar una capa conserva su intensidad. **Mostrar rendimiento al jugar** mantiene las métricas visibles al cerrar el menú. Los ajustes se guardan en el navegador por separado de la partida.

Los dos modos incluyen los nuevos lotos. Cada flor conserva su color, giro y silueta al cambiar de distancia. Los sépalos descansan en el nenúfar y los pétalos se flexionan con el viento. En cubierta se conserva el anclaje del velero.

## Autoataque y acercamiento

Con el personaje fuera del velero, pulsa **Z** o toca **Autoataque** para fijar un área de **16 m de radio** centrada en tu posición. El personaje elige al enemigo más cercano, mantiene su objetivo mientras siga en el área y busca otro cuando cae o se aleja. Si no hay enemigos, espera a que aparezcan. **Pulsa Z de nuevo para detenerlo**. Salir del área también lo desactiva.

Haz clic en un enemigo o tócalo para elegirlo directamente. Con un arma cuerpo a cuerpo, el personaje se acerca y lo sigue hasta quedar a distancia de golpe. Con un arma a distancia, dispara desde su posición cuando el enemigo está a tiro. WASD y el timón tienen prioridad sobre el acercamiento. **Esc** cancela la orden de combate.

### Muñeco de madera

En el centro de la **Isla del Alba** (X 170, Z −410), donde se juntan los ocho senderos, hay un muñeco de madera con una diana roja. Haz clic o toca el muñeco para practicar. La barra del objetivo muestra **∞ HP**, el nombre del último golpe de bastón, los golpes y el daño acumulado. El contador vuelve a cero tras 2,25 segundos sin impactos. El daño mágico añadido por la posesión cuenta en el total del mismo golpe.

El poste se inclina al recibir el impacto y vuelve a su sitio. Tiene vida infinita, nunca contraataca y no entrega experiencia, botín ni progreso de arma. Los hechizos conservan su coste habitual.

## Fábrica de modelos

El [ciclo de identidad y combate](./trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md) organiza cada modelo por acción, tamaño y zona de impacto. Desde la raíz, `node "Fabrica de modelos/fabrica.mjs" ciclo` muestra el avance de la cola. Añade el identificador para retomar un registro, por ejemplo `ciclo iguana-dragon`. La opción `ciclo <id> iniciar` crea el registro a partir de las poses y los estudios disponibles y conserva cualquier trabajo previo.

El [orco chamán](./Fabrica%20de%20modelos/modelos/orco-chaman/ficha.json) es el único estándar de calidad. La [guía de producción](./Fabrica%20de%20modelos/SKILL.md) describe el trabajo en Blender, las fuentes GLSL y el [estudio de referencias previo a animar](./Fabrica%20de%20modelos/referencias/estandar.md#estudio-antes-de-animar). La identidad, la cara, el vestuario y la actitud se diseñan para cada personaje.

Usa `node "Fabrica de modelos/fabrica.mjs" iniciar nombre-corto "ruta/hoja.png" personaje` para un diseño nuevo o `node "Fabrica de modelos/fabrica.mjs" abrir orco-chaman` para editar el referente. La [mesa de revisión](./Fabrica%20de%20modelos/visor.html) abre en el chamán y permite recorrer los hitos, comparar detalles con su lámina y ver las siete capas de Spirit sin modificar la partida.

En la mesa, elige una pose y pulsa **Revisar recorrido** para ir a las fases con avisos. En **barrido** puedes combinar las alas de fuego con dos grados de posesión. El comando `node "Fabrica de modelos/fabrica.mjs" revisar orco-chaman recorrido` recorre todas las poses y sus combinaciones. Consulta las [reglas de contacto, suelo y coste](./Fabrica%20de%20modelos/referencias/taller.md#recorrido-entre-hitos) para adaptarlas a otros diseños.

Elige **Maniquí · Plantilla** en el selector de modelo para controlar las expresiones y los dedos, aplicar un impulso con distintas masas, mover los faldones con el viento y comparar los tres niveles de detalle. La [guía de articulaciones y dinámica](./Fabrica%20de%20modelos/referencias/dinamica.md) explica cómo configurar los apoyos, la separación automática de piezas y la inercia de cada diseño.

## Guerrero iguana dragón

En **Crear nuevo personaje** elige **Guerrero iguana dragón**. Desembarca con **I** y selecciona al muñeco o a un enemigo. Mantén la orden para encadenar zarpazo derecho, revés izquierdo, garra ascendente, estocada y **Tijera del trueno**. Las dos garras del remate cuentan como un golpe. Cambiar de enemigo, fallar o cancelar con **Esc** reinicia la cadena.

La guardia de boxeo deja una mano alta mientras la cadera inicia el golpe. Los dos primeros cortes son rápidos. El ascendente nace de la flexión de las piernas y la estocada adelanta el pie. La tijera termina en una base ancha de sumo. El combo ocupa cinco intervalos de ataque en total.

La cola mide 2,23 m a lo largo de sus doce tramos. Se arquea hacia atrás desde el centro de la pelvis. En reposo la ondulación recorre la cola hasta la punta. Al correr se eleva y acompaña cada apoyo con un pequeño retraso. El visor de la Fábrica incluye las vistas de perfil **Cola en reposo** y **Cola en carrera**.

El cuerpo de 108 kg usa la simulación del chamán. Cada pie se orienta según el terreno bajo el talón y las garras. Con **F** las alas impulsan el vuelo y con **C** se abren para frenar al aterrizar. El cuerpo oscila con el batido. Pulsa **Ctrl** en tierra para entrar en **Mind Focus**. El guerrero baja la cadera y cruza las piernas en dos tiempos, con los empeines sobre los muslos.

En **Destrezas**, la barra **Claws Attack** avanza una vez por golpe acertado contra un enemigo. El primer nivel requiere 20 aciertos y concede 3 de daño y 1 % de velocidad de ataque. El rayo adicional comparte el impacto de la garra. El muñeco sirve para practicar sin subir la destreza.

Cada habilidad se aprende automáticamente al llegar a su nivel. Los puntos de habilidad mejoran los rangos siguientes.

| Nivel | Atajo | Habilidad | Efecto inicial |
| --- | --- | --- | --- |
| 2 | 1 | Languetazo | Alcanza al objetivo a 8 m y reduce un 30 % su velocidad de movimiento y ataque durante 4 s. Sin objetivo, pulsa la tecla y haz clic en el enemigo. |
| 2 | 4 | Stomp | Levanta la rodilla derecha y golpea el suelo. La onda de 7 m inflige 49 + INT de daño físico y reduce un 35 % las velocidades de movimiento y ataque durante 3 s. |
| 6 | 2 | Aliento de tormenta | Cuatro pulsos desde la boca. Cada pulso golpea uno por uno a un máximo de cuatro enemigos distintos en un radio de 16 m. |
| 6 | Pasiva | Garras eléctricas | Daño mágico por zarpazo y 5 % de probabilidad de aturdir 2 s. Cada rango adicional suma un punto porcentual hasta 14 % en rango 10. |
| 10 | 3 | Cuerpo de tormenta | Durante 10 minutos aumenta un 27 % la velocidad de ataque, un 25 % el movimiento, 12 puntos la evasión y 20 la armadura. |

**Stomp** se usa en tierra sin necesidad de seleccionar un objetivo. Cuesta 18 de maná y tiene 7 s de recarga. La onda se origina bajo el pie y avanza a 15 m/s. A su paso, cada enemigo recibe un solo impacto que lo eleva y desplaza hacia fuera. Los cuerpos más pesados se desplazan menos. Cada rango suma 13 de daño y un punto porcentual de lentitud. En rango 20 llega a 296 + INT de daño físico y un 54 % de lentitud. Si también está activo Languetazo, prevalece la mayor lentitud mientras dure. Las partidas anteriores conservan sus teclas y reciben Stomp en una ranura libre.

**Aliento de tormenta** reparte los rayos en orden aleatorio, con 50 ms entre impactos del mismo pulso. Antes de repetir un blanco, recorre los demás enemigos disponibles. Si solo hay uno, recibe los cuatro pulsos. Los cuatro impactos juntos infligen un daño mágico base de 100 + 30 × rango + 4 × Inteligencia, antes de las bonificaciones y la resistencia del rival.

La [ficha del dragón](./Fabrica%20de%20modelos/modelos/iguana-dragon/ficha.json) documenta las poses y sus referencias. En el visor de la Fábrica, elige **iguana-dragon** y **combo de garras** para alternar entre las garras naturales, las eléctricas y Cuerpo de tormenta sin modificar tu partida. Los encuadres **Meditación**, **Stomp** y **Onda de choque** muestran los apoyos y el impacto.

## Chamán orco

En **Crear nuevo personaje**, elige **Chamán orco**. Empieza con un **Bastón de jade** de dos manos y Agilidad como atributo principal. El chamán solo lucha cuerpo a cuerpo. Pulsa **I** para desembarcar y selecciona un enemigo para acercarte automáticamente. El bastón tiene 1,7 m de alcance y entrena la destreza de armas contundentes (*Mace Fighting*).

Al desembarcar llevas el bastón sujeto a las dos presillas de la bandolera azul en la espalda. Pulsa **Q** para sacarlo y vuelve a pulsar **Q** para cancelar el ataque y guardarlo. Al ordenar un ataque, el chamán lo saca automáticamente. Si el bastón está poseído, el guardián, el aura y las llamas lo acompañan en ambas posiciones.

El bastón conserva el diseño de [las seis vistas](./Fabrica%20de%20modelos/referencias/Referencias%20ya%20usadas/Seis%20bastones%20r%C3%BAnicos%20en%20fila.png) en todos los estados. Tiene tres cristales azules sobre el aro dorado, runas turquesas y una empuñadura de cuero rojo trenzado. Mientras el guardián orbita o está fusionado con el chamán, un disco de jade ocupa el aro. Durante la posesión, el disco se retrae, el guardián queda enmarcado en el aro y el aura de jade y esmeralda recorre el bastón hasta el pomo.

Con el **Bastón de jade**, mantén la orden de ataque sobre el mismo blanco. Tras tres aciertos seguidos, el cuarto ataque es un **remate con giro de 360°**. El chamán recoge las alas, pivota sobre la sandalia izquierda y abre el paso derecho al descargar. El remate ocupa un ataque normal y tiene una sola ocasión de hacer daño. Fallar, cambiar de blanco, interrumpir la cadena o guardar el arma reinicia la secuencia.

La primera acción sale entre barrido, martillo, ascendente y estocada. La siguiente parte de la guardia en la que acabó la anterior. El barrido abre un paso lateral, el martillo descarga el peso después de plantar el pie, el ascendente sube desde una postura baja y la estocada lleva la cadera hacia delante. El paso se acorta a poca distancia. La cámara automática se desplaza suavemente hacia un hombro durante la cadena en reposo y respeta la preferencia de movimiento reducido.

La espuma sigue al aro y el rastro queda en el espacio recorrido por el arma. Al tocar al rival, la pose se detiene un instante y la onda sale del punto de contacto. Durante la fusión o la posesión el reflejo turquesa cambia a jade. La dirección se fija al terminar la preparación. Un enemigo que esquiva la trayectoria evita tanto el daño físico como el mágico.

El alcance sirve para iniciar el gesto. Para confirmar un impacto, el juego recorre las trayectorias de las esferas de contacto del bastón contra los triángulos de las piezas visibles y sólidas del rival seleccionado. El primer contacto consume el golpe. La velocidad relativa perpendicular a la superficie y la masa asignada a la criatura determinan el impulso, el retroceso y la fracción del daño físico. La posesión conserva el cálculo de daño mágico. El guardián orbital mide el 65 % del modelo independiente y sus efectos quedan fuera de la detección.

| Habilidad | Rango 1 | Mejora por rango | Rango 10 |
| --- | --- | --- | --- |
| Golpe ancestral | 14 % de crítico ×2,5 | +1,5 puntos porcentuales | 27,5 % de crítico ×2,5 |
| Fusión espiritual | +16 % daño, +8 % evasión y +14 % velocidad de ataque | +3, +1,5 y +1,5 puntos porcentuales, respectivamente | +43 % daño, +21,5 % evasión y +27,5 % velocidad de ataque |
| Posesión de objeto | +32 físico y 16 % mágico | +9 físico y 3 puntos porcentuales de daño mágico | +113 físico y 43 % mágico |

**Golpe ancestral** empieza aprendido. Su probabilidad se suma a las de los críticos comunes y excepcionales. Solo se aplica un multiplicador por golpe.

El **zorro ígneo** descansa sobre el hombro tatuado. Sus dos habilidades tienen un único rango y se aprenden por separado en el árbol. Pulsa de nuevo la tecla activa para llamarlo al hombro. Si cambias de poder, el zorro regresa primero al hombro y luego viaja al otro destino. El guardián de jade puede seguir en su órbita, en el pecho o en el arma.

| Habilidad | Nivel del chamán | Atajo inicial | Efecto al completar la posesión |
| --- | --- | --- | --- |
| Paso ígneo | 2 | **3** | Ambas sandalias se encienden. La altura del salto aumenta un 40 % y la velocidad de marcha y sprint se duplica. |
| Alas de fuego | 4 | **4** | El zorro se aloja en el círculo del ala izquierda. Las plumas arden en rojo y la velocidad de vuelo se duplica, también con Shift. |

Para hacer un mortal sin seleccionar a un enemigo, corre con **Shift** y pulsa **Espacio**. El giro sigue la dirección de carrera. En pantalla táctil, activa **Esprint**, mueve el timón y pulsa **Saltar**.

Desde el **nivel 6** puedes aprender **Fusión espiritual** en el árbol de habilidades. Pulsa **2** o el icono de órbita. El guardián entra en el pecho del chamán y desaparece. Desde allí se expande un aura fluctuante de jade y esmeralda. Al completarse la fusión en 1,2 segundos, aumentan el daño de los golpes y del orbe, la probabilidad de esquivar ataques físicos y mágicos y los ataques por segundo. Funciona incluso sin arma y no consume maná. Pulsa de nuevo para liberar al guardián.

La fusión y la posesión comparten un único guardián. Al cambiar de habilidad, el guardián vuelve a la órbita antes de entrar en el nuevo destino. Solo se guarda el rango aprendido. Morir o salir del personaje termina la fusión.

Desde el **nivel 10** puedes aprender **Posesión de objeto** en el árbol de habilidades. Pulsa **1** o el icono de llama para que el guardián entre en el arma principal. Al terminar la animación, el daño físico adicional participa en los críticos y el daño mágico se calcula a partir del golpe original, antes del bono y del crítico. La armadura y la resistencia mágica se aplican por separado. La posesión no consume maná. Pulsa de nuevo para liberar al guardián. Cambiar de arma, morir o salir del personaje también lo libera.

En el [visor de la fábrica](./Fabrica%20de%20modelos/visor.html) con Vite activo, elige **combo de bastón**. La secuencia de referencia encadena barrido, ascendente, estocada y remate en cuatro segundos con un blanco fijo. Puedes verla con Alas de fuego y posesión o con Fusión espiritual. En partida, la trayectoria real, la distancia y la velocidad de ataque determinan el resultado.

Para obtener una copia editable de la escena con las poses nuevas, ejecuta `node "Fabrica de modelos/blender/conexion.mjs" combate`. Se guarda en una carpeta nueva dentro de `.preview` y conserva el archivo original. El remate ocupa los fotogramas **385–415** y el combo completo los **417–537** a 30 fps. Los efectos de contacto y el encuadre automático se calculan en el juego.

Para comprobar la geometría y las animaciones ejecuta `node "Fabrica de modelos/fabrica.mjs" revisar orco-chaman todo`.

### Vista en vivo del chamán en Blender

Ejecuta `npm run blender:vivo` en la raíz. Se abre una ventana independiente con el personaje completo. Pulsa **Solo cuerpo** en la cabecera de la vista 3D para ocultar o recuperar las alas, el bastón y los dos espíritus. Gira con el botón central del ratón, acerca con la rueda y usa la línea de tiempo para revisar las poses.

Los fotogramas **289–319** muestran cómo se guarda el bastón, **321–351** la entrada del zorro en las sandalias y **353–383** su vuelo al engaste. Los materiales animados de fuego se ven en el juego y en las poses **paso ígneo** y **alas de fuego** del visor de la fábrica.

El visor observa [modelo.blend](./Fabrica%20de%20modelos/modelos/orco-chaman/modelo.blend). Cada vez que se guarda desde otra sesión o un script, actualiza las piezas y las poses conservando el encuadre, el fotograma y la opción **Solo cuerpo**. **Tinta** ajusta el grosor del contorno en esta ventana. El valor 1 usa los anchos del juego. El fotograma 191 muestra la posesión. La ventana de vista previa se puede cerrar sin guardar. El visor no exporta el GLB.

En Blender, **Slash de agua** cuelga de **Punto de impacto**. Los fotogramas **48, 80, 112 y 144** muestran el barrido, el martillo, el ascendente y la estocada, respectivamente. La malla, los tres colores y las claves de cada ataque se exportan con el chamán.

En la Radeon Vega 8, mantén el sombreado **Sólido** con texturas. El visor usa OpenGL y Workbench porque la previsualización de materiales de Eevee provocó un cierre en este equipo. Para ver los cambios de código y los efectos GLSL del juego, usa el [visor de la fábrica](./Fabrica%20de%20modelos/visor.html) con Vite.

### Editar el chamán en Blender y GLSL

1. Abre [modelo.blend](./Fabrica%20de%20modelos/modelos/orco-chaman/modelo.blend) en Blender. La línea de tiempo incluye reposo, los cuatro gestos, posesión y fusión. Para ver dos ciclos con las manos libres, reproduce **225–256** para la caminata o **257–284** para el sprint a 30 fps. Ambas acciones también están en el visor de la fábrica. El archivo contiene las mallas del orco, el guardián y el bastón, el atlas y una jerarquía de articulaciones con poses de referencia.
2. Modifica las piezas en modo Edición conservando la propiedad `pieza`, los atributos, los UV y la jerarquía. Los objetos `Contacto_00` a `Contacto_14` permiten ajustar las zonas del bastón. Se exportan su posición local y su radio. Si cambias la forma del bastón, ajusta también esos objetos.
3. Guarda el archivo y ejecuta `npm run blender` en la raíz. Blender trabaja en segundo plano. El taller comprueba la exportación antes de sustituir `modelo.glb`. Para repetirlo al guardar usa `npm run blender:vigilar` en una terminal y `npm run dev` en otra. En Windows puedes indicar la ruta completa de blender.exe mediante `BLENDER_PATH`.
4. Los [shaders del guardián y del bastón](./Fabrica%20de%20modelos/modelos/guardian-espectral/shaders/) se editan en archivos `.vert.glsl` y `.frag.glsl`. Vite los integra al guardar. Three.js dibuja el rostro, los contornos y las llamas. El material `baston` añade las runas, el trenzado y los reflejos según el atributo `_ACABADO` de Blender. El material `fusion` anima la misma aura sobre el chamán y sobre el bastón.

El GLB aporta la geometría y las zonas de contacto. El juego conserva el control de las articulaciones, la órbita y las reacciones al impacto. Los cambios manuales de fotogramas en Blender sirven de referencia y no modifican la simulación. `npm run blender:poses` vuelve a escribir las claves de referencia del archivo desde el código del juego. Guarda una copia de tus cambios de animación antes de usarlo. `npm run blender:crear` solo se usa cuando falta el archivo original.

## Sakura del lobo y Mindfull Spots

Haz clic en las raíces, la madera o las flores del sakura. A pie, el personaje se acerca a una raíz, se agarra y sube cinco pasos automáticamente. Mantén **W** para seguir subiendo o **S** para bajar. Puedes tomar el control durante los primeros pasos. Al soltar las teclas mantiene el agarre. En vuelo, se posa automáticamente en el lomo. Las cuatro clases pueden usar el mismo asiento.

Al llegar se activa **Mind Focus** en posición de loto. Pulsa **Shift** o toca el indicador al pasar por el centro. Para salir, baja con **S**, despega con **F** o **Ctrl**, o vuelve al velero con **I**.

| Lugar | Semiperfecta | Perfectas consecutivas |
| --- | --- | --- |
| Mindfull Spot del sakura | +2 Spirit | +4, +5, +6, +7 y luego +7 |
| Otros lugares | +1 Spirit | +2, +3, +4 y luego +4 |

Una semiperfecta o un fallo reinician la racha. El fallo mantiene la pausa de 10 segundos.

## Isla del Alba y tutorial inicial

Al desembarcar empieza **La octava campanada**, una investigación de ocho capítulos en la isla. Sigue las luces, recupera los recuerdos de Sira y decide el destino del faro con Mind Focus. El [bestiario y la guía de balance](./MONSTRUOS_Y_BALANCE_ALBA.md) explican la historia, los monstruos propuestos, las habilidades y las recompensas hasta el nivel 30. `node balance-alba.mjs` calcula la progresión y los golpes equivalentes de cada clase.

Al cargar un personaje existente, el juego calcula las estadísticas con las fórmulas actuales a partir de su XP, atributos, equipo, habilidades y entrenamiento. Los bonos de Spirit y destreza se aplican a las próximas bajas. Si la partida es anterior a la historia, el diario comienza con el primer recuerdo.

**Bronce, el cangrejo campanero**, cierra el Alba en el Mirador tras el séptimo recuerdo. Tiene 8.400 HP. Esquiva hacia la pinza pequeña y guía su carrera hacia los postes tras dos barridos. A media vida, salta la espuma o atraviesa la abertura de la campanada. El marco también corta el chorro de sal.

Liberarlo otorga 1.800 XP base y registra la placa de la guadaña en el diario. El objeto se puede recoger durante dos minutos. La elección entre alarma y pétalos en Mind Focus entrega 500 XP fijas una sola vez. Bronce reaparece a los 15 s y espera mientras decides. [Expediente y acciones de Bronce](./Fabrica%20de%20modelos/ciclos/bronce.md).

**Baphomet** ocupa la caldera de la segunda isla en Q9. El duelo se abre al terminar Q8, liberar a Sárak y entrar en el patio del templo.

En la [mesa de la Fábrica](./Fabrica%20de%20modelos/visor.html), selecciona **Baphomet** y elige **combo de guadaña** o **media luna**. El [archivo de Blender](./Fabrica%20de%20modelos/modelos/baphomet/modelo.blend) contiene la armadura de pose, las dos láminas y marcadores de animación. La [ficha](./Fabrica%20de%20modelos/modelos/baphomet/ficha.json) registra las referencias y los hitos de cada acción.

El plano **Rostro** muestra el brillo turquesa de los ojos. **Corte vertical** encuadra el remate de Verdugo. En Blender, las claves de forma de **Estela de la guadaña** dibujan el recorrido de la hoja. El visor y el juego añaden la tinta, el fuego animado, las chispas y los halos con GLSL.

El progreso experimental de combate, energía, exploración y tutorial usa `progress-alba-test-1` por personaje. Si falta un registro, se lee el correspondiente de `progress-v2`. El listado de personajes y sus atajos siguen compartidos.

Cuna del Alba comienza con la misión de iluminar su gran loto. Una ruta de luces y el botón **Seguir la ruta luminosa** ayudan a navegar hacia una fuente y a realizar la primera entrega. Después se explica cómo lanzar el orbe y leer su señal de proximidad; el tutorial exige que el orbe detecte una fuente real. Completar la carga del gran loto tras esa lección revela la zona y la Isla del Alba. El progreso del tutorial se guarda en `flamming-lottus-tutorial-v1`; las partidas que ya activaron el primer checkpoint comienzan en la llegada a la isla.

La isla incluye un embarcadero, costa, colinas suaves, senderos y **ocho zonas de caza** señalizadas: Pradera del Despertar, Bosque de Seda, Claro de las Luciérnagas, Terrazas de Ámbar, Jardín de Bruma, Lomas del Viento, Santuario Lunar y Mirador del Alba. Los claros están separados y aparecen en el mapa al revelarse la isla.

En la **Pradera del Despertar** habitan 18 slimes rubí alados. Haz clic derecho o toca un slime para atacarlo. Cada uno otorga 50 XP base y reaparece en su punto de origen 40 segundos después de morir. Cada baja tiene tres tiradas independientes de botín: 80 % de entregar entre 1 y 4 GP, 10 % de soltar una espada gastada y 30 % de soltar una manzana. La flecha inflige daño al impactar. Las barras sobre Náyade y los slimes muestran el HP actual, y cada golpe muestra el daño efectivo sobre el enemigo. El cuerpo queda en el suelo durante un minuto. Acércate con Náyade y usa **Saquear cuerpo**, clic derecho o un toque sobre los restos para recoger el botín. Tras el saqueo o al cumplirse el minuto, los restos se desvanecen. **Comer manzana** recupera un 15 % del HP máximo hasta el límite de vida. En **Equipo y botín** puedes ver tu botín y vender cada espada por 2 GP.

Al desembarcar con **I** y alcanzar el muelle o la costa, la elfa aterriza con las alas desplegadas. En tierra corre a **4,6 m/s** con WASD o el timón. **Shift / Esprint** sube a **6,2 m/s** y un desplazamiento corto del timón permite caminar. **Espacio / Saltar** alcanza unos **1,87 m** sobre el punto de partida y permite dirigir el movimiento en el aire. **F / Subir** retoma el vuelo y **C / Bajar** permite aterrizar. Sobre el mar conserva el vuelo rasante. La última etapa del tutorial termina al alcanzar tierra firme en la isla.

Con un enemigo seleccionado, **W** acerca a Náyade, **S** la aleja y **A / D** la mueven alrededor del blanco. Mantén una dirección y pulsa **Espacio** para dar un salto con voltereta en esa dirección. También funciona en diagonal, en vuelo y con el timón táctil y el botón de salto. Puedes seguir disparando dentro del alcance del arco.

Antes de morder, el slime se comprime y se gira hacia Náyade. Si la alcanza al lanzarse, aparece un destello en el lado del impacto y un número rojo sobre su barra de vida con los puntos perdidos. Salir de su alcance durante la preparación permite esquivar el mordisco.

Terreno y puntos de caza: `src/island.js`; malla y decoración: `src/island-visual.js`; progresión: `src/tutorial.js`; ayuda en pantalla: `src/Tutorial.jsx`.

## Blood Elf Hunter, nigromante y compañeros

| Escena editable | Movimiento y habilidades |
| --- | --- |
| [Blood Elf Hunter](Fabrica%20de%20modelos/modelos/blood-elf-hunter/modelo.blend) | El arco fénix lanza flechas de cristal escarlata. Cada flecha deja una ola azul con espuma blanca, también en el disparo doble y en Triple Shot. |
| [Wargo de sombras](Fabrica%20de%20modelos/modelos/wargo/modelo.blend) | El lobo negro de ojos ámbar encadena un barrido izquierdo, un zarpazo ascendente, una mordida en salto y una caída con ambas garras. La espuma sigue cada ataque. |
| [Nigromante](Fabrica%20de%20modelos/modelos/nigromante/modelo.blend) | Alterna cuatro gestos de varita para lanzar el mismo cometa de amatista. La invocación, Pacto de hueso, Maldición sepulcral y Filo espectral tienen efectos propios. |
| [Guerrero esquelético](Fabrica%20de%20modelos/modelos/guerrero-esqueletico/modelo.blend) | Se recompone desde los restos. Cada guerrero tiene su propia fase de ataque y de guardia. |

Cada carpeta incluye el modelo de juego en GLB, la referencia, la ficha de movimientos y los shaders GLSL. Las dos elfas comparten con el orco chamán las medidas y los puntos de articulación de las alas definidos en `Fabrica de modelos/lib/alas.mjs`.

### Personaje y controles

La nigromante desembarca con el equipo en las manos. Pulsa **Q** para guardar la varita en diagonal en la espalda y colocar el escudo encima. Vuelve a pulsar **Q** o da una orden de ataque para sacar ambos. Los lanzamientos se alternan en orden directo, lateral, ascendente y descendente.

El panel inferior muestra vida, maná, atributos, daño, alcance y tiempo entre ataques. El anillo alrededor del retrato indica la experiencia ganada en el nivel actual. Pasa el cursor, enfoca o toca el retrato para ver cuánta XP falta.

Cada nivel añade automáticamente 2 de fuerza, 3 de agilidad, 2 de inteligencia, 30 HP y 20 de maná base. Recibes 5 puntos libres de atributo y 1 de habilidad por nivel, más 2 de habilidad cada cinco niveles. **Asignar atributos** permite repartir los puntos y **Árbol de habilidades** muestra el efecto de cada rango. En **Destrezas** puedes consultar el bono de XP y en **Atajos** ajustar las ranuras.

Náyade conserva su partida como Blood Elf Hunter. Al apuntar, las piernas siguen el desplazamiento y el torso acompaña el arco. En vuelo, las puntas de las alas siguen el batido de los hombros con un ligero retraso.

- **I / Desembarcar** ancla el velero. Al pulsar de nuevo **I / Volver al velero**, Náyade levanta el vuelo, regresa al barco y embarca al llegar. Usa los controles de movimiento o pulsa **I** para cancelar el regreso.
- En vuelo, Náyade se inclina ligeramente y las puntas de sus alas dejan una breve estela carmesí y dorada. **Shift** con una dirección acentúa la inclinación. En pantalla táctil, activa **Inclinarse** y mueve el timón.
- **Espacio / Impulso:** impulso vertical de aleteo; después recupera la altura de vuelo anterior.
- **F / Subir** y **C / Bajar:** mantener para volar verticalmente; al soltar mantiene la altura. Al bajar al mínimo conserva el vuelo rasante, con una separación visual de 1,1 m sobre las olas y las botas suspendidas. La cota 0 sigue representando el plano de navegación del mar para el mapa, la energía y los accesos. Altura máxima del prototipo: 60 m.
- **T, clic/toque, R:** seleccionar, lanzar y transportarse al orbe ilusorio. El salto mueve al personaje y conserva la posición del velero anclado. Durante el vuelo llega a la altura del orbe.
- El mapa muestra un ancla en la posición del velero. La pausa y el mapa suspenden el movimiento; perder el foco libera los controles.

Las elfas se articulan en `Fabrica de modelos/lib/elfas.mjs`. El juego combina sus gestos con el desplazamiento en `src/character.js` y `src/character-motion.js`. Los controles están en `src/CharacterControls.jsx`. Al recargar, el personaje vuelve a aparecer a bordo.

## Actualización del 26 de octubre de 2026

Cambios incorporados desde la versión publicada en GitHub con el commit `ed97dc5`:

- **Orbe ilusorio:** habilidad de exploración y movilidad con 300 m de alcance, velocidad de 20 m/s y teletransporte al orbe. Se selecciona con T o su icono y se lanza mediante clic o toque, en línea recta, sin guía de apuntado ni cola. Recarga de 1 segundo desde que desaparece, icono cian/violeta, anillo de vuelo y cobertura de recarga.
- **Detección de energía:** señales de proximidad independientes para el velero y el orbe, con intensidades por distancia y tamaño de la fuente. El salto busca una llegada segura y desplaza la cámara con aceleración y frenado suaves.
- **Navegación móvil:** timón de pulgar, destinos mediante toque en escena o mapa, arrastre de cámara y botones para detener, centrar y ajustar el zoom.
- **Colisiones del velero:** comprobación de todo el desplazamiento para impedir atravesar lotos, deslizamiento con control manual y detención de rutas automáticas bloqueadas.
- **Mapa del mundo:** vista ampliada con M, ocho zonas con IDs estables, filtros y catálogo ampliable de islas, dungeons, hunting zones, tesoros, quests, grandes lotos y accesos entre niveles. Los lugares distinguen revelado, visita y finalización; los secretos y el contenido aún no disponible permanecen ocultos según sus reglas.
- **Premios de grandes lotos:** revelar la zona y activar un checkpoint permanente, con aviso de recompensa y anillo en la escena. Viaje gratuito entre checkpoints activos, desde 30 m del origen, con llegada segura y sin sumar distancia navegada ni generar una estela entre destinos.
- **Cinco cotas jugables:** mar, dos niveles de cielo y dos submarinos. Ciclones y remolinos conectan las cotas adyacentes mediante 64 extremos de acceso repartidos entre las ocho zonas. E o un botón cercano inicia el transporte; hay conexiones de regreso y navegación, cámara y orbe conservan la cota actual.
- **Exploración progresiva:** la niebla del mapa se despeja al navegar y se guarda por nivel. Restaurar el gran loto revela su zona y accesos en las cinco cotas. El mapa pausa la simulación y los traslados sin perder el rumbo previo.
- **Persistencia y preparación de contenido:** progreso de exploración separado del escenario y la energía, recuperación de checkpoints de partidas anteriores, inicio de partidas nuevas en Cuna del Alba y catálogo `pointsOfInterest` validado. Se incluyen el plan del primer sprint, el historial del orbe y el backlog priorizado.

Validación de esta entrega: **84 pruebas automáticas aprobadas**, compilación de producción correcta y revisión en navegador de escritorio, móvil de 390/320 px y pantalla completa horizontal. La isla tutorial, el personaje fuera del velero y el combate con daño del orbe siguen pendientes; los accesos transportan actualmente al velero.

| Control | Acción |
| --- | --- |
| WASD / timón táctil | Navegar en la cota actual |
| Clic derecho / toque en la escena | Marcar un destino de navegación |
| T / icono del orbe | Seleccionar o cancelar el orbe |
| Clic izquierdo / toque con el orbe seleccionado | Lanzar hacia el punto elegido |
| R / icono durante el vuelo | Teletransportarse al orbe |
| H / Cancelar | Cancelar el apuntado del orbe |
| M / Mapa | Abrir o cerrar el mapa del mundo |
| E / botón del acceso | Usar un ciclón o remolino a menos de 20 m |
| Escape | Cerrar el mapa o detener el velero en la escena |

## Navegar con el velero

La aplicación comienza en **Navegar**, con el velero **Espíritu de seda** junto al loto. Es el personaje controlable: un casco curvo de madera lacada azul grafito, pequeñas placas, bordes cobrizos, mástil con aparejos, asientos, timón y farol cian. Su estilo ciberpunk conserva las texturas procedurales, el tramado de 16 bits, la seda y los contornos de tinta del loto. Cambiar la paleta en **Contemplar loto** actualiza también la vela. El casco flota, la vela se hincha y su borde ondea.

La carga del loto enciende circuitos cian y magenta sobre el casco, la cubierta, el mástil y la vela. Los pulsos recorren los circuitos y aparecen descargas cortas alrededor de la flor y los bordes; su intensidad aumenta con la carga y se apagan al agotarse. El enlace entre lotos usa filamentos de tinta luminosa con ramificaciones ancladas al trazo principal y pulsos que viajan del emisor al receptor. La forma se interpola entre descargas para evitar saltos bruscos. Estos efectos comparten geometrías y no añaden luces a la escena.

La cámara sigue al velero en tercera persona, desde atrás y ligeramente elevada. Arrastra para mirar alrededor. Al navegar vuelve suavemente detrás del rumbo. Usa la rueda o los botones **+** y **−** para ajustar el zoom entre 7 y 32 metros a bordo. A pie y en vuelo puedes acercarte hasta **85 cm**. En primer plano la cámara se centra en la cabeza del personaje.

- Haz clic en la escena para tomar el timón. **WASD** mueve el velero respecto a la cámara, con giro suave, aceleración y frenado.
- **Clic derecho sobre el agua** marca un destino con anillos luminosos. El velero navega hasta él y frena al llegar. WASD cancela ese destino y devuelve el control manual.
- **Esc** o **Detener velero** detiene la navegación. **Centrar cámara** recupera la vista desde atrás.
- El velero colisiona con los lotos visibles al nivel del mar, incluso si están sin energía. La colisión usa el diámetro configurado de la flor y un radio de seguridad de 2,5 m para el bote; comprueba todo el trayecto para evitar atravesarlos a alta velocidad. Con WASD permite deslizarse por los bordes. Si un loto bloquea un destino automático, el bote se detiene y pide un nuevo rumbo; no calcula rutas para rodearlo.
- **Volver junto al loto** devuelve al personaje al punto de partida. Las posiciones de los objetos del escenario se conservan; el velero comienza junto al loto al recargar.
- Velocidad inicial: **4,8 m/s**, ajustable de 0,5 a 12 m/s en pasos de 0,1 m/s. El personaje permanece en su cota actual y dentro del radio del mapa.
- La carga multiplica la velocidad base por `1 + carga/capacidad`: con la base de 4,8 m/s, el bote navega a 4,8 m/s vacío, 7,2 m/s al 50 % y 9,6 m/s lleno. Conserva movimiento sin energía y acelera/frena suavemente.
- La pausa detiene el desplazamiento, la vela, la flotación y la estela; la cámara sigue disponible.

La estela deposita pinceladas inspiradas en Ōkami sobre el recorrido real. Cada marca tiene puntas afiladas, bordes de tinta oscura, fibras y cortes de pincel seco, con pigmento azul plateado bajo la luna y cálido al ocaso. Las muestras se distribuyen por distancia, siguen también los rumbos diagonales, se ensanchan y desaparecen en 6,5 segundos. Permanecen sobre el agua al alejarse el barco; volver al origen inicia un trazo nuevo. La pausa congela las marcas y su desvanecimiento. La estela, el velero y el farol comparten los reflejos del mar. El mapa de coordenadas sigue disponible en **Construir escenario**, con su cámara de vuelo libre.

### Navegación táctil

En móvil, **toca el agua para marcar un destino** o arrastra la escena para girar la cámara. El gesto necesita superar un pequeño umbral antes de convertirse en arrastre, evitando que una pulsación haga girar la vista. El **timón de pulgar** mueve el velero respecto a la cámara, con velocidad proporcional a su desplazamiento; al soltar, el bote frena. El control manual cancela el destino automático. Los botones Detener, Centrar, + y − permiten controlar la navegación y el zoom sin teclado. Pausar, ocultar la pestaña o perder el foco libera el timón.

El **mapa de zonas también admite toques y clics** para navegar: transforma la posición del dedo al espacio del mapa, marca el destino y dibuja el rumbo desde el bote. Tocar fuera del círculo no cambia el destino. Deslizar la página sobre el mapa conserva el desplazamiento normal.

## Orbe ilusorio

En Navegar, enfoca la escena y pulsa **T** o el icono inferior para seleccionar el orbe. **Haz clic izquierdo o toca la escena para lanzarlo directamente en esa dirección**, en línea recta desde la posición actual del velero y dentro de su cota. No se muestra flecha, línea de apuntado ni punto de destino. Arrastrar no dispara ni curva el recorrido; la rueda sigue controlando el zoom de la cámara. El clic debe intersectar el plano de navegación de la cota actual, debajo del horizonte. **H**, T, clic derecho, una segunda pulsación del icono o el botón Cancelar descartan la selección. Pausa, pérdida de foco o de captura del puntero interrumpen una pulsación pendiente sin disparar.

El orbe recorre hasta **300 m**, a **20 m/s** (hasta 15 segundos de vuelo), y desaparece al terminar el trayecto o alcanzar el borde navegable. Solo puede existir uno. No consume la carga del bote y atraviesa los lotos para explorar sus emisiones. La dirección queda fijada al lanzar.

El **botón inferior** selecciona o cancela el apuntado y, durante el vuelo, permite **teletransportarse**; R también ejecuta el salto. El icono representa una esfera de energía cian y violeta, con un núcleo luminoso, bruma interior animada y reflejos. El nombre, el estado y las señales de proximidad aparecen junto al botón; la ayuda se muestra al pasar el cursor o recibir foco de teclado.

Durante el vuelo, un **anillo alrededor del icono se consume** y aparecen los segundos restantes; el último segundo y medio se destaca en rosa. Al desaparecer el orbe, el anillo se reemplaza por una **cobertura roja que desciende durante 1 segundo de recarga**. El orbe en la escena es una esfera luminosa sin cola ni estela. Conserva las señales de proximidad y los destellos de disolución y llegada del salto etéreo. Los efectos respetan la pausa y no añaden luces a la escena; la animación del icono también respeta la preferencia de movimiento reducido.

Los givers visibles, al nivel del mar y con energía disponible emiten una esfera de detección: small **50 m**, small-mid **60 m**, mid **70 m**, big **80 m**, giant **90 m** y huge **100 m** de radio. No depende del detalle gráfico ni de que el loto esté en pantalla. Cada tramo de **10 m** hacia el centro aumenta la intensidad. El orbe muestra pulsos verdes más intensos y frecuentes; el indicador muestra barras y la franja aproximada de distancia de la señal más fuerte. Los takers y las fuentes agotadas no emiten una señal de recarga.

El velero también detecta las emisiones con las mismas franjas de proximidad, incluso durante la recarga del orbe. Al pasar cerca de una fuente, se expanden ondas con forma de pétalos que siguen el oleaje. Son turquesa junto al orbe, verdes junto al casco cuando detecta un loto y violetas cuando el casco repite la señal del orbe. Las ondas ganan brillo y frecuencia al acercarse y se desvanecen al salir del alcance.

Pulsa **R** durante el vuelo para transportar el velero a la posición actual del orbe y consumirlo. El velero llega a las coordenadas X/Z del orbe dentro de su cota actual. Si coincide con un loto, se busca agua libre cercana con espacio para el casco, dentro del mapa. Si no existe una posición segura, el traslado se rechaza y el orbe sigue volando. El traslado detiene el bote y cancela su destino sin sumar distancia navegada ni dibujar una estela entre ambos puntos. La cámara parte de su posición y orientación actuales y empieza a viajar inmediatamente hacia la nueva posición de seguimiento, con un máximo de 130 m/s. Las rampas cortas y suaves de aceleración y frenado dejan un tramo de velocidad constante: un salto de 300 m tarda aproximadamente 2,6 segundos en recuperar el encuadre. La cámara y su punto de mirada se trasladan juntos, y el seguimiento normal continúa durante todo el recorrido. Centrar cámara permite recuperar la vista inmediatamente.

La **recarga de 1 segundo comienza al desaparecer**, por fin del vuelo o por traslado; durante el vuelo no avanza. Pausa, modal y pestaña oculta suspenden el vuelo y la recarga. Cambiar de modo o volver al origen disipa el orbe e inicia su recarga. La habilidad es temporal y no se guarda al recargar la página.

La simulación está en `src/illusory-orb.js`, los controles en `src/orb-controls.js`, los efectos en `src/orb-visual.js` y el indicador en `src/OrbHUD.jsx`. Las pruebas cubren alcance, dirección del clic, emisiones por distancia, recarga de un segundo, pausa, cancelación, controles táctiles y aterrizajes seguros.

## Ciclones, remolinos y niveles jugables

El velero puede explorar las cinco cotas del mundo: **Submarino 2 (−30 m), Submarino 1 (−15 m), mar (0 m), Cielo 1 (+15 m) y Cielo 2 (+30 m)**. La navegación horizontal, los destinos, la cámara y el orbe conservan la cota actual. En esta etapa el velero es el personaje controlado también en cielo y subsuelo; el personaje fuera del barco se añadirá después.

Cada una de las ocho zonas tiene conexiones de ida y vuelta entre las cotas adyacentes. Los **ciclones** conectan mar ↔ Cielo 1 ↔ Cielo 2; los **remolinos** conectan mar ↔ Submarino 1 ↔ Submarino 2. En total hay 64 extremos de acceso. Sus espirales, embudos, anillos y flechas señalan las corrientes en la escena sin añadir luces.

Acércate a **20 m** de un acceso y pulsa **E** o su botón para ascender o descender. El cambio anima el traslado durante 2,4 segundos de simulación, detiene el rumbo y disipa un orbe activo. No requiere que hayas restaurado el gran loto: puedes encontrar los accesos explorando. Hay retorno desde los cuatro niveles exteriores y no se activan automáticamente al pasar cerca. Una salida bloqueada se rechaza sin mover el velero.

El mapa ampliado tiene un selector para las cinco cotas. La niebla se despeja alrededor del recorrido, y el territorio explorado se guarda por separado para cada nivel. Los saltos y viajes revelan la zona de llegada, sin descubrir artificialmente el trayecto intermedio. Los lugares se descubren al acercarse en su misma cota; el orbe mantiene su detección de energía, pero no cartografía el mundo por sí solo.

**Iluminar el gran loto revela su zona completa en las cinco cotas y muestra sus ciclones y remolinos.** Los secretos mantienen su regla de descubrimiento individual. Las fuentes de energía aparecen en el mapa al explorar su área o revelar la zona; los grandes lotos siguen visibles como referencias para orientarse. Las partidas anteriores conservan sus desbloqueos y comienzan a registrar el territorio navegado con esta actualización.

Abrir el mapa o pausar congela también un transporte entre niveles. El orbe se lanza y teletransporta dentro de la cota actual. La energía no se transfiere desde lotos de otra cota y los checkpoints marítimos requieren estar al nivel del mar. El cielo tiene bruma y corrientes; el subsuelo usa partículas y niebla submarina. Recargar sigue iniciando junto al loto de origen al nivel del mar, sin borrar la exploración guardada de las otras cotas.

La red está en `src/world-passages.js`, las reglas de uso en `src/passage-travel.js`, los efectos en `src/passage-visual.js` y la cartografía progresiva en `src/world-discovery.js` y `src/MapFog.jsx`. Los accesos personalizados admiten `type: "cyclone"` o `"whirlpool"` y `destinationY`, que debe ser una cota adyacente a su `y`.

Verificación de esta ampliación: 84 pruebas automáticas aprobadas, compilación correcta y recorrido en navegador por las cinco cotas con retorno al mar. También se verificaron pausa durante el traslado, persistencia de la cartografía, revelado de accesos en todos los niveles y controles táctiles a 390/320 px y en pantalla completa horizontal.

## Mapa del mundo y checkpoints

Pulsa **M** o el botón **Mapa** para abrir la cartografía de las ocho zonas, numeradas desde el norte en sentido horario. **Escape**, M o Cerrar vuelven a la escena. El mapa ampliado pausa el mundo, la transferencia de energía y el orbe; al cerrarlo se conserva la pausa previa y se retoma el rumbo que estuviera activo. También funciona con teclado, touch y pantalla completa.

Cada gran loto restaurado revela los destinos principales de su zona y activa un **checkpoint permanente**. La flor iluminada recibe un anillo verde sobre el agua y aparece un aviso con acceso al mapa. La recompensa se registra una sola vez. Los grandes lotos completos de partidas anteriores recuperan automáticamente sus desbloqueos sin repetir el aviso.

Para viajar, acércate a **30 m de un checkpoint activado**, abre el mapa, selecciona otro checkpoint activado y pulsa **Viajar al checkpoint**. El viaje es gratuito. El velero llega al nivel del mar en agua libre junto al destino; si no hay una llegada segura, se rechaza el traslado. El viaje detiene el barco, cancela su rumbo y disipa un orbe activo con su recarga de 1 s, sin sumar distancia navegada ni unir ambos puntos con una estela. La cámara conserva la transición del salto etéreo.

El mapa admite **islas, dungeons, zonas de caza, tesoros, quests y grandes lotos**, con filtros y estados independientes de revelado, visitado y completado. Acercarte a un lugar puede descubrirlo antes de revelar toda la zona. Los secretos se excluyen de la revelación general; el orbe mantiene su detección de fuentes y no descubre estos lugares automáticamente. El contenido reservado o todavía no disponible permanece oculto. La isla tutorial está reservada para el próximo sprint; todavía no existe como isla jugable.

Las partidas nuevas comienzan en **Cuna del Alba**, cerca de una fuente. Las partidas existentes conservan la ubicación de su loto de origen. Los desbloqueos se guardan por separado en `flamming-lottus-exploration-v1`: zonas reveladas, checkpoints, estado de los lugares y último checkpoint usado. El último checkpoint no modifica todavía la regla de aparición al recargar.

### Añadir lugares por zona

`src/world-content.js` define los tipos y las reservas de contenido. El escenario admite un array `pointsOfInterest`, que se valida, conserva al editar y se incluye en el JSON exportado. Cada punto necesita un ID estable, `zoneId` de 1 a 8, tipo, nombre y posición X/Y/Z dentro de su sector. Los puntos del editor con `kind: 'anchor'` siguen siendo referencias independientes.

```json
{
  "id": "zone-1-island-tutorial",
  "zoneId": 1,
  "type": "island",
  "name": "Isla del Alba",
  "x": 96,
  "y": 0,
  "z": -230,
  "reveal": "initial",
  "available": false,
  "discoveryRadius": 35,
  "visitRadius": 12
}
```

`reveal` admite `initial` (visible al comenzar), `zone` (revelado por el gran loto) o `secret` (solo descubrimiento individual). `available` se activa cuando el contenido existe en el mundo. Los tipos son `island`, `dungeon`, `hunting-zone`, `treasure`, `quest`, `cyclone` y `whirlpool`; los dos últimos requieren `destinationY` para conectar cotas adyacentes. Los `great-lotus` se obtienen de los ocho objetivos reales del escenario. Una zona revelada incorpora automáticamente los nuevos destinos disponibles con regla `zone`. Añadir un marcador no construye su isla, dungeon, misión o combate: esas entidades se incorporan en sus sprints correspondientes. Los ciclones y remolinos sí tienen representación e interacción en la escena.

La lógica comprobable está en `src/world-progress.js` y `src/checkpoint-travel.js`; el mapa en `src/WorldMap.jsx`. Las pruebas cubren migración, descubrimientos, secretos, persistencia, llegada segura a los ocho checkpoints y compatibilidad con el orbe.

## Lotos de energía y progresión

El loto de cubierta empieza con 100 unidades de capacidad y 40 segundos de autonomía completa. Recibe energía de los **givers** y restaura los **takers**. El progreso se gana por unidades entregadas. Llegar a cero apaga sus efectos sin perder nivel. La barra de energía permanece sobre la escena, también en pantalla completa.

| Nivel | Unidades entregadas acumuladas | Capacidad | Autonomía completa | Escala |
| --- | ---: | ---: | ---: | ---: |
| 1 | 0 | 100 | 40 s | 1 |
| 2 | 100 | 140 | 90 s | 1,15 |
| 3 | 250 | 190 | 140 s | 1,30 |
| 4 | 500 | 250 | 200 s | 1,45 |
| 5 | 900 | 330 | 270 s | 1,60 |
| 6 | 1600 | 430 | 330 s | 1,60 |
| 7 | 2600 | 560 | 400 s | 1,60 |
| 8 | 4200 | 720 | 480 s | 1,60 |

En **Construir escenario → Lotos de energía** puedes crear, seleccionar, editar y eliminar hasta 320 lotos adicionales al nivel del mar. Configura nombre, rol, tamaño, diámetro real, paleta, capacidad, energía inicial, transferencia por segundo, rango y regeneración. El mapa de navegación muestra los ocho sectores de 45°, sus nombres, las reservas y la posición del bote.

El mundo se siembra automáticamente con 60 lotos (52 givers y 8 takers), además del loto de origen. Cada zona tiene una misión: recoger energía de sus fuentes pequeñas y cargar completamente su único taker huge. La migración a `zonesVersion: 2` reemplaza la antigua siembra de 160 lotos y conserva los objetos manuales, los puntos de referencia y el progreso del bote. La marca evita repetir la siembra o recrear lotos eliminados.

| Zona | Nombre | Givers | Objetivo huge |
| --- | --- | ---: | ---: |
| 1 | Cuna del Alba | 3 | 160 u |
| 2 | Jardín de Bruma | 4 | 280 u |
| 3 | Bahía de Seda | 5 | 450 u |
| 4 | Mareas de Ámbar | 6 | 650 u |
| 5 | Santuario Esmeralda | 7 | 900 u |
| 6 | Mar de los Colosos | 8 | 1200 u |
| 7 | Abismo Estelar | 9 | 1600 u |
| 8 | Corona del Loto | 10 | 2100 u |

Cada sector aumenta la reserva de sus fuentes y la demanda de su objetivo. Los givers mezclan al menos tres tamaños y siempre son más pequeños que el taker. Sus reservas suman aproximadamente 1,8 veces la demanda del objetivo, dejando margen para los viajes. Los objetivos posteriores requieren varias entregas y conservan su carga parcial. Las zonas están abiertas, sin barreras de acceso.

Al entrar o cruzar a una zona aparece su nombre en una etiqueta durante 3,4 segundos. La stamina está centrada en la parte inferior de la escena, también en pantalla completa y móvil. Al pasar el cursor sobre un loto se muestra su nombre, rol, tamaño, unidades actuales/capacidad y tasa: carga restante en givers y carga recibida en takers. La selección usa volúmenes simples a 10 Hz y funciona con modelos detallados e instancias.

| Tamaño | Diámetro inicial | Capacidad inicial del taker |
| --- | ---: | ---: |
| small | 2 m | 10 u |
| small-mid | 3 m | 20 u |
| mid | 5 m | 35 u |
| big | 8 m | 60 u |
| giant | 13 m | 100 u |
| huge | 20 m | 160 u |

Estos valores son editables. Los givers manuales empiezan llenos con 20 veces la capacidad de su tamaño, transfieren 10 u/s y regeneran 1 u/s mientras no son el enlace activo. Los takers manuales empiezan vacíos y reciben 5 u/s. El rango por defecto es 30 m. La siembra ajusta capacidades y tasas por zona, y usa un rango de 24 m en los objetivos huge.

Cada unidad transferida se descuenta del emisor. Solo existe un enlace activo: se mantiene mientras sea elegible; después se elige el más cercano. Un bote lleno puede pasar de una fuente a un taker cercano. Los lotos ocultos o fuera del nivel del mar no enlazan. Fuera de un enlace el bote consume capacidad/autonomía por segundo. La transferencia suspende ese consumo pasivo.

En todos los lotos, la saturación, la emisión y la opacidad del aura siguen la fracción energía/capacidad. A cero quedan en blanco y negro, sin aura, luz ni movimiento de pétalos o flotación propia. Recibir energía reactiva gradualmente sus efectos y movimiento. Los takers completos dejan de extraer, aumentan la saturación y multiplican por 2,4 su emisión y aura para destacar el objetivo restaurado. La carga parcial se conserva. El loto de cubierta crece hasta una escala máxima de 1,60.

Los temporizadores usan segundos activos independientes del ritmo de animación; pausa, modal y pestaña oculta suspenden la transferencia. El escenario se guarda en `flamming-lottus-world-v1` y el progreso en `flamming-lottus-energy-v1`, en localStorage. Recargar recupera ambos; editar atributos de un loto reinicia su reserva según la configuración. El JSON exportado contiene el escenario y las energías iniciales.

La lógica está en `src/lotus-energy.js` y la siembra en `src/world-zones.js`. Los antiguos helpers de `lotus-resonance.js` permanecen por compatibilidad; la escena utiliza el nuevo sistema.

## Escenario marino y modo de construcción

En **Construir escenario** está disponible la cámara de vuelo libre y **Contemplar loto** centra la vista orbital en la flor. El loto conserva su coordenada guardada. El espacio de trabajo es un círculo de **3.000 metros de radio** (6 km de diámetro). El mar continúa más allá de ese límite. Una unidad del mundo equivale a un metro.

En la rama experimental, abre **Construir escenario → Vistas del bosque** para mirar la isla II desde la costa, la pradera, el estanque de T2 o la caldera. El selector de atmósfera permite ver la luna coral. Estas vistas conservan la posición del personaje y del velero.

Para llegar jugando, abre el mapa con **M**, selecciona **Cuna del Alba → Embarcadero del Pulgar → Marcar rumbo** cuando esté revelado. El amarre se encuentra cerca de X 298, Z −1455. Sigue el sendero hacia el Puente de la Costura y la caldera, en X 690, Z −1754. El bosque contiene 55 monstruos de ocho especies, Koru en el dique y Eira en los cauces. Consulta las [coordenadas de los encuentros](./trama/PRUEBAS-ALBA-BOSQUE.md#17--criaturas-y-guardianes-del-bosque).

**Campaña del bosque.** Elige **Entrar al juego**. Tras resolver el Alba y encender el Gran Loto de Cuna del Alba, amarra en el Embarcadero del Pulgar y habla con Iria a bordo. Si el diario ya indica 0/4, pulsa **Desembarcar en el Pulgar**. Derrota a los cuatro escarabajos con aro dorado, vuelve al muelle, tira con Iria y toca la muesca. El mapa y el diario indican el siguiente objetivo. Puedes recuperar la ayuda en **Menú → Diario** y alternar Q4 y Q5 sin perder avances.

Tras entregar el tejido de Q8, toca el agua al sur de la caldera (X 690, Z −1719). Espera a que se apaguen las ocho luces y pulsa **Soltar la hebra de cobre** durante el silencio. Cruza el pórtico para enfrentarte a Baphomet. Si caes, puedes reintentar desde el borde. Tras vencer, vuelve a la Casa de los Ocho, siéntate con Iria y confirma uno de los dos finales. Si tu partida ya guardó la victoria, puedes ir directamente a cenar. El título, la carta y el acabado de clase se conservan por personaje.

**Encargos opcionales.** Abre el diario y despliega **Encargos opcionales**. Cala ofrece S1 tras Q2 y S4 tras Q8 en la Casa de los Ocho. Nilo ofrece S2 tras Q3 en el taller. Iria ofrece S3 tras Q6 junto al colmillo del elefante. Puedes cambiar de encargo y volver a la historia sin perder avances. Para llevar el pliego a pie a la Aguja, espera la bajamar en el muelle o en el taller. También puedes volar o entregar desde el velero junto a la boya. Consulta el [recorrido por misión](trama/PRUEBAS-ALBA-BOSQUE.md#19--encargos-y-cena).

**Una pista en la costa.** Tras Q1, espera la bajamar junto al cabo azafrán de la Barquera. Sube a la palma y mira hacia el sureste. Puedes seguir el destello sin abandonar tu encargo.

**Una pista en el bordado.** Después de Q5, vuelve a leer el recuerdo de Nilo en Menú → Diario. Busca una pluma en la orilla sureste del islote del Viento, al noroeste del bosque. Desde tierra puedes encuadrar la vista a mano o usar la ayuda de cámara.

**Práctica de Baphomet.** En el servidor de desarrollo, selecciona tu personaje y pulsa **Desafiar a Baphomet · Práctica sin guardar**. Aparecerás 29 m al sur del jefe con el nivel y el equipo del perfil. Si caes, reapareces en el borde del patio. Al salir al menú se descarta el progreso de la práctica, incluidos objetos, experiencia y posición.

Coordenadas: **X** crece hacia el este, **Z** hacia el sur y **Y** hacia arriba. El origen `(0, 0, 0)` está en el centro del área al nivel del mar. Las cinco cotas están separadas por 15 metros:

| Cota | Y |
| --- | ---: |
| Elevado 2 | +30 m |
| Elevado 1 | +15 m |
| Nivel del mar | 0 m |
| Submarino 1 | −15 m |
| Submarino 2 | −30 m |

El mapa permite elegir X/Z con ajuste de 25 m. Los campos numéricos permiten posiciones precisas; se rechazan puntos fuera del círculo. La vista 3D conserva la textura y los reflejos del mar, sin cuadrícula ni anillos de nivel. El mapa lateral mantiene las referencias de coordenadas.

Selecciona una cota y una posición para crear un punto con nombre, actualizarlo o eliminarlo. Estos puntos son referencias para futuros objetos interactivos. **Situar loto aquí** coloca la flor y sus hojas en esa coordenada. **Ir a esta coordenada** acerca la cámara al punto; **Vista superior** encuadra el área completa.

### Cámara de construcción

- Clic en la escena para enfocarla; arrastrar para mirar.
- **Rueda del mouse sobre la escena**: zoom suave; hacia adelante acerca y hacia atrás aleja. También funciona con el cursor capturado. El zoom ajusta el ángulo de visión entre 18° y 85° y conserva la posición de la cámara.
- **WASD**: desplazamiento horizontal.
- **E / Espacio**: subir. **Q / Ctrl**: bajar.
- **Shift**: velocidad ×4; la velocidad inicial es de 2 m/s para desplazamientos precisos cerca del loto. Una pulsación de 0,1 segundos recorre aproximadamente 20 cm. El panel ajusta la velocidad base de 0,5 a 120 m/s en pasos de 0,5 m/s.
- **Volar** o doble clic: capturar el cursor. **Esc**: liberarlo.
- La cámara vuela libremente entre las cotas y puede salir del área para observarla; el límite circular aplica a las posiciones de los objetos.

El mapa, los campos de coordenadas y los botones de navegación también funcionan con interacción táctil. El vuelo con WASD requiere teclado. En **Contemplar loto** se usan controles orbitales: arrastrar, rueda para acercar y arrastre secundario para desplazar el centro.

El diagrama se guarda automáticamente en `localStorage` del navegador y origen actual (host y puerto). Incluye los puntos y la ubicación/visibilidad del loto. **Exportar diagrama JSON** descarga una copia con unidades, radio y cotas; la importación desde la interfaz todavía no está implementada. El esquema y su validación están en `src/world-layout.js`.

## Modelo del loto

El loto tiene un **diámetro de referencia de 2 m**, equivalente a **1/1000 del diámetro del mapa**. Se mide sobre el círculo centrado en la flor que encierra sus pétalos al inicio y con apertura completa; la silueta varía de forma natural al animarse o cerrarse. La escala uniforme se aplica también a las hojas, el aura y las partículas. La luz, la sombra de contacto, las ondas locales y la cámara de acercamiento acompañan esa escala. La coordenada del loto conserva su posición y cota.

Jardín digital interactivo creado con React, Vite y Three.js. Flamming Lotus tiene nueve pétalos largos inspirados en colas de zorro y dos capas de pétalos cortos. Cada pétalo tiene grosor, bordes suaves y 19 articulaciones con ondas, torsiones y ritmos independientes.

Seis variantes de textura procedural de 192 × 384 píxeles por paleta aportan nervaduras en relieve, vetas de color, tramado SNES y puntas claras. Los materiales tienen un brillo suave de seda; el corazón pulsa y desprende partículas luminosas. La apertura se interpola para que el cambio entre brote y flor sea suave.

Los contornos de tinta, inspirados en Ōkami, se dibujan en el material de cada pétalo con un grosor irregular y bordes suavizados. Una brisa común genera ráfagas direccionales; las puntas reaccionan con ondas independientes, algo más amplias, y un aleteo fino. El renderizado sigue el refresco de la pantalla y adapta la densidad de píxeles cuando cae por debajo de 55 FPS para favorecer la fluidez. El rendimiento final depende de la GPU y la pantalla.

La paleta inicial Fuego combina rojos, naranjos y amarillos. El aura forma lenguas irregulares que ascienden, se estiran y responden al viento. Del centro nacen 128 esporas luminosas repartidas entre dorado, zafiro, rubí y esmeralda, con pequeñas variaciones de tono y brillo dentro de cada familia. Ascienden en espiral y se desvanecen. Aura, halo y esporas utilizan tres llamadas de dibujo, con animación de las partículas en GPU y sin posprocesado de pantalla completa. Respetan la pausa y la velocidad de la animación.

El loto descansa sobre un estanque verde jade con saturación moderada, ondas procedurales, pequeños brillos y sombra de contacto. El reflejo real de la escena se difumina y deforma con las ondas; se calcula a 256 × 256 y hasta 15 veces por segundo, también al mover la cámara, sin limitar el refresco de la escena principal. La base de la flor y las hojas flotan suavemente junto a la superficie, y el agua adapta su iluminación al modo nocturno.

La escena comienza en una noche despejada de luna llena, con textura lunar, halo tenue, estrellas de distintos brillos y centelleo suave. La luz lunar ilumina los pétalos y deja un reflejo plateado en el estanque. El cielo y las estrellas se dibujan en una sola pasada. Las texturas y paletas originales de los pétalos conservan sus colores. El selector de atmósfera permite alternar entre Luna llena y Ocaso; la pausa detiene también el centelleo.

## Rendimiento y estabilidad

Los lotos lejanos comparten dos llamadas de dibujo por pasada: flores y halos mediante `InstancedMesh`. Un pool de hasta tres flores cercanas reutiliza modelos con menos geometría y articulaciones, animados a 30 Hz. Ninguna flor del pool añade luces; la cantidad de luces de la escena se mantiene estable para evitar recompilar materiales durante el recorrido. El loto de origen usa detalle medio al navegar/construir y conserva el modelo completo en Contemplar loto.

Las texturas procedurales se comparten por paleta y variante, con un máximo de 18 pares por escena. Preparar una paleta nueva se reparte entre cuadros. Al reemplazar modelos se liberan esqueletos, geometrías, materiales y buffers de instancias; las texturas compartidas se liberan al cerrar la escena. Cambiar el detalle de un loto no modifica su energía ni su estado de restauración.

La densidad de píxeles se adapta normalmente entre 0,65 y 1,25, con un techo de 1,6 millones de píxeles que puede reducirla más en pantallas grandes; equipos lentos reducen el pool cercano a una flor. La interfaz recibe actualizaciones a 4 Hz y el progreso se guarda cada cinco segundos y al salir. Una pérdida del contexto WebGL suspende la simulación y permite restaurar la escena sin contabilizar el tiempo perdido como consumo de energía.

`sceneRef.current.getPerformance()` expone FPS, densidad de píxeles, flores detalladas, llamadas de dibujo, triángulos, geometrías, texturas y programas para diagnóstico. Las pruebas cubren el límite del pool, la reducción de geometría, las texturas compartidas y la conservación de color/aura con el renderizado por instancias.

## Desarrollo

```sh
npm install
npm run dev
```

## Producción

```sh
npm run build
npm run preview
```

## Verificación del modelo

```sh
node --test tests/*.test.js
```

Comprueba la continuidad de la malla, las normales, la deformación independiente, la pausa y la estabilidad del modelo en los extremos de apertura. También verifica las cotas, el límite circular, la recuperación del diagrama, el zoom y la normalización del movimiento diagonal. Las pruebas del velero cubren llegada al destino, control manual, frenado, límites y persistencia/desvanecimiento de la espuma sobre el recorrido. La resonancia comprueba alcance y selección de fuentes, carga y descarga lineales de 40 segundos, reconexión, independencia de la tasa de cuadros, anclaje del receptor al barco, apagado de las luces y geometría del enlace. La prueba numérica no sustituye la revisión visual en un navegador con WebGL.

Arrastra para girar y usa la rueda para acercar. Incluye tres paletas, apertura de pétalos, velocidad de animación, iluminación de amanecer o noche, pausa, ambiente sonoro sintetizado, pantalla completa y exportación PNG. Requiere WebGL. Las tipografías de Google Fonts tienen alternativas locales.

Al activar la pantalla completa en **Navegar** o **Contemplar loto**, `Konoha peace ost.mp3` se reproduce automáticamente en bucle infinito. La música se pausa al salir (incluido Escape). El modo de construcción no inicia esa música al entrar en pantalla completa.
