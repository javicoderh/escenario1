# Física corporal del chamán orco

**Implementación del chamán lista para la prueba manual del jugador.** Las casillas marcadas indican cambios de código o estudio de referencias. Por indicación del jugador quedaron pendientes las pruebas, la compilación, las mediciones y la calibración visual.

La simulación está en [shaman-body.js](src/physics/shaman-body.js), el apoyo en [shaman-feet.js](src/physics/shaman-feet.js) y la sombra en [shaman-shadow.js](src/physics/shaman-shadow.js). El [batido del chamán](Fabrica%20de%20modelos/modelos/orco-chaman/batido.mjs) controla la flexión del hombro, la muñeca y las puntas. El [visor de la fábrica](Fabrica%20de%20modelos/visor.html) incluye las poses de referencia. El apoyo sobre terreno irregular y la respuesta a la velocidad de llegada se evalúan en el juego.

**Objetivo.** Que se perciba el peso del chamán al arrancar, cambiar de dirección y aterrizar. Que cada pie se mantenga firme mientras soporta el cuerpo y que el batido de las alas produzca el impulso del vuelo.

## Alcance y valores iniciales

| Parámetro | Propuesta para la primera prueba |
| --- | --- |
| Masa del chamán | 110 kg, ajustable para calibrar la inercia |
| Gravedad | Conservar 18 m/s² y el salto normal de unos 1,87 m |
| Movimiento terrestre | Conservar 4,6 m/s y 6,2 m/s en sprint |
| Vuelo | Mantener vuelo estacionario automático, vuelo rasante sobre las olas y techo de 60 m |
| Paso ígneo | Doble velocidad terrestre y 40 % más altura de salto |
| Alas de fuego | Doble velocidad de vuelo, compatible con Shift |
| Simulación | Pasos de 1/60 s con interpolación visual |

Se conservan los controles, las partidas, la apariencia, las reglas de combate y la navegación del velero. Quedan para otra entrega las masas de los demás personajes, la física de monstruos y compañeros y las colisiones entre cuerpos. Esta versión tampoco añade daño por caída, gasto de energía por aleteo ni desplazamiento libre sobre la cubierta.

## 1. Revisar el movimiento actual y preparar la comparación

