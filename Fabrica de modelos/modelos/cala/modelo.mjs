import {especie} from '../../lib/fauna-bosque.mjs';
import {prepararPose} from './cuerpo.mjs';
import ficha from './ficha.json' with {type:'json'};

const archivos=import.meta.env?import.meta.glob('./modelo.glb',{query:'?url',import:'default'}):null;
const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
export const crearModelo=especie(import.meta.url,archivos,fuentes,ficha,prepararPose);
