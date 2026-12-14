# Contrato del taller

Empieza por el [estándar del chamán](estandar.md) y el [flujo de Blender y GLSL](personajes-articulados.md#blender-y-glsl). `iniciar` crea `modelo.mjs`, `cuerpo.mjs`, `shaders/` y `ficha.json`, además de preparar y abrir `modelo.blend`. En las plantillas, `construir` crea la base de trabajo una sola vez y `prepararPose(rig)` devuelve la función que anima los pivotes editados. Espera `modelo.listo` antes de usar las mallas exportadas.

## Biblioteca del chamán

| Módulo de `lib/` | Uso |
| --- | --- |
| `taller.mjs` | `taller(textura,{pixelesPorMetro,ancho,alto})` proporciona `perfil` para atlas y `pieza`, `ovalo`, `hilo` y `hoja` para volúmenes coloreados. `unir()` agrupa las piezas rígidas por pivote y material. |
| `construccion.mjs` | `superficieEliptica(filas,relieve)` recibe las mismas secciones que `volumen`. Usa el resultado como `punto(angulo,y)` para curvar una marca sobre la piel. Todas las distancias se expresan en metros. |
| `manos.mjs` | `crearMano(t,rig,mano,signo,lado,paleta)` crea la palma y las articulaciones. `cerrarMano(rig,lado,signo,cierre)` mueve falanges y pulgar con cierre entre 0 y 1. L usa −1 y R usa +1. |
| `locomocion.mjs` | `crearLocomocion(rig,{escala,tobillera,punta,talon})` devuelve el paso y `crearBraceo(rig,cerrarMano)` el movimiento de brazos. Ambos reciben la misma marcha con `fase`, `sprint`, `peso`, `frente` y `largo`. Ajusta por lado el peso de la mano libre. |
| `acabado.mjs` | `delinearSilueta(grupo,{ancho,cabello,materiales})` comparte geometría con el borde. `ancho` depende de la malla. `cabello` relaciona nombres con inicio y fin del afinado hacia −Y. La orientación por defecto sigue la UV longitudinal y admite un vértice GLSL propio. |
| `estandar.mjs` | Define perfiles, preguntas de identidad, criterios, vistas y campos del estudio. `preparar` reserva una acción. `plan` enumera decisiones pendientes. `registrar` publica la pose después de documentarla. |

## Superficies y pivotes

Desde el `modelo.mjs` de un expediente, importa de `../../lib/construccion.mjs`.

| Operación | Entrada y resultado |
| --- | --- |
| `volumen(secciones, {segmentos, uv})` | Devuelve una geometría cerrada. Cada sección es `[y, radioX, radioZ, centroX?, centroZ?]` en metros. Ordena las filas de abajo hacia arriba. Variar los centros permite una columna arqueada o una silueta asimétrica. Los segmentos se cuentan por media vuelta. |
| `placa(contorno, {espesor, curvar, uv})` | Extruye un contorno XY en metros. `curvar(x,y)` desplaza la superficie en Z. Útil para placas, aletas, hojas y mandíbulas finas. |
| `uvDeHoja(anchoPx, altoPx, frente, dorso?)` | Devuelve el proyector UV que aceptan las dos operaciones. Cada vista es `[pixelOrigenX, pixelOrigenY, pixelesPorMetroX, pixelesPorMetroY]`. El origen del dibujo está arriba a la izquierda. Un signo negativo en X refleja una vista. Con una sola vista, las dos caras comparten su pintura. |
| `articulacion(padre, nombre, x, y, z)` | Crea un grupo en coordenadas locales del padre. Coloca la malla alrededor de ese pivote y añade puntos hijos con nombres únicos para medir punta, apoyo o contacto. |

Las operaciones de superficie consideran frente el lado −Z. Si tu ficha declara +Z, puedes orientar el conjunto de piezas bajo un grupo girado o proporcionar tu proyección UV propia. También puedes crear una malla o esqueleto específicos con Three.js. El taller valida el resultado mediante el mismo contrato.

```js
export function crearModelo({textura=null}={}) {
  // Construye un THREE.Group y guarda los recursos y pivotes de esta instancia.
  return {
    grupo,
    posar(accion, fase) { /* aplicar la pose completa para esta fase */ },
    liberar() { /* liberar geometrías, materiales y esqueletos propios */ }
  };
}
```

`fase` es una fracción de 0 a 1. Dos llamadas con la misma acción y fase deben reproducir la misma pose, también después de cambiar de acción. Define las transformaciones desde reposo para permitir el arrastre del cursor de fases y la pausa. La textura que entrega el visor es prestada, en sRGB. El módulo puede crearse en Node sin DOM y el visor se ocupa de cargar la imagen. Si compartes recursos entre ejemplares, libera cada recurso desde su propietario.

## Ficha y medidas

`medidas` contiene intervalos en metros para `ancho` (X), `alto` (Y) y `fondo` (Z). Se comprueban sobre la geometría visible en `reposo`, fase 0. Incluyen apéndices y deformación. `rasgos` y `acabado` guardan las decisiones artísticas para el usuario. Puedes añadir un campo `decisiones` para registrar la interpretación de una zona oculta.

Para contrastar proporciones internas, registra en `cortes` las alturas distintivas del dibujo. Por ejemplo, si la criatura mide 2 m y ocupa 400 px de alto, un tórax de 120 px de ancho a 240 px del suelo equivale a un corte de 0,60 m de ancho en Y=1,20 m. Una entrada como `{"nombre":"tórax","pieza":"caparazon","y":1.2,"ancho":[0.57,0.63]}` comprueba esa anchura directamente sobre las intersecciones de los triángulos con el plano. Usa `fondo` para una medida de perfil. Si omites `pieza`, se mide toda la silueta, incluidos los apéndices.

Ejemplo de un fragmento de `poses` para una anatomía con pinza. Los nombres y los límites deben salir de la lámina de cada criatura.

```json
{
  "golpe": {
    "fases": [0, 0.35, 0.65, 1],
    "controles": [
      {"nodo":"punta-pinza","origen":"torax","eje":"z","fase":0.65,"rango":[-0.95,-0.80]},
      {"nodo":"punta-pinza","origen":"torax","eje":"z","recorridoMin":0.25}
    ]
  }
}
```

El punto se mide en el sistema local de `origen` o, si se omite, en el del grupo raíz. Usa un origen con escala unitaria para medidas en metros. Para comprobar un apoyo contra el suelo, usa la raíz. Para comprobar flexión sin contar el movimiento del cuerpo, usa un pivote del torso. `recorridoMin` compara el máximo y el mínimo en las fases muestreadas. Un hito en reposo también puede tener un intervalo fijo. Los nodos medidos deben acompañar la pieza real que representan.

`presupuesto` es opcional. Admite máximos por ejemplar en `triangulos`, `pasadas`, `geometrias` y `materiales`. `pasadas` estima los envíos de malla y grupos de material en una pasada de escena. Sombras, reflejos, posprocesado y tiempo de GPU se evalúan aparte. `patrones` mide únicamente las poses del orco chamán.

## Poses y encuadres

`ciclo` conserva el reloj de pelo, órbitas y efectos al cerrar un paso. `mantener` deja la fase en 1 y permite que la luz siga animada. Elige uno por pose. `estados` declara piezas visibles y ocultas por fase. `persistentes` conserva la identidad del nodo y sus recursos. `anclajes` mide la distancia entre dos pivotes en el espacio de la escena, incluso si uno se oculta al llegar. En el chamán, el zorro queda a menos de un milímetro del engaste.

```json
{
  "anclajes": [{"nodo":"Zorro ígneo","destino":"Engaste del zorro","fase":1,"rango":[0,0.001]}]
}
```

En `estandar.planos` cada etiqueta tiene `nodo` y `radio`. Puedes añadir un desplazamiento `centro` en ejes de escena, `vista`, `pose`, `fase` y el nombre de una `lamina`. La cámara sigue el pivote durante la reproducción. El visor enlaza los hitos del estudio con el cursor de tiempo.

Si el usuario pide comprobaciones, `node "Fabrica de modelos/fabrica.mjs" revisar nombre-corto todo` cubre el expediente completo. Las etapas individuales son `ficha`, `silueta`, `poses` y `acabado`. `poses` incluye las fases del estudio, la continuidad de los ejes controlados en un ciclo y la distancia de anclaje. `npm run fabrica:revisar` cubre el catálogo y la integración. La valoración artística queda en manos del usuario.
