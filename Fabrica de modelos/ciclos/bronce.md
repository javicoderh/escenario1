# Ciclo de movimiento · bronce

**Expediente** · [Ficha](../modelos/bronce/ficha.json) · [Lámina](../modelos/bronce/referencia.png) · [Blender](../modelos/bronce/modelo.blend) · [GLB](../modelos/bronce/modelo.glb) · [Actuación](../modelos/bronce/cuerpo.mjs) · [Materiales](../modelos/bronce/shaders)
**Alcance** · J0 del [Mirador](../../trama/03-FICHAS-DEL-BESTIARIO.md#bronce). [Escena y liberación](../../src/bronce.js) · [combate](../../src/bronce-combat.js) · [efectos](../modelos/bronce/efectos.mjs) · [tiempos](../modelos/bronce/acciones.mjs).
**Reanudación** · Iteración 4 · C6 y C7 · [Revisar los dos flancos](../../trama/PRUEBAS-ALBA-BOSQUE.md#9--bronce-en-el-mirador) al girar, al cortar y al cargar con la iguana junto a la tenaza. Quedan también el choque, el salto del anillo, el chorro bloqueado y la liberación.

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

- **Tres rasgos de la lámina** · caparazón de tejas índigo sobre vientre segmentado, pinza grande a la izquierda de la imagen frontal y campana naval agrietada con estrella y algas.
- **Ritmo y centro de masa** · Bronce busca la estrella con los ojos, apoya la tenaza izquierda y levanta la derecha a regañadientes. El asiento acompaña el tórax. La campana continúa su cabeceo al frenar.
- **Firma de combate** · la mandíbula inferior de la pinza ataca desde abajo y termina contra el dedo fijo. Las ocho patas quedan libres para la marcha.
- **Firma visual** · la estrella repite el motivo de la frente. El cobre mellado separa la mordaza del gancho. Mantener la grieta visible en los tres planos de sombra.
- **Límites** · 45 mallas y 26 954 triángulos de superficie en Blender. En primer plano el delineado comparte la geometría. Eliminar remaches y algas a distancia.

## Escala y contacto

- **Medidas** · Blender, fotograma 1, metros a ×1. Las pinzas abiertas van de X −2,408 a +2,392, con una separación de 4,800 m. Incluidas las patas, la envolvente mide 4,976 × 2,400 × 4,608 m. Ambos brazos arrancan a 0,776 m. Masa de diseño de 520 kg.
- **Como blanco** · buscar el frente de Escudo desde Frente, con origen local [0, 0, 0] a 1 m en guardia. La [aproximación de la iguana](../../src/dragon-contact.js) toma el caparazón como apoyo y limita la corrección de distancia. Las uñas pueden tocar también las pinzas, las patas y la campana.
- **Como atacante** · seguir FiloD, TenazaD y GanchoD sobre la pose, con límite jugable de 2,9 m. El arco de hombro recorre 95° de −16° a +79°. Una víctima puede recibir un solo contacto por corte. El cruce se calcula con el ángulo del arco y el límite de 2,9 m.
- **Contacto lateral** · El corte y la carga comprueban si el cuerpo se solapa con la parte del aviso que Bronce acaba de recorrer. El radio de 0,38 m para personaje y esqueletos y de 0,58 m para el wargo procede de las medidas de impacto del chorro al descontar sus 0,13 m de grosor radial. La zona de ataque conserva sus dimensiones.
- **Diferencia de tamaño** · el barrido debe pasar bajo un blanco elevado. El chorro apunta desde la pinza pequeña. El poste intercepta la descarga.
- **Prueba de lectura** · en el [visor](../visor.html) seleccionar Bronce. Usar Mirada, Campana, Barrido y Apoyos. Comparar la vista del dorso con el vientre de la lámina.

## Acciones y variantes

| Acción y variante | Fuente y tramo | Gesto y desplazamiento | Contacto y efecto | Física | Visual |
|---|---|---|---|---|---|
| reposo | J0, frente y perfil · 1–97 | Respiración de 3,2 s, palpos y ojos independientes | Ocho apoyos sobre suelo plano | Pendiente | Pendiente |
| reposo · cangrejo del Bajío | [H1 · Huellas pequeñas](../../src/forest-footprints-visual.js) · instancia de la pose de J0 a ×0,23, unos 1,14 m de ancho | Ciclo de 6 s, ojos entornados y campana oculta. Duerme bajo la novena piedra | Decorativo, fuera del combate. Al recoger la insignia de la pinza, queda una concha | Pendiente | Pendiente |
| pinza | J0, seis viñetas laterales · 98–152 | Aviso de 0,325 s, corte de 0,15 s y retorno de 0,425 s | La izquierda toma carga y la derecha cierra. Arrastre sobre tierra y 84 F durante el corte | Pendiente | Pendiente |
| pinza · entrada por el costado | FiloD · 117,5–126,5 | Al entrar en 2,9 m pasa de perseguir a orientar el frente. Puede avisar cuando el blanco queda a ±23,75° del eje. | El sector queda fijo al avisar. Salir hacia la pinza pequeña sigue permitiendo esquivar. | Pendiente | Pendiente |
| caminata | [Martinez, Full y Koehl, figs. 6–8](https://polypedal.berkeley.edu/publications/051_Martinez_UnderwaterPuntingbyanIntertidalCrab_JExpBiol_1998.pdf#page=8) · 153–174 | Paso lateral de 0,63 m en 0,70 s a +X, con raíz fija en el visor | D1, I2, D3 e I4 se relevan con el otro grupo. Cada apoyo dura el 56 % del ciclo | Pendiente | Pendiente |
| trote | [Herreid y Full, fig. 10.11](https://polypedal.berkeley.edu/publications/014_Herreid_EnergeticsandLocomotion_BioloftheLandCrab_1988.pdf#page=36) · 175–183 | Persecución a 3,5 m/s por el costado | Dos apoyos alternos y breve suspensión | Pendiente | Pendiente |
| carrera | Fig. 10.11B y viñetas de recepción · 184–303 | Plegar los ojos a 0,335 s y arrancar a 0,55 s. Ocho zancadas en 9 m | 136 F, un contacto por víctima dentro de la franja de 2,4 m | Pendiente | Pendiente |
| carrera · ambos costados | Tórax · 204, 217, 262 y 304 | El costado que avanza precede al centro hasta 1,2 m. | Comparar el roce del borde con la salida completa de la franja y la protección del poste. | Pendiente | Pendiente |
| choque | J0, recepción · 304–379 | Inclinar el tórax del lado de carga y soltar las patas | Terminar la carga al tocar el poste. Ventana de 2,5 s | Pendiente | Pendiente |
| campanada | Stomp 714–746 y lámina FX J0 · 380–475 | Bajar el asiento después de mirar la campana | 152 M al cruzar la espuma. Una abertura de 45° sigue la grieta | Pendiente | Pendiente |
| chorro | Aliento 292–340 y detalle de pinza · 476–530 | Abrir la tenaza izquierda y retroceder al disparar | 80 M. Marca fija, origen entre las puntas, primer obstáculo o víctima hasta 16 m | Pendiente | Pendiente |
| liberacion | J0, alojamiento descubierto · 531–603 | Desprender la campana y apartarse de la placa | Registrar la pista al vencer. La placa queda disponible durante 120 s | Pendiente | Pendiente |

## Bitácora de iteraciones

| Vuelta y versión | Acción, fase y vista | Evidencia física | Evidencia visual | Decisión y tarea siguiente |
|---|---|---|---|---|
| 1 · Blender y GLB | Guardia, alza y cierre | En el fotograma 118 la pinza derecha llega a 2,605 m. En el 126 su borde inferior queda a 0,016 m y el gancho izquierdo está en el suelo | Pendiente de lectura en el visor | Primer corte de 0,30 s elegido para el taller. Medir la trayectoria al integrar el patio |
| 1 · marcha | Contactos en tierra de 0 a 2 s de la figura 6 y espacio de las puntas en la figura 8 | Dos grupos en oposición, flexión por cadena y retorno de la campana mediante resorte. Falta medir deslizamiento en movimiento real | Pendiente de lectura en el visor | Mantener separada la carrera de 6 m/s. El estudio de la marcha cubre la secuencia de apoyos, falta una referencia filmada de carrera |
| 2 · nueve acciones | Blender 1–603 y visor | El registro de apoyos y las curvas de carrera dan el ritmo. La frenada y el chorro se adaptaron desde la lámina y las claves de la iguana. Falta observar el movimiento sobre la pendiente | Pendiente del usuario | C6 y C7 · revisar en el Mirador. La carrera se estudió con curvas de energía y poses, sin video de carrera |
| 2 · integración | Encuentro J0 | El marco comparte sus cajas con el jugador, la carga y la sal. Ventanas de impacto calculadas por tramos de hasta 1/60 s | Pendiente del usuario | Observar desde la pinza pequeña y desde el otro lado del poste |
| 3 · parámetros | Los cuatro ataques del Mirador y del visor | 25.200 HP, doble daño y velocidad de ataque ×2 sobre las claves originales. Ciclo de pinza de 1,05 s y choque de 2,5 s | Pendiente del usuario | Comprobar el aviso de la pinza y la apertura de la onda en partida |
| 4 · 27 de diciembre de 2026 | Aviso del usuario sobre el costado · GLB original en guardia a 30° hacia la tenaza grande | Con el rayo a 0,96 m, la separación impuesta por la tenaza llegaba a 3,90 m. La del escudo queda entre 1,86 y 1,91 m en ese ángulo. | Pendiente en partida | Usar Escudo para aproximarse. Conservar las mallas de contacto para las uñas. |
| 4 · contacto | Pinza y carrera · lectura de Blender y del controlador | El umbral anterior de 2,57 m dejaba 33 cm de alcance sin aprovechar al decidir el ataque. El corte y la carrera comprobaban el centro de cada víctima. | Pendiente en partida | Corregidos el giro y la intersección de ambas zonas. C6 y C7 pendientes. |

Los planos **Carga**, **Octava** y **Chorro** del visor muestran los avisos y efectos. La mesa deja la raíz fija para leer los apoyos. El desplazamiento, los blancos y la colisión con los postes se resuelven en la partida.

La escena se trabajó con Blender 5.3 en segundo plano. La [construcción inicial](../blender/bronce.py) conserva la geometría de origen. Las [claves](../blender/bronce_claves.mjs) proceden de la actuación de Three.js. Las siguientes ediciones manuales parten del archivo guardado.
