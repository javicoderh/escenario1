import {construirManiqui,prepararManiqui} from '../../lib/maniqui.mjs';

// Personaliza la geometría en Blender. El maniquí solo genera la escena inicial.
export function construir(grupo){
  construirManiqui(grupo);
}

export function prepararPose(rig){
  const base=prepararManiqui(rig);
  return (accion,fase,opciones={})=>{
    base(accion,fase,opciones);
    // Añade aquí los gestos estudiados. La dinámica se aplica a continuación.
  };
}
