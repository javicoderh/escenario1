---
name: fabrica-de-modelos
description: Construye y revisa enemigos y razas originales de Flamming Lottus en Three.js a partir de una lámina. Usa la fábrica local para trabajar por silueta, volumen, poses y acabado, con diagnósticos por pieza.
---

# Fábrica de modelos

Parte de la anatomía que muestre la referencia. Náyade y el slime rubí fijan el nivel de detalle que se aprecia en juego. Cada especie puede tener su propia topología, sistema de movimiento, material y paleta.

## Cuando llegue una lámina

1. Desde la raíz del proyecto, crea el expediente. El comando conserva una copia de la imagen y crea `ficha.json` y `modelo.mjs` en `Fabrica de modelos/modelos/<id>/`. Para retomar un modelo existente, abre directamente su expediente.

   ```sh
   node "Fabrica de modelos/fabrica.mjs" iniciar nombre-corto "ruta a la lámina.png"
   ```

2. Lee la imagen. En la ficha, anota los rasgos que deben sobrevivir a distancia de juego, la orientación frontal y las dimensiones aproximadas en metros. Distingue lo observado de las decisiones sobre partes ocultas. Si falta el perfil, registra cómo interpretaste la profundidad. La [guía de dirección artística](referencias/direccion-artistica.md) recoge las decisiones concretas de los dos patrones.
3. **Silueta y volumen.** Construye primero las masas principales y los espacios entre ellas. Compara ancho, alto y fondo en reposo con la referencia. Cuando la especie se reconozca por un estrechamiento o ensanchamiento, define un corte a esa altura para que el verificador mida la pieza. Añade contornos, articulaciones o relieve según la anatomía. Usa las [operaciones y el contrato del taller](referencias/taller.md) al escribir la geometría.
4. **Movimiento.** Nombra los pivotes y puntos de contacto. Para cada acción relevante, elige fases que muestren lo que cambia y un control que pueda fallar si la pose está mal. Una criatura que ataca suele necesitar anticipación, contacto y recuperación. En una mandíbula interesa cuánto abre y en qué dirección. En una criatura blanda puede bastar la distancia entre dos puntos de la piel durante la compresión.
5. **Acabado.** Traslada a la geometría los detalles que alteran la silueta. Lleva al atlas o al material los motivos superficiales. Si habrá una multitud, contempla cuántas copias se verán a la vez y qué recursos podrán compartir. El comando `patrones` mide la versión local de Náyade y del slime cuando haga falta una comparación de coste.

## Revisión y correcciones

Ejecuta únicamente la etapa en la que estés trabajando. Las opciones son `ficha`, `silueta`, `poses`, `acabado` y `todo`.

```sh
node "Fabrica de modelos/fabrica.mjs" revisar nombre-corto poses
node "Fabrica de modelos/fabrica.mjs" revisar nombre-corto todo
```

Lee primero el nombre de la pieza, la fase, el valor medido y su intervalo. Corrige esa pieza y repite la misma etapa. Conserva en la ficha los criterios que vienen del diseño. Modifícalos cuando cambie la referencia, la escala acordada o la interpretación anatómica, y registra el motivo. Para reanudar otra sesión bastan el expediente, el último hallazgo y la referencia pertinente.

El resultado `OK técnico` cubre las comprobaciones declaradas. La fidelidad de la silueta, el acabado y la lectura del ataque corresponden a la revisión artística. Para dar feedback manual, abre `/Fabrica%20de%20modelos/visor.html` en el servidor habitual de Vite (`npm run dev`). Permite cotejar la lámina con el frente, el perfil, el dorso y las poses detenidas. Respeta la preferencia del usuario sobre quién hace esa revisión.

Al entregar, identifica qué se construyó, qué etapa pasó y qué decisión artística queda abierta. La incorporación a un encuentro, las estadísticas de combate y las habilidades se hacen cuando formen parte del encargo.
