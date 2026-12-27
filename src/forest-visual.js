import * as THREE from 'three';
import {albaPaint} from './alba-ink.js';
import {FOREST,THUMB_DOCK,forestHeight} from './forest.js';

export function createForest(){
  const group=new THREE.Group();
  group.name=FOREST.name;
  const land=new THREE.PlaneGeometry(300,280,200,186);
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
  for(const side of [-2.42,2.42])for(const dz of [-6,-2,2,6]){
    deck.push([x+side,.2,z+dz,.27,3.6,.27]);
    for(let i=0;i<3;i++)ties.push([x+side,1.58+i*.095,z+dz,.34,.079,.34]);
  }
  for(const [parts,material] of [[deck,albaPaint('TIMBER','#69434a')],[ties,albaPaint('BRONZE','#dfad56')]]){
    const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(),material,parts.length);
    parts.forEach(([a,b,c,w,h,d],i)=>{
      stamp.position.set(a,b,c);stamp.scale.set(w,h,d);stamp.updateMatrix();batch.setMatrixAt(i,stamp.matrix);
    });
    group.add(batch);
  }
  return group;
}
