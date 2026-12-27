import test from 'node:test';
import assert from 'node:assert/strict';
import { Object3D, Vector3 } from 'three';
import { createCombat, upgradeCombatSkill, saveCombat, readCombat } from '../src/combat.js';
import { skeletonBonuses, skeletonStats, recordRemains, raiseSkeleton } from '../src/necromancy.js';
import { createSkeletonCompany } from '../src/skeleton-company.js';
import { ALBA_ENEMIES } from '../src/alba.js';
import { terrainHeight } from '../src/island.js';
import { createRubySlimes, readHunt, SLIME_ATTACK_INTERVAL, SLIME_DAMAGE, SLIME_HP } from '../src/ruby-hunt.js';
import { createWoodGolems, createShadowWolves, WOOD_GOLEM_DAMAGE, WOOD_GOLEM_ATTACK_INTERVAL } from '../src/shadow-wolves.js';
import { createSandstoneDragons } from '../src/sandstone-dragons.js';

test('raise starts with two slots, adds one per rank and adds two at the cap',()=>{
  const hero=createCombat({xp:90000},'necromancer');
  for(let rank=1;rank<=10;rank++) {
    assert.equal(hero.ranks.raise,rank);
    assert.equal(skeletonBonuses(rank).capacity,rank===10?12:rank+1);
    assert.equal(skeletonBonuses(rank).damagePercent,100+5*(rank-1));
    assert.equal(skeletonBonuses(rank).speedPercent,110+4*(rank-1));
    assert.equal(upgradeCombatSkill(hero,'raise'),rank<10);
  }
  const legacy=createCombat({xp:90000,ranks:{raise:20}},'necromancer');
  assert.equal(legacy.ranks.raise,10);
  assert.equal(legacy.points,hero.points);
});

test('wolves, golems and dragons pass their own basic attack and capped HP to an invocation',()=>{
  for(const [factory,damage,interval] of [[createShadowWolves,ALBA_ENEMIES.wolf.damage,2.7],
    [createWoodGolems,WOOD_GOLEM_DAMAGE,WOOD_GOLEM_ATTACK_INTERVAL],
    [createSandstoneDragons,ALBA_ENEMIES.sand.damage,WOOD_GOLEM_ATTACK_INTERVAL/2]]) {
    const hero=createCombat({},'necromancer'), enemies=[];
    const encounter=factory(hero,(object,enemy)=>{enemies.push([object,enemy]);return ()=>{};},()=>{},()=>{});
    try {
      encounter.update(true,true,0,null);
      const [[object,enemy]]=enemies;
      enemy.hp=0;
      recordRemains(hero.necromancy,enemy,object.name,1);
      enemy.onHit();
      assert.ok(raiseSkeleton(hero.necromancy,1,enemy,2));
      const [unit]=hero.necromancy.warriors;
      assert.equal(unit.hp,Math.min(1500,enemy.maxHp)*1.5);
      assert.equal(unit.damage,damage);
      assert.equal(unit.interval,interval);
    } finally {encounter.dispose();}
  }
});

test('each corpse contributes its original HP, damage and interval and can be raised once',()=>{
  const hero=createCombat({},'necromancer'), state=hero.necromancy;
  assert.deepEqual(hero.ranks,{raise:1,boneWard:0,graveCurse:0,soulEdge:0});
  assert.equal(upgradeCombatSkill(hero,'heal'),false);
  const slime=createRubySlimes(readHunt(null,0))[0], point={x:slime.x,z:slime.z};
  recordRemains(state,slime,'Slime',100);
  assert.equal(state.remains.length,0);
  slime.hp=0;
  recordRemains(state,slime,'Slime',100);
  assert.equal(raiseSkeleton(state,1,{x:0,z:0},101),null);
  assert.ok(raiseSkeleton(state,1,point,101));
  assert.equal(raiseSkeleton(state,2,point,101),null);
  const [warrior]=state.warriors;
  assert.equal(warrior.hp,SLIME_HP*1.5);
  const stats=skeletonStats(warrior,1);
  assert.ok(Math.abs(stats.damage-SLIME_DAMAGE)<1e-10);
  assert.ok(Math.abs(stats.interval-SLIME_ATTACK_INTERVAL/1.1)<1e-10);
  assert.equal(skeletonBonuses(10).damagePercent,145);
  assert.equal(skeletonBonuses(10).speedPercent,146);
  recordRemains(state,slime,'Slime',102);
  assert.equal(raiseSkeleton(state,1,point,102),null);
  recordRemains(state,{...slime,index:1,death:null},'Slime',102);
  assert.ok(raiseSkeleton(state,1,point,103));
  assert.equal(state.remains.length,0);
  assert.equal(state.warriors[0],warrior);
  assert.equal(state.warriors.length,2);
  assert.equal(skeletonStats(warrior,1,{agi:4,int:10}).damage,10.8);
  assert.ok(Math.abs(skeletonStats(warrior,1,{int:10}).interval-SLIME_ATTACK_INTERVAL/1.135)<1e-10);
  recordRemains(state,{...slime,index:2,death:null},'Slime',102);
  assert.equal(state.remains[0].expires,222);
  assert.equal(raiseSkeleton(state,20,point,222),null);
  assert.equal(upgradeCombatSkill(createCombat(),'raise'),false);
  const saved=new Map(),storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
  assert.equal(upgradeCombatSkill(hero,'raise',storage),true);
  state.warriors[0].hp-=5;
  saveCombat(hero,storage);
  const loaded=readCombat(storage,'necromancer');
  assert.deepEqual(loaded.necromancy.warriors,state.warriors);
  assert.equal(loaded.ranks.raise,2);
  assert.equal(readCombat(storage,'archer').necromancy,undefined);
});

