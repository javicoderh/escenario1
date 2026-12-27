# Consumo de agua estimado de Codex en Lotto 3D

**Del 21 de octubre al 20 de diciembre de 2026, con corte a las 09:38 de Santiago de Chile.**

El escenario central estima **8 litros de agua consumida directamente en los centros de datos**. La generación de la electricidad podría añadir **48 a 93 litros** si tuvo una intensidad hídrica parecida a la de la red estadounidense que estudió OpenAI. La suma orientativa sería de **56 a 101 litros** para la actividad de Codex registrada en este proyecto.

Es una estimación de orden de magnitud. Los registros permiten contar tokens, pero no indican los kWh reales, el sistema de refrigeración ni la central eléctrica que atendió cada petición. Los dos consumos pueden corresponder a cuencas distintas. El intervalo central refleja dos maneras de atribuir la evaporación de los embalses y no representa un intervalo de confianza.

## Qué se contabilizó

La implementación del juego se realizó íntegramente con Codex. La dirección de arquitectura, los principios de programación y modularidad, el aporte creativo, las pruebas y la mejora continua correspondieron al autor del proyecto. El cálculo incluye las consultas y revisiones realizadas con Codex durante esas actividades. Se tomó la actividad acumulada, incluidos los intentos descartados y las correcciones.

Se localizaron **32 sesiones** cuyo directorio de trabajo correspondía a Lotto 3D o sus subcarpetas. Para cada una se tomó el último acumulado disponible de `total_token_usage` en su registro local al corte. Así se evita sumar muchas veces el mismo trabajo. El informe conserva solo los totales agregados.

| Dato registrado o calculado | Tokens |
|---|---:|
| Entrada total | 636.098.753 |
| De esa entrada, reutilizados en caché | 623.941.760 |
| Entrada nueva, por diferencia | 12.156.993 |
| Salida, incluido el razonamiento | 2.515.145 |
| Entrada total más salida | 638.613.898 |
| Entrada nueva más salida | 14.672.138 |

El **98,1 % de la entrada** se reutilizó desde la caché. El mismo código o historial puede figurar en muchas llamadas. Procesar una lectura de caché requiere menos cálculo que procesar todo el texto por primera vez. El [informe técnico de OpenAI, página 7](https://cdn.openai.com/pdf/inference-energy-and-water-use.pdf#page=7) denomina *tokens activos* a la entrada nueva más la salida. El razonamiento ya está incluido en la salida.

## Cómo cambia el resultado según la caché

La tabla cambia únicamente el coste supuesto de leer un token en caché con respecto a generar un token de salida. La incertidumbre sobre hardware, modelo y ubicación es adicional.

| Coste relativo de la caché | Electricidad | Agua directa | Agua indirecta, referencia de EE. UU. | Suma orientativa |
|---|---:|---:|---:|---:|
| 2 % | 12,2 kWh | 4,1 L | 24–46 L | 28–50 L |
| **5 % · central** | **24,5 kWh** | **8,2 L** | **48–93 L** | **56–101 L** |
| 10 % | 44,9 kWh | 15,0 L | 88–170 L | 103–185 L |

## Método reproducible

1. **De tokens a electricidad.** Se aplicó el [método de Guillermo Llopis-Garcia, publicado en *Sustainable Production and Consumption*](https://doi.org/10.1016/j.spc.2026.11.003). Se usó el escenario de [clase C con H100, tabla de la página 21](https://arxiv.org/pdf/2606.10660#page=21), como aproximación para la familia GPT-6 que figura en los registros. Esta equivalencia es una hipótesis. El estudio no midió las sesiones de este proyecto. El coeficiente de 0,8777 kWh por millón de tokens efectivos ya incluye la infraestructura del centro. El [análisis de sensibilidad de la caché](https://arxiv.org/pdf/2606.10660#page=62) sustenta los tres pesos ensayados.

   Con las cantidades de tokens expresadas en millones y la coma como separador decimal, el escenario central da

   `0,8777 × (2,515145 + 0,30 × 12,156993 + 0,05 × 623,941760) ÷ 1,339 ≈ 24,49 kWh`

2. **De electricidad a agua.** Se dividieron las medias publicadas por OpenAI para ChatGPT y Codex en julio de 2026 en la [tabla 1 de su informe técnico, página 11](https://cdn.openai.com/pdf/inference-energy-and-water-use.pdf#page=11). La media de energía fue de 2,9 Wh por consulta y la de agua directa, de 0,97 mL. Su cociente da unos **0,334 L/kWh**. Para el agua indirecta se usaron 5,7 y 11 mL por consulta, equivalentes a **1,97 y 3,79 L/kWh**. El valor inferior excluye la evaporación hidroeléctrica y el superior la atribuye a la generación eléctrica. Es una aproximación que combina la media global de electricidad con los datos indirectos disponibles para Estados Unidos. La zona horaria del desarrollador no determina la red eléctrica que atendió a Codex.

3. **Alcance.** La cifra cubre la inferencia estimada de Codex en las sesiones encontradas. Quedan fuera el entrenamiento del modelo, la fabricación de equipos, el ordenador local, las compilaciones y pruebas locales, las sesiones eliminadas o realizadas desde otras carpetas o equipos y cualquier coste adicional de generar imágenes que no esté desglosado en esos contadores. Tampoco se estima el consumo futuro de los jugadores.

Para actualizar el cálculo, sustituye las tres cantidades de tokens por los acumulados nuevos del proyecto y recalcula la tabla. Las sesiones ya incluidas se actualizan con su último contador, sin volver a sumar los acumulados anteriores.
