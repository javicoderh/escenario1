import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Group,Vector3} from 'three';
import {combatStats,createCombat,upgradeCombatSkill} from '../src/combat.js';
import {createWolfCompanion} from '../src/wolf-companion.js';
import {createCharacter} from '../src/character.js';
import {disposeMeshes} from '../src/world-guides.js';
import {crearModelo} from '../Fabrica de modelos/modelos/lobo-espiritu-negro/modelo.mjs';

test('the spirit wolf stays smaller than the standing archer even at full extension',()=>{
  const hero=createCharacter(), wolf=crearModelo();
  const box=new Box3(), size=new Vector3();
  try{
    hero.update(0,{grounded:true});
    hero.group.updateMatrixWorld(true);
    const height=box.setFromObject(hero.group,true).getSize(size).y;
    for(const action of ['reposo','caminata','trote','arañazo','dash','mordida','echado']){
      for(let i=0;i<=20;i++){
        wolf.posar(action,i/20);
        wolf.grupo.updateMatrixWorld(true);
        box.setFromObject(wolf.grupo,true).getSize(size);
        assert.ok(Math.max(size.x,size.y,size.z)<height,action+' @ '+i/20);
      }
    }
  }finally{wolf.liberar();hero.dispose();disposeMeshes(hero.group);}
});

test('the passive costs one point at level six and restores the wolf progression',()=>{
  assert.equal(upgradeCombatSkill(createCombat({xp:2499}),'companion'),false);
  const hero=createCombat({xp:2500});
  assert.equal(upgradeCombatSkill(hero,'companion'),true);
  assert.equal(hero.points,5);
  assert.equal(upgradeCombatSkill(hero,'companion'),true);
  assert.equal(hero.points,4);
  const restored=createCombat({xp:hero.xp,ranks:hero.ranks,petXp:100,petAuto:true});
  assert.equal(restored.ranks.companion,2);
  assert.equal(restored.points,4);
  assert.equal(restored.petXp,100);
  assert.equal(restored.petAuto,true);
});

test('the wolf scales from the hero, attacks the assigned target, and takes damage independently',()=>{
  const hero=createCombat({xp:2500,ranks:{companion:1},petXp:100,petAuto:true});
  const stats=combatStats(hero), enemy=new Group(), hits=[];
  const pet=createWolfCompanion(hero,(...hit)=>hits.push(hit),null,()=>.5);
  try{
    const origin=new Vector3();
    enemy.position.set(3,0,1.3);
    const tick=()=>pet.update(.05,true,origin,stats,enemy,target=>target===enemy?{radius:.8}:null,[],false);
    tick();
    assert.equal(pet.snapshot.maxHp,stats.maxHp*1.25);
    assert.ok(pet.snapshot.regen>stats.hpRegen);
    assert.equal(pet.snapshot.level,2);
    assert.equal(pet.snapshot.agi,10);
    assert.equal(pet.snapshot.str,2);
    assert.equal(hits.length,0);
    for(let i=0;i<7;i++)tick();
    assert.deepEqual(hits,[[enemy,stats.damage*1.1,'physical',null]]);
    assert.equal(pet.receive(10),10);
    assert.equal(hero.hp,stats.maxHp);
    pet.selected=true;
    pet.receive(pet.snapshot.maxHp);
    assert.equal(pet.alive,false);
    assert.equal(pet.selected,false);
  }finally{pet.dispose();}
});

test('each normal attack rolls once, hits on contact and has its own motion and damage',()=>{
  for(const auto of [false,true]){
    const hero=createCombat({xp:2500,ranks:{companion:1},petAuto:auto});
    // Five AGI from rank one brings this interval to one second.
    const stats={...combatStats(hero),interval:1.125}, hits=[], rolls=[.1,.5,.9];
    const enemy=new Group(), origin=new Vector3(), startX=2, radius=.8;
    enemy.position.set(startX+1.6,0,1.3);
    const pet=createWolfCompanion(hero,(_target,damage)=>hits.push(damage),null,()=>rolls.shift());
    const tick=dt=>pet.update(dt,true,origin,stats,auto?enemy:null,t=>t===enemy?{radius}:null,[],false);
    try{
      pet.update(0,true,origin,stats,null,()=>null,[],false);
      if(!auto){pet.selected=true;pet.order(enemy);}
      const localPosition=name=>{
        pet.group.updateMatrixWorld(true);
        return pet.group.worldToLocal(pet.group.getObjectByName(name).getWorldPosition(new Vector3()));
      };
      for(let frame=1;frame<=135;frame++){
        tick(.02);
        if(frame===7){
          assert.ok(localPosition('Huella delantera D').y>.35);
          assert.equal(hits.length,0);
        }
        if(frame===60){
          const head=pet.group.getObjectByName('Cabeza');
          assert.ok(head.worldToLocal(pet.group.getObjectByName('Mentón').getWorldPosition(new Vector3())).y<-.11);
          assert.equal(hits.length,1);
        }
        if(frame===116)assert.equal(hits.length,2);
      }
      const base=stats.damage*1.1;
      assert.deepEqual(hits,[base*.8,base,base*1.2]);
      assert.equal(rolls.length,0);
      assert.ok(pet.state.position.x>startX+.4 && pet.state.position.x<enemy.position.x-radius);
    }finally{pet.dispose();}
  }
});

