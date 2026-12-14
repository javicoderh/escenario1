import {guerrero} from './cuerpo.mjs';

const glsl=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
export function crearModelo({original=false}={}){
  return guerrero({original,id:'guerrero-esqueletico',url:import.meta.url,glsl});
}
