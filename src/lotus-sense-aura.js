import * as THREE from 'three';
import { OCEAN_GLSL } from './ocean-waves.js';

// The fine outer edge, warm highlight and transparent wash form one brushstroke.
function makePetalWave() {
  const positions=[], colors=[], indices=[];
  const bands=[[-.055,0],[-.028,.20],[-.008,.90],[.004,1],[.017,.12],[.05,0]];
  const segments=144;
  for(let i=0;i<=segments;i++){
    const angle=2*Math.PI*i/segments;
    const petal=.5+.5*Math.cos(9*angle), grain=.5+.5*Math.sin(27*angle+.7);
    const radius=.90+.074*petal+.007*grain;
    for(const [j,[offset,alpha]] of bands.entries()){
      const r=radius+offset*(.55+.55*petal);
      positions.push(r*Math.cos(angle),r*Math.sin(angle),0);
      colors.push(1,.87+.13*petal,.76+.24*grain,alpha*(.56+.44*petal));
      if(i && j){
        const n=i*bands.length+j, prev=n-bands.length;
        indices.push(prev-1,prev,n,prev-1,n,n-1);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);return geometry;
}

export function createSenseAuras(group) {
  const geometry=makePetalWave();
  const waterTime={value:0};
  const jade=new THREE.Color('#83efb8'), pearl=new THREE.Color('#8ff9ec'), violet=new THREE.Color('#c09bff');
  function makeSensor(name, innerRadius, color) {
    const waveWeight={value:1};
    const rings=Array.from({length:3},()=>{
      const material=new THREE.MeshBasicMaterial({color,vertexColors:true,transparent:true,
        depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.AdditiveBlending});
      material.onBeforeCompile=shader=>{
        shader.uniforms.uWaterTime=waterTime;shader.uniforms.uWaveWeight=waveWeight;
        shader.vertexShader='uniform float uWaterTime; uniform float uWaveWeight;\n'+OCEAN_GLSL+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          vec2 waterXZ=(modelMatrix*vec4(position,1.)).xz;
          transformed.z+=uWaveWeight*oceanSurface(waterXZ,uWaterTime).x;`);
      };
      const ring=new THREE.Mesh(geometry,material);
      ring.name=name;ring.rotation.x=-Math.PI/2;ring.visible=false;group.add(ring);
      return ring;
    });
    let phase=0, strength=0, lastContact=0;
    const tint=color.clone();
    return (position,signal,colorTarget,now,dt)=>{
      const intensity=signal?.intensity || 0;
      if(!position || (!intensity && now-lastContact>.5)){
        rings.forEach(ring=>{ring.visible=false;});strength=0;phase=0;return 0;
      }
      if(intensity)lastContact=now;
      strength=THREE.MathUtils.damp(strength,intensity,intensity?9:8,dt);
      if(!intensity && strength<.012){rings.forEach(ring=>{ring.visible=false;});return 0;}
      // Integrate the pulse clock so crossing a sensor band can't jump its radius.
      phase=(phase+dt*(.30+.67*strength))%1;
      if(intensity)tint.lerp(colorTarget,1-Math.exp(-8*dt));
      const level=position.y ?? 0;
      waveWeight.value=level===0?1:0;
      rings.forEach((ring,i)=>{
        const u=(phase+i/3)%1;
        const radius=innerRadius+u*(3.2+strength*4.4);
        ring.position.set(position.x,level+.16,position.z);
        ring.scale.set(radius,radius,1);
        ring.rotation.z=i*.24+u*.20;
        ring.material.color.copy(tint);
        const envelope=Math.sin(Math.PI*u);
        ring.material.opacity=envelope*(.30+.70*strength)*Math.min(1,strength*8);
        ring.visible=true;
      });
      return strength;
    };
  }
  const orb=makeSensor('Eco del orbe',.85,pearl), boat=makeSensor('Sense del velero',2.5,jade);
  let lastTime=null;
  return (state,time,boatPosition)=>{
    const now=state.time, dt=lastTime===null ? 1/60 : Math.max(0,now-lastTime);
    lastTime=now;waterTime.value=time;
    const remote=state.active && state.signal;
    const strength=orb(state.active?state.position:null,remote,pearl,now,dt);
    boat(boatPosition,remote || state.boatSignal,remote?violet:jade,now,dt);
    return strength;
  };
}