test('passive ranks add to XP growth and unlock critical hits on all three wolf attacks at rank two',()=>{
  for(const auto of [false,true]){
    const hero=createCombat({xp:2500,ranks:{companion:1},petXp:400,petAuto:auto});
    const enemy=new Group(), origin=new Vector3(), stats=combatStats(hero);
    enemy.position.set(3,0,1.3);
    const hits=[], rolls=[.1, .1,.05, .5,.0499, .9,.30, .9,.29];
    const pet=createWolfCompanion(hero,(...hit)=>hits.push(hit),null,()=>{
      assert.ok(rolls.length,'unexpected extra roll');
      return rolls.shift();
    });
    const tick=dt=>pet.update(dt,true,origin,stats,auto?enemy:null,t=>t===enemy?{radius:.8}:null,[],false);
    const nextHit=()=>{
      const count=hits.length;
      for(let i=0;i<100 && hits.length===count;i++)tick(.02);
      assert.equal(hits.length,count+1);
      return hits.at(-1);
    };
    try{
      tick(0);
      if(!auto){pet.selected=true;pet.order(enemy);}
      assert.equal(pet.snapshot.level,3);
      assert.equal(pet.snapshot.agi,15);
      assert.equal(pet.snapshot.str,4);
      assert.deepEqual(nextHit(),[enemy,stats.damage*1.1*.8,'physical',null]);
      assert.ok(upgradeCombatSkill(hero,'companion'));
      tick(0);
      assert.equal(pet.snapshot.agi,20);
      const base=stats.damage*1.2;
      assert.deepEqual(nextHit(),[enemy,base*.8*2.5,'physical','critical']);
      assert.deepEqual(nextHit(),[enemy,base*5,'physical','exceptional']);
      assert.deepEqual(nextHit(),[enemy,base*1.2,'physical',null]);
      assert.ok(upgradeCombatSkill(hero,'companion'));
      assert.deepEqual(nextHit(),[enemy,stats.damage*1.3*1.2*2.5,'physical','critical']);
      assert.equal(pet.snapshot.agi,25);
      assert.equal(hero.petXp,400);
      assert.deepEqual(rolls,[]);
    }finally{pet.dispose();}
  }
});

test('boarding cancels a windup, carries the resting wolf and preserves its health on disembarking',()=>{
  const hero=createCombat({xp:2500,ranks:{companion:1},petAuto:true}), stats=combatStats(hero);
  const hits=[],pet=createWolfCompanion(hero,(...hit)=>hits.push(hit),null,()=>.9);
  const enemy=new Group(), origin=new Vector3(), deck=new Group(), world=new Group();
  enemy.position.set(3.6,0,1.3);
  const tick=(dt,aboard)=>pet.update(dt,true,origin,stats,enemy,t=>t===enemy?{radius:.8}:null,[],false,aboard);
  try{
    world.add(pet.group);tick(.05,false);
    pet.receive(60);pet.selected=true;
    deck.add(pet.group);tick(0,true);
    assert.ok(pet.alive && !pet.deployed && !pet.selected);
    const local=pet.group.position.clone();
    assert.ok(local.x>0 && local.z<1.4);
    const skin=pet.group.getObjectByName('Pelaje');
    pet.group.updateMatrixWorld(true);
    const box=new Box3().setFromObject(skin,true);
    assert.ok(box.min.y>=.369 && box.min.y<.39 && box.max.y<1.02);
    deck.position.set(20,2,37);deck.rotation.set(.1,.9,-.12);
    for(let i=0;i<40;i++){pet.move({x:1,z:0},.05,true,[]);tick(.05,true);}
    assert.deepEqual(pet.group.getWorldPosition(new Vector3()),deck.localToWorld(local.clone()));
    assert.equal(pet.receive(5),0);
    assert.deepEqual(hits,[]);
    const before=pet.snapshot.hp;
    origin.set(47,3,25);world.add(pet.group);tick(0,false);
    assert.ok(pet.deployed);
    assert.deepEqual(pet.state.position.toArray(),[49,3,26.3]);
    assert.equal(pet.snapshot.hp,before);
    assert.ok(before<pet.snapshot.maxHp);
  }finally{pet.dispose();}
});
