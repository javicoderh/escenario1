import {elfa} from './cuerpo.mjs';

const glsl=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
export function crearModelo({original=false}={}){
  return elfa({original,id:'blood-elf-hunter',url:import.meta.url,glsl,oscura:false});
}
