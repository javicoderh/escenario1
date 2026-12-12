---
name: fabrica-de-modelos
description: Crea, modifica y comprueba modelos 3D de Flamming Lottus en Three.js a partir de referencias. Úsala para personajes, criaturas, compañeros y equipo, incluidas poses de cuerpo completo, contacto físico del juego, geometría de Blender, materiales GLSL y transiciones de habilidades.
---

# Fábrica de modelos

Trabaja sobre el modelo que usa el juego. Identifica su expediente, el módulo que lo instancia, las láminas y las pruebas que fijan su comportamiento. Conserva las ediciones del usuario, la escala, la orientación y las funciones ajenas al encargo. En este proyecto el usuario se ocupa de las pruebas visuales. Consulta las láminas aportadas y realiza las verificaciones técnicas sin abrir el juego, capturar imágenes ni generar renders, salvo que el usuario pida otra cosa.

## Expediente y referencias

Desde la raíz, retoma `Fabrica de modelos/modelos/<id>/`. Crea un expediente solo para un diseño nuevo.

```sh
node "Fabrica de modelos/fabrica.mjs" iniciar nombre-corto "ruta a la lámina.png"
```

El comando copia la referencia principal y prepara `ficha.json` y `modelo.mjs`. Registra en `laminas` las vistas adicionales del compañero o equipo. Distingue vistas de un mismo diseño de variantes diferentes. En `rasgos` y `decisiones` separa lo observado de las interpretaciones sobre profundidad, escala y partes ocultas. Mantén en la ficha las medidas en metros y el frente local.

## Elegir el trabajo

- **Forma y acabado.** Sigue la [dirección artística](referencias/direccion-artistica.md). Modela masas, huecos y perfil antes del detalle. Usa relieves para la silueta, atlas o shaders para la superficie. Define cortes donde cambie el volumen. Elige el presupuesto según cercanía y cantidad de instancias.
- **Geometría y movimiento.** Consulta el [contrato del taller](referencias/taller.md) para las operaciones de construcción, pivotes, tiempos y controles. Da nombres estables a los nodos que se van a medir. La misma acción, fase y tiempo deben recuperar la pose, incluso después de cambiar de acción.
- **Blender y GLSL.** Sigue el [flujo de edición](referencias/personajes-articulados.md#blender-y-glsl). Comprueba qué modelo consume cada comando antes de exportar. El puente actual de Blender está conectado al chamán orco. El cargador GLSL se puede reutilizar en otros expedientes.
- **Acciones y contacto.** Antes de diseñar una acción nueva, estudia las referencias de movimiento pertinentes. Planifica el gesto completo, incluidos apoyos, cambio de peso y recuperación. Para el combate físico del juego consulta [movimiento y contacto](referencias/personajes-articulados.md#movimiento-y-contacto). El alcance inicia el gesto. El contacto de la geometría animada confirma el impacto.
- **Compañeros, equipo y habilidades.** Separa la identidad de cada pieza de su tamaño, destino y estado. Anota las piezas persistentes y qué debe verse antes, durante y después. Sigue el [ejemplo del chamán](referencias/personajes-articulados.md#guardián-y-estados) para coordinar animación, efectos, estadísticas y controles cuando el encargo incluya jugabilidad.

## Comprobaciones

Durante el ajuste, ejecuta la etapa pertinente entre `ficha`, `silueta`, `poses` y `acabado`. Para comprobar el expediente completo usa `todo`. Al modificar el taller o varias piezas relacionadas, ejecuta la revisión del catálogo y sus pruebas de integración.

```sh
node "Fabrica de modelos/fabrica.mjs" revisar nombre-corto poses
node "Fabrica de modelos/fabrica.mjs" revisar nombre-corto todo
node "Fabrica de modelos/fabrica.mjs" patrones
npm run fabrica:revisar
```

Lee la pieza, la fase, el valor y su intervalo. Corrige la causa y repite la comprobación. Cambia una tolerancia de diseño cuando cambie su referencia, escala o interpretación y documenta el motivo. Si tocaste el juego o su carga de recursos, ejecuta también `npm run build`.

`OK técnico` cubre lo declarado en la ficha. Indica qué se construyó, qué se verificó y qué queda para revisión artística. El [visor](visor.html) está en `/Fabrica%20de%20modelos/visor.html` con Vite activo. El usuario puede contrastar láminas, vistas, movimiento en cámara lenta y estados mantenidos.
