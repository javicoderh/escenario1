import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCharacter,WING_BODY_RATIO,CHARACTER_HOVER_CLEARANCE} from '../src/character.js';
import {createLotusTextureCache} from '../src/lotus.js';
import {disposeMeshes} from '../src/world-guides.js';

test('tiger wing span is 1.25 times its body; articulated flight stays finite and freezes on pause',()=>{
  const previous=globalThis.document;
  const context={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}})};
  globalThis.document={createElement:()=>({getContext:()=>context})};
  const cache=createLotusTextureCache(),character=createCharacter({capabilities:{getMaxAnisotropy:()=>1}},cache);
  try {
    const rig=character.group.getObjectByName('Alas articuladas · 1:1,25');
    const bounds=new THREE.Box3().setFromObject(rig);
    assert.ok(Math.abs((bounds.max.x-bounds.min.x)/character.group.userData.bodyLength-WING_BODY_RATIO)<1e-6);
    const shoulder=rig.children[0].children[0],elbow=shoulder.children.find(c=>c.isGroup),wrist=elbow.children.find(c=>c.isGroup);
    character.update(0,{seated:false});const initial=shoulder.rotation.z;
    for(let i=1;i<=60;i++)character.update(i/60,{seated:false,speed:3,heading:0});
    assert.notEqual(shoulder.rotation.z,initial);assert.notEqual(shoulder.rotation.z,wrist.rotation.z);
    character.group.updateMatrixWorld(true);
    const matrices=[];character.group.traverse(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite));matrices.push(o.matrixWorld.toArray());});
    character.update(1,{seated:false,speed:3,heading:0});character.group.updateMatrixWorld(true);
    const paused=[];character.group.traverse(o=>paused.push(o.matrixWorld.toArray()));assert.deepEqual(paused,matrices);
    // Lowest point of the body stays clear of the water at the hover root.
    const bodyBounds=new THREE.Box3().setFromObject(character.group);
    assert.ok(bodyBounds.min.y+CHARACTER_HOVER_CLEARANCE>.5);
    for(let i=1;i<=120;i++)character.update(1+i/60,{seated:true});
    assert.ok(Math.abs(shoulder.rotation.y+1.2)<.001,'wings fold back while resting aboard');
  }finally{character.dispose();disposeMeshes(character.group);cache.dispose();globalThis.document=previous;}
});
