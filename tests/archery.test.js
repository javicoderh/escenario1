import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createArchery} from '../src/archery.js';

test('a nocked arrow is drawn before release and deals damage once on arrival',()=>{
  const hits=[],bow=createArchery((...args)=>hits.push(args));
  const nock=new THREE.Vector3(0,1,0),target=new THREE.Object3D();
  target.position.set(0,0,-12);
  function draw(){
    bow.prepare(.01,target,{interval:1,damage:18},true,.8);
    bow.prepare(.24,target,{},false,.8);
    assert.ok(bow.tension>0&&bow.tension<1);
    bow.pose(nock);
    bow.prepare(.3,target,{},false,.8);bow.pose(nock);
  }
  try{
    draw();bow.advance(.1);assert.equal(hits.length,0);
    bow.advance(1);bow.advance(1);assert.deepEqual(hits,[[target,18,'physical']]);
    draw();bow.forget(target);bow.advance(1);assert.equal(hits.length,1);
    bow.prepare(.01,target,{interval:1,damage:18},true,.8);
    bow.prepare(.01,null,{},false,0);assert.equal(bow.shooting,false);
  }finally{bow.dispose();}
});
