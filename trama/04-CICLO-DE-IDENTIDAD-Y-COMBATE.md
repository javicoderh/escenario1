# Etapa 11 · Ciclo de identidad, movimiento y combate

[Plan principal](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#impacto-y-ritmo) · [Bestiario](03-FICHAS-DEL-BESTIARIO.md#indice) · [Fábrica](../Fabrica%20de%20modelos/SKILL.md) · [Plantilla de trabajo](../Fabrica%20de%20modelos/plantillas/ciclo.md)

**Objetivo.** Poder reconocer al combatiente por su forma de entrar, golpear y recuperar el equilibrio, incluso en silueta. Desde la cámara de juego se debe entender quién ataca, dónde va a impactar, cómo esquivar y cuánto pesa la respuesta. Una criatura ligera puede encadenar giros en el aire. Un cuerpo de una tonelada puede impresionar más con dos apoyos y una frenada larga.

**Primer trabajo** · [Iguana dragón](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md) contra blancos de tres tamaños. Empezar por Stomp, seguir con el combo de cinco golpes y cerrar el resto del repertorio. Usar el [pecho de Baphomet](../Fabrica%20de%20modelos/ciclos/baphomet.md) como caso de escala extrema desde la primera vuelta.

## Qué define el piloto del estándar gráfico

Los cuatro personajes jugables actuales son ejemplos provisionales. El orco chamán sigue como referencia técnica de la Fábrica. La iguana dragón concentra el estudio detallado de esta etapa para definir el lenguaje visual de los futuros personajes de la historia.

En cada vuelta, distinguir el criterio que queremos conservar de la solución propia de la especie. Registrar el ejemplo en el expediente del piloto y dejar pendiente su validación hasta las auditorías física y visual.

| Criterio para los futuros personajes | Ejemplo de la iguana | Qué observar desde la cámara de juego |
|---|---|---|
| Silueta y dirección | La mano libre protege la cara y deja espacio para ver la garra que carga. | ¿Se entiende el ataque antes del destello? |
| Peso y apoyo | En Stomp, el pie toca el suelo antes de que la pelvis termine de bajar. | ¿Se distingue qué pierna recibe el peso? |
| Resultado del ataque | La tijera fallida prolonga el corte. El bloqueo frena la garra. | ¿Se distinguen el fallo, el acierto y la defensa sin mirar el daño? |
| Recuperación y movimiento secundario | La lengua vuelve a la boca mientras el cuello aún frena. La guardia se recompone por etapas. | ¿Se lee el final del gesto y la preparación del siguiente sin perder de vista al rival? |
| Dirección al cambiar de ataque | El último rayo conserva su dirección mientras la iguana recupera el rumbo para el zarpazo. | ¿Se distingue dónde terminó la descarga y hacia dónde se prepara el siguiente golpe? |

Las proporciones, las posturas y los tiempos se deciden para la anatomía y el carácter de cada personaje.

## Cómo ejecutar y retomar el ciclo

El agente coordinador selecciona un modelo y una acción. Cada rol recibe los archivos y las decisiones de la fase anterior. Los roles se pueden ejecutar en secuencia en la misma sesión. Los dos auditores revisan la misma versión y emiten veredictos independientes. Quien construye la animación deja evidencia para que la siguiente revisión pueda reproducirla.

1. Consultar la cola con `node "Fabrica de modelos/fabrica.mjs" ciclo`. Continuar el expediente en curso. Si se indica un modelo concreto, priorizarlo. Para abrir su registro por primera vez usar `node "Fabrica de modelos/fabrica.mjs" ciclo <id> iniciar`. Consultar la próxima tarea con `ciclo <id>`.
2. Guardar el avance en `Fabrica de modelos/ciclos/<id>.md`. Ese archivo conserva las casillas C1–C8, la matriz de acciones, el resultado de cada vuelta y la siguiente tarea. Mantener los nombres exactos de las acciones de la ficha JSON en la primera columna y añadir filas para las variantes. Si aparece una pose o estudio nuevo después de C1, el comando detecta la ausencia y pide reabrir el inventario. El plan principal registra los hitos del conjunto.
3. Recorrer C1–C2 por modelo y C3–C7 por acción, variante y transición. Actualizar la fila al terminar cada paso. Marcar la casilla global cuando se cubra todo su alcance. Al interrumpir una vuelta, escribir en **Reanudación** la acción, fase, archivo y decisión pendientes.
4. Si cambia el rig, el arma, la escala o el código compartido, reabrir las acciones afectadas en todos sus usuarios. Volver a revisar las dos auditorías sobre la nueva versión. Conservar el historial de la versión anterior.
5. Tras C8, tomar el siguiente modelo de la cola. Una criatura futura entra al crear su expediente. Un modelo generado desde código usa el mismo registro con su módulo como origen. Para equipo, escenas y criaturas sin combate, documentar las acciones aplicables y justificar las exclusiones.

### Tareas y entregas por rol

| Tarea | Responsable | Trabajo que recibe el siguiente rol |
|---|---|---|
| C1 · Inventario | Coordinación | Láminas, modelo, rig, shaders, código de juego, medidas, masas, repertorio, variantes y problemas actuales. Separar lo medido de lo propuesto. |
| C2 · Identidad | Dirección de movimiento | Tres rasgos de silueta, ritmo, apoyos, gesto distintivo, arma o emisor, blanco anatómico y límites de alcance. Describir cómo entra, falla, recibe daño y sale. |
| C3 · Estudio y coreografía | Coreografía | Estudiar cada acción según el [procedimiento de la Fábrica](../Fabrica%20de%20modelos/referencias/estandar.md#estudio-antes-de-animar). Guardar fuente, tramo observado, adaptación y tiempos. Dibujar preparación, contacto y salida. |
| C4 · Construcción | Rig y animación | Resolver pivotes, cadenas articulares, distribución del peso, trayectoria de raíz, agarres, mirada y movimiento secundario en Blender y en el módulo de poses. Preservar las proporciones de la lámina. |
| C5 · Implementación | Combate y arte técnico | Integrar desplazamiento, colisiones, alcance, ventanas de daño, empuje, reacción del receptor, sombreado y efectos. Sincronizar la simulación con la pose. Conservar el balance salvo encargo de ajuste. |
| C6 · Realismo físico | Auditoría física | Registrar acción, variante, fase, magnitudes, límite del modelo y desviación observable. Revisar contacto y recuperación de ambos cuerpos. |
| C7 · Impacto visual | Auditoría visual | Comparar la lámina, la silueta sin efectos y el resultado final a distancia jugable. Registrar vista, iluminación y momento en que se pierde o se refuerza la lectura. |
| C8 · Decisión | Coordinación | Aceptar, devolver al paso responsable o dejar pendiente con motivo y siguiente acción. Actualizar casillas y bitácora. |

**Regla de cierre.** Cada fila necesita dos resultados favorables sobre la misma versión, con evidencia. Los estados son *pendiente*, *corregir*, *conforme* y *no aplica* con justificación. Una prueba técnica satisfactoria deja abierta la valoración visual hasta observarla. El usuario realiza las pruebas de juego y aporta su valoración visual. Si falta evidencia, identificar la toma o comprobación necesaria y avanzar con las tareas independientes.

En la matriz, escribir `Conforme · evidencia` o `No aplica · motivo` con la referencia concreta a la bitácora. El comando comprueba que ninguna fila siga pendiente al marcar C6 o C7. Solo los auditores pueden determinar que la evidencia es suficiente.

| Hallazgo | Siguiente paso |
|---|---|
| Se confunde con otro combatiente o la silueta contradice la lámina | C2 · revisar identidad, luego C3 |
| Se pierde el ritmo, el giro no tiene apoyo o el salto resulta imposible | C3 · rediseñar preparación y trayectoria |
| Se estira una extremidad, atraviesa el torso o se despega el arma | C4 · corregir rig y agarre |
| El daño llega antes, el blanco es incorrecto o la raíz atraviesa un poste | C5 · corregir integración |
| La física funciona, pero el destello tapa la mano o el efecto parece débil | C5 · revisar el acento visual. Si falla la pose sin efectos, volver a C3 |
| Ambas auditorías coinciden y quedan ataques pendientes | C3 · siguiente acción. C8 solo al completar todas las filas |

Al corregir, cambiar una causa identificable y repetir la misma situación. Si dos vueltas reproducen el mismo fallo, registrar la limitación y replantear el enfoque antes de seguir. Mantener la última versión que funcionaba como comparación.

## Identidad y repertorio

Cada ataque describe seis tiempos. **Anticipación → impulso → ejecución → contacto o liberación → continuación → recuperación.** En un proyectil, separar la liberación de la llegada. Anotar por fase la duración, la distancia real, el apoyo, la orientación, la pieza activa, el efecto y el enlace permitido. Incluir también fallo, interrupción, giro, aterrizaje y respuesta al golpe. El movimiento de raíz y el controlador deben compartir un solo desplazamiento.

| Familia | Firma coreográfica propuesta | Contacto que la hace creíble |
|---|---|---|
| Bastón y acrobacia | Cambio de mano, pértiga, barrido circular y salida en diagonal | La punta se planta antes de que los pies abandonen el suelo. El agarre acompaña el giro. |
| Espada | Paso de esgrima, corte de cadera y retorno breve de guardia | El filo barre el plano del corte. El hombro y el pie frenan juntos. |
| Dagas y danza | Pasos cruzados, amago de hombros, giro de pivote y dos acentos a contratiempo | Una mano abre la guardia y la otra entra. Cada hoja tiene un arco y una ventana propios. |
| Arco y flecha | Tensión, salto lateral, breve suspensión y recepción rodada | La cuerda llega al anclaje antes de soltar. La flecha nace en la muesca y sigue su trayectoria. |
| Magia | Gesto de manos, foco de energía, cambio de nivel y liberación | El hechizo parte de la mano o del objeto. Cada pulso tiene emisor, vuelo y respuesta propios. |
| Arma pesada y guadaña | Preparación larga, giro completo, descarga y paso de rescate | La pelvis arranca antes del peso distal. El filo sigue avanzando tras el contacto. |
| Garras, alas y cuadrúpedos | Compresión, extensión, torsión, suspensión y aterrizaje | Garras o mandíbulas encuentran la superficie. Cola y alas compensan el giro. |
| Coraza, bloque y embestida | Pausa tensa, pocos pasos potentes y frenada que arrastra el peso | El apoyo cede antes que la masa superior. Los accesorios tardan en detenerse. |

La familia orienta el diseño. Asignar una combinación propia por individuo. Usar la destreza circense donde la anatomía la permita. Conservar el peso de un impacto fuerte incluso cuando la salida enlace con el siguiente golpe.

<a id="escala"></a>

## Tamaño, alcance y zonas de impacto

Antes de construir una acción, medir al atacante y al blanco en la escala real de juego. Registrar en metros ancho, alto y fondo, altura al hombro o cruz, altura del pecho, altura desde el suelo al emisor y alcance de la pieza ofensiva. Distinguir altura corporal, silueta con equipo y envergadura. Anotar masa en kg, pose de medición y cambios de tamaño por fase.

**Cada pareja atacante–blanco resuelve su alcance.** La zona preferente viaja con un hueso del rig. Transformar el anclaje local a coordenadas mundiales en la pose actual y buscar la superficie visible desde el atacante. Resolver distancia horizontal, desnivel y espacio para el arma antes de iniciar el gesto. Mantener la selección estable durante la descarga y seguir el movimiento real del blanco.

- **Blanco bajo.** Flexionar rodillas y bajar el plano del golpe. Evitar que la hoja atraviese el suelo.
- **Tamaño comparable.** Girar pelvis y tronco hacia tórax o centro corporal y colocar el apoyo a distancia de contacto.
- **Blanco alto.** Preparar un paso ascendente, salto, batido o apertura del jefe. Ante un torso fuera de alcance, reposicionar o fallar. Prohibir el impacto de pecho si solo se rozó la pierna.
- **Blanco aéreo.** Resolver altura en el instante de contacto. Separar los ataques de suelo, las armas de alcance y los proyectiles. El Stomp transmite la fuerza desde los apoyos y hace reaccionar el tronco.
- **Cobertura.** Si el arma o una defensa interceptan el golpe, mostrar el contacto real y aplicar las reglas de bloqueo. El punto de daño, el destello y la reacción deben coincidir con la pieza golpeada.

### Medidas observadas en los modelos actuales

Mediciones iniciales de geometría visible mediante [medir](../Fabrica%20de%20modelos/lib/medidas.mjs), con la pose de carga, antes de barras y efectos de escena. Incluyen piezas de equipo visibles. Volver a medir al cambiar de pose, escala o variante. Las zonas indicadas son decisiones de diseño por implementar.

| Modelo | Ancho × alto × fondo en m | Zona preferente y reto |
|---|---|---|
| Iguana dragón | 1,71 × 2,08 × 2,30 | Tórax entre hombros. Distinguir cola y alas. |
| Orco chamán | 2,69 × 2,44 × 0,96 | Pecho. El bastón y la bandolera cambian el perfil. |
| Cazadora | 2,65 × 2,58 × 0,62 | Torso entre alas y arco. |
| Nigromante | 2,62 × 2,58 × 1,32 | Torso visible. Resolver el escudo primero cuando cubra el blanco. |
| Wargo | 0,89 × 1,35 × 2,38 | Caja torácica detrás de los hombros. |
| Guerrero esquelético | 0,96 × 1,61 × 0,95 | Costillar siguiendo el eje de la columna. |
| Slimes rubí y jade | 2,25 × 1,52 × 1,55 | Núcleo del cuerpo elástico. Seguir la compresión y el salto. |
| Lobo de sombras | 1,18 × 1,77 × 2,99 | Centro de la caja torácica, detrás de la mandíbula. |
| Gólems de madera y obsidiana | 3,23 × 3,35 × 1,18 | Placa central del pecho. Distinguir los brazos que la cubren. |
| Dragones de arenisca y lunar | 2,74 × 3,83 × 8,90 | Pecho o flanco torácico. Separar el volumen largo de la cola. |
| Baphomet a ×2 | 6,44 × 8,17 × 5,67 | [Pecho móvil](../Fabrica%20de%20modelos/ciclos/baphomet.md) sobre Espina. En la pose inicial frontal se midió a unos 5,34 m del origen. |

### Medidas de diseño para los nuevos expedientes

Completar las dimensiones ausentes en C1 al construir la malla. Una medida de referencia humana de 1,75 m sirve para comparar láminas. Usar el tamaño real de cada clase al decidir la trayectoria.

| Criatura | Medidas del encargo | Blanco corporal o punto de interacción |
|---|---|---|
| [J0 · Bronce](03-FICHAS-DEL-BESTIARIO.md#bronce) | 2,40 m de alto · 4,80 m entre pinzas · 520 kg | Frente del caparazón entre pinzas. Campana y tenazas son piezas independientes. |
| [M1 · Escarabajo candil](03-FICHAS-DEL-BESTIARIO.md#escarabajo-candil) | 0,76 m de alto · 1,35 m de largo · 34 kg | Peto frontal y vientre al volcar. |
| [M2 · Mantis de bambú](03-FICHAS-DEL-BESTIARIO.md#mantis-bambu) | 1,92 m de alto · 52 kg | Tórax de bambú entre las raíces de las hoces. |
| [M3 · Sapo odre](03-FICHAS-DEL-BESTIARIO.md#sapo-odre) | 1,18 m de alto · 126 kg | Pecho bajo la garganta. Mantener la lectura de los sacos. |
| [M4 · Polilla vitral](03-FICHAS-DEL-BESTIARIO.md#polilla-vitral) | 1,05 m de cuerpo · 3,20 m de envergadura · 12 kg | Tórax bajo las antenas. Medir altura de vuelo y de repliegue. |
| [M5 · Pantera de líquenes](03-FICHAS-DEL-BESTIARIO.md#pantera-liquenes) | 1,02 m a la cruz · 2,65 m sin cola · 112 kg | Costado a la altura de la escápula. |
| [M6 · Ciervo del vaho](03-FICHAS-DEL-BESTIARIO.md#ciervo-vaho) | 1,55 m a la cruz · 2,20 m hasta las astas · 148 kg | Esternón bajo el cuello. Respetar la altura a la cruz. |
| [M7 · Custodio de laterita](03-FICHAS-DEL-BESTIARIO.md#custodio-laterita) | 2,85 m de alto · 690 kg | Placa pectoral entre hombros. Resolver la rueda como cobertura. |
| [M8 · Ninfa de la muda](03-FICHAS-DEL-BESTIARIO.md#ninfa-muda) | 1,46 m de alto · 64 kg | Tórax vivo entre las palas. Separar la muda y el cuerpo. |
| [J1 · Koru](03-FICHAS-DEL-BESTIARIO.md#koru) | 2,25 m a la cruz · 4,60 m de largo · 3,90 m entre puntas · 1.180 kg | Pecho bajo el yugo. Diferenciar la cornamenta del torso. |
| [J2 · Eira](03-FICHAS-DEL-BESTIARIO.md#eira) | 1,95 m a la cruz · 3,65 m hasta las astas · 310 kg | Caja torácica. Identificar el cuerpo real por la cinta. |
| [SAR · Sárak](03-FICHAS-DEL-BESTIARIO.md#sarak) | 3,10 m de alto · 5,80 m de largo · 11,60 m de envergadura · masa sin definir | Hebra de cobre y placas. Liberación narrativa sin daño. |

<a id="auditorias"></a>

## Dos auditorías sobre la misma versión

### C6 · Realismo físico

- [ ] Medir alcance horizontal y vertical y distancia entre arma y superficie en el instante de contacto. Verificar el hueso y la zona alcanzada con blancos bajos, similares, grandes y en vuelo. La primera intersección válida gobierna el resultado.
- [ ] Medir deslizamiento del apoyo plantado, desplazamiento real de raíz, tiempo de suspensión, recepción y recuperación. Usar los márgenes de cada rig y registrar los que falten. Verificar agarres y límites durante todo el arco.
- [ ] Revisar el impulso en ambas direcciones con blancos ligeros y pesados. Registrar desplazamiento máximo, elevación y tiempo de frenado. Separar contacto, pulso, daño añadido, bloqueo y evasión.
- [ ] Comparar llano, pendiente, borde, poste, persecución y giro a 20, 30 y 60 fps. Confirmar el mismo número de impactos y ventanas válidas. Vigilar penetraciones, teletransportes y pérdida de control entre golpes.

### C7 · Impacto visual

- [ ] **Reconocimiento.** Comparar frente, ambos perfiles, tres cuartos y dorso con la referencia. Distinguir por silueta quién actúa, qué prepara y hacia dónde va incluso sin partículas.
- [ ] **Ritmo.** Leer aviso, aceleración, contacto y salida a velocidad normal. Comprobar a cámara lenta que el giro tiene un pivote y que el movimiento secundario no se anticipa al cuerpo.
- [ ] **Peso visible.** Desde la cámara jugable, ver la extremidad llegar al blanco, el punto de contacto y la respuesta de ambos cuerpos. Comparar un roce, un golpe normal y un remate contra el mismo receptor.
- [ ] **Acabado anime.** Conservar contorno grueso de grosor variable, sombras en tres planos, reflejos por material y asimetrías de la lámina. Repetir en luz y sombra a las distancias reales del juego.
- [ ] **Efectos.** Comparar sin efectos y con ellos. El núcleo luminoso nace en la superficie y la estela sigue el arco real. Como propuestas iniciales, probar una pausa de 30–80 ms en impactos destacados, núcleo de hasta 0,08 s y rastro de hasta 0,22 s. Evitar que el destello tape la silueta o que la cámara oculte la siguiente amenaza.
- [ ] **Escena completa.** Revisar con varios enemigos y aliados. Comprobar que se distinguen el atacante, el objetivo, la dirección del empuje y la oportunidad de responder. Registrar qué se pierde al simplificar el modelo a distancia.

Estas listas se aplican por acción. Registrar el resultado por fila en el ciclo de cada modelo. Para automatizar mediciones, aprovechar las reglas de [recorrido y contacto](../Fabrica%20de%20modelos/referencias/taller.md#recorrido-entre-hitos). Registrar como pendiente cualquier aspecto que no se haya observado.

## Grupos de trabajo y seguimiento

Las casillas siguientes se marcan en C8. Cada variante requiere su propia fila de auditoría aunque comparta geometría con otra. Las tareas 11.3–11.5 del plan principal siguen abiertas mientras quede alcance pendiente.

### Primera vuelta de ataques · 21 de diciembre de 2026

La primera vuelta de ataques está registrada por acción. La [guía para revisar en partida](PRUEBAS-ALBA-BOSQUE.md#10--ataques-de-los-modelos-existentes) indica qué comparar en cada familia. El [estudio de los gestos](../Fabrica%20de%20modelos/referencias/ataques-etapa-11.md) incluye las medidas originales de Blender y los valores de empuje elegidos.

| Grupo | Registros de movimiento |
|---|---|
| A | [Iguana dragón](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md) · [Baphomet](../Fabrica%20de%20modelos/ciclos/baphomet.md) · [Chamán](../Fabrica%20de%20modelos/ciclos/orco-chaman.md) |
| B | [Cazadora](../Fabrica%20de%20modelos/ciclos/blood-elf-hunter.md) · [Nigromante](../Fabrica%20de%20modelos/ciclos/nigromante.md) · [Wargo](../Fabrica%20de%20modelos/ciclos/wargo.md) · [Guerrero esquelético](../Fabrica%20de%20modelos/ciclos/guerrero-esqueletico.md) |
| C | [Rubí y jade](../Fabrica%20de%20modelos/ciclos/slimes.md) · [Lobo](../Fabrica%20de%20modelos/ciclos/lobo-de-sombras.md) · [Gólems](../Fabrica%20de%20modelos/ciclos/golem-de-madera.md) · [Dragones](../Fabrica%20de%20modelos/ciclos/dragon-de-arenisca.md) |

### Seguimiento del piloto · 25 de diciembre de 2026

El 25 de diciembre se registró la [sexta vuelta de la iguana](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md#bitácora-de-iteraciones). La acción **reacción al golpe** se integró también en A3 y en los cuatro modelos del grupo B. Las cinco direcciones están registradas por separado con C6 y C7 pendientes. Los grupos A, B y C comparten los [ajustes de recuperación](../Fabrica%20de%20modelos/referencias/ataques-etapa-11.md#empuje-y-recuperación--25-de-diciembre-de-2026). En cada registro siguen pendientes las mediciones por pareja de atacante y receptor.

### Seguimiento del piloto · 26 de diciembre de 2026

En la [octava vuelta de la iguana](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md#bitácora-de-iteraciones) se cerró el estudio C3. La [lámina de los veinte gestos](../Fabrica%20de%20modelos/ciclos/iguana-dragon-gestos.svg) recoge los apoyos y los acentos. Al continuar C4 y C5, conservar el desfase entre cuerpo y extremidades. En la estocada la mano se recoge mientras la pelvis aún avanza. En Stomp la planta ya está fija cuando la cadera termina de bajar.

Los [cambios del grupo A](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#grupo-a--contacto-en-movimiento-y-recepción--26-de-diciembre-de-2026) incluyen el contacto de la primera uña, la cobertura de J3 y el barrido del chamán. Para C6 y C7 quedan pendientes el efecto en el receptor, la lectura desde la cámara y el regreso a la guardia en partida.

### Grupo A · Prototipo y diferencias de altura

- [ ] **A1 · Iguana dragón.** [Registro del piloto](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md). Contrastar pisotón, golpes cortos y ascenso contra un blanco alto. Verificar también vuelo, aterrizaje y cambios de dirección.
- [ ] **A2 · Baphomet.** [Registro de escala](../Fabrica%20de%20modelos/ciclos/baphomet.md). Resolver la entrada al pecho con las cuatro clases, el wargo y los esqueletos. Revisar J3 en su escenario. Conservar el combate establecido del jefe.
- [ ] **A3 · Orco chamán.** Probar apoyo de bastón, barrido bajo, ascendente y remate alto. Repetir con posesión, fusión y alas.

### Grupo B · Movimiento a distancia y aliados

- [ ] **B1 · Cazadora.** Diferenciar disparo, doble y triple, vuelo, esquiva, curación y orbe. Revisar salida de la flecha y penetración visual del arco.
- [ ] **B2 · Wargo.** Enlazar carrera, apoyo de zarpazo, mordida, salto, caída de garras y evasión. Resolver el agarre a blancos altos sin estirar el cuello.
- [ ] **B3 · Nigromante.** Separar los planos de lanzamiento de ánimas, la elevación, el escudo y los efectos sobre su compañía.
- [ ] **B4 · Guerrero esquelético.** Revisar alzada, carrera y tres estilos de espada en solitario y en grupo. Evitar la superposición de golpes.

### Grupo C · Todas las especies del Alba

- [ ] **C-A · Slimes rubí y jade.** [Registro de ambas variantes](../Fabrica%20de%20modelos/ciclos/slimes.md). C3–C5 completadas en la vuelta 2. Quedan las auditorías de la [malla procedural](../src/ruby-slime-model.js), la mordida lateral, los proyectiles durante el salto y la recuperación en pendiente.
- [ ] **C-B · Lobo de sombras.** [Registro del lobo](../Fabrica%20de%20modelos/ciclos/lobo-de-sombras.md). C3–C5 completadas en la vuelta 2. Quedan las auditorías de los apoyos en el giro, la esquiva al fijar el disparo y la respuesta a un impacto lateral durante la carga.
- [ ] **C-C · Gólems de madera y obsidiana.** [Registro de ambas variantes](../Fabrica%20de%20modelos/ciclos/golem-de-madera.md). C3–C5 completadas en la vuelta 2. Auditar las bases en pendiente, las dos cadencias, la salida del núcleo y los impactos durante la carga.
- [ ] **C-D · Dragones de arenisca y lunar.** [Registro de ambas variantes](../Fabrica%20de%20modelos/ciclos/dragon-de-arenisca.md). C3–C5 completadas en la vuelta 2. Auditar el arco de cada roca, la coraza, la altura de la maza y el cruce de la onda en pendiente y junto al agua.

### Grupo D · Archivo y modelos sin ataque propio

- [ ] **D1 · Guardián espectral.** [Registro del guardián](../Fabrica%20de%20modelos/ciclos/guardian-espectral.md). C1–C5 completadas en la vuelta 1. Auditar el cruce de las ascuas, el giro hacia el aro, los regresos y la lectura durante las acciones del chamán.
- [ ] **D2 · Lobo juvenil feroz y lobo espíritu negro.** C1–C3 documentadas para el [juvenil](../Fabrica%20de%20modelos/ciclos/lobo-juvenil-feroz.md) y el [espíritu negro](../Fabrica%20de%20modelos/ciclos/lobo-espiritu-negro.md). Catálogo completo de trote, mordida y acciones exclusivas. Se mantienen en archivo sin integración en partida.
- [ ] **D3 · Loto de agua y sakura lobo.** C1–C5 registradas para el [loto](../Fabrica%20de%20modelos/ciclos/loto-de-agua.md) y el [sakura](../Fabrica%20de%20modelos/ciclos/sakura-lobo.md), con las exclusiones de combate. Quedan las auditorías del apoyo en agua y cubierta, la apertura con carga, la trepa y la llegada al lomo.

### Grupo E · Producción del bosque y futuras altas

- [ ] **E1 · J0 Bronce.** [Expediente de Bronce](../Fabrica%20de%20modelos/ciclos/bronce.md). Vuelta 4 · Corregidos el acercamiento lateral de la iguana, el giro previo al corte y el contacto de pinza y carrera. Quedan las auditorías de ambos flancos y la lectura física y visual de cada acción en el Mirador.
- [ ] **E2 · M1–M4.** C1–C5 registradas en ambas tandas. Faltan la [revisión en partida](PRUEBAS-ALBA-BOSQUE.md#14--primeras-criaturas-del-bosque) y el cierre C6–C8 por especie.
  - [x] Construcción e integración de [M1 · Escarabajo candil](../Fabrica%20de%20modelos/ciclos/escarabajo-candil.md) y [M2 · Mantis de bambú](../Fabrica%20de%20modelos/ciclos/mantis-bambu.md).
  - [x] Construcción e integración de [M3 · Sapo odre](../Fabrica%20de%20modelos/ciclos/sapo-odre.md) y [M4 · Polilla vitral](../Fabrica%20de%20modelos/ciclos/polilla-vitral.md).
- [ ] **E3 · M5–M8.** C1–C5 registradas por especie. Faltan las auditorías C6–C8 en la isla ampliada.
  - [x] Construir e integrar la [pantera](../Fabrica%20de%20modelos/ciclos/pantera-liquenes.md) y el [ciervo](../Fabrica%20de%20modelos/ciclos/ciervo-vaho.md).
  - [x] Construir e integrar el [custodio](../Fabrica%20de%20modelos/ciclos/custodio-laterita.md) y la [ninfa](../Fabrica%20de%20modelos/ciclos/ninfa-muda.md).
- [ ] **E4 · J1 Koru y J2 Eira.** C1–C5 registradas por guardián. Quedan C6–C8, incluidos los ecos.
  - [x] Integrar a [Koru](../Fabrica%20de%20modelos/ciclos/koru.md) y los choques contra el dique.
  - [x] Integrar a [Eira](../Fabrica%20de%20modelos/ciclos/eira.md), los dos apoyos y la cinta que delata al cuerpo real.
- [ ] **E5 · Sárak y personajes del relato.** Auditar la tensión de la hebra, los ocho pulsos, el despegue y la actuación de Iria, Cala y Nilo en sus propias escalas.
  - [x] C1–C5 de [Sárak](../Fabrica%20de%20modelos/ciclos/sarak.md). Vincular las celdas al compás y despegar al soltar la hebra.
  - [x] C1–C5 de [Iria](../Fabrica%20de%20modelos/ciclos/iria.md), [Cala](../Fabrica%20de%20modelos/ciclos/cala.md) y [Nilo](../Fabrica%20de%20modelos/ciclos/nilo.md). Figuras provisionales a partir del guion. Faltan sus láminas propias y la revisión en partida.

**Altas futuras.** Añadir todo nuevo modelo al grupo correspondiente con su ID estable. Incluir acciones de equipo, ataques, magia, evasión, reacción, recuperación y estados narrativos que correspondan. Si la pieza reutiliza un rig, registrar qué cambia y repetir los controles específicos de su variante.
