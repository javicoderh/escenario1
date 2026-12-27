---
name: fabrica-de-modelos
description: Crea y modifica personajes, criaturas, espíritus y equipo de Flamming Lottus en Blender, con shaders GLSL para Three.js. Usa el orco chamán como único estándar de calidad, define una identidad original y estudia referencias antes de animar ataques y desplazamientos.
---

# Fábrica de modelos

El **orco chamán** es el único estándar de la fábrica. Lee su [ficha](modelos/orco-chaman/ficha.json) y el [flujo de producción](referencias/estandar.md). Los expedientes históricos quedan fuera de los patrones y de las plantillas. Conserva su contenido salvo encargo expreso. Cada diseño nuevo tiene su propia identidad, anatomía, vestuario y repertorio.

Respeta la dirección del usuario y limita el cambio al encargo. En este proyecto el usuario hace las pruebas y da el feedback visual. Omite pruebas, builds, capturas, renders y propuestas de mejoras salvo que los pida. Abrir Blender para modelar y estudiar referencias forma parte de la implementación.

## 1. Leer el encargo y mirar la lámina

Aplica el [ciclo por modelo](../trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md) a los modelos nuevos y a los que se retomen. Tras crear o localizar el expediente, usa `node "Fabrica de modelos/fabrica.mjs" ciclo <id> iniciar` desde la raíz. Si ya hay un registro, retoma su acción en curso. Añade al registro las poses nuevas y las variantes del juego, incluidas las que comparten rig.

Mide la silueta a escala mundial y las zonas anatómicas por pose. Define el punto local sobre el hueso, el alcance del atacante y la superficie que puede interceptar el golpe. Al variar la escala, revisa también las parejas de atacantes afectadas. El [pecho de Baphomet](ciclos/baphomet.md) ilustra la diferencia entre el centro de selección y el contacto real.

Localiza el expediente y el módulo que instancia el modelo. Abre las imágenes aportadas. Distingue vistas de variantes y anota frente, escala, proporciones, asimetrías y partes ocultas. Conserva los cambios manuales y la orientación del juego. Define una intención reconocible en una frase.

## 2. Abrir Blender y las fuentes GLSL para modelar

Desde la raíz, usa `iniciar` para un diseño nuevo o `abrir` para retomar el expediente. Ambos abren Blender en una ventana de edición. Si la sesión del mismo archivo ya está abierta, consérvala. En una máquina sin interfaz, deja constancia de la limitación y conserva el expediente.

```sh
node "Fabrica de modelos/fabrica.mjs" iniciar nombre-corto "ruta a la lámina.png" personaje
node "Fabrica de modelos/fabrica.mjs" abrir nombre-corto
```

Trabaja la geometría, los pivotes, las UV y las uniones en `modelo.blend`. Implementa los materiales y efectos en fuentes GLSL externas. Sigue [Blender y GLSL](referencias/personajes-articulados.md#blender-y-glsl) para guardar cada parte en su archivo. El visor en vivo del chamán es una ventana auxiliar.

## 3. Darle personalidad antes de detallar

Completa `estandar.identidad` y sigue la [dirección artística](referencias/direccion-artistica.md). Esculpe una expresión propia, con párpados, cejas, nariz, boca y perfil reconocibles. Diseña un atuendo a medida del oficio, el entorno y la historia. Construye sus cierres, reversos y puntos de carga. Define dónde descansa el peso y un gesto en reposo que revele carácter. Adapta estos criterios a la anatomía de cada criatura. Registra en `rasgos` lo observado, en `decisiones` lo interpretado y en `laminas` las vistas complementarias.

## 4. Ver referencias antes de tocar un ataque o desplazamiento

Este paso se hace **antes de crear o retocar cada movimiento**, incluido el uso de un ciclo de la biblioteca. Busca y mira la secuencia pertinente. Prioriza material del usuario, luego el chamán cuando la mecánica coincida y fuentes visuales externas si falta ese movimiento. Examina el gesto a velocidad normal, lenta y por fotogramas. Una ficha de proporciones o un enlace sin abrir no documentan un movimiento.

Registra fuente, tramo, observación, adaptación e hitos por acción. Estudia caminata y sprint por separado. Para cada ataque identifica intención, apoyo, cambio de peso, acento, continuidad y recuperación. Para desplazamientos registra contacto, despegue, compensación, suspensión cuando corresponda y unión del ciclo. Usa el [procedimiento de estudio](referencias/estandar.md#estudio-antes-de-animar). Si la fuente falla, busca otra accesible. Deja pendiente cualquier observación que no pudiste hacer.

## 5. Construir, animar e integrar

- Sigue el [contrato del taller](referencias/taller.md) para pivotes, manos, relieve, pelo, delineado y recorridos medibles. Registra la acción tras el estudio y adapta el movimiento completo al diseño.
- Sigue [movimiento y contacto](referencias/personajes-articulados.md#movimiento-y-contacto) para coordinar pies, manos, mirada, equipo y respuesta del juego. Define la suela, el reparto de peso y los momentos de apoyo y despegue. Distingue la pose del taller, la física sobre terreno real y la inercia de pelo, tela, alas y apéndices.
- Declara en [`estandar.recorrido`](referencias/taller.md#recorrido-entre-hitos) los ejes del equipo, las superficies que deben quedar libres, las piezas próximas al suelo y las puntas que deban alcanzar al objetivo. Incluye el gesto completo de equipar y guardar. Reserva los contactos intencionales para los anclajes y controles de pose.
- Sigue la [guía de articulaciones y dinámica](referencias/dinamica.md). En personajes nuevos, adapta párpados, cejas, comisuras y dedos independientes. Ajusta masa, suelas y tronco a la anatomía. Define qué pivote cede en cada contacto y qué piezas responden a la inercia. Conserva el agarre y la identidad visual al simplificar los detalles a distancia.
- Para poderes o acompañantes, conserva la identidad del portador, la continuidad del objeto y las transiciones de luz. Consulta [guardián y estados](referencias/personajes-articulados.md#guardián-y-estados). Las habilidades y estadísticas pertenecen al diseño que las necesita.
- Estima el coste de la silueta, el delineado y los efectos simultáneos. Ajusta el presupuesto al uso del modelo y declara las combinaciones representativas para el visor. El chamán fija la calidad de ejecución. Sus cruces, medidas físicas y excesos de coste quedan fuera del patrón de diseño.
- Guarda la escena, exporta las superficies del modelo solicitado y conserva el control de la animación en su módulo. Entrega el cambio, sus archivos y lo pendiente de revisión. Las comprobaciones técnicas opcionales se describen en el contrato del taller.

## 6. Auditar y retomar

Actualiza la fila de la acción en el registro. Separa [realismo físico e impacto visual](../trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#auditorias) y registra la evidencia disponible para la misma versión. Si una dimensión falla, reabre la causa, corrige y revisa de nuevo. Mantén pendiente lo que requiera observación en juego. Guarda la fase, acción y siguiente paso al pausar.
