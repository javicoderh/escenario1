# Articulaciones, dinámica y distancia

En la [mesa de revisión](../visor.html), elige **Maniquí · Plantilla**. Usa los encuadres de rostro, manos y faldones. Al reproducir, el parpadeo sigue el reloj de la pose. Cambia la masa y pulsa **Impulso** para comparar la respuesta con el mismo impulso vertical. El viento mueve los faldones. El selector de detalle permite comparar el coste antes de alejar la cámara. Los ajustes de la mesa se descartan al cambiar de modelo.

Los personajes creados con `iniciar` reciben la misma base. El GLB conserva los pivotes. La ficha guarda las medidas y el módulo del modelo aplica la animación. Los perfiles de criatura, espíritu y equipo traen listas vacías de volúmenes e inercia para definir su propia anatomía. Los expedientes anteriores conservan sus articulaciones.

## Rostro y manos

El maniquí aporta cuatro expresiones, parpadeo y cierre independiente por ojo. Al esculpir, conserva los pivotes `Ojo`, `Párpado`, `Ceja`, `Comisura` con sufijos `L` y `R`, y `Mandíbula`. Los cuatro dedos largos tienen tres pivotes por dedo y el pulgar tiene dos. `cerrarMano` sigue controlando el agarre conjunto. `flexionarDedo(rig,'L','Índice',0.2)` modifica un solo dedo de una mano independiente.

Ejemplo de gesto para el tercer argumento de `posar`. El cierre admite valores de 0 a 1. Al omitirlo se recupera el parpadeo natural. Los dedos omitidos siguen la acción.

```js
modelo.posar('reposo', .35, {
  gesto: {
    expresion: 'Sonrisa', intensidad: .7, cierre: {L: 1, R: 0},
    manos: {R: {Índice: 0, Medio: .7, Anular: .8, Meñique: .85, Pulgar: .45}}
  }
})
```

En `cuerpo.mjs`, parte de la función que devuelve `prepararManiqui`. Añade las decisiones del personaje después de la pose base. Al cambiar facciones o proporciones, ajusta el recorrido de los pivotes y el volumen de los párpados a la nueva cabeza.

## Cuerpo y apoyos

En `estandar.dinamica.cuerpo`, `nodo` identifica la raíz de la anatomía. El maniquí parte de 75 kg y de la gravedad de 18 m/s² del proyecto. `apoyos` contiene uno o varios puntos locales por pie, pata o base. Los puntos iniciales del calzado son talón y punta. Ajusta estas coordenadas en metros al editar las suelas.

El cuerpo eleva o baja la raíz según el apoyo más exigente y conserva la suspensión de la pose. El tronco opcional sigue el movimiento con una respuesta amortiguada según la masa. El muestreo de altura opera en el espacio local del grupo. Una muestra sin superficie puede devolver `null`. En terreno irregular el ajuste de la raíz se complementa con la cinemática específica de cada extremidad, como en el [sistema de pies del chamán](../../src/physics/shaman-feet.js).

## Volúmenes y correcciones

En `estandar.dinamica.volumenes`, cada pivote identifica una cápsula. `desde` y `hasta` son puntos locales. Si coinciden, el volumen es una esfera. El pivote que declara `contra` cede al tocar los indicados. En `giro`, el límite se expresa en radianes y se conserva el anclaje. En `traslacion`, el límite se expresa en unidades del padre. Elige un pivote que mueva todo el conjunto necesario para conservar el agarre.

Ejemplo para una empuñadura y una coleta. El pecho ya existe en la configuración inicial del maniquí. Sustituye las medidas por las de la pieza y evita duplicar el pivote.

```json
[
  {"nodo":"Chest","desde":[0,-0.1,0],"hasta":[0,0.03,0],"radio":0.15},
  {"nodo":"Empuñadura","desde":[0,-0.22,0],"hasta":[0,0.78,0],"radio":0.026,
   "contra":["Chest"],"modo":"giro","limite":0.45},
  {"nodo":"Coleta","desde":[0,-0.05,0],"hasta":[0,-0.32,0],"radio":0.045,
   "contra":["Empuñadura","Chest"],"modo":"giro","limite":0.6}
]
```

El solucionador realiza hasta seis pasadas. Si el eje, el anclaje o el límite impiden separar las piezas, `modelo.dinamica.pendientes` registra el par y el solapamiento residual. **Revisar recorrido** señala la fase más comprometida. Conserva las [reglas sobre las mallas](taller.md#recorrido-entre-hitos) para detectar diferencias entre las cápsulas y las superficies visibles. Las zonas de daño y los agarres de combate siguen en sus controladores.

## Inercia de tela, pelo, colas y accesorios

En `estandar.dinamica.inercia` añade un registro por articulación, desde la raíz hacia las puntas. El punto local `punta` sigue un resorte amortiguado y el hueso mantiene su longitud. Una rigidez mayor acelera el retorno. Una amortiguación mayor reduce la oscilación. El límite angular se mide en radianes. Para una cadena, cada eslabón necesita su propio pivote en Blender.

```json
[
  {"nodo":"Coleta","punta":[0,-0.32,0],"rigidez":110,"amortiguacion":14,"limite":0.55},
  {"nodo":"Punta de coleta","punta":[0,-0.14,0],"rigidez":85,"amortiguacion":12,"limite":0.7}
]
```

## Uso en tiempo real

Espera a `modelo.listo`. Llama a `posar` con `delta` en segundos para mantener la inercia entre fotogramas. La integración avanza a 60 pasos por segundo y admite hasta ocho pasos por actualización. Una llamada sin `delta` reinicia el impulso y reconstruye 0,4 s de historia para que el cursor y la CLI puedan saltar entre poses. `viento` es una aceleración en ejes de escena. Aplica el impulso una sola vez por evento y evita sumar gravedad si el controlador del juego ya calcula esa trayectoria.

```js
await modelo.listo
modelo.dinamica.impulsar(140) // N·s, solo en modelos con cuerpo

function actualizar(delta, tiempo, camara) {
  modelo.posar('reposo', (tiempo % 4) / 4, {
    tiempo, delta,
    suelo: (x, z) => 0,
    viento: new THREE.Vector3(2, 0, 0)
  })
  modelo.detalle.actualizar(camara)
}
```

## Niveles de detalle

`estandar.detalle.media` y `lejana` parten de 6 y 14 metros. El cambio tiene una banda del 5 % para evitar parpadeos. A media distancia se retiran los contornos de piezas pequeñas. Al alejarse más se ocultan los demás contornos y las mallas bajo los nodos de `omitir`. La estructura de pivotes sigue activa. Se reduce el dibujo sin crear nuevas versiones del GLB.

La mesa actualiza el nivel automáticamente y permite forzar cada distancia. En una instancia integrada en el juego llama a `modelo.detalle.actualizar(camara)` antes de dibujar. Usa `modelo.detalle.restaurar()` para recuperar todas las capas. Las etapas `acabado`, `recorrido` y `todo` muestran el coste de los tres niveles en reposo cuando el modelo incorpora este sistema. Las estimaciones de pasadas y triángulos excluyen los efectos externos y el tiempo de GPU.
