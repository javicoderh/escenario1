import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createArchery} from '../src/archery.js';

test('Triple Shot adds three independent hits during a normal double shot',()=>{
  const hits=[], bow=createArchery((...hit)=>hits.push(hit),()=>.9);
  const nock=new THREE.Vector3(), target=new THREE.Object3D();
  target.position.z=10;
  const stats={damage:20,interval:1,doubleShotPercent:100};
  try {
    bow.prepare(0,target,stats,true,0);
    bow.prepare(.2,target,stats,true,0);
    const tension=bow.tension;
    bow.tripleShot(nock,target,stats);
    assert.equal(bow.tension,tension);
    for(let i=0;i<60;i++) {
      bow.prepare(.025,target,stats,false,0);
      bow.pose(nock);
      bow.advance(.025);
    }
    assert.deepEqual(hits,Array.from({length:5},()=>[target,20,'physical',null]));
  }finally{bow.dispose();}
});

test('a nocked arrow is drawn before release and deals damage once on arrival',()=>{
  const hits=[],bow=createArchery((...args)=>hits.push(args),()=>.9);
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
    bow.advance(1);bow.advance(1);assert.deepEqual(hits,[[target,18,'physical',null]]);
    draw();bow.forget(target);bow.advance(1);assert.equal(hits.length,1);
    bow.prepare(.01,target,{interval:1,damage:18},true,.8);
    bow.prepare(.01,null,{},false,0);assert.equal(bow.shooting,false);
  }finally{bow.dispose();}
});

test('a double shot draws a separate arrow on the same cooldown and rolls each critical independently',()=>{
  const target=new THREE.Object3D(), nock=new THREE.Vector3(), hits=[], rolls=[.05,.2499,.0499];
  target.position.z=-8;
  const bow=createArchery((...args)=>hits.push(args),()=>{assert.ok(rolls.length);return rolls.shift();});
  const stats={interval:1,damage:20,doubleShotPercent:25};
  try{
    assert.equal(bow.prepare(.01,target,stats,true,.8),true);
    bow.prepare(.5,target,stats,false,.8);bow.pose(nock);bow.advance(1);
    assert.deepEqual(hits,[[target,50,'physical','critical']]);
    assert.equal(bow.prepare(.05,target,stats,false,.8),false);bow.pose(nock);bow.advance(1);
    assert.equal(hits.length,1);
    bow.prepare(.2,target,stats,false,.8);bow.pose(nock);bow.advance(1);
    assert.deepEqual(hits[1],[target,100,'physical','exceptional']);
    assert.equal(bow.prepare(1,target,stats,false,.8),false);bow.pose(nock);bow.advance(1);
    assert.equal(hits.length,2);
    assert.deepEqual(rolls,[]);
  }finally{bow.dispose();}
});

test('critical and double shot thresholds are exclusive, and a bonus arrow is cancelled on losing its target',()=>{
  const target=new THREE.Object3D(), nock=new THREE.Vector3(), hits=[], rolls=[.30,.25,.2999,.28];
  const bow=createArchery((...args)=>hits.push(args),()=>{assert.ok(rolls.length);return rolls.shift();});
  target.position.z=-8;
  try{
    for(const percent of [25,31]){
      const stats={interval:1,damage:20,doubleShotPercent:percent};
      assert.ok(bow.prepare(.01,target,stats,true,0));
      bow.prepare(.5,target,stats,false,0);bow.pose(nock);bow.advance(1);
      if(percent===25)assert.equal(bow.prepare(.01,target,stats,false,0),false);
      else bow.forget(target);
      bow.prepare(1,target,stats,false,0);bow.pose(nock);bow.advance(1);
    }
    assert.deepEqual(hits,[[target,20,'physical',null],[target,50,'physical','critical']]);
    assert.deepEqual(rolls,[]);
  }finally{bow.dispose();}
});
