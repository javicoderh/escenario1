import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombat,combatStats} from '../src/combat.js';
import {createShadowWolves,createWoodGolems,createObsidianGolems,WOOD_GOLEM_ATTACK_INTERVAL} from '../src/shadow-wolves.js';
import {HUNTING_ZONES} from '../src/island.js';

test('five wolves attack at twelve metres and return to their spawn after thirty seconds',()=>{
  const combat=createCombat(), targets=new Set(), hits=[];
  let now=100;
  const wolves=createShadowWolves(combat,(_,wolf)=>{
    targets.add(wolf);return ()=>targets.delete(wolf);
  },(...hit)=>hits.push(hit),()=>{},()=>now);
  const range=combatStats(combat).range;
  const step=(player,frames)=>{for(let i=0;i<frames;i++)wolves.update(true,true,.05,player,range);};
  try{
    step(null,1);
    assert.equal(targets.size,5);
    assert.ok([...targets].every(wolf=>wolf.xp===300));
    const zone=HUNTING_ZONES[1];
    assert.ok([...targets].every(wolf=>wolf.hp===320 && Math.hypot(wolf.x-zone.x,wolf.z-zone.z)<=zone.radius));
    const [wolf]=targets;
    step({x:wolf.x+12.1,y:wolf.y,z:wolf.z},80);
    assert.equal(hits.length,0);
    step({x:wolf.x+11.9,y:wolf.y,z:wolf.z},50);
    assert.ok(hits.some(([damage,type,source])=>Math.abs(damage-21)<1e-9 && type==='physical' && source===wolf));
    wolf.hp=0;wolf.onHit();
    assert.equal(targets.size,4);
    now=129.99;step(null,1);assert.equal(targets.size,4);
    now=130;step(null,1);assert.equal(targets.size,5);assert.equal(wolf.hp,320);
  }finally{wolves.dispose();}
});

test('five wooden golems in the third hunting area deal 34 base damage at thirteen metres',()=>{
  const combat=createCombat(), targets=new Set(), hits=[];
  const encounter=createWoodGolems(combat,(_,target)=>{
    targets.add(target);return ()=>targets.delete(target);
  },(...hit)=>hits.push(hit),()=>{});
  const range=combatStats(combat).range;
  try{
    encounter.update(true,true,.05,null,range);
    const zone=HUNTING_ZONES[2];
    assert.equal(targets.size,5);
    assert.ok([...targets].every(golem=>golem.hp===760 && Math.hypot(golem.x-zone.x,golem.z-zone.z)<=zone.radius));
    assert.ok([...targets].every(golem=>golem.xp===625));
    const [golem]=targets;
    const player={x:golem.x+12.95,y:golem.y,z:golem.z};
    for(let i=0;i<50;i++)encounter.update(true,true,.05,player,range);
    assert.ok(hits.some(([damage,type,source])=>Math.abs(damage-34)<1e-9 && type==='magic' && source===golem));
  }finally{encounter.dispose();}
});

test('the sixth hunting area has six obsidian golems with their own cadence',()=>{
  const combat=createCombat(),targets=new Map(),hits=[];
  const encounter=createObsidianGolems(combat,(model,target)=>{
    targets.set(target,model);return ()=>targets.delete(target);
  },(...hit)=>hits.push(hit),()=>{});
  const range=combatStats(combat).range;
  try {
    encounter.update(true,true,.05,null,range);
    assert.equal(targets.size,6);
    const zone=HUNTING_ZONES[5];
    for(const [golem,model] of targets) {
      assert.equal(model.name,'Gólem de obsidiana');
      assert.equal(golem.hp,2200);
      assert.equal(golem.attackDamage,55);
      assert.equal(golem.attackInterval,WOOD_GOLEM_ATTACK_INTERVAL/1.2);
      assert.equal(golem.xp,900);
      assert.ok(Math.hypot(golem.x-zone.x,golem.z-zone.z)<zone.radius);
    }
    const [golem]=targets.keys();
    const player={x:golem.x+12.95,y:golem.y,z:golem.z};
    for(let i=0;i<50;i++)encounter.update(true,true,.05,player,range);
    assert.ok(hits.some(([damage,type,source])=>damage===55 && type==='magic' && source===golem));
    golem.hp=0;golem.onHit();
    assert.ok(combat.obsidianRespawns[0]>0);
    assert.equal(combat.golemRespawns[0],0);
  } finally {encounter.dispose();}
});

test('both golem species enforce their own range regardless of the player weapon or skill',()=>{
  for(const create of [createWoodGolems,createObsidianGolems]){
    const combat=createCombat(),targets=[],hits=[];
    const encounter=create(combat,(_,enemy)=>{targets.push(enemy);return ()=>{};},(...hit)=>hits.push(hit),()=>{});
    try{
      encounter.update(true,true,0,null,1000);
      const [golem]=targets;
      const victim={x:golem.x+13.1,y:golem.y,z:golem.z};
      const step=(range,frames)=>{
        for(let i=0;i<frames;i++) encounter.update(true,true,.025,victim,range,enemy=>enemy===golem?victim:null);
      };
      step(1000,120);
      assert.equal(hits.length,0);
      victim.x=golem.x+12.9;
      step(2,120);
      assert.ok(hits.length>0);
    }finally{encounter.dispose();}
  }
});
