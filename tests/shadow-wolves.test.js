import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombat,combatStats} from '../src/combat.js';
import {createShadowWolves,createWoodGolems} from '../src/shadow-wolves.js';
import {HUNTING_ZONES} from '../src/island.js';

test('five wolves attack at bow range and return to their spawn after thirty seconds',()=>{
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
    assert.ok([...targets].every(wolf=>wolf.xp===24));
    const zone=HUNTING_ZONES[1];
    assert.ok([...targets].every(wolf=>wolf.hp===252 && Math.hypot(wolf.x-zone.x,wolf.z-zone.z)<=zone.radius));
    const [wolf]=targets;
    step({x:wolf.x+range+.1,y:wolf.y,z:wolf.z},80);
    assert.equal(hits.length,0);
    step({x:wolf.x+range-.1,y:wolf.y,z:wolf.z},50);
    assert.ok(hits.some(([damage,type,source])=>Math.abs(damage-3.6)<1e-9 && type==='magic' && source===wolf));
    wolf.hp=0;wolf.onHit();
    assert.equal(targets.size,4);
    now=129.99;step(null,1);assert.equal(targets.size,4);
    now=130;step(null,1);assert.equal(targets.size,5);assert.equal(wolf.hp,252);
  }finally{wolves.dispose();}
});

test('five wooden golems in the third hunting area deal 23.4 base damage at bow range',()=>{
  const combat=createCombat(), targets=new Set(), hits=[];
  const encounter=createWoodGolems(combat,(_,target)=>{
    targets.add(target);return ()=>targets.delete(target);
  },(...hit)=>hits.push(hit),()=>{});
  const range=combatStats(combat).range;
  try{
    encounter.update(true,true,.05,null,range);
    const zone=HUNTING_ZONES[2];
    assert.equal(targets.size,5);
    assert.ok([...targets].every(golem=>golem.hp===3780 && Math.hypot(golem.x-zone.x,golem.z-zone.z)<=zone.radius));
    assert.ok([...targets].every(golem=>golem.xp===120));
    const [golem]=targets;
    const player={x:golem.x+range-.05,y:golem.y,z:golem.z};
    for(let i=0;i<50;i++)encounter.update(true,true,.05,player,range);
    assert.ok(hits.some(([damage,type,source])=>Math.abs(damage-23.4)<1e-9 && type==='magic' && source===golem));
  }finally{encounter.dispose();}
});
