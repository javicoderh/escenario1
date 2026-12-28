# Flamming Lottus · Próxima sesión · 28 de diciembre de 2026

**Punto de reanudación · Rama local `main`.** `a07547f` incorporó las doce capas, la isla ampliada y las cinco tandas del bestiario. La campaña Q1–Q9, los dos finales y los encargos S1–S4 se integraron en `94a546c` y `937fa01`. El [paso 19a](trama/05-PROXIMOS-PASOS.md#paso-19--completar-contenido-y-validación) ya incluye los dos secretos. Retomar con las observaciones de partida. Quedan el equipo, los materiales, el taller y el botín de 19b, la campaña por clase y las revisiones de modelos.

**Gráficos.** El usuario valoró en partida la textura y las escamas del personaje, el halo de las alas, el mar y las sombras de las [doce capas](trama/02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#avance-en-la-rama-experimental). Ambos modos incluyen los lotos sin tallo, con variaciones y viento. El [ciclo del loto](Fabrica%20de%20modelos/ciclos/loto-de-agua.md) está en la vuelta 2. Siguen abiertas las mediciones de los [apartados 13 y 15](trama/PRUEBAS-ALBA-BOSQUE.md#15--comparación-gráfica). T2 ya tiene estanque reflectante. La pista de la novena silueta corresponde a Q4.

**Etapa 11, grupo E.** E2–E4 suman 55 monstruos y dos guardianes en exploración. E5 incorpora a Sárak para el rito y a Iria, Cala y Nilo. Sus diseños humanos son provisionales a partir del guion N1–N3. Las auditorías de movimiento, contacto y lectura visual siguen abiertas.

## 1 · Antes de hacer cambios

1. Lee el [README](README.md), revisa el estado de Git y conserva los cambios locales, incluidos los archivos nuevos sin seguimiento.
2. Consulta el [plan oficial del bosque](trama/02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md). Revisa «El noveno remo», el registro de implementación, los encuentros de camino del apartado 06 y el [seguimiento de combate](trama/02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#seguimiento-de-combate). Las casillas de este documento indican qué se ha implementado y qué queda pendiente.
3. Cruza el [bestiario y sus láminas](trama/03-FICHAS-DEL-BESTIARIO.md) con el [grupo E del ciclo de identidad y combate](trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#grupo-e--producción-del-bosque-y-futuras-altas). Los códigos E1–E5 de este grupo designan entregas de modelos. El mapa también usa códigos E para edificios.
4. Para cada modelo, sigue [AGENTS.md](Fabrica%20de%20modelos/AGENTS.md) y [SKILL.md](Fabrica%20de%20modelos/SKILL.md) de la Fábrica. Consulta el expediente con `node "Fabrica de modelos/fabrica.mjs" ciclo <id>`. Al abrir un expediente nuevo, añade `iniciar`. Estudia y registra las referencias de cada acción antes de animarla.

## 2 · E2 integrado y pendiente de revisión

| Tanda | Expediente | Ejemplares | Ataques |
|---|---|---:|---|
| 1 | [M1 · Escarabajo candil](Fabrica%20de%20modelos/ciclos/escarabajo-candil.md) | 9 | Topetazo y Mecha encendida |
| 1 | [M2 · Mantis de bambú](Fabrica%20de%20modelos/ciclos/mantis-bambu.md) | 7 | Tijera y Corte de tallo |
| 2 | [M3 · Sapo odre](Fabrica%20de%20modelos/ciclos/sapo-odre.md) | 6 | Escupitajo y Desborde |
| 2 | [M4 · Polilla vitral](Fabrica%20de%20modelos/ciclos/polilla-vitral.md) | 9 | Aguja de luz y Rosetón |

- **C1–C5 registradas en los cuatro expedientes.** Hay escenas Blender, modelos GLB, animaciones, efectos y ocho ataques para 31 ejemplares. Se revisaron la sintaxis y los registros. Quedan C6, C7 y C8 por especie. La [guía de partida, apartado 14](trama/PRUEBAS-ALBA-BOSQUE.md#14--primeras-criaturas-del-bosque) contiene las coordenadas y las comprobaciones.
- **Aparición.** [Garden.jsx](src/Garden.jsx) crea el [encuentro](src/forest-encounter.js) con el personaje vivo y a pie a menos de unos 601 m del centro del bosque. Cada grupo se hace visible al acercarse. Los escarabajos están en el claro a unos 57 m del Embarcadero del Pulgar. Si faltan criaturas, revisa la carga de los GLB, la distancia y los plazos de la [población](src/forest-population.js).
- **Combate.** Revisa los [tiempos y alcances](src/forest-attacks.js), el [contacto](src/forest-combat.js), las [coberturas](src/forest-cover.js) y los [efectos](src/forest-effects.js). Presta atención a ambos flancos, al apuntado de la iguana contra la coraza baja, al segundo corte de la mantis y a los huecos fijos del Rosetón. Queda comprobar en partida el daño, el empuje, la experiencia y la reaparición a los 15 s.

## 3 · Cinco tandas integradas después de la ampliación

| Tanda | Encuentro | Revisión prioritaria |
|---|---|---|
| 1 | [M5 · Pantera](Fabrica%20de%20modelos/ciclos/pantera-liquenes.md) y [M6 · Ciervo](Fabrica%20de%20modelos/ciclos/ciervo-vaho.md) | Salto y paso seco entre cauces |
| 2 | [M7 · Custodio](Fabrica%20de%20modelos/ciclos/custodio-laterita.md) y [M8 · Ninfa](Fabrica%20de%20modelos/ciclos/ninfa-muda.md) | Cobertura de rueda, cuerpo vivo y muda |
| 3 | [J1 · Koru](Fabrica%20de%20modelos/ciclos/koru.md) | Dique, tres cencerros y una recompensa por victoria |
| 4 | [J2 · Eira](Fabrica%20de%20modelos/ciclos/eira.md) | Dos apoyos, seis cauces, reflejo y cinta roja |
| 5 | [J3 · Baphomet](Fabrica%20de%20modelos/ciclos/baphomet.md) | Patrulla, rocas, retirada y reintento en la caldera |

E3–E5 tienen C1–C5 registradas. Confirmar C6–C8 en partida. Las compuertas de Q3 y las puertas de Q6 reconocen liberaciones anteriores de Koru y Eira. Los guardianes reaparecen como ecos. Sárak queda fuera de la población de combate.

## 4 · Decisiones y pendientes que se conservan

- **Isla II · Paso 13b.** [Plano](src/forest-plan.js) a escala horizontal √10. Centro en (690, −1710), a 1.400 m del Alba, amarre en (298, −1455), patio en (690, −1754). Mundo de 3 km de radio. Las partidas antiguas guardadas en tierra en el bosque se reubican en el Pulgar. Revisar trayectos, rendimiento, apoyos y colisiones antes de cerrar 13b. Quedan los interiores, las rutas opcionales y la revisión de los puntos seguros. El cabo de Q1 y la raíz de Q7 se usan desde el diario. Ver la [ruta de implementación](trama/05-PROXIMOS-PASOS.md).
- **Campaña.** Pasos 13c y 14a–18c implementados. En el Pulgar, hablar con Iria si hace falta y desembarcar. El [diario](src/ForestMission.jsx) y el mapa siguen el [progreso por personaje](src/forest-quests.js). Q4 y Q5 permiten ambos órdenes. Tras Q8, tocar el agua al sur de la caldera y soltar el cobre al apagarse las ocho voces. La liberación y la victoria se guardan por separado.
- **Cena y encargos.** Las partidas con J3 derrotado pueden ir a la Casa de los Ocho, sentarse y confirmar «Quedarse» o «Repartir el remo». Los [cuatro encargos](src/forest-stories.js) se siguen desde el diario tras Q2, Q3, Q6 y Q8. S2 permite esperar la bajamar en el muelle o el taller. Los [acabados de clase](src/forest-rewards.js) usan los pivotes actuales. Faltan revisión en partida y láminas definitivas.
- **H1 · Huellas pequeñas.** Tras Q1, esperar la bajamar junto a la palma de A1 y trepar por el cabo. Seguir [ocho reflejos](src/forest-footprints-visual.js) hacia el Bajío y levantar la novena piedra. El cangrejo usa el reposo de Bronce en miniatura. La insignia de Sira pasa al mástil y se abre una página en el diario. Se conserva el avance de cada personaje en `forestQuest.h1`. La revisión en partida sigue abierta.
- **H2 · El ala que falta.** Tras Q5, la [orilla sureste del Viento](trama/PRUEBAS-ALBA-BOSQUE.md#21--el-ala-que-falta) muestra un espejismo de la Garza sobre el rumbo de A3. La cresta impide ver directamente la estatua. El [encuadre](src/forest-wind.js) admite giro manual y ayuda. El diario conserva la estampa y permite poner o quitar el tinte de vela y gallardete. Se guarda en `forestQuest.h2`. Pendiente de revisión en partida.
- **Repaso de modelos.** El usuario consultó dónde se revisan los personajes y las criaturas de ambas islas. Ver [pasos 11 y 12](trama/05-PROXIMOS-PASOS.md#paso-11--revisar-el-resultado-en-la-misma-versión-c6c8), [grupo E](trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#grupo-e--producción-del-bosque-y-futuras-altas) y cierre 19d. C7 compara la lámina, los ángulos y la lectura a distancia de juego con y sin efectos.
- **Combate.** 11.1 y 11.2 están cerrados. 11.3 y 11.4 siguen en curso por acción. 11.5 requiere revisión en partida. En [E1 · Bronce](Fabrica%20de%20modelos/ciclos/bronce.md), la vuelta 4 corrigió el acercamiento lateral, el giro y el contacto de pinza y carrera. Queda [revisar ambos flancos en el Mirador](trama/PRUEBAS-ALBA-BOSQUE.md#9--bronce-en-el-mirador).
- **Baphomet.** En campaña aparece al entrar al patio con Sárak libre y permite reintentos desde el borde. En desarrollo sigue disponible **Desafiar a Baphomet · Práctica sin guardar**. La práctica descarta los cambios al salir. Pendientes 8d y la revisión del apartado 18.
- **Referencias.** Los cuatro personajes jugables son provisionales. El orco chamán es la referencia técnica de la Fábrica y la [iguana dragón](Fabrica%20de%20modelos/ciclos/iguana-dragon.md) es el piloto del [estándar gráfico](trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#qué-define-el-piloto-del-estándar-gráfico). Su expediente conserva las aprobaciones de las vueltas anteriores. Si se vuelve a A1, retomar C6 tras la vuelta 26 con el regreso a guardia y el primer zarpazo tras Stomp y Aliento de tormenta.

## 5 · Forma de trabajo

Responde en español. El usuario dirige el diseño, las pruebas y la evaluación visual. Omite pruebas, builds, capturas y renders salvo petición expresa. Actualiza las casillas al cumplir su alcance y conserva abiertas las auditorías sin evidencia. Al terminar la sesión, deja aquí el punto de reanudación actualizado.
