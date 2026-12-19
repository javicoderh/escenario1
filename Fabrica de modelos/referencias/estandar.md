# Estándar del orco chamán

La [ficha del chamán](../modelos/orco-chaman/ficha.json) es el ejemplo completo. Sus registros de movimiento identifican retrospectivamente la línea de tiempo y el código del proyecto. El campo `fuente` indica el material concreto que permite estudiar la acción. Los modelos anteriores siguen accesibles como archivo histórico y no participan en `patrones`.

## Abrir un expediente

Trabaja desde la raíz del proyecto. `iniciar` copia la referencia, crea la ficha, los módulos y el par GLSL, genera `modelo.blend` y abre Blender. `abrir` continúa una sesión desde la escena guardada. Configura `BLENDER_PATH` si el ejecutable está fuera de las ubicaciones habituales. Si falla la apertura, el expediente se conserva.

```sh
node "Fabrica de modelos/fabrica.mjs" iniciar viajera "ruta/hoja.png" personaje
node "Fabrica de modelos/fabrica.mjs" abrir viajera
node "Fabrica de modelos/fabrica.mjs" plan viajera
```

| Perfil | Decisiones que deben verse en la pieza |
| --- | --- |
| `personaje` | Personalidad, silueta, rostro, vestuario y postura. El maniquí aporta expresión facial, dedos independientes, apoyos y faldones articulados. Sustituye sus facciones y ropa de trabajo al esculpir. |
| `criatura` | Personalidad, silueta, rostro, superficie y postura. Construye los apoyos y pivotes que pide la anatomía. |
| `espiritu` | Personalidad, silueta, rostro, paleta y vínculo con el portador. |
| `equipo` | Silueta, materiales, anclaje y uso durante los cambios de estado. |

Elige en `estandar.criterios` los detalles que corresponden al diseño además de la base de su perfil. Hay criterios de pelo, marcas, ataque, alas, espíritus y efectos. En `planos` guarda los acercamientos de los detalles importantes. `plan` muestra la identidad, las indicaciones, las reglas de recorrido y los estudios pendientes.

## Qué se toma del referente

| Decisión | Evidencia que se deja en el expediente nuevo |
| --- | --- |
| Silueta y expresión | Vistas de frente, perfil y dorso, cortes de proporción, asimetrías, detalle facial y un gesto de reposo propio. |
| Construcción | Superficies con nombres únicos y pivotes estables. Describe la unión entre materiales, los reversos y qué se resuelve con geometría, atlas o GLSL. |
| Peso y movimiento | Fases de apoyo, impulso y recuperación según la anatomía. Distingue la trayectoria animada de la adaptación al terreno en partida. |
| Equipo y contacto | Registra el agarre y el anclaje final, además del espacio que necesita cada pieza en el trayecto. Define qué parte del arma produce daño. |
| Compañeros y poderes | Documenta el origen, la trayectoria y el destino del mismo objeto. Declara la visibilidad de cada estado y las combinaciones que pueden coexistir. |
| Coste | Anota máximos por ejemplar según la distancia de cámara y la cantidad prevista en escena. Incluye contornos y efectos. |

El chamán ilustra por qué conviene separar los controles. Sus manos pueden seguir el mango mientras el eje cruza el torso. El bastón puede encajar en las presillas mientras roza la coleta. El coste del reposo tampoco representa al portador con las alas encendidas y el bastón poseído. Usa los [controles de recorrido](taller.md#recorrido-entre-hitos) para describir los riesgos propios del encargo.

En la mesa, **Maniquí · Plantilla** presenta la base de trabajo antes de iniciar un expediente. En los diseños nuevos, [`estandar.dinamica` y `estandar.detalle`](dinamica.md) conservan la configuración de cada anatomía. Al sustituir una pieza en Blender, actualiza sus nombres, ejes y distancias en la ficha. Las poses del juego siguen bajo el control del módulo de cada personaje.

## Estudio antes de animar

1. **Reservar el gesto.** El perfil personaje reserva caminata y sprint por separado. Para otra acción usa `preparar` con el tipo `ataque`, `desplazamiento`, `transición` o `gesto`. Para una corrección, vuelve a abrir el estudio existente y actualízalo antes de cambiar curvas.
2. **Mirar la secuencia.** Reproduce el material del usuario y localiza un tramo útil. Si falta, consulta las acciones del chamán que correspondan o busca una referencia visual específica de la anatomía y la intención pedidas. Para una mecánica nueva usa material que la muestre realmente. Observa el cuerpo completo y, cuando esté disponible, el perfil y otro ángulo. Mira el ritmo real y detente en los cambios de apoyo. Un enlace solo indica dónde mirar.
3. **Describir el hallazgo.** Escribe en `ficha.json → estandar.estudios → nombre de la acción` el archivo o URL consultados, los segundos o fotogramas, la mecánica observada, el cambio que necesita este cuerpo y una serie ordenada de pares de fase y gesto. Distingue lo visible de la interpretación. Respeta la procedencia de las fuentes.
4. **Trasladar el gesto.** Define qué se mueve primero, qué se retrasa, qué permanece apoyado y cómo vuelve al reposo. Decide cuánto cambia el ritmo por personalidad, proporciones, calzado o carga. En ataques incluye la lectura de la anticipación, el acento visual, la continuidad del cuerpo y el regreso. En locomoción observa dos ciclos, el movimiento opuesto de brazos y piernas y el tiempo en el aire. Estudia el salto, el aterrizaje, el giro y el vuelo de forma independiente cuando se pidan.
5. **Registrar e implementar.** `registrar` requiere identidad y un estudio completo de esa acción. Crea la entrada de la pose con sus fases. Para un bípedo, caminata y sprint incluyen el ciclo base y controles de manos y pies. Programa el resto en `cuerpo.mjs` y completa los controles o estados medibles en la ficha. La herramienta comprueba campos y orden de fases. El análisis visual lo realiza quien anima.

```sh
node "Fabrica de modelos/fabrica.mjs" preparar viajera ataque "giro"
node "Fabrica de modelos/fabrica.mjs" plan viajera
# Tras observar y documentar cada acción en ficha.json
node "Fabrica de modelos/fabrica.mjs" registrar viajera caminata
node "Fabrica de modelos/fabrica.mjs" registrar viajera giro
```

Ejemplo de lectura de una zancada del referente. La adaptación de cada personaje se escribe de nuevo según su propio diseño.

```json
{
  "tipo": "desplazamiento",
  "fuente": "modelos/orco-chaman/modelo.blend",
  "tramo": "257–284 a 30 fps",
  "observacion": "Hay dos suspensiones por ciclo. El talón se recoge antes de que pase la rodilla.",
  "adaptacion": "El torso ancho se inclina, los codos se doblan y los antebrazos dejan espacio a la faja.",
  "hitos": [[0,"Apoyo"],[0.25,"Despegue"],[0.375,"Suspensión"],[0.5,"Cambio de pie"],[1,"Cierre"]]
}
```

## Entrega

Guarda el archivo de trabajo y cada fuente GLSL externa. Ejecuta `node "Fabrica de modelos/fabrica.mjs" exportar viajera` para transferir las mallas guardadas. La [mesa de revisión](../visor.html) permite al usuario elegir encuadre, referencia, fase, estado y velocidad. **Revisar recorrido** analiza la selección y permite abrir la fase de cada aviso. El progreso de Spirit de la mesa es local a esa vista. El juego conserva el progreso de la partida.
