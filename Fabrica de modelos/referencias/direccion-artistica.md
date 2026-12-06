# Patrones del juego

| Qué observar | Náyade | Slime rubí | Decisión para otra especie |
| --- | --- | --- | --- |
| Silueta | Alas separadas del cuerpo, arco y trenza legibles | Cuerpo lobulado, cresta y aletas cortas | Identificar los dos o tres contornos por los que se reconoce la criatura a distancia. Mantener claros los huecos que los separan. |
| Volumen | Las elevaciones frontal y trasera se apoyan en una malla con profundidad. El perfil ayuda a resolver los laterales. | El cuerpo combina secciones ovales, lóbulos y una cresta desplazada. Las aletas tienen espesor y curvatura. | Revisar dónde está el máximo espesor y cómo cambia desde el frente al perfil. |
| Superficie | Tela, metal y membrana conservan motivos de la lámina. Las alas responden al movimiento de sus articulaciones. | El brillo del cuerpo acompaña la forma de gel. El emblema posterior, la filigrana cobriza y el borde vino siguen siendo distinguibles. | Escoger qué superficie domina, dónde cambia la respuesta a la luz y qué detalle solo pertenece a esta especie. |
| Pose | Los codos abren hacia sus lados. La posición de las manos depende de la cuerda y de la empuñadura. | La compresión precede al mordisco. El máximo avance coincide con el contacto. La recuperación devuelve el cuerpo a su volumen. | Describir qué parte anticipa, cuál hace contacto y cuál la sigue. Medir un hito anatómico en esas fases. |
| Coste | Un personaje protagonista utiliza piel articulada y varios grupos de material. | Muchos ejemplares comparten geometrías y material. Cada uno conserva su pose. | Elegir detalle, huesos y materiales según cercanía a cámara y cantidad simultánea. |

Las hojas originales están en la raíz del proyecto, en `Hoja de referencia de elfa alada.png` y `Slime rubí alado_ hoja técnica.png`. Para una duda sobre articulación, consulta `src/character.js` o `src/elf-mesh.js`. Para compresión, atlas o instancias repetidas, consulta `src/ruby-slime-model.js` y el ciclo de vida en `src/ruby-encounter.js`.

El frente local de Náyade es −Z. El mordisco del slime avanza en +Z. Declara el frente del nuevo modelo en la ficha y úsalo también para la pose de ataque. Los colores rubí y el dorado pertenecen a estos diseños. Para otro enemigo, parte de su propia lámina.
