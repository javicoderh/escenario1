import * as THREE from 'three';
import {createLandscape} from './forest-landscape.js';
import {createGroves} from './forest-groves.js';
import {forestSolids} from './forest-solids.js';
import {createShrines} from './forest-architecture.js';
import {createMonuments} from './forest-monuments.js';
import {createWindVista} from './forest-wind.js';
import {createCaldera} from './forest-caldera.js';
import {createDam} from './forest-dam.js';
import {createChannels} from './forest-channels.js';
import {albaPaint} from './alba-ink.js';
import {FOREST,THUMB_DOCK,BRIDGE} from './forest.js';
import {dockPosts,windowFrames,roofs} from './forest-cover.js';

export function createForest(){
  const group=new THREE.Group();
  group.name=FOREST.name;
  const land=createLandscape(group);
  const solid=forestSolids(),groves=createGroves(group,solid);
  // La barrera de la Costura solo limita el paso a pie durante la investigación del dique.
  const gate=solid(BRIDGE.x,11.6,BRIDGE.z,.34,1.7,4.51);
  gate.disabled=true;
  const shrines=createShrines(group,solid);
  createDam(group,solid);
  createChannels(group);
  const monuments=createMonuments(group,solid);
  const vista=createWindVista(group,solid);
  const caldera=createCaldera(group,solid);

  // El centro queda despejado para el desembarco. Agrupar los tablones y las amarras.
  const deck=[],ties=[],stamp=new THREE.Object3D();
  const {x,z}=THUMB_DOCK;
  for(let i=0;i<30;i++)deck.push([x,1.1,z-7.25+i*.5,5-.12*Math.sin(i*2.4),.3,.48]);
  for(const p of dockPosts){
    deck.push([p.x,p.y,p.z,p.w,p.h,p.d]);
    for(let i=0;i<3;i++)ties.push([p.x,p.y+p.h/2-.42+i*.095,p.z,p.w+.07,.079,p.d+.07]);
    solid(p.x,p.y-p.h/2,p.z,p.w,p.h,p.d);
  }
  for(const p of [...windowFrames,...roofs])(p.trim?ties:deck).push([p.x,p.y,p.z,p.w,p.h,p.d]);
  for(const [parts,material] of [[deck,albaPaint('TIMBER','#69434a')],[ties,albaPaint('BRONZE','#dfad56')]]){
    const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(),material,parts.length);
    parts.forEach(([a,b,c,w,h,d],i)=>{
      stamp.position.set(a,b,c);stamp.scale.set(w,h,d);stamp.updateMatrix();batch.setMatrixAt(i,stamp.matrix);
    });
    group.add(batch);
  }
  return {group,gate,vista,update(camera,time,light,wind,settings){
    const range=Math.hypot(camera.position.x-FOREST.x,camera.position.z-FOREST.z);
    monuments.visible=range<878;
    caldera.visible=range<1300;
    land.update(camera,time,light);
    groves(camera,time,light,wind,settings);
    shrines.update(camera,settings);
  },dispose(){land.dispose();shrines.dispose();}};
}