- [ ] Registrar cómo arranca, frena, gira, salta y vuela el chamán actual. Usar el mismo recorrido y encuadre para comparar después.
- [x] Revisar de frente y de perfil dos ciclos de caminata y sprint en la escena del chamán, fotogramas 225–256 y 257–284. Identificar talón, planta, punta y suspensión.
- [x] Estudiar por separado giros, salto, aterrizaje y vuelo. Documentar fuentes, fases y adaptaciones en la [ficha del chamán](Fabrica%20de%20modelos/modelos/orco-chaman/ficha.json) siguiendo el [estándar de la fábrica](Fabrica%20de%20modelos/referencias/estandar.md#estudio-antes-de-animar).
- [ ] Medir el deslizamiento actual de las sandalias en coordenadas del mundo y el rendimiento de la escena de referencia.

## 2. Dar masa e inercia al chamán

- [x] Activar la nueva simulación solo para la clase `shaman`. Mantener el comportamiento actual del velero, la Hunter y la nigromante.
- [x] Integrar masa, gravedad, velocidad e impulsos a paso fijo. Limitar los pasos acumulados tras una pausa o pérdida de foco.
- [x] Definir cuándo el cuerpo está apoyado, saltando, cayendo o sostenido por las alas. Evitar aplicar dos veces la gravedad o el desplazamiento.
- [x] Ajustar las fuerzas de arranque y frenado para transmitir peso sin perder precisión al controlar al personaje.

## 3. Apoyar las sandalias sobre el escenario

- [x] Obtener la altura y la inclinación del suelo bajo el talón y la punta de cada sandalia.
- [ ] Comprobar la unión entre el muelle y la isla.
- [x] Mantener fijo el punto de contacto durante el apoyo. Liberarlo al despegar el pie y cambiar del talón a la punta al impulsar.
- [x] Adaptar tobillos, rodillas y pelvis mediante cinemática inversa. Limitar la extensión de la pierna cuando un pie queda junto a un borde.
- [x] Conservar la pose a bordo en el espacio local de la cubierta para que acompañe el balanceo del velero.
- [x] Añadir una sombra de contacto suave que siga el terreno y se atenúe con la altura.

## 4. Hacer que los pasos impulsen el cuerpo

- [x] Compartir una misma fase de paso entre la simulación y la animación. Aplicar tracción durante el apoyo y conservar el impulso durante la suspensión.
- [x] Ajustar la longitud y la frecuencia de zancada a la distancia recorrida, también al retroceder, desplazarse de lado y girar con un objetivo seleccionado.
- [x] Coordinar el traslado de peso entre piernas con la inclinación del torso, la pelvis y el balanceo de brazos.
- [ ] Calibrar arranque, frenada, inversión de dirección y sprint con el bastón guardado y en mano. Repetir con Paso ígneo.

## 5. Salto, caída y aterrizaje

- [x] Coordinar flexión, impulso, recogida de piernas y extensión previa al contacto. Mantener el control en el aire y la voltereta.
- [x] Resolver el aterrizaje sobre el suelo que hay bajo el personaje al caer, incluso en pendiente o al salir del muelle.
- [x] Graduar la flexión de piernas y torso según la velocidad de llegada y el impulso que deben absorber. Conservar el avance si aterriza corriendo.
- [x] Añadir una carga de ocho pasos de simulación (unos 133 ms), elevar los talones al despegar y preparar las piernas antes de la recepción.
- [x] Plegar las alas en cadena durante el mortal direccional y abrirlas al final del giro.

## 6. Hacer que las alas sostengan y propulsen al chamán

- [x] Usar la misma fase para mover las alas y calcular la fuerza. Concentrar el empuje en el batido descendente y reducirlo durante la recuperación.
- [x] Regular frecuencia, amplitud e inclinación para despegar, sostener altura, avanzar, girar y descender. Coordinar el frenado con el último batido antes de tocar tierra.
- [x] Evitar sumar la oscilación visual anterior al movimiento físico. Mantener estable la cámara y conservar la referencia del nivel del mar para el mapa y los lotos.
- [x] Preservar el impulso con Espacio, el regreso a la altura de vuelo, el vuelo rápido y Alas de fuego. Evitar que el aleteo de reposo levante al chamán en tierra.
- [x] Acentuar el recorrido hacia abajo en vuelo y cambiar la curvatura durante la recuperación mediante el retraso de muñecas y puntas.

## 7. Integrar y verificar antes de entregar

- [ ] Comprobar que el apoyo de pies respeta los cuatro gestos del bastón, el contacto del arma, el autoataque, Mind Focus, la fusión y las posesiones.
- [x] Reiniciar apoyos e impulsos transitorios al usar el orbe, viajar entre niveles, embarcar o recuperar una partida.
- [ ] Confirmar que la pausa congela cuerpo y animación.
- [ ] Comparar a 20, 60 y 144 FPS la distancia recorrida, el salto, el vuelo estacionario y el aterrizaje. Medir el deslizamiento durante el apoyo y comparar con la referencia inicial.
- [ ] Ejecutar las pruebas del proyecto y de la fábrica y comprobar la compilación. Verificar que las otras clases conservan su movimiento.
- [x] Entregar la implementación y el recorrido de prueba al jugador. La ejecución queda por comprobar.

## 8. Prueba del jugador en la Isla del Alba

Usar una vista lateral cercana para observar las sandalias y una vista trasera para revisar el aleteo. Probar primero sin poderes. Los atajos indicados son los predeterminados.

- [ ] **Muelle.** Desembarcar con I y bajar con C. Las sandalias se asientan sin hundirse ni quedar suspendidas.
- [ ] **Pendiente.** Detenerse a media subida. Cada pie se adapta a su altura y mantiene el contacto.
- [ ] **Frenada.** Avanzar con W, acelerar con Shift, soltar y retroceder con S. El cuerpo carga el peso, frena y cambia de apoyo sin patinar.
- [ ] **Combate.** Rodear un objetivo con A y D. Probar también con el bastón guardado y en mano mediante Q. Los pies acompañan el giro y el torso conserva la orientación.
- [ ] **Salto.** Saltar con Espacio, repetir en sprint y caer cuesta abajo. Se distingue la fuerza de cada aterrizaje y se conserva el control.
- [ ] **Rechazo y recepción.** En reposo, pulsar Espacio. Observar la carga de cadera, la elevación del talón y la extensión de las rodillas. Al volver, primero apoyan los pies y luego baja la cadera.
- [ ] **Mortal libre.** Mantener Shift y una dirección, pulsar Espacio. Observar si las alas se recogen sin atravesar el cuerpo y se abren a tiempo.
- [ ] **Mortal con objetivo.** Con un enemigo seleccionado, probar A, D, S y diagonales con Espacio. Observar si el giro sigue el desplazamiento y recupera la postura al caer.
- [ ] **Batido.** Mirar desde atrás y de perfil. En la bajada las muñecas deben pasar por debajo del hombro. Al subir las puntas tardan un instante en seguirlas.
- [ ] **Vuelo.** Subir con F, soltar, avanzar, girar y bajar con C. El batido impulsa al cuerpo, la altura media se mantiene al flotar y la cámara permanece estable.
- [ ] **Poderes.** Probar Paso ígneo y Alas de fuego si están aprendidos. Se sienten los aumentos de velocidad y altura sin perder coordinación.
- [ ] **Cubierta.** Volver con I. El chamán regresa al velero y acompaña su balanceo sin deslizarse.

**Resultado de la prueba.** Anotar qué movimiento se siente demasiado ligero, pesado o lento, en qué superficie ocurre y si había alguna habilidad activa. Ajustar el chamán con esas observaciones antes de extender el sistema.
