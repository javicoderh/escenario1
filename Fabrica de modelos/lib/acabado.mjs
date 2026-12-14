import * as THREE from 'three';
import {fuentesGLSL,materialesGLSL} from './glsl.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const shader=materialesGLSL(import.meta.url,fuentes);
const leer=fuentesGLSL(import.meta.url,fuentes);

function peinar(malla,{zona,vertice}){
  const material=malla.material.clone();
  material.name='Cabello · '+malla.name;
  if(zona)material.defines={...material.defines,[zona]:1};
  material.onBeforeCompile=programa=>{
    programa.vertexShader=(vertice??leer('cabello.vert'))+'\n'+programa.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n  orientarPelo();');
    programa.fragmentShader=leer('cabello.frag')+'\n'+programa.fragmentShader.replace(
      '#include <opaque_fragment>',`
      vec3 vistaPelo=isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
      outgoingLight=pintarPelo(outgoingLight,abs(dot(normal,vistaPelo)));
      #include <opaque_fragment>
    `);
  };
  malla.material=material;
}


// Una segunda cara comparte la geometría. Los efectos y los ayudantes de
// contacto quedan fuera aunque el perfil tenga un grosor predeterminado.
export function delinearSilueta(grupo,{ancho=()=>.004,cabello=new Map(),materiales=shader}={}){
  const tinta=materiales('tinta',{uniforms:{grosor:{value:0},punta:{value:new THREE.Vector2()}},side:THREE.BackSide,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const piezas=[];
  grupo.traverseVisible(o=>{if(o.isMesh && !o.userData.noContact && ancho(o.name,o)>0) piezas.push(o);});
  for(const malla of piezas){
    const pelo=cabello.get(malla.name);
    if(pelo)peinar(malla,pelo);
    const grosor=ancho(malla.name,malla);
    malla.userData.grosor=grosor;
    // Compartir los buffers con el cuerpo. La expansión ocurre en el vértice,
    // una vez que se conoce la orientación real de la cámara.
    const borde=new THREE.Mesh(malla.geometry,tinta);
    borde.name='Tinta · silueta de '+malla.name;
    borde.userData.noContact=true;
    borde.renderOrder=1;
    borde.onBeforeRender=()=>{
      tinta.uniforms.grosor.value=grosor;
      tinta.uniforms.punta.value.set(pelo?.inicio??0,pelo?.fin??0);
      tinta.uniformsNeedUpdate=true;
    };
    malla.add(borde);
  }
}
