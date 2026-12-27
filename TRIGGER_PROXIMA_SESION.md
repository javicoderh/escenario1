# Flamming Lottus · Próxima sesión · 27 de diciembre de 2026

**Punto de reanudación · Rama local `experimental/12-capas-graficas` desde `4a478de`.** Se adelantó la [primera versión del paso 13b](trama/02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#paso-13b--primera-versión-en-la-rama-experimental). El usuario confirmó diez veces la superficie total y pidió hacer la isla antes de continuar con los monstruos. Queda la [revisión en partida](trama/PRUEBAS-ALBA-BOSQUE.md#16--isla-ii-y-caldera). Para inspeccionar sin mover al personaje, usar **Construir escenario → Vistas del bosque → Caldera → Luna llena**.

**Gráficos.** El usuario valoró en partida la textura y las escamas del personaje, el halo de las alas, el mar y las sombras de las [doce capas](trama/02-EL-BOSQUE-DE-LOS-DIOSES-OLVIDADOS.md#avance-en-la-rama-experimental). Ambos modos incluyen los lotos sin tallo, con variaciones y viento. El [ciclo del loto](Fabrica%20de%20modelos/ciclos/loto-de-agua.md) está en la vuelta 2. Siguen abiertas las mediciones de los [apartados 13 y 15](trama/PRUEBAS-ALBA-BOSQUE.md#15--comparación-gráfica). T2 ya tiene estanque reflectante. La pista de la novena silueta corresponde a Q4.

**Etapa 11, grupo E del ciclo de combate.** Las dos tandas de E2 ya están integradas en el código. Falta verlas en partida. Si el usuario trae observaciones, retoma la criatura y la acción indicadas. Si pide seguir con los monstruos, el siguiente grupo es **E3, empezando por M5 · Pantera de líquenes**.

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

## 3 · Siguiente grupo de producción · E3

Las cuatro fichas y sus láminas ya existen. Quedan por crear los modelos e integrarlos. Para mantener el ritmo de dos tandas de E2, el orden sugerido es el siguiente.

1. [M5 · Pantera de líquenes](trama/03-FICHAS-DEL-BESTIARIO.md#pantera-liquenes) y [M6 · Ciervo del vaho](trama/03-FICHAS-DEL-BESTIARIO.md#ciervo-vaho). Empezar por el acecho de la pantera y la frenada del ciervo.
2. [M7 · Custodio de laterita](trama/03-FICHAS-DEL-BESTIARIO.md#custodio-laterita) y [M8 · Ninfa de la muda](trama/03-FICHAS-DEL-BESTIARIO.md#ninfa-muda). Empezar por el giro de la rueda y la excavación.

Conserva un expediente por especie. Reutiliza los puntos de [aparición](src/forest-population.js) y los valores del [catálogo](src/hunt-catalog.js). Después vienen E4, Koru y Eira, y E5, Sárak y los personajes del relato.

## 4 · Decisiones y pendientes que se conservan

- **Isla II · Paso 13b.** [Plano](src/forest-plan.js) a escala horizontal √10. Centro en (690, −1710), a 1.400 m del Alba, amarre en (298, −1455), patio en (690, −1754). Mundo de 3 km de radio. Las partidas antiguas guardadas en tierra en el bosque se reubican en el Pulgar. Revisar trayectos, rendimiento, apoyos y colisiones antes de cerrar 13b. Quedan puntos seguros, interiores, atajos y misiones. Ver la [ruta de implementación](trama/05-PROXIMOS-PASOS.md).
- **Campaña.** El viaje y el inicio de Q1 están disponibles. El diario sigue en 0/4 amarras. Vincular M1–M4 a las misiones Q1–Q4 corresponde a los pasos 14 y 15.
- **Combate.** 11.1 y 11.2 están cerrados. 11.3 y 11.4 siguen en curso por acción. 11.5 requiere revisión en partida. En [E1 · Bronce](Fabrica%20de%20modelos/ciclos/bronce.md), la vuelta 4 corrigió el acercamiento lateral, el giro y el contacto de pinza y carrera. Queda [revisar ambos flancos en el Mirador](trama/PRUEBAS-ALBA-BOSQUE.md#9--bronce-en-el-mirador).
- **Baphomet en pausa por indicación del usuario.** Los pasos 6a y 6b están hechos. El 6c queda pendiente hasta que el usuario retome al jefe.
- **Referencias.** Los cuatro personajes jugables son provisionales. El orco chamán es la referencia técnica de la Fábrica y la [iguana dragón](Fabrica%20de%20modelos/ciclos/iguana-dragon.md) es el piloto del [estándar gráfico](trama/04-CICLO-DE-IDENTIDAD-Y-COMBATE.md#qué-define-el-piloto-del-estándar-gráfico). Su expediente conserva las aprobaciones de las vueltas anteriores. Si se vuelve a A1, retomar C6 tras la vuelta 26 con el regreso a guardia y el primer zarpazo tras Stomp y Aliento de tormenta.

## 5 · Forma de trabajo

Responde en español. El usuario dirige el diseño, las pruebas y la evaluación visual. Omite pruebas, builds, capturas y renders salvo petición expresa. Actualiza las casillas al cumplir su alcance y conserva abiertas las auditorías sin evidencia. Al terminar la sesión, deja aquí el punto de reanudación actualizado.
