import * as THREE from 'three';
import {albaPaint} from './alba-ink.js';
import {FOREST,FOREST_SCALE,THUMB_DOCK,forestHeight} from './forest.js';
import {dockPosts,windowFrames,roofs} from './forest-cover.js';

export function createForest(){
  const group=new THREE.Group();
  group.name=FOREST.name;
  const land=new THREE.PlaneGeometry(300*FOREST_SCALE,280*FOREST_SCALE,200,186);
  land.rotateX(-Math.PI/2);
  const pos=land.attributes.position,colors=[];
  const beach=new THREE.Color('#d5af77'),jade=new THREE.Color('#397865'),shade=new THREE.Color('#163e3a');
  const color=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const x=FOREST.x+pos.getX(i),z=FOREST.z+pos.getZ(i),y=forestHeight(x,z)??-1.5;
    pos.setXYZ(i,x,y,z);
    color.copy(shade).lerp(jade,.62+.2*Math.cos(z*.32)+.16*Math.sin(x*.45))
      .lerp(beach,1-THREE.MathUtils.smoothstep(y,.6,3.2));
    colors.push(color.r,color.g,color.b);
  }
  land.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  land.computeVertexNormals();
  group.add(new THREE.Mesh(land,albaPaint('EARTH')));

  // El centro queda despejado para el desembarco. Agrupar los tablones y las amarras.
  const deck=[],ties=[],stamp=new THREE.Object3D();
  const {x,z}=THUMB_DOCK;
  for(let i=0;i<30;i++)deck.push([x,1.1,z-7.25+i*.5,5-.12*Math.sin(i*2.4),.3,.48]);
  for(const p of dockPosts){
    deck.push([p.x,p.y,p.z,p.w,p.h,p.d]);
    for(let i=0;i<3;i++)ties.push([p.x,1.58+i*.095,p.z,.34,.079,.34]);
  }
  for(const p of [...windowFrames,...roofs])(p.trim?ties:deck).push([p.x,p.y,p.z,p.w,p.h,p.d]);
  for(const [parts,material] of [[deck,albaPaint('TIMBER','#69434a')],[ties,albaPaint('BRONZE','#dfad56')]]){
    const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(),material,parts.length);
    parts.forEach(([a,b,c,w,h,d],i)=>{
      stamp.position.set(a,b,c);stamp.scale.set(w,h,d);stamp.updateMatrix();batch.setMatrixAt(i,stamp.matrix);
    });
    group.add(batch);
  }
  return group;
}
