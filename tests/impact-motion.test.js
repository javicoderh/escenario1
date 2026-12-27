import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {createCombat,applyDamage} from '../src/combat.js';
import {createBoatState} from '../src/boat-motion.js';
import {createCharacterTravel} from '../src/character-motion.js';
import {createDragonCombat} from '../src/dragon-combat.js';
import {stompDamage,stompSlow} from '../src/dragon.js';
import {pushEnemy,stepImpact,createKnockback} from '../src/impact-motion.js';
import {terrainHeight} from '../src/island.js';
import {updateSlime} from '../src/ruby-hunt.js';

const origin=new Vector3(170,terrainHeight(170,-410),-410);

test('Stomp empuja y eleva al paso del anillo una sola vez por enemigo desde el pie plantado',()=>{
  const state=createCombat({},'dragon'),targets=new Map(),order=[];
  state.ranks.stomp=1;
  state.mana=100;
  const actor={group:new Group(),update(){},getStompPosition:p=>p.copy(origin)};
  actor.group.position.copy(origin).addScalar(1);
  function add(distance,mass,height=0){
    const model=new Group(),x=origin.x+distance,z=origin.z,y=terrainHeight(x,z)+height;
    model.position.set(x,y,z);
    const enemy={x,y,z,radius:.3,hp:500,mass};
    targets.set(model,enemy);
    return enemy;
  }
  const left=add(-2,10),right=add(2,390),far=add(6,85),outside=add(8,85),high=add(-1,85,3);
  const dragon=createDragonCombat(state,targets,{
    practice(){},
    hit(object,amount,type,critical,point,impact){
      const enemy=targets.get(object),dealt=applyDamage(enemy,amount,type);
      if(dealt)pushEnemy(enemy,actor.group.position,impact,critical);
      order.push(enemy);
      return dealt;
    },
  });
  assert.ok(dragon.cast('stomp',null,actor.group.position,true));
  const stats={int:10,skillDamageMultiplier:1,auraMultiplier:1};
  for(let i=0;i<32;i++){
    dragon.advance(.05);
    dragon.update(.05,i*.05,actor,{grounded:true},null,null,stats,false);
    if(order.length===2)assert.equal(far.motion,undefined);
  }
  assert.deepEqual(order,[left,right,far]);
  for(const e of order){
    assert.equal(e.hp,500-stompDamage(1,10));
    assert.equal(e.dragonSlow,stompSlow(1)/100);
    stepImpact(e,.15);
    assert.ok(e.y>terrainHeight(e.x,e.z)+.1);
    assert.ok(Math.abs(e.z-origin.z)<1e-8);
  }
  assert.ok(left.x<origin.x-2.75);
  assert.ok(right.x>origin.x+2.2 && right.x<origin.x+2.7);
  assert.equal(high.motion,undefined);
  assert.equal(outside.motion,undefined);
});

test('el impulso respeta masa, críticos, muñeco, daño secundario y límite de acumulación',()=>{
  const target={hp:100,mass:85,x:1,z:0};
  const source={x:0,z:0};
  for(const body of [{...target,training:true},{...target,hp:0}]){
    pushEnemy(body,source);
    assert.equal(body.motion,undefined);
  }
  pushEnemy(target,source);
  const speed=target.motion.velocity.x;
  pushEnemy(target,source,null,null,true);
  assert.equal(target.motion.velocity.x,speed);
  const crit={...target,motion:null};
  pushEnemy(crit,source,null,'critical');
  assert.ok(crit.motion.velocity.x>speed);
  for(let i=0;i<20;i++)pushEnemy(target,source);
  assert.ok(target.motion.velocity.length()<=20);
  target.dragonStun=1;
  target.flash=0;
  updateSlime(target,null,0,0,.1,null,()=>{});
  assert.ok(target.x>1);
});

function hero(classId){
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state,classId);
  const location={player:{position:[0,0,0],heading:0},vessel:{position:[10,0,0],heading:0},grounded:true};
  travel.restoreLocation(location);
  return {state,travel,location};
}

test('las cuatro clases retroceden en coordenadas de juego y frenan sin deriva a 20, 30 y 60 fps',()=>{
  for(const id of ['shaman','dragon','archer','necromancer']){
    const distances=[];
    for(const fps of [20,30,60]){
      const {state,travel,location}=hero(id);
      const step=dt=>travel.step({x:0,z:0},dt,4.6,[],0,()=>0);
      travel.knockback({x:-1,z:0});
      step(0);
      assert.equal(state.position.x,0);
      for(let i=0;i<fps;i++)step(1/fps);
      assert.ok(state.position.x>.6 && state.position.x<.9);
      assert.equal(state.position.z,0);
      assert.equal(state.heading,0);
      assert.equal(travel.recoiling,false);
      distances.push(state.position.x);
      travel.knockback({x:2,z:0});
      travel.restoreLocation(location);
      step(.1);
      assert.equal(state.position.x,0);
    }
    assert.ok(Math.max(...distances)-Math.min(...distances)<.005);
  }
});

test('la fuerza del proyectil sigue su trayectoria, se detiene en el obstáculo y conserva la tangente',()=>{
  const recoil=createKnockback(75),position=new Vector3();
  recoil.hit(position,{x:10,z:0},{direction:new Vector3(1,0,1),power:2});
  const obstacles=[{x:1.2,z:0,y:0,diameter:1}];
  for(let i=0;i<30;i++){
    recoil.step(position,1/30,.55,obstacles);
    assert.ok(Math.hypot(position.x-1.2,position.z)>=1.05-1e-6);
  }
  assert.ok(position.x>0 && position.x<.6 && position.z>.8);
  assert.equal(recoil.active,false);
});
