import * as THREE from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {articulacion} from '../../lib/construccion.mjs';
import {v} from './piezas.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const shader=materialesGLSL(import.meta.url,fuentes);

export function crearAuraZorro(zorro,colas,esmalte){
  // Una sola pasada aditiva para la cabeza, la estrella y los nueve mechones.
  // Las ascuas son efectos del juego y quedan fuera de la malla editable.
  const centros=[],esquinas=[],luces=[],indices=[];
  function halo(punto,radio,fuerza,ambar,cola=null){
    const i=centros.length*4;
    centros.push({punto,cola});
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      esquinas.push(x,y);
      luces.push(radio,fuerza,ambar,cola?1:0);
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  halo(v(0,.12,0),2.95,.49,.03);
  halo(v(0,.39,-.995),.52,.54,1);
  halo(v(-.11,-1.18,-.07),.66,.43,.69);
  for(const s of [-1,1])halo(v(.81*s,1.25,0),.94,.28,.22);
  for(const {cola,puntos} of colas){
    halo(puntos[3],.96,.18,.02,cola);
    halo(puntos[4],.81,.26,.11,cola);
    halo(puntos[5],.58,.39,.73,cola);
  }
  const g=new THREE.BufferGeometry();
  const posiciones=new THREE.BufferAttribute(new Float32Array(centros.length*12),3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',posiciones);
  g.setAttribute('uv',new THREE.Float32BufferAttribute(esquinas,2));
  g.setAttribute('luz',new THREE.Float32BufferAttribute(luces,4));
  g.setIndex(indices);
  const pulso={value:1},apertura={value:1};
  const material=shader('aura-zorro',{uniforms:{pulso,apertura},transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false});
  const aura=new THREE.Mesh(g,material);
  aura.name='Halo carmesí';
  aura.userData.noContact=true;
  aura.frustumCulled=false;
  aura.renderOrder=4;
  articulacion(zorro,'Ascua del zorro',0,0,0).add(aura);

  // El reflejo sobre la piel se atenúa con el tamaño del espíritu. Mantener
  // la luz en el pecho evita recompilar los materiales al entrar en el pie.
  const reflejo=new THREE.PointLight(0xff3322,0,.4);
  reflejo.name='Ascua reflejada del zorro';
  zorro.parent.add(reflejo);
  const p=v();
  return (tiempo,recoger)=>{
    if(!zorro.visible){
      reflejo.intensity=0;
      return;
    }
    pulso.value=1+.082*Math.sin(tiempo*3.12)+.032*Math.sin(tiempo*7.7);
    apertura.value=recoger;
    esmalte.color.setRGB(1+.19*pulso.value,1+.23*pulso.value,1+.09*pulso.value);
    reflejo.position.copy(zorro.position);
    const radio=zorro.getWorldScale(p).x;
    reflejo.distance=6.1*radio;
    reflejo.intensity=9*radio*radio*pulso.value;
    for(const [i,{punto,cola}] of centros.entries()){
      p.copy(punto);
      if(cola)p.multiply(cola.scale).applyQuaternion(cola.quaternion);
      for(let k=0;k<4;k++)posiciones.setXYZ(i*4+k,p.x,p.y,p.z);
    }
    posiciones.needsUpdate=true;
  };
}
