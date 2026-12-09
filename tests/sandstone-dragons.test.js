import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {createCombat} from '../src/combat.js';
import {HUNTING_ZONES,terrainHeight} from '../src/island.js';
import {createSandstoneDragons,createLunarDragons} from '../src/sandstone-dragons.js';
import {OBSIDIAN_GOLEM_HP,OBSIDIAN_GOLEM_DAMAGE} from '../src/shadow-wolves.js';

test('two isolated dragons in hunting zone four throw three rocks then strike each grounded victim once',()=>{
  const combat=createCombat(),targets=new Set(),hits=[];
  let now=100,elapsed=0;
  const hitTimes=[];
  const encounter=createSandstoneDragons(combat,(_,enemy)=>{
    targets.add(enemy);return ()=>targets.delete(enemy);
  },(...hit)=>{hits.push(hit);hitTimes.push(elapsed);},()=>{},null,()=>now);
  const tick=(hero,pet,active=true)=>{
    if(active)elapsed+=.025;
    encounter.update(true,active,.025,hero,undefined,pet);
  };
  try{
    tick(null,null);
    assert.equal(targets.size,2);
    const [dragon,other]=targets,zone=HUNTING_ZONES[3];
    for(const member of targets){
      assert.equal(member.hp,56700);
      assert.equal(member.xp,1200);
      assert.ok(Math.hypot(member.x-zone.x,member.z-zone.z)<zone.radius);
    }
    assert.ok(Math.abs(Math.hypot(dragon.x-other.x,dragon.z-other.z)-26)<1e-8);
    const hero=new Vector3(dragon.x,0,dragon.z+8);
    const pet=new Vector3(dragon.x+4,0,dragon.z+5);
    for(const v of [hero,pet])v.y=terrainHeight(v.x,v.z);
    const waves=encounter.group.children.filter(child=>child.name==='Onda de choque');
    for(let frame=0;frame<650 && !waves[0].visible;frame++)tick(hero,pet);
    assert.deepEqual(hits.map(h=>+h[0].toFixed(2)),[93.6,93.6,93.6]);
    for(let i=1;i<3;i++)assert.ok(Math.abs(hitTimes[i]-hitTimes[i-1]-1.35)<.026);
    assert.ok(waves[0].visible);
    const before=waves[0].geometry.attributes.position.version;
    for(let i=0;i<60;i++)tick(hero,pet,false);
    assert.equal(waves[0].geometry.attributes.position.version,before);
    for(let i=0;i<65;i++)tick(hero,pet);
    assert.deepEqual(hits.slice(3).map(h=>+h[0].toFixed(2)),[140.4,140.4]);
    assert.deepEqual(new Set(hits.slice(3).map(h=>h[3])),new Set([pet,hero]));
    assert.deepEqual(hits.map(([,type])=>type),['physical','physical','physical','magic','magic']);
    assert.ok(hits.every(([, ,source])=>source===dragon));
    dragon.hp=0;dragon.onHit();
    assert.deepEqual([...targets],[other]);
    assert.deepEqual(combat.dragonRespawns,[130,0]);
    now=129.99;tick(null,null);assert.equal(targets.size,1);
    now=130;tick(null,null);assert.equal(targets.size,2);assert.equal(dragon.hp,56700);
  }finally{encounter.dispose();}
});

test('lunar dragons use zone seven, golem-scaled stats and double the original attack cadence',()=>{
  function measure(factory,zone,count) {
    const combat=createCombat(), targets=[], impacts=[];
    let time=0;
    const encounter=factory(combat,(model,enemy)=>{targets.push({model,enemy});return ()=>{};},
      (damage,type)=>{if(type==='physical') impacts.push({damage,time});},()=>{});
    try {
      encounter.update(true,true,0,null);
      assert.equal(targets.length,count);
      const {model,enemy}=targets[0];
      assert.ok(Math.hypot(enemy.x-zone.x,enemy.z-zone.z)<zone.radius);
      const hero=new Vector3(enemy.x,terrainHeight(enemy.x,enemy.z+8),enemy.z+8);
      for(let i=0;i<600 && impacts.length<3;i++){
        time+=.01;
        encounter.update(true,true,.01,hero,target=>target===enemy?hero:null);
      }
      assert.equal(impacts.length,3);
      return {name:model.name,enemy,damage:impacts[0].damage,period:impacts[2].time-impacts[0].time};
    } finally {encounter.dispose();}
  }
  const original=measure(createSandstoneDragons,HUNTING_ZONES[3],2);
  const lunar=measure(createLunarDragons,HUNTING_ZONES[6],7);
  assert.equal(lunar.name,'Dragón de tierra lunar');
  assert.equal(lunar.enemy.hp,5*OBSIDIAN_GOLEM_HP);
  assert.equal(lunar.enemy.xp,5*original.enemy.xp);
  assert.equal(lunar.damage,1.5*OBSIDIAN_GOLEM_DAMAGE);
  assert.ok(Math.abs(lunar.period-original.period/2)<.055);
});

test('a sidestep evades a thrown rock and a flying target clears the shockwave',()=>{
  const combat=createCombat(),targets=[],hits=[];
  const encounter=createSandstoneDragons(combat,(_,enemy)=>{targets.push(enemy);return ()=>{};},
    (...hit)=>hits.push(hit),()=>{});
  const tick=hero=>encounter.update(true,true,.025,hero);
  try{
    tick(null);
    const dragon=targets[0],hero=new Vector3(dragon.x,dragon.y,dragon.z+9);
    for(let i=0;i<21;i++)tick(hero);
    hero.x+=3;
    for(let i=0;i<40;i++)tick(hero);
    assert.equal(hits.length,0);
    const wave=encounter.group.getObjectByName('Onda de choque');
    for(let i=0;i<600 && !wave.visible;i++)tick(hero);
    assert.ok(wave.visible);
    hero.y+=3;
    for(let i=0;i<65;i++)tick(hero);
    assert.ok(hits.every(([amount])=>+amount.toFixed(2)===93.6));
  }finally{encounter.dispose();}
});

test('both dragons detect at 12.5 m and retaliate with rocks only within 16 m',()=>{
  for(const create of [createSandstoneDragons,createLunarDragons]) {
    const combat=createCombat(), targets=[], hits=[];
    const encounter=create(combat,(_,enemy)=>{targets.push(enemy);return ()=>{};},(...hit)=>hits.push(hit),()=>{});
    try{
      encounter.update(true,true,0,null);
      const [dragon]=targets, hero=new Vector3(dragon.x,dragon.y,dragon.z+13);
      const step=frames=>{
        for(let i=0;i<frames;i++) encounter.update(true,true,.025,hero,enemy=>enemy===dragon?hero:null);
      };
      step(85);
      assert.equal(hits.length,0);
      dragon.onHit();
      hero.z=dragon.z+16.1;
      step(85);
      assert.equal(hits.length,0);
      dragon.onHit();
      hero.z=dragon.z+15.9;
      step(90);
      assert.ok(hits.some(([,type])=>type==='physical'));
    }finally{encounter.dispose();}
  }
});
