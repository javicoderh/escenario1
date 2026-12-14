import {wargo} from './cuerpo.mjs';

const glsl=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
export function crearModelo({original=false}={}){
  return wargo({original,id:'wargo',url:import.meta.url,glsl});
}