test('warriors can spawn and move at the same position while chasing a target',()=>{
  const state={warriors:Array.from({length:2},()=>({hp:150,damage:10,interval:1.5})),remains:[]};
  const company=createSkeletonCompany(state,null,()=>{});
  const land=new Vector3(170,terrainHeight(170,-410),-410);
  const target=new Object3D();
  target.position.copy(land);
  target.position.x+=5;
  const targets=new Map([[target,{hp:100,radius:1}]]);
  try {
    company.update(land,2,targets,target,0,0);
    const [first,second]=company.positions;
    assert.ok(first.equals(land));
    assert.ok(second.equals(first));
    // Terminar los 400 ms en los que se alzan antes de medir la persecución.
    for(let i=0;i<4;i++)company.update(land,2,targets,target,.1,100);
    company.update(land,2,targets,target,.1,100);
    assert.ok(first.x>land.x);
    assert.ok(second.equals(first));
  } finally {company.dispose();}
});

test('warriors attack on the ground during flight, hide on deck or over water and keep remaining HP',()=>{
  const state={warriors:[],remains:[]}, hits=[];
  const company=createSkeletonCompany(state,null,(...hit)=>hits.push(hit));
  const land=new Vector3(170,terrainHeight(170,-410),-410), flight=land.clone();flight.y+=45;
  const target=new Object3D();target.position.copy(land);target.position.x+=.7;
  const targets=new Map([[target,{hp:100,radius:1}]]);
  const body={x:land.x,y:land.y,z:land.z,hp:0,maxHp:100,attackDamage:10,attackInterval:1.5};
  try {
    recordRemains(state,body,'Guerrero',0);
    company.raised(raiseSkeleton(state,1,land,1));
    const tick=(leader,dt=.025)=>company.update(leader,1,targets,target,dt,5);
    // Tres impactos con cadencia de 1,5 / 1,10 s, tras la animación de alzada.
    for(let i=0;i<170;i++)tick(flight);
    assert.equal(hits.length,3);
    for(const hit of hits) {
      assert.deepEqual(hit.slice(0,3),[target,10,'physical']);
      assert.ok(hit[4].isVector3 && hit[4].y>land.y);
    }
    const [position]=company.positions;
    assert.equal(position.y,land.y);
    assert.equal(company.chooseVictim(body,flight),position);
    assert.equal(company.receive(position,30,()=>{}),30);
    for(const unavailable of [null,new Vector3(0,10,0)]) {
      tick(unavailable); assert.equal(company.group.visible,false);
      assert.equal(company.positions.length,0);
      assert.equal(company.receive(position,999,()=>{}),0);
      for(let i=0;i<80;i++)tick(unavailable);
      assert.equal(hits.length,3);
      tick(flight);assert.equal(company.positions[0],position);
      assert.equal(state.warriors[0].hp,120);
    }
    assert.equal(company.receive(position,999,()=>{}),120);
    assert.equal(state.warriors.length,0);
    assert.equal(company.positions.length,0);
    assert.equal(company.receive(position,1,()=>{}),0);
  } finally {company.dispose();}
});
