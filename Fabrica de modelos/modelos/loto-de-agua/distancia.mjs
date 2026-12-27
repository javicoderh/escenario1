import * as THREE from 'three';
import { base, CENTRO, disenoCorolas, profile } from './cuerpo.mjs';
import { shaderLoto } from './modelo.mjs';
import { LOTUS_REFERENCE_DIAMETER } from '../../../src/lotus-scale.js';
import { sampleSeaWind } from '../../../src/ocean-waves.js';

// Las tres poses se hornean una sola vez con los perfiles del modelo articulado.
export function corolasLejanas(max) {
  const bud=[],cup=[],open=[],rgb=[],detail=[],faces=[];
  const pos=new THREE.Vector3();
  function put(target,r,h,angle,side=0) {
    const sa=Math.sin(angle),ca=Math.cos(angle);
    target.push(sa*r+ca*side,h,ca*r-sa*side);
  }
  for(const design of disenoCorolas()){
    const p={...design,flex:0,sway:0};
    for(let j=0;j<=5;j++){
      const t=j/5,arch=Math.sin(t*Math.PI)**.69;
      for(let k=-1;k<=1;k++){
        const id=bud.length/3,w=k*(.004+p.width*arch*(1-.22*t));
        for(const target of [bud,cup,open]){
          profile(p,t,Number(target!==bud),Number(target===open),pos);
          const width=target===bud ? .46 : target===cup ? .77 : 1;
          put(target,p.radius+pos.z,p.height+pos.y+.32*arch*k*k*(1-.19*t),p.angle,(pos.x+w)*width);
        }
        const light=.53+.36*t+.05*p.layer;
        rgb.push(light,light,light);
        detail.push(p.angle,p.phase,t,p.layer);
        if(j&&k>-1)faces.push(id-4,id-3,id,id-4,id,id-1);
      }
    }
  }
  // Cáliz ancho apoyado en y=0 y receptáculo dorado sobre la inserción.
  for(const gold of [false,true])for(let i=0;i<=16;i++){
    const a=i*Math.PI/8;
    for(let end=0;end<=1;end++){
      const id=rgb.length/3;
      for(const target of [bud,cup,open]){
        const opening=target===bud ? 0 : target===cup ? .5 : 1;
        const scale=.51+.49*THREE.MathUtils.smoothstep(opening,.18,.93);
        if(gold)put(target,end*.56*scale,base+(CENTRO-base)*scale,a);
        else {
          // Igualar el repliegue de los sépalos en tinta.vert.glsl al abrir.
          const h=i%2 ? .32 : .94;
          put(target,end*(i%2 ? .4 : .96),end*(h-.72*opening*THREE.MathUtils.smoothstep(h,.19,.97)),a);
        }
      }
      if(gold)rgb.push(1,.55,.04);
      else rgb.push(.13,.31,.024);
      detail.push(0,0,0,-1);
      if(i&&end)faces.push(id-3,id-2,id,id-3,id,id-1);
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [name,list] of Object.entries({position:bud,medio:cup,abierto:open,color:rgb,detalle:detail}))
    g.setAttribute(name,new THREE.Float32BufferAttribute(list,name==='detalle'?4:3));
  g.setIndex(faces);
  function perFlower(name,size){
    const attr=new THREE.InstancedBufferAttribute(new Float32Array(max*size),size).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(name,attr);
    return attr;
  }
  const charge=perFlower('carga',1),shape=perFlower('variedad',3),tip=perFlower('rubor',3);
  const wind={},uniforms={tiempo:{value:0},brisa:{value:new THREE.Vector2()},diametro:{value:LOTUS_REFERENCE_DIAMETER},baseFlor:{value:base}};
  const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexColors:true,toneMapped:false,uniforms,
    vertexShader:shaderLoto('distancia.vert'),fragmentShader:shaderLoto('distancia.frag')});
  const mesh=new THREE.InstancedMesh(g,mat,max);
  mesh.setColorAt(0,new THREE.Color());
  return {mesh,charge,
    setVariety(i,v){
      mesh.setColorAt(i,v.petal);
      shape.setXYZ(i,v.width,v.curl,v.phase);
      tip.setXYZ(i,v.tip.r,v.tip.g,v.tip.b);
    },
    update(time,changed){
      sampleSeaWind(time,wind);
      uniforms.tiempo.value=time;
      uniforms.brisa.value.set(wind.x,wind.z);
      if(changed)mesh.instanceColor.needsUpdate=shape.needsUpdate=tip.needsUpdate=true;
      charge.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
    },
  };
}
