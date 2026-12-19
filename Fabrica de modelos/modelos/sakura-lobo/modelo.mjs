import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeMeshes} from '../../../src/world-guides.js';
import {materialesGLSL,fuentesGLSL} from '../../lib/glsl.mjs';
import {delinearSilueta} from '../../lib/acabado.mjs';
import {construir} from './cuerpo.mjs';

const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const crearMaterial=materialesGLSL(import.meta.url,fuentes);
const brisa=fuentesGLSL(import.meta.url,fuentes)('brisa');
const archivos=import.meta.env?import.meta.glob('./modelo.glb',{query:'?url',import:'default'}):null;
async function cargar(){
  if(archivos)return new GLTFLoader().loadAsync(await archivos['./modelo.glb']());
  const datos=process.getBuiltinModule('node:fs').readFileSync(new URL('./modelo.glb',import.meta.url));
  return new GLTFLoader().parseAsync(datos.buffer.slice(datos.byteOffset,datos.byteOffset+datos.byteLength),'');
}
export function crearModelo({original=false}={}){
  const grupo=new THREE.Group(),rig={};
  grupo.name='Sakura del lobo';
  let retirado=false;
  const tiempo={value:0};
  function materiales(nombre,opciones){
    const m=crearMaterial(nombre,opciones);
    m.uniforms.tiempo=tiempo;
    m.vertexShader=brisa+'\n'+m.vertexShader;
    return m;
  }
  function montar(glb){
    if(retirado){if(glb)disposeMeshes(glb.scene);return;}
    if(!glb)construir(grupo);
    else grupo.add(glb.scene);
    const paleta=new Map();
    grupo.traverse(o=>{
      o.name=o.userData.pieza??o.name;
      if(o.name)rig[o.name]=o;
      if(!o.isMesh||original)return;
      if(glb){
        const uv=o.geometry.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
      }
      const flores=o.name==='Pétalos';
      if(!paleta.has(flores))paleta.set(flores,materiales('sakura',{vertexColors:true,uniforms:{flores:{value:flores}}}));
      o.material.dispose();o.material=paleta.get(flores);
    });
    if(!original)delinearSilueta(grupo,{materiales,ancho:(nombre,m)=>m.userData.grosor??.04});
  }
  if(original)montar(null);
  return {grupo,rig,combinaciones:{},posar(accion,fase,opciones){tiempo.value=opciones?.tiempo??fase;},
    listo:original?Promise.resolve():cargar().then(montar,()=>montar(null)),
    liberar(){retirado=true;disposeMeshes(grupo);}};
}
