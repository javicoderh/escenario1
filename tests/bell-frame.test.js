import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {BELL,bellFrameBlocks,bellFrameObstacles} from '../src/bell-frame.js';
import {groundHeight} from '../src/island.js';
import {createBoatState,moveBoatWithCollisions} from '../src/boat-motion.js';
import {createCharacterTravel} from '../src/character-motion.js';
import {createBaphomet} from '../src/baphomet.js';
import {forestHome} from '../src/forest-population.js';
import {createCombat} from '../src/combat.js';
import {applyImpulse} from '../src/impact-motion.js';

function setup(id,dx,dz,altitude){
  const x=BELL.x+dx,z=BELL.z+dz;
  const y=altitude===undefined?groundHeight(x,z):BELL.base+altitude;
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state,id);
  travel.restoreLocation({player:{position:[x,y,z],heading:0},vessel:{position:[170,0,-307],heading:0},
    grounded:altitude===undefined,flying:altitude!==undefined});
  function move(x,z,vertical=0,steps=30){
    for(let i=0;i<steps;i++)travel.step({x,z},.05,6.2,[],vertical,groundHeight,null,{},true);
  }
  return {p:state.position,move};
}

test('los postes frenan a las cuatro clases desde ambos lados y dejan libre el centro',()=>{
  for(const id of ['archer','dragon','shaman','necromancer']){
    for(const side of [-1,1]){
      const {p,move}=setup(id,side*2.6,side*3);
      move(0,-side);
      const distance=(p.z-BELL.z)*side;
      assert.ok(distance>=.97&&distance<1, id+' · poste '+side);
      move(0,side);
      assert.ok((p.z-BELL.z)*side>3);
    }
    const {p,move}=setup(id,0,3);
    move(0,-1);
    assert.ok(p.z<BELL.z-2);
  }
});

test('la viga y el alero bloquean el vuelo por debajo, de frente y desde arriba',()=>{
  for(const id of ['archer','dragon']){
    const under=setup(id,1,0,2);
    under.move(0,0,1);
    assert.ok(Math.abs(under.p.y+2.15-(BELL.base+6.34))<.001);
    const front=setup(id,0,4,6);
    front.move(0,-1);
    assert.ok(front.p.z>=BELL.z+1.77&&front.p.z<BELL.z+1.8);
    const above=setup(id,0,0,10);
    above.move(0,0,-1);
    assert.ok(above.p.y>=BELL.base+7.25&&above.p.y<=BELL.top);
    const clear=setup(id,0,3,10);
    clear.move(0,-1);
    assert.ok(clear.p.z<BELL.z-2);
  }
});

test('un paso rápido en diagonal resbala por la cara del poste sin cruzarlo',()=>{
  const state=createBoatState({x:0,z:0});
  state.radius=.55;
  const p=state.position.set(BELL.x+2.4,BELL.base,BELL.z+5);
  const delta=new Vector3(.7,0,-10);
  state.velocity.copy(delta);
  const boxes=bellFrameObstacles(p,p.y,state.radius,2.15,delta.length());
  assert.ok(moveBoatWithCollisions(state,delta,[],boxes));
  assert.ok(Math.abs(p.x-(BELL.x+3.1))<.001);
  assert.ok(p.z>BELL.z+.97&&!bellFrameBlocks(p,state.radius,2.15));
  assert.ok(Math.abs(state.velocity.z)<.001);
});

test('una posición guardada dentro del poste se recupera sin bloquear la salida',()=>{
  const {p,move}=setup('shaman',-2.6,0);
  assert.ok(bellFrameBlocks(p,.55,2.15));
  move(0,0);
  assert.ok(!bellFrameBlocks(p,.55,2.15));
});

test('Baphomet ignora el Mirador y vuelve a J3 tras perseguir y recibir un empuje en la caldera',async()=>{
  let boss,body;
  const hits=[];
  const encounter=createBaphomet(createCombat(),(model,enemy)=>{
    body=model;boss=enemy;
    return ()=>{};
  },(amount,type)=>hits.push(type),()=>{});
  try{
    await encounter.ready;
    encounter.update(true,true,0,null);
    const home=forestHome('J3'),bell=new Vector3(BELL.x,BELL.base,BELL.z);
    const direction=new Vector3(-Math.sin(body.rotation.y),0,-Math.cos(body.rotation.y));
    const hero=body.position.clone().addScaledVector(direction,18);
    hero.y=groundHeight(hero.x,hero.z);
    boss.onHit();
    let farthest=0;
    for(let i=0;i<140;i++){
      if(i===100)applyImpulse(boss,{velocity:direction.clone().multiplyScalar(5)});
      encounter.update(true,true,.05,hero);
      assert.ok(!bellFrameBlocks(boss,boss.radius,2*boss.centerY));
      assert.equal(body.position.z,boss.z);
      const distance=Math.hypot(boss.x-home.x,boss.z-home.z);
      if(!boss.motion)assert.ok(distance<=10.001);
      farthest=Math.max(farthest,distance);
    }
    assert.ok(farthest>5);
    assert.ok(hits.includes('magic'));
    for(let i=0;i<200;i++)encounter.update(true,true,.05,bell);
    assert.ok(Math.hypot(boss.x-home.x,boss.z-home.z)<.01);
    assert.equal(boss.y,groundHeight(boss.x,boss.z));
  }finally{encounter.dispose();}
});
