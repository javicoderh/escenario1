# Pruebas manuales · Del Alba al Embarcadero del Pulgar

Estas casillas cubren las [cinco tareas del apartado 10](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#orden-de-implementación-futura-y-compatibilidad), las [tres de progresión](#6--progresión-y-caza-libre) y las [seis de reaparición y saqueo](#7--reaparición-y-saqueo). Marca cada una después de probarla. Para continuar desde el embarcadero hasta Baphomet, usa el [apartado 18](#18--campaña-del-bosque).

Abre el juego con `npm.cmd run dev` y usa la dirección local que muestre Vite. Crea personajes de prueba y conserva tus partidas antiguas. Para probar un guardado previo usa el mismo navegador, perfil, dirección y puerto donde jugaste. Prueba los dos finales en personajes distintos.

## 1 · Inicio y campaña

- [ ] **Aparición.** Empieza en tierra cerca del muelle con cada clase. Comprueba que los pies se apoyen, que puedas moverte con WASD o el timón táctil y saltar con Espacio. Debe aparecer «Un faro de día». El orbe y el embarque siguen bloqueados.
- [ ] **Primer combate.** Ataca un slime en la Pradera del Despertar. Prueba selección y autoataque con Z. Comprueba que suban las bajas y la XP, también con la ayuda cerrada. Al caer y reaparecer antes de conseguir el velero debes volver al Alba y conservar el avance.
- [ ] **Recuerdos.** Sigue los ocho capítulos y acércate a los círculos a pie. Entra en Mind Focus con Ctrl cuando lo pida el diario. Cada recuerdo paga una sola vez, incluso tras recargar.
- [ ] **Campana.** En el Mirador está Bronce. Liberarlo da 1.800 XP base, sujetas al ajuste por nivel y práctica. Prueba «Tocar la alarma» en un personaje y «Encender los pétalos» en otro. Cada final da 500 XP una sola vez y abre «El regalo de Sira». Comprueba que la elección persista al recargar.
- [ ] **Entrega.** Ve al extremo del muelle del Alba (X 170, Z −307). Pulsa «Examinar la flor y embarcar». Comprueba que se habiliten el timón y el orbe. Usa I para desembarcar y volver al velero.

## 2 · Guardado

- [ ] **Recarga.** Sal y vuelve a entrar durante un capítulo, después de resolver la campana y tras una entrega parcial de energía. Comprueba el objetivo, los contadores, la elección y la carga. Cambia de personaje y comprueba que sus avances sean independientes.
- [ ] **Partida antigua.** Compara capítulo, XP, equipo, velero, reserva, nivel naval, mapa y checkpoints con los datos previos. Si ya estaba encendida Cuna del Alba, el bosque debe aparecer en la carta. Recarga dos veces para descartar que se sume energía otra vez.

## 3 · Navegación, energía y mapa

- [ ] **Primera carga.** Navega 8 m con el depósito vacío. Usa «Seguir la ruta luminosa» y espera junto a una fuente. Revisa la dirección del flujo, la reserva, el nivel naval y la velocidad con y sin carga.
- [ ] **Progreso naval.** Al acumular 100 unidades recibidas desde cero, el velero sube al nivel 2 y la capacidad pasa a 140. La navegación en marcha puede gastar reserva. Entregar energía al Gran Loto conserva el progreso naval y la XP del personaje.
- [ ] **Orbe.** Apunta con T, cancela con H y repite. Lánzalo hacia una fuente haciendo clic o tocando el agua. Compara las señales del velero y del orbe. Salta con R o vuelve a tocar el icono en vuelo. Comprueba el aterrizaje en agua libre, la recarga de 1 s y que puedas volver a lanzarlo tras dejarlo expirar.
- [ ] **Cuna del Alba.** Comprueba que una entrega parcial se conserve. Con 159/160 todavía falta una unidad. A 160/160 se activa el checkpoint, se abre la carta y quedan visibles las dos islas de la zona I. Revisa el resultado tras recargar.
- [ ] **Viaje entre zonas.** Con un solo checkpoint debe pedirse otro. Enciende un segundo Gran Loto, acércate a 30 m o menos a bordo y viaja en ambos sentidos. Comprueba que a pie se bloquee el viaje y que sigan visibles ambas zonas.

## 4 · Presentación y ayudas

- [ ] **Diario.** Durante el primer combate, la elección final y el salto, usa Hide para plegar la pista y Close para cerrarla. Recarga y comprueba que la pista cerrada siga oculta. Recupérala en Menú → Diario → Misiones y tutoriales → Volver al objetivo. Comprueba que las opciones y contadores sigan disponibles. Haz un salto con la pista cerrada y revisa que la lección avance.
- [ ] **Botín y controles.** Usa «Saquear cuerpo». Compara la fila vacía y con objetos, revisa cantidades en «Equipo y botín» y comprueba que la fila mantenga su altura. En escritorio y móvil, comprueba que puedas leer y desplazar el diario sin tapar al personaje, el timón, el mapa ni las habilidades.
- [ ] **Tres lotos.** Revisa la fuente, la flor de cubierta y el Gran Loto con distintas cargas. Observa la apertura de pétalos, la luz al vaciarse, los extremos del haz, el movimiento con el oleaje y la visibilidad del timón.

## 5 · Llegada al bosque

- [ ] **Exploración anticipada.** Antes de encender Cuna del Alba, visita en velero el Embarcadero del Pulgar (X 298, Z −1470). El mapa debe conservar la visita al recargar. La llegada de historia debe esperar a que se resuelvan la campana y el Gran Loto.
- [ ] **Ruta y amarre.** Con ambos requisitos cumplidos, usa «Marcar rumbo» en el embarcadero o sigue la ruta del diario. El velero debe bordear el Alba por el oeste incluso sin carga. En la aproximación (X 298, Z −1455) pulsa «Amarrar en el Embarcadero del Pulgar».
- [ ] **Iria.** Comprueba que el relato de llegada recuerde la alarma o los pétalos. A bordo, pulsa «Hablar con Iria · Iniciar Q1». Recarga sin combatir y verifica que «El dedo del puerto» siga en 0/4. Continúa en el apartado 18.

## 6 · Progresión y caza libre

- [ ] **Cuota de historia.** Derrota a diez slimes rubí. Antes de entregar el recuerdo, derrota a otro. El diario debe seguir en 10/10 y la caza debe dar XP, práctica y la posibilidad de saquear. Prueba también con otra especie. Comprueba que el recuerdo pague 120 XP una única vez, incluso tras recargar.
- [ ] **XP efectiva.** Apunta a una presa y compara su XP con el aviso de la baja y el desglose del retrato. Sin bono, un slime rubí paga 24 XP al nivel 5 y 15 al nivel 6. Al subir por una baja, esa baja usa el nivel anterior. Revisa el bono de práctica en el retrato.
- [ ] **Diario y mapa.** En el Mirador, a nivel 9 con 6.780 XP, deben faltar 5.320 XP para el nivel sugerido 12. Busca el gólem de obsidiana en Lomas del Viento. Tras subir a 10 debe sugerir el dragón lunar en el Santuario Lunar. Abre el mapa con M y compara la zona destacada si ya la descubriste. En móvil, desplaza el diario hasta el entrenamiento.
- [ ] **Acceso al Mirador.** Recupera el séptimo recuerdo sin añadir bajas voluntarias. Debes poder intentar el combate de inmediato. Prueba también llegar con nivel 12, vencer y elegir un final. Si cargas una partida anterior en «La octava campanada», revisa que conserve la cuota, el nivel y la XP.

Las cifras exactas de las [rutas de referencia](02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#progresion) suponen el bono indicado en cada ruta. La práctica real puede alterar los totales. Las pruebas del bosque simulan sus encuentros. El recorrido jugable sigue terminando al aceptar Q1.

## 7 · Reaparición y saqueo

Para medir los plazos, usa un cronómetro y cuenta desde cada baja. Desactiva el autoataque con Z si está encendido. Haz las pruebas de botín con slimes rubí o de jade. Elige uno que deje varias unidades para probar el saqueo parcial.

- [ ] **Reaparición.** Vence a una criatura y espera cerca del punto donde apareció. A los 14 s seguirá ausente. A los 15 s debe volver un solo ejemplar, con vida completa y sin efectos anteriores. Repite ocupando su sitio. Debe aparecer a un lado, sobre tierra. Compruébalo también con un enemigo a distancia y con Bronce en el Mirador.
- [ ] **Botín.** Tras la primera baja revisa la pista de dos minutos. Acércate al cuerpo marcado y comprueba el número y la cuenta atrás. Pulsa «Elegir», recoge una unidad y usa «Volver». El reloj debe continuar. «Saquear cuerpo» recoge todo lo pendiente y elimina esos restos.
- [ ] **Dos bajas en el mismo punto.** Deja el primer cuerpo en el suelo y vuelve a vencer al enemigo en el segundo 20. A los 119 s deben quedar ambos cuerpos. A los 120 s debe desaparecer el primero. El segundo permanece hasta los 140 s. Comprueba que puedas caminar, apuntar al enemigo vivo y saquear el cuerpo que indica el botón. A igual distancia debe seleccionarse el que venza antes.
- [ ] **Nigromante.** Alza un esqueleto y recoge el botín después. Con otro cuerpo, invierte el orden. Cada rastro se puede usar una vez y caduca a los 120 s. El esqueleto alzado debe seguir activo. Revisa que solo la baja dé XP y avance la misión.
- [ ] **Recarga.** Recoge una unidad y recarga antes de los 15 s. Revisa que el plazo siga desde la baja original. Vuelve a entrar después del segundo 15 y antes del 120. Comprueba el inventario y las cantidades restantes. Después del 120 ya no debe haber botín ni rastro invocable. Recargar tampoco debe devolver objetos retirados.
- [ ] **Controles.** Prueba el saqueo en escritorio y móvil con el diario abierto y cerrado. Revisa que puedas elegir un objeto, volver al saqueo completo y distinguir qué cuerpo está seleccionado.

La prueba manual de las criaturas del bosque queda para cuando estén presentes en la escena. Sus temporizadores y los ecos de los guardianes cuentan con pruebas automatizadas.

## 8 · Empuje y recuperación en combate

- [ ] Con la iguana, usar Stomp entre dos enemigos. Cada uno debe salir hacia su propio lado, elevarse al llegar la onda y recibir una sola aplicación de daño y lentitud. Comparar la distancia de un slime con la de un gólem.
- [ ] Ver el apoyo derecho de perfil al lanzar Stomp en pendiente. El anillo debe salir al plantar el pie, mientras la pelvis sigue bajando. Cambiar de objetivo con la onda en marcha. Repetir si la iguana muere antes de alcanzar al último blanco y comprobar que la onda se corta.
- [ ] Encadenar los cinco golpes frente a un slime y un dragón lunar. Desde la espalda de la iguana, comprobar que el zarpazo desplaza a la izquierda, el revés a la derecha y el ascendente eleva. Revisar si la estocada alcanza al blanco y si la tijera produce un único empuje con ambas manos. Repetir con Cuerpo de tormenta.
- [ ] Encadenar los cinco golpes de la iguana en vuelo. Seguir la punta del ala al cambiar de mano. Descender durante el zarpazo y la tijera, antes, durante y después del contacto de las uñas. Comparar en llano y en pendiente el primer apoyo, la flexión de la pelvis y la altura de la cola. Descartar un segundo salto o un golpe repetido al tocar tierra.
- [x] Activar Cuerpo de tormenta tras acertar el zarpazo. Al mantener el mismo blanco, comprobar que sigue el revés. Repetir tras un fallo, un bloqueo y un cambio de blanco. Renovar la habilidad y comprobar que el brillo permanece. Seguir de frente y de espaldas el núcleo blanco y el halo azul de las chispas en el torso, las piernas, los pies y la cola sin perder la lectura de la garra activa.
- [ ] Seguir la primera uña de la tijera a tres cuartos mientras el blanco gira. Comparar acierto, bloqueo y fallo a 20, 30 y 60 fps. Al bloquear, las chispas deben volver a la mano. Al fallar, el arco debe continuar sin pausa.
- [ ] Completar los cinco golpes y dejar que el objetivo salga del alcance en la tijera. Observar de frente y de perfil cómo la izquierda se separa por encima de la derecha. El pie derecho debe apoyar antes de levantar el izquierdo. Comprobar el giro de la cola y el cierre de las alas al volver a guardia en llano y en pendiente.
- [ ] Comparar acierto, cobertura y fallo hacia el final del barrido. Revisar a la vez la uña que llega primero, el destello, la cola y el cambio de apoyo. La mano debe ceder al tocar y completar el arco al fallar. Pasar directamente del revés a Stomp.
- [ ] Probar el remate del chamán, las garras eléctricas, el aliento, las flechas y la varita. Comprobar que un golpe con daño mágico adicional produce un solo empuje y que cada proyectil o pulso independiente tiene su propio impacto.
- [ ] Con las cuatro clases, recibir un mordisco, un proyectil, una onda y un golpe de pinza. Observar el desplazamiento en el suelo y la recuperación del control. Repetir con el wargo y los esqueletos como blancos.
- [ ] En el [visor de la Fábrica](../Fabrica%20de%20modelos/visor.html), seleccionar **reacción al golpe** en los seis modelos. Comparar la diagonal base con frente, ambos flancos y espalda. Observar si el torso cede antes de la flexión y si las plantas se mantienen a la altura del suelo.
- [ ] Recibir dos golpes opuestos y girar durante la recuperación. Revisar la sujeción del bastón, la salida de la flecha, la varita y el escudo, y la apertura de las alas de la iguana. Repetir en vuelo y al aterrizar.
- [ ] Comparar la mordida y la caída de garras del wargo bajo ataque. Seguir la espada de cada esqueleto en media luna, caída y ascenso. Verificar que corre de frente y que, al alcanzar el 56 % del gesto, la hoja puede tocar al objetivo en suelo y durante un salto.
- [ ] Cruzar con un rival en movimiento al inicio y al final del barrido del bastón o de las garras. Comparar el punto de contacto, la pausa y el destello a 20, 30 y 60 fps. Repetir con el remate del chamán.
- [ ] Abatir al blanco entre las dos flechas, durante Triple Shot y mientras viaja un ánima. La descarga pendiente debe cancelarse. Los proyectiles sueltos deben terminar el vuelo sin otro impacto, incluso si reaparece el enemigo.
- [ ] Comparar un golpe normal, un crítico y un excepcional con el mismo ataque y una criatura que sobreviva. Esperar a que recupere la postura entre golpes y registrar hasta dónde se desplaza. Comprobar si el siguiente golpe del combo todavía llega.
- [ ] Cambiar la orden del wargo justo antes de morder y en pleno salto. Observar la recogida, la estela y el aterrizaje. Repetir en la orilla. Empujar al rival fuera del alcance de un esqueleto y observar la vuelta a guardia antes de la persecución.
- [ ] Recibir un golpe justo antes de despegar y otro antes de aterrizar con cada clase. Observar de perfil la flexión de las piernas y la continuidad del torso al cerrar y abrir el mortal.
- [ ] Comparar una evasión con un acierto. Repetir cerca de la campana y del sakura, en vuelo, en pendiente y contra un obstáculo. Pausar y reanudar durante el retroceso. Al reaparecer, comprobar que no queda impulso del combate anterior.
- [ ] Revisar la continuidad de los combos y la respuesta de cada criatura a 20, 30 y 60 fps. Anotar clase, habilidad, blanco, dirección, distancia máxima, altura y tiempo hasta recuperar el apoyo y el control. Comparar el alcance del siguiente golpe tras uno y tras dos impactos seguidos.

## 9 · Bronce en el Mirador

- [ ] En la [Fábrica](../Fabrica%20de%20modelos/visor.html) elige **Bronce, el cangrejo campanero**. Compara **Barrido**, **Carga**, **Octava** y **Chorro** con la lámina. Observa la pinza grande, el repliegue de los ojos y la inercia de la campana.
- [ ] **Entrada lateral.** Con la iguana y Bronce seleccionado, acércate por la tenaza grande y detente entre 2,6 y 2,9 m del centro. Repite por la pequeña y con otra clase. Bronce debe girar, avisar y cortar sin alternar indefinidamente entre giro y trote. La tenaza al levantarse debe dejarte en el sitio hasta que haya un impacto.
- [ ] **Contacto y esquiva.** Quédate dentro del sector durante el corte y comprueba que llega un solo impacto, teniendo en cuenta la evasión. Repite saliendo por completo hacia la pinza pequeña después del aviso. El sector debe mantener el rumbo.
- [ ] **Carrera lateral.** Tras dos pinzas, espera en la franja con la iguana y el objetivo seleccionado. Comprueba que el costado de Bronce golpee una sola vez y que puedas salir de la franja al fijarse el rumbo. Compara ambos sentidos de carga.
- [ ] En el Mirador tras el séptimo recuerdo, esquiva la pinza por el lado pequeño. Tras dos barridos, alinea la carga con un poste. Debe quedar vulnerable 2,5 s. Repite en el vano abierto.
- [ ] Aléjate más de 7 m o vuela. Comprueba la marca del chorro, esquívalo y repite con un poste entre la pinza y el personaje.
- [ ] Al 50 % de vida, salta la espuma y cruza por la abertura de la grieta. Comprueba que cada anillo golpee como máximo una vez por blanco.
- [ ] Al liberar a Bronce, observa el desprendimiento y abre el diario antes de recoger la placa. Espera 15 s junto al círculo. Bronce debe reaparecer sin interrumpir la elección. Comprueba la persistencia de la placa y del final al recargar.

## 10 · Ataques de los modelos existentes

- [ ] **Barrido del chamán.** En el [visor](../Fabrica%20de%20modelos/visor.html) selecciona **Orco chamán** y **barrido**. Desde tres cuartos compara **Base**, **Contacto limpio** y **Bloqueo y repliegue**. Detén el gesto al 50 % y continúa despacio. En el golpe libre el aro completa el arco. En el acierto queda preparado para enlazar. En el bloqueo deben verse primero chispas ámbar, después el regreso del aro y por último la recuperación de los hombros. Comprueba que las dos manos sigan el mango.

- [x] **Languetazo.** La punta vuelve desde el último punto cuando el blanco muere al contacto o sale de alcance. Revisión visual aprobada en la [vuelta 24](../Fabrica%20de%20modelos/ciclos/iguana-dragon.md#languetazo--vuelta-24).
- [x] **Aliento de tormenta.** Comprueba la pausa antes de disparar y los cuatro pulsos desde la boca. Con cinco enemigos, los cinco deben recibir un rayo antes de que se repita un blanco. Los impactos se suceden de uno en uno y el giro empieza tras el último. Con un único rival dentro del radio, comprueba que recibe los cuatro pulsos si sobrevive.
- [x] **Cuerpo de tormenta.** Comprobar que se mantiene el brillo tras la apertura de las alas.
- [ ] **Orco chamán.** Encadena tres golpes de bastón y el remate. Compara la pausa del martillo con la estocada. El ascendente eleva al rival cuando el aro sube. Repite con el guardián.
- [ ] **Cazadora.** Dispara la salva durante un doble disparo. Las tres flechas salen de la cuerda y abren el abanico en vuelo. Pasa el núcleo del orbe por varios blancos y compara el punto de impacto con su altura visible.
- [ ] **Nigromante.** Observa en orden una salida frontal, una lateral, una ascendente y otra descendente. Comprueba que cada ánima parte del foco y que los efectos llegan al blanco.
- [ ] **Wargo y esqueletos.** Observa el cruce de las dos garras, la mordida y la caída doble. En los esqueletos compara tres cortes y el desfase entre guerreros. Repite cerca de un rival alto y durante un cambio de objetivo.
- [ ] **Rubí y jade.** Sal del eje de la mordida justo después de la compresión. Compara la altura del salto y la apertura de las alas al frenar.
- [ ] **Mordida lateral.** Repite el cruce antes y después del despegue a 20, 30 y 60 fps. El slime debe fijar el rumbo al despegar. Observa la posición de la boca y si el ala exterior compensa el giro al retomar la marcha.
- [ ] **Contacto con el slime.** Dispara una flecha, un ánima y un orbe durante la compresión y el salto. Compara la entrada en la superficie del cuerpo con un paso por encima de la masa o junto a las alas. Repite a quemarropa.
- [ ] **Caída en pendiente.** Abate un rubí y un jade durante la mordida. Observa si conservan la extensión inicial, recogen las alas y apoyan el borde sin hundirse. Comprueba que a los 15 s el nuevo slime aparece sin arrastrar el movimiento anterior y que los restos siguen disponibles para el saqueo.
- [ ] **Lobo y gólems.** Desplázate de lado al terminar el aviso. El proyectil sigue el rumbo anunciado. Compara la caída del pecho de madera y el segundo frenado de la obsidiana.
- [ ] **Núcleo de los gólems.** Cruza antes y después del pulso al 64 % del aviso a 20, 30 y 60 fps. Sin ralentizaciones, compara las salidas a 650 y 542 ms y los intervalos de 2,7 y 2,25 s. Repite con un aliado que se interponga y al perder el blanco. Compara el límite de 13 m con la alerta de 22 m.
- [ ] **Apoyo de los gólems.** En llano y pendiente, golpea cada flanco durante la carga. Compara el retroceso normal, crítico y excepcional y la estabilidad de las dos bases. Observa si la flecha toca primero el antebrazo o la placa y si distingue un fallo junto al hombro. Comprueba la reaparición tras abatir al gólem en plena descarga.
- [ ] **Fijación del lobo.** A 20, 30 y 60 fps, cruza de lado antes y después del pulso del hocico. Sin ralentización, la marca se fija a los 481 ms y el disparo sale a los 650 ms. Observa la trayectoria, el primer contacto y el fallo. Repite con un aliado que se acerque durante el vuelo.
- [ ] **Apoyos y retroceso del lobo.** Gira alrededor de su puesto en llano y en pendiente. Golpea cada flanco durante la carga y compara golpe normal, crítico y excepcional. Observa las diagonales, la cola, el apoyo al soltar y el retorno en 400 ms.
- [ ] **Lobo como blanco.** Dispara una flecha, un ánima y un orbe cuando baje el pecho. Compara el contacto con un tiro que pase por encima. Abátelo durante el aviso y revisa que a los 15 s reaparezca sin arrastrar el brillo, el impulso ni el disparo anterior.
- [ ] **Arenisca y lunar.** Después de tres rocas observa la huella delantera izquierda y la onda. Comprueba en pendiente y al borde del agua. El anillo lunar es azul.
- [ ] **Trayectoria de la roca.** Esquiva antes y después de que la piedra alcance su tamaño completo. Provoca al dragón y retrocede hasta casi 22 m. Cambia de lado mientras prepara la siguiente roca o levanta la pata. Observa si la piedra en vuelo conserva el rumbo y si el primer aliado que cruza el arco recibe un solo impacto.
- [ ] **Apoyo y maza.** Observa de perfil la cola hacia la parte alta de una ladera. Golpea ambos flancos durante la carga y el pisotón. Revisa la altura de la maza, las tres patas de apoyo y el contacto de la cuarta. Dispara sobre la coraza en movimiento y junto al cuello.
- [ ] **Frente de la onda.** Cruza la franja con el personaje y los aliados a 20, 30 y 60 fps. Comprueba el golpe único, el límite de 15 m y la exclusión de blancos que vuelan alto o están al otro lado del agua. Prueba pausa, muerte y reaparición durante la secuencia. La siguiente serie comienza con tres rocas.
- [ ] **Baphomet.** En el visor compara siega, retorno, verdugo y media luna. La comprobación en partida corresponde al encuentro J3 del bosque. El Mirador conserva a Bronce.

## 11 · Giros, saltos y transiciones acrobáticas

- [ ] **Visor.** En las cuatro clases recorre **giro**, **salto**, **mortal direccional** y **aterrizaje**. Pausa en la inversión y en el contacto. Comprueba la silueta desde el frente, un costado y la espalda.
- [ ] **En partida.** Gira en ambos sentidos, salta con **Espacio** y haz el mortal con **Shift + dirección + Espacio**. Con blanco fijado usa **dirección + Espacio**. Prueba hacia delante, atrás y a ambos lados. Cambia la cámara a mitad de vuelta y retoma la marcha o el ataque al caer.
- [ ] **Iguana y chamán.** Observa el relevo de pies, la cola, el bastón y las alas. Repite en pendiente y junto a un borde. Compara con el paso a vuelo y la vuelta a tierra.
- [ ] **Salida del mortal.** Observa de perfil cómo la iguana abre la cola desde la base. Comprueba que las uñas de los pies siguen extendidas al apoyar. Sigue las sandalias del chamán durante los primeros 100 ms de la recepción y al volver a correr.
- [ ] **Cazadora y nigromante.** Comprueba el arco al retomar la puntería y el paso de la varita y el escudo a guardia. Repite con el equipo guardado y en carrera.
- [ ] **Wargo.** Con el compañero seleccionado, salta en reposo y en galope. Encadena evasión, salto y zarpazo. Pide un salto durante la mordida y observa que termina el ataque antes de despegar.
- [ ] **Esqueletos.** Compara **salto con espada** en el visor con los tres cortes ante un blanco alto en partida. El escudo contrapesa al filo y cada contacto se resuelve una vez. Retira el blanco en el descenso y observa la recepción.
- [ ] **Continuidad.** Repite a 20, 30 y 60 fps, con pausa en el aire y al perder el objetivo. Anota el modelo, la acción, la fase y el ángulo de cámara si el pie patina o el equipo atraviesa el cuerpo.

## 12 · Guardián espectral

- [ ] **Aparición y órbita.** Compara aparición y viraje en ambos sentidos en el visor del guardián. En partida, observa dos vueltas junto al chamán de frente y de perfil. Sigue la primera ascua cuando la esfera baje por delante y comprueba que la coleta responde al giro y a la frenada.
- [ ] **Entrada desde el flanco.** En el visor del chamán elige posesión y la variante «Entrada desde el flanco». Reproduce despacio entre el 50 y el 60 %. Revisa que el rostro conserve el sentido del giro y encaje en el aro al 78 %. Guarda el bastón y repite en vuelo con alas de fuego.
- [ ] **Cambios de destino.** Recorre el regreso del aro, el sello de la espada y la salida del pecho. En partida, invierte la posesión a mitad de camino, cambia de arma, alterna posesión y fusión y comprueba la salida al morir. Debe quedar un único guardián sin luz residual en el destino anterior.
- [ ] **Acciones del chamán.** Compara carrera, trepa, mortal, Mind Focus, combo de bastón y retroceso a 20, 30 y 60 fps. Mira desde atrás y de tres cuartos. Sigue el aro y el pecho al recibir un golpe. Revisa si se distinguen las llamas, el contacto del arma y la respuesta del enemigo.

## 13 · Loto de agua y sakura lobo

- [ ] **Apertura y enlace.** Observa una fuente al vaciarse y una receptora a media carga y al llenarse. Con oleaje, sigue el extremo del enlace y el apoyo de los sépalos sobre el nenúfar. Comprueba el anclaje del loto de cubierta al escorar.
- [ ] **Color y viento.** Compara flores vecinas. Identifica una por su tono y silueta, acércate y aléjate con la misma carga. Comprueba que las puntas se flexionen con las ráfagas mientras la base se mantiene sobre la hoja.
- [ ] **Cubierta.** Compara la flor del mástil con la del agua durante un giro y al cambiar el nivel del velero. Comprueba que la base siga anclada al escorar y que el enlace llegue al centro de la flor.
- [ ] **Raíces y trepa.** Con el personaje a pie, selecciona una raíz delantera y luego una trasera en recorridos separados. Deja pasar los cinco pasos automáticos. Detén el ascenso e invierte el sentido a media altura. Sigue de perfil las manos y los pies en la corteza hasta volver al suelo.
- [ ] **Lomo y vuelo.** Llega al asiento por trepa y en vuelo desde debajo de la copa. Compara la transición a la postura de loto, la visibilidad de la cara entre las flores y la salida por encima de las ramas. Con el chamán, observa también el guardián y el aro. Comprueba que seleccionar el árbol inicie la visita sin aplicar un golpe.

## 14 · Primeras criaturas del bosque

Los pares indican el centro de cada grupo tras ampliar la isla en coordenadas mundiales X, Z. Desembarca en el Pulgar. El contador de amarras pertenece al paso 14a.

- [ ] **M1 · Escarabajo candil (345, −1501).** Acércate por ambos lados. Prueba con la iguana contra la coraza baja. Espera el alzamiento del cuerno y luego aléjate unos 5 m. Sal de la franja cuando deje de girar. Alinea la siguiente carga con un pilote y comprueba los 2 s de vientre expuesto.
- [ ] **M2 · Mantis de bambú (431, −1612).** Busca la mella derecha. Cruza hacia ese hombro al primer corte. Comprueba que el segundo llegue 0,32 s después, sobre el mismo rumbo. A unos 4 m, sal de la marca hacia el hueco que deja al saltar. Revisa de perfil los filos y el apoyo al caer.
- [ ] **M3 · Sapo odre (383, −1786).** Compara un saco hinchado con dos. Esquiva la bola y cruza el barro a pie. La marcha debe recuperarse al salir o a los 3 s. Al saltar el sapo, sal del círculo antes del aterrizaje y comprueba que el chapoteo exterior sea inocuo.
- [ ] **M4 · Polilla vitral (870, −1764).** Compara la altura de patrulla con la del disparo. Interpón una viga y después el vano. Quédate en un hueco durante ambos pulsos, separados 0,65 s. Comprueba el descenso y el repliegue antes de atacar.
- [ ] **Grupo y vuelta.** Entra a pie sin atacar. Deben empezar a perseguirte como máximo dos por grupo y separar sus habilidades fuertes al menos 0,9 s. Aléjate y observa la frenada y el regreso. Vuela fuera de alcance durante 3 s para revisar la búsqueda de cubierta de M1 y M3.
- [ ] **Contacto y guardado.** Prueba frente, flancos y espalda con las cuatro clases, el wargo y los esqueletos. Compara golpe normal, crítico y excepcional. Comprueba una recompensa por derrota y una reaparición a los 15 s, también al recargar. Registra por separado el contacto y la lectura de las señales en los [ciclos de E2](04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#grupo-e--producción-del-bosque-y-futuras-altas).

## 15 · Comparación gráfica

En **Menú → Gráficos · Experimental**, alterna **Original** y **Experimental** desde la misma cámara. Al desmarcar una capa se conserva su intensidad. Ambos modos incluyen los lotos del apartado 13.

- [ ] **Muelle y personajes.** Compara a pleno sol, al atardecer y de noche. Observa el contacto de los pies al saltar, el borde de la cara y el cabello, la veta de los tablones y los brillos del bronce. Revisa también el selector de personaje.
- [ ] **Mar y vegetación.** Navega entre las flores y mira la orilla con luz rasante. Comprueba el reflejo, las cáusticas al cruzar la superficie, la bruma entre ramas y la luz que atraviesa pétalos, vela y hojas.
- [ ] **Combate.** En el apartado 14 compara el farol, las alas de la polilla, los huecos seguros y las cifras de daño mientras bajas el halo. Observa si la oclusión oscurece ojos o duplica el contorno.
- [ ] **Rendimiento.** Activa **Mostrar rendimiento al jugar** y cierra el menú. Repite el mismo trayecto en baja, media y alta. Registra resolución efectiva, FPS, ms, dibujos, triángulos y cantidad de texturas. Anota cualquier aviso de retorno a Original. Al recargar, comprueba los ajustes guardados.
- [ ] **Cuando se integre el acertijo de T2.** Verifica la novena silueta incluso en calidad baja y compara el mosaico mojado y seco desde el mismo ángulo.

## 16 · Isla II y caldera

- [ ] **Vista rápida.** En «Construir escenario» abre «Vistas del bosque». Compara Panorámica, Pradera, Estanque y Caldera con «Luna llena» y «Ciclo natural». Al volver a navegar, revisa la posición del personaje y del velero.
- [ ] **Viaje y partida anterior.** En el nivel del mar, busca el Embarcadero del Pulgar con M y «Marcar rumbo». Comprueba la lupa ×1, ×3 y ×9 y el regreso al Alba. En un guardado antiguo del bosque, revisa la llegada al nuevo amarre, el inventario y las zonas descubiertas.
- [ ] **Cruce.** Desde E1 sigue el camino hacia la Casa de los Ocho y M2. Cruza el Puente de la Costura (548, −1637) hacia el este y gira al norte al llegar al pórtico. Anota el tiempo a pie, la lectura de los senderos, las pendientes y el contacto con el puente.
- [ ] **Templos.** Visita Lluvia Guardada (447, −1840), Cristal Llovido (864, −1789), Astas Huecas (775, −1972) y Última Barca (576, −2010). Comprueba el reflejo de T2 desde la orilla, el paso bajo los aleros y el regreso con I.
- [ ] **Caldera.** En (690, −1754), mira al norte. Revisa la luna detrás del templo, los bordes del patio de 64 m, los guardianes, el ascenso por los 25 escalones y la visibilidad desde el aire. En exploración el patio sigue libre hasta Q9.
- [ ] **Rendimiento.** Compara costa, pradera, arboledas, cauces y T2 con los mismos ajustes. Anota tiempos de cuadro y cambios perceptibles de detalle en movimiento.

## 17 · Criaturas y guardianes del bosque

Coordenadas mundiales X, Z del centro de cada grupo. Los ejemplares aparecen en torno al centro al acercarte con el personaje vivo. Entra con **Entrar al juego** para M1–M8, Koru y Eira.

- [ ] **M5 · Pantera de líquenes (981, −1565).** Seguir las escápulas y la cola. Esquivar el desgarro por ambos flancos y salir del círculo cuando fije el salto.
- [ ] **M6 · Ciervo del vaho (848, −1976).** Revisar la frenada y el alcance lateral de las astas. Caminar entre los dos cauces y cruzar uno durante la descarga.
- [ ] **M7 · Custodio de laterita (576, −1985).** Rodear el puño, interponer la rueda ante una flecha y repetir desde el lado libre. Buscar el cuarto trasero y frenar el giro junto a un muro.
- [ ] **M8 · Ninfa de la muda (614, −1824).** Verificar los dos impactos de pala. Contar ocho pulsos, seguir la sombra y confirmar que solo el cuerpo vivo es seleccionable y concede XP.
- [ ] **J1 · Koru (447, −1818).** Provocar choques con poste y contrafuerte, revisar la vulnerabilidad de 3 s, soltar tres cencerros y repetir por daño. Comprobar una recompensa por victoria y el regreso del eco a los 15 s.
- [ ] **J2 · Eira (775, −1947).** Comparar la llegada de ambos cascos con el impacto. Buscar el hueco entre seis cauces. Por debajo de media vida, distinguir la cinta roja y comprobar que el reflejo retrasado no causa daño ni recibe golpes.
- [ ] **J3 · Baphomet (690, −1754).** En desarrollo, seleccionar **Desafiar a Baphomet**. Revisar el borde de entrada, el seguimiento de la cámara, la selección, los tres cortes y la media luna contra las rocas. Repetir con wargo y esqueletos. Comprobar pausa, retirada, reintento, patrulla de 10 m y un solo regreso tras 15 s.
- [ ] **Persistencia y separación.** Anotar XP, inventario, ubicación y misiones antes de la práctica. Al volver al selector y entrar normalmente, comprobar esos datos y el Mirador de Bronce. Recargar tras liberar a cada guardián y verificar su eco.

## 18 · Campaña del bosque

Selecciona **Entrar al juego**. Recupera la ayuda desde **Menú → Diario** si estaba cerrada. Los aros dorados señalan las presas válidas. El signo de exclamación en el mapa sigue el objetivo. Para las acciones del diario, aterriza junto a la marca y controla a tu personaje.

- [ ] **Q1 · El dedo del puerto.** Retomar una partida antigua en 0/4. Desembarcar en el Pulgar. Vencer a dos escarabajos marcados, recargar y volver a vencer a uno de esos mismos ejemplares. Debe seguir en 2/4. Soltar los otros dos cabos, tirar con Iria y tocar la muesca. Subir y bajar por el cabo azafrán en la palma de A1.
- [ ] **Q2 · La cena que sobra.** Contar los cuencos en E2, seguir la sopa, recuperar tres varillas de mantis distintas y montar el bastidor. Revisar el noveno plato y la entrega del anillo.
- [ ] **Q3 · Lo que se bebe el dique.** Aceptar el encargo de Cala, apartar dos sapos, equivocarse una vez y abrir los surcos corto, largo y reparado. Calmar a Koru y recoger el molde. Confirmar que se despeja la Costura y que aparecen Q4 y Q5.
- [ ] **Q4 y Q5.** Alternar los encargos a mitad de la caza y recargar. Hacer primero Q4 en un personaje y Q5 en otro. En T2, vencer a cuatro polillas, orientar los espejos hacia dentro y calcar la mano. En E4, reunir tres ovillos de pantera, enhebrar de abajo hacia arriba en A3 y volver al taller. Q6 exige las dos estrofas.
- [ ] **Q6 · El lugar donde calla Úmbar.** Vencer a dos ciervos. Copiar las notas de las tres puertas en T3, con pausa al final. Recargar entre puertas. Calmar a Eira, subir por el norte de A4, entrar en Mind Focus con Ctrl y escuchar la pausa.
- [ ] **Guardianes liberados antes del encargo.** Repetir Q3 y Q6 con Koru o Eira ya libres. Tras resolver los mecanismos, comprobar que se puede continuar sin matar al eco.
- [ ] **Q7 · Los dioses prestaron el cincel.** Vencer a tres custodios y ordenar el mosaico de T4 por desgaste. Pisar el remo y repetir con los ocho cuencos. Usar el atajo en ambos sentidos fuera de combate.
- [ ] **Q8 · La piel de los nombres.** Hablar con Iria bajo A1, vencer a tres ninfas, extraer las hebras y unirlas con las ocho huellas. Probar una huella incorrecta y recargar con una hebra en la mano. Entregar el tejido a Cala al sur de A1.
- [ ] **Premios e historial.** Revisar 7.900 XP de entregas aparte de la caza. Confirmar una unidad de anillo, botas, guantes y amuleto en la mochila, sin reemplazar el equipo actual. Revisar el historial, recargar y cambiar de personaje.
- [ ] **Q9 · Sárak.** Antes de completar Q8 y liberar a Sárak, entrar en el patio y comprobar que J3 sigue ausente. En el pórtico sur (690, −1719), tocar el agua, soltar la hebra antes de tiempo y reintentar sin daño. Observar ocho lámparas, ondas y celdas. Soltar el cobre en los tres segundos de silencio y recargar antes de cruzar.
- [ ] **Baphomet.** Entrar en el patio, caer y reintentar desde el borde sin repetir el rito. Ganar, recargar y revisar la victoria en el diario. Retirarse y volver tras 15 s. Repetir el combate y comprobar que solo cambia la recompensa de caza.

## 19 · Encargos y cena

- [ ] **Diario.** Tras Q2, Q3, Q6 y Q8, abrir «Encargos opcionales». Cambiar de seguimiento durante un acertijo y volver a la campaña. Recargar con un encargo activo. Comprobar que se mantienen las estrofas y el orden de Q4 y Q5.
- [ ] **S1 · Bajo la mesa.** Hablar con Cala en la Casa de los Ocho. Probar una cuña demasiado alta y recargar con dos encajadas. Completar la talla. Revisar los 400 XP, la mesa reparada y el color del cabo en A1.
- [ ] **S2 · Una carta que flota.** Pedir el pliego a Nilo en E4. Rozar el mar, recargar y secarlo en el taller. Comparar en personajes distintos el vuelo, el trayecto a pie por el bajío y la navegación desde el Pulgar a la boya sur. Esperar la bajamar en E1 o E4 y recargar sobre el paso. Comprobar 500 XP y la garza en la vela.
- [ ] **S3 · Agua para un ojo.** Hablar con Iria junto al colmillo de A2. Despejar un cauce y volver tras salir de la zona. Abrir los otros dos, desviar el agua y sentarse con Ctrl. Revisar la lluvia, el ojo, 600 XP y dos prismas adicionales en Equipo y botín.
- [ ] **S4 · Los ocho de guardia.** Repartir los hilos en E2. Errar un cuenco y recargar a mitad. Escuchar el ensayo y repetir el saludo de Iria. Revisar 700 XP. En otra partida, dejar a Cala repartirlos durante el rito de Q9 y completar S4 después de la victoria para escuchar el relato de esa noche.
- [ ] **Q9 · Cena.** Usar una partida con J3 vencido antes de esta entrega. Ir a E2 y sentarse ante el noveno plato. Consultar las dos opciones, levantarse, volver y recargar antes de confirmar. Comprobar que la elección solo se guarda al confirmarla.
- [ ] **Finales.** Con «Quedarse», mirar los ojos de A1 al anochecer. Con «Repartir el remo», buscar la higuera de hojas blancas en otro personaje. Comprobar el título, la carta, el hilo de la vela y el acabado índigo de cada clase. Ocultar y volver a mostrar la apariencia sin alterar estadísticas. Revisar que los 1.200 XP se entreguen una sola vez, incluso al repetir J3. Completar encargos pendientes después del final.

## 20 · Huellas pequeñas

- [ ] **Descubrimiento.** Antes de completar Q1, visitar la palma de la Barquera en A1. Tras Q1, comparar la pleamar con la bajamar. Esperar junto al cabo azafrán, en el embarcadero o en el taller. Trepar por el cabo. Comprobar que el primer destello se ve desde la palma y al bajar, sin título de misión.
- [ ] **Recorrido.** Seguir a pie los ocho reflejos hacia el sureste. Probar a saltar uno y a llegar directamente a la última piedra. El brillo debe seguir en el reflejo pendiente. Revisar las pendientes y la entrada al paso de arena con las cuatro clases.
- [ ] **Guardado.** Cambiar el encargo seguido y recargar en mitad del paso. Volver a A1, esperar la pleamar y luego la bajamar. Revisar que el paso se oculta y reaparece junto con el reflejo pendiente. Comparar con otro personaje y con una partida anterior a H1.
- [ ] **Novena piedra.** Cerrar el diario, levantar la piedra y recargar. Debe quedar abierta. Ver al cangrejo dormido con la insignia en la pinza, sin barra de vida ni selección de combate. Recoger la insignia y volver para ver la concha.
- [ ] **Premio.** Comparar la XP antes y después. Abrir Menú → Diario y leer «Huellas pequeñas» una sola vez en el historial. Comprobar el loto a ambos lados del mástil junto a la garza de S2 y el hilo de Q9. Recargar y volver al Bajío para confirmar que el premio se conserva y no se repite.

## 21 · El ala que falta

- [ ] **Acceso.** Visitar el islote del Viento al noroeste antes y después de terminar Q5. Comprobar ambos órdenes de Q4 y Q5 y una partida antigua. Revisar la pista de Nilo en el recuerdo de Q5 y la fractura del ala en A3.
- [ ] **Desde tierra.** En la orilla sureste del islote, buscar la pluma en el suelo, cerca de X 389 y Z −2042. Mirar al sureste. Comprobar que la ayuda aparece al entrar el borde del ala en cuadro, incluso con el diario cerrado. En vuelo, a bordo y al controlar al compañero no debe completarse.
- [ ] **Encuadre manual.** Girar la cámara y moverse lateralmente hasta hacer coincidir el extremo del ala con el hueco entre las puntas de nácar. Desviar la vista a mitad del proceso y volver a alinearla durante 1,55 s. Revisar la espuma y las cinco plumas con luz de día y de noche.
- [ ] **Encuadre asistido.** En otro personaje, pulsar «Alinear el ala con el hueco de la roca». Interrumpir con movimiento, arrastre o zoom. Repetir sin intervenir. Revisar el regreso a la cámara normal, la lectura en pantalla estrecha y la posición del personaje.
- [ ] **Premios.** La XP y el seguimiento del encargo deben mantenerse. Abrir Menú → Diario → El ala que falta. Guardar la estampa, quitar el tinte, recargar y volver a aplicarlo. Comprobar la vela y el gallardete junto al bordado de S2, el hilo de Q9 y la insignia de H1. Volver al islote y verificar que la entrega no se repite.

## Revisión visual de las correcciones

- [ ] **Cazadora.** Observa los codos al caminar, las muñecas al volar y las alas al apuntar. Mira desde atrás y de perfil cómo la mano acompaña la cuerda y se separa al soltarla.
- [ ] **Nigromante.** En guardia revisa el apoyo de ambas botas. Entra y sal de Mind Focus a mitad del movimiento, en tierra y a bordo. Las manos deben bajar con continuidad. Comprueba que la trenza siga la espalda y se aparte al guardar el equipo.
- [ ] **Chamán.** Comprueba la recogida del bastón antes de la estocada y los cuatro contactos del combo. Se actualizó la ficha de validación y se conservó el movimiento del ataque.

### Recorridos revisados a mano

- [ ] Guerrero iguana dragón
- [ ] Blood Elf Hunter
- [ ] Nigromante
- [ ] Chamán orco

Si encuentras un fallo, anota la clase, el objetivo, la última acción, si la partida era nueva o antigua y si el problema persiste al recargar. Para un fallo visual, añade una captura y el tamaño de pantalla.
