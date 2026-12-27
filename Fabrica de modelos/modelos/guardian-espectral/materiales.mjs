import * as THREE from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';

// Vite integra los archivos en el paquete. El taller también los lee en Node.
const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const material=materialesGLSL(import.meta.url,fuentes);
export const rostro=()=>material('rostro');
export const esmalte=()=>material('esmalte');
export const esmalteRunico=()=>material('baston');
export const fuego=()=>material('fuego',{
  side:THREE.BackSide,transparent:true,depthWrite:false,
  uniforms:{tiempo:{value:0},deriva:{value:0},impulso:{value:0}},
});
const aura=defines=>material('fusion',{
  defines,
  transparent:true,depthWrite:false,
  uniforms:{tiempo:{value:0},expansion:{value:0},pecho:{value:new THREE.Vector3()}},
});
export const auraJade=(arma=false)=>aura(arma?{AURA_ARMA:1}:{});
export const auraIgnea=()=>aura({AURA_IGNEA:1});
