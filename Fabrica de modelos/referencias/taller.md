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
| `medidas.mjs` y `recorrido.mjs` | Miden la geometría visible y recorren las fases del visor para localizar cruces, hundimientos, extremos fuera del volumen de golpe y costes máximos. |
| `maniqui.mjs`, `expresion.mjs` y `montaje.mjs` | Construyen el maniquí y enlazan los pivotes del rostro, las manos y la pose. La plantilla de cada expediente delega en estos módulos. |
| `dinamica.mjs`, `separacion.mjs` y `detalle.mjs` | Aplican impulsos, apoyo, movimiento secundario, separación de volúmenes y niveles de detalle. Consulta la [configuración y el uso en tiempo real](dinamica.md). |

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

`presupuesto` es opcional. Admite máximos por ejemplar en `triangulos`, `pasadas`, `geometrias` y `materiales`. Al iniciar un personaje se copian los límites de la ficha del chamán. Ajústalos según el encargo. Los recursos compartidos cuentan una vez. Cada dibujo, incluido el delineado, aporta sus triángulos y pasadas. Las estimaciones cubren las mallas del grupo. Las estelas externas, las capas de Spirit de la mesa, sombras, reflejos, posprocesado y tiempo de GPU se evalúan aparte. `patrones` ofrece una muestra representativa de cada pose y combinación del chamán.

## Recorrido entre hitos

Elige las piezas que requieren seguimiento. Todos los nombres corresponden a objetos únicos de Three.js tras cargar el GLB. Las distancias se expresan en metros. Este fragmento de `estandar.recorrido` ilustra las tres reglas.

```json
{
  "divisiones": 30,
  "ejes": [
    {
      "nodo": "Bastón de jade · ornamentos",
      "desde": [0,-0.846,0],
      "hasta": [0,0.952,0],
      "contra": ["Torso","Coleta · ornamentos"]
    }
  ],
  "suelo": [
    {"piezas":["Bombacho L","Bombacho R"],"margen":0.001,"acciones":["Mind Focus"]}
  ],
  "alcance": [
    {"pieza":"Bastón de jade · ornamentos","extremo":"y","foco":"Punto de impacto","acciones":["estocada"]}
  ]
}
```

- **Muestreo.** Se añaden las fases, hitos, controles, estados y anclajes a una cuadrícula uniforme de 1 a 240 divisiones. Con 30 hay al menos 31 muestras por acción, incluidos ambos extremos. `acciones` limita una regla a los gestos indicados. Si se omite, se aplica a todos. La frecuencia indica cuántas muestras presentan el aviso. Los hitos adicionales pueden concentrarse en un tramo del gesto, por lo que la proporción de muestras difiere de la duración real.
- **Ejes.** Define un segmento local al nodo del equipo. Se buscan cruces en ambos sentidos con las superficies visibles indicadas en `contra`. Excluye agarres intencionales. El aviso señala el primer cruce muestreado. El grosor del objeto, los roces laterales y los contactos entre muestras pueden requerir una inspección de las superficies en Blender.
- **Suelo.** Se mide el vértice más bajo de cada malla respecto a Y=0 del grupo raíz. El margen tolera una pequeña penetración, de 1 mm en el maniquí. Ajusta los nombres de las suelas tras cambiar el calzado y añade prendas u otros apoyos. El aviso indica el hundimiento máximo.
- **Alcance.** Elige un extremo local de la pieza con `x`, `-x`, `y`, `-y`, `z` o `-z`. Se toma el primer vértice extremo y se mide su separación de la esfera más próxima de `foco.userData.contactos`. Cada esfera tiene `offset` de tipo `THREE.Vector3` y `radius` positivo en el espacio local del foco. Mantén su escala unitaria. El modelo debe proporcionar estas zonas. El chamán las carga de su GLB.

Declara mallas individuales para las superficies, sin instancias. El visor mide la geometría de CPU antes de los desplazamientos de GLSL. El análisis describe el modelo de la mesa en las fases muestreadas. La reacción al impacto y el movimiento sobre el mundo dependen de los controladores de partida.

### Estados simultáneos

El objeto que devuelve `crearModelo` admite `combinaciones`. Agrupa los estados por nombre de pose. En la plantilla, `prepararPose` recibe `estado` junto a `tiempo` en el tercer argumento de la función de animación. Aplica los valores desde la pose base y restablécelos al volver al estado normal. El [módulo del chamán](../modelos/orco-chaman/modelo.mjs) fija dos grados de posesión con las alas encendidas durante el barrido.

```js
combinaciones: {
  barrido: {
    'Alas de fuego + posesión al 50 %': {firePhase:-1, possession:0.5},
    'Alas de fuego + posesión completa': {firePhase:-1, possession:1}
  }
}
```

## Poses y encuadres

Cuando la fase 0,5 separa dos tramos de distinta duración, `tiempoFaseMedia` indica los segundos desde el inicio hasta esa fase. Debe ser mayor que cero y menor que `duracion`. En el [disparo del lobo](../modelos/lobo-de-sombras/ficha.json), la fase 0,5 llega a los 0,65 s de un total de 1,05 s. Al omitir este campo, el reloj avanza de manera uniforme.

`ciclo` conserva el reloj de pelo, órbitas y efectos al cerrar un paso. `mantener` deja la fase en 1 y permite que la luz siga animada. Elige uno por pose. `estados` declara piezas visibles y ocultas por fase. `persistentes` conserva la identidad del nodo y sus recursos. `anclajes` mide la distancia entre dos pivotes en el espacio de la escena, incluso si uno se oculta al llegar. En el chamán, el zorro queda a menos de un milímetro del engaste.

```json
{
  "anclajes": [{"nodo":"Zorro ígneo","destino":"Engaste del zorro","fase":1,"rango":[0,0.001]}]
}
```

En `estandar.planos` cada etiqueta tiene `nodo` y `radio`. Puedes añadir un desplazamiento `centro` en ejes de escena, `vista`, `pose`, `fase` y el nombre de una `lamina`. La cámara sigue el pivote durante la reproducción. El visor enlaza los hitos del estudio con el cursor de tiempo. En los expedientes de producción, las acciones sin `ciclo` ni `mantener` se detienen en el último fotograma salvo en reposo o al activar **Repetir**. **Revisar recorrido** pausa la reproducción, conserva la fase y muestra los avisos de la pose y el estado elegidos. Cada aviso abre su fase.

## Revisión técnica a petición del usuario

```sh
node "Fabrica de modelos/fabrica.mjs" revisar orco-chaman recorrido
node "Fabrica de modelos/fabrica.mjs" revisar nombre-corto todo
```

Las etapas individuales son `ficha`, `silueta`, `poses`, `recorrido` y `acabado`. `poses` cubre los hitos, la continuidad de los ejes controlados en un ciclo y la distancia de anclaje. `recorrido` recorre todas las poses y combinaciones y muestra dónde alcanza su máximo cada recurso. `acabado` incluye los triángulos sin área en las geometrías visibles en reposo. `todo` integra los controles nuevos en los expedientes con estándar. El archivo histórico conserva su revisión habitual.

Una regla inválida, una pieza declarada ausente o un exceso del presupuesto en reposo generan errores. Los cruces, hundimientos, extremos fuera de alcance, triángulos sin área y excesos de coste en movimiento generan avisos para revisión artística. Estos avisos se muestran sin bloquear la exportación. `npm run fabrica:revisar` cubre el catálogo y la integración.
