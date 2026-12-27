import test from 'node:test';
import assert from 'node:assert/strict';
import {recordRemains,raiseSkeleton,nearestRemains} from '../src/necromancy.js';
import {createCombat,readCombat,saveCombat,grantHuntXp} from '../src/combat.js';
import {createForestPopulation} from '../src/forest-population.js';
import {createMirador} from '../src/baphomet.js';
import {createShadowWolves,createWoodGolems,createObsidianGolems} from '../src/shadow-wolves.js';
import {createSandstoneDragons,createLunarDragons} from '../src/sandstone-dragons.js';
import {createRubySlimes,defeatSlime,updateSlime,lootCorpse,nearestCorpse} from '../src/ruby-hunt.js';
import {createRubyEncounter} from '../src/ruby-encounter.js';
import {groundHeight} from '../src/island.js';

function memory(){
  const db=new Map();
  return {getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
}

test('las siete especies y el Mirador vuelven una vez a los 15 s y respetan el espacio del jugador',()=>{
  const combat=createCombat();
  const flock=createRubySlimes(combat.hunt),slime=flock[0],player={...slime};
  slime.hp=0;
  defeatSlime(slime,combat.hunt,0,()=>0);
  updateSlime(slime,combat.hunt,15,0,.01,player,()=>{});
  assert.equal(slime.hp,slime.maxHp);
  assert.ok(Math.hypot(slime.x-player.x,slime.z-player.z)>=2*slime.radius);
  for(const factory of [createShadowWolves,createWoodGolems,createObsidianGolems,
    createSandstoneDragons,createLunarDragons,createMirador]){
    let now=0;
    const live=new Map(),register=(mesh,enemy)=>{
      assert.ok(!live.has(enemy));
      live.set(enemy,mesh);
      return ()=>live.delete(enemy);
    };
    const clock=()=>now;
    const args=[combat,register,()=>{},()=>{}];
    const fight=[createShadowWolves,createWoodGolems,createObsidianGolems].includes(factory)
      ?factory(...args,clock):factory(...args,null,clock);
    try{
      fight.update(true,true,0,null);
      const [target]=live.keys(),home={x:target.x,y:target.y,z:target.z},count=live.size;
      Object.assign(target,{hp:0,dragonStun:4,dragonSlow:.5,graveCurse:{slow:.4},spectralMark:{}});
      target.onHit();
      now=14.99;
      target.onHit();
      fight.update(true,true,0,null);
      assert.equal(live.size,count-1);
      now=15;
      fight.update(true,true,0,home);
      assert.equal(live.size,count);
      assert.equal(target.hp,target.maxHp);
      assert.ok(Math.hypot(home.x-target.x,home.z-target.z)>target.radius);
      assert.equal(target.y,groundHeight(target.x,target.z));
      for(const key of ['dragonStun','dragonSlow','graveCurse','spectralMark'])assert.equal(target[key],undefined);
      assert.equal(live.get(target).position.x,target.x);
      target.hp=0;target.onHit();
      now=30;
      fight.update(true,true,0,null);
      assert.equal(live.size,count);
      assert.equal(target.x,home.x);
      assert.equal(target.z,home.z);
    }finally{fight.dispose();}
  }
});

test('saqueo por unidades y selección del cuerpo próximo a caducar entre dos a la misma distancia',()=>{
  const {hunt,inventory}=createCombat(),[a,b]=createRubySlimes(hunt);
  a.hp=b.hp=0;
  b.x=a.x;b.z=a.z;
  defeatSlime(b,hunt,20,()=>0);
  defeatSlime(a,hunt,0,()=>0);
  const [second,first]=hunt.drops;
  assert.notEqual(first.id,second.id);
  assert.equal(nearestCorpse(hunt.drops,a,119),first);
  assert.equal(nearestCorpse(hunt.drops,a,120),second);
  assert.equal(nearestCorpse(hunt.drops,a,140),null);
  assert.deepEqual(lootCorpse(hunt,inventory,first,a,119,{apples:1}),{gp:0,swords:0,apples:1});
  assert.equal(lootCorpse(hunt,inventory,first,a,119,{apples:1}),null);
  assert.equal(first.expires,120);
  assert.equal(lootCorpse(hunt,inventory,first,a,120),null);
  assert.equal(second.expires,140);
  assert.equal(lootCorpse(hunt,inventory,second,a,139,{gp:99}).gp,1);
  assert.equal(lootCorpse(hunt,inventory,second,a,139).swords,1);
  assert.equal(lootCorpse(hunt,inventory,second,a,139),null);
  assert.deepEqual(inventory,{gp:1,swords:1,apples:2});
});

test('la escena mantiene dos cuerpos del mismo punto, una sola criatura y retira cada resto en su segundo',()=>{
  const combat=createCombat(),live=new Set(),loot=[];
  let now=0;
  const scene=createRubyEncounter(combat,(_,e)=>{live.add(e);return ()=>live.delete(e);},
    ()=>{},items=>loot.push(items),()=>now);
  function tick(t,hero=null){now=t;scene.update(true,true,0,hero);}
  try{
    tick(0);
    const [enemy]=live,home={x:enemy.x+.5,y:enemy.y,z:enemy.z};
    const population=live.size;
    const kill=()=>{enemy.hp=0;enemy.onHit();};
    kill();
    tick(14,home);
    assert.equal(live.size,population-1);
    const first=scene.nearest;
    assert.equal(first.expires,120);
    assert.equal(scene.nearby().seconds,106);
    tick(15);
    assert.ok(live.has(enemy));
    assert.equal(live.size,population);
    assert.equal(scene.pickables.size,1);
    tick(20);
    kill();
    tick(20,home);
    const second=combat.hunt.drops[1];
    assert.notEqual(first.id,second.id);
    assert.equal(scene.pickables.size,2);
    assert.equal(scene.nearest,first);
    tick(119,home);
    assert.equal(live.size,population);
    assert.equal(scene.nearby().seconds,1);
    tick(120,home);
    assert.equal(scene.pickables.size,1);
    assert.equal(scene.nearest,second);
    assert.equal(scene.loot(first,home),false);
    assert.equal(scene.nearby().seconds,20);
    tick(140,home);
    assert.equal(scene.pickables.size,0);
    assert.equal(scene.nearest,null);
    assert.equal(combat.hunt.drops.length,0);
    assert.equal(loot.length,0);
  }finally{scene.dispose();}
});

for(const raiseFirst of [true,false])test('un rastro y una recompensa por baja · '+(raiseFirst?'alzar primero':'saquear primero'),()=>{
  const storage=memory(),state=createCombat({},'necromancer',0),hunt=state.hunt;
  const [enemy]=createRubySlimes(hunt);
  const position={x:enemy.x,y:enemy.y,z:enemy.z};
  enemy.hp=0;
  recordRemains(state.necromancy,enemy,'Slime rubí',0);
  defeatSlime(enemy,hunt,.01,()=>0);
  const [drop]=hunt.drops,trace=state.necromancy.remains[0];
  assert.equal(drop.id,trace.id);
  assert.equal(drop.expires,120);
  assert.equal(hunt.respawns[0],15);
  assert.equal(grantHuntXp(state,enemy,0,storage).xp,24);
  assert.equal(grantHuntXp(state,enemy,0,storage),null);
  if(raiseFirst){
    assert.ok(raiseSkeleton(state.necromancy,1,position,1));
    assert.equal(lootCorpse(hunt,state.inventory,drop,position,2,{gp:1}).gp,1);
  }else{
    assert.equal(lootCorpse(hunt,state.inventory,drop,position,1).apples,1);
    assert.equal(nearestRemains(state.necromancy,position,2).id,drop.id);
  }
  recordRemains(state.necromancy,enemy,'Slime rubí',3);
  saveCombat(state,storage);
  const restored=readCombat(storage,'necromancer',14);
  assert.equal(restored.hunt.respawns[0],15);
  assert.equal(restored.xp,24);
  assert.equal(restored.story.kills,1);
  assert.equal(restored.inventory.gp,1);
  if(raiseFirst){
    const [left]=restored.hunt.drops;
    assert.equal(left.id,drop.id);
    assert.equal(left.expires,120);
    assert.deepEqual(lootCorpse(restored.hunt,restored.inventory,left,position,119),{gp:0,apples:1,swords:1});
  }else{
    assert.equal(restored.hunt.drops.length,0);
    assert.ok(raiseSkeleton(restored.necromancy,1,position,119));
  }
  assert.equal(raiseSkeleton(restored.necromancy,1,position,119.9),null);
  saveCombat(restored,storage);
  const later=readCombat(storage,'necromancer',140);
  assert.equal(later.necromancy.warriors.length,1);
  assert.equal(later.necromancy.remains.length,0);
  assert.equal(later.hunt.respawns[0],0);
  assert.equal(later.hunt.drops.length,0);
  assert.deepEqual(later.inventory,{gp:1,apples:1,swords:1});
});

test('un guardado anterior descuenta lo transcurrido y nunca recupera botín vencido',()=>{
  const position={x:171,z:-357};
  const save={hunt:{respawns:[140],drops:[
    {...position,gp:3,diedAt:100,expires:160},
    {...position,gp:9,diedAt:40,expires:100}]},
    wolfRespawns:[130],golemRespawns:[120],dragonRespawns:[130],baphometRespawnAt:110,
    necromancy:{remains:[{...position,name:'Slime',maxHp:82,damage:9,interval:2.2,expires:160}]}};
  const hero=createCombat(save,'necromancer',108);
  assert.deepEqual([hero.hunt.respawns[0],hero.wolfRespawns[0],hero.dragonRespawns[0],hero.miradorRespawnAt],[115,115,115,115]);
  assert.equal(hero.golemRespawns[0],0);
  assert.equal(hero.baphometRespawnAt,0);
  assert.equal(hero.hunt.drops.length,1);
  assert.equal(hero.hunt.drops[0].gp,3);
  assert.equal(hero.necromancy.remains[0].expires,220);
  const storage=memory();
  saveCombat(hero,storage);
  const next=readCombat(storage,'necromancer',115);
  assert.equal(next.miradorRespawnAt,0);
  assert.equal(next.hunt.drops[0].expires,220);
  assert.equal(next.hunt.drops[0].id,hero.hunt.drops[0].id);
  assert.equal(readCombat(storage,'necromancer',220).hunt.drops.length,0);
});

test('segunda baja a los 20 s · recargar entre 119, 120 y 140 s mantiene ambos relojes',()=>{
  const storage=memory(),hero=createCombat({},'necromancer',0),[enemy]=createRubySlimes(hero.hunt);
  for(const t of [0,20]){
    if(t)updateSlime(enemy,hero.hunt,15,0,0,null,()=>{});
    enemy.hp=0;
    defeatSlime(enemy,hero.hunt,t,()=>0);
    recordRemains(hero.necromancy,enemy,'Slime',t);
    grantHuntXp(hero,enemy,0,storage);
  }
  const [first,second]=hero.hunt.drops;
  assert.equal(nearestRemains(hero.necromancy,enemy,21).id,first.id);
  lootCorpse(hero.hunt,hero.inventory,second,enemy,21,{apples:1});
  saveCombat(hero,storage);
  for(const [now,ids] of [[119,[first.id,second.id]],[120,[second.id]],[139.99,[second.id]],[140,[]]]){
    const reloaded=readCombat(storage,'necromancer',now);
    assert.equal(reloaded.xp,48);
    assert.equal(reloaded.story.kills,2);
    assert.deepEqual(reloaded.hunt.drops.map(d=>d.id),ids);
    assert.deepEqual(reloaded.necromancy.remains.map(r=>r.id),ids);
    if(ids.length)assert.equal(reloaded.hunt.drops.at(-1).apples,0);
    saveCombat(reloaded,storage);
  }
});

test('58 puntos del bosque, dos guardianes liberados y relojes separados por ejemplar',()=>{
  const combat=createCombat(),storage=memory();
  const first=createForestPopulation(combat);
  first.update(0);
  assert.equal(first.members.length,58);
  assert.equal(new Set(first.members.map(e=>e.x+','+e.z)).size,58);
  for(const enemy of first.members){
    assert.equal(enemy.hp,enemy.maxHp);
    assert.ok(first.resolve(enemy,0));
    assert.equal(first.resolve(enemy,2),null);
  }
  saveCombat(combat,storage);
  const state=readCombat(storage,'archer',14);
  assert.equal(state.baphometRespawnAt,15);
  assert.equal(state.miradorRespawnAt,0);
  const next=createForestPopulation(state);
  next.update(14);
  assert.ok(next.members.every(e=>e.hp===0));
  next.update(15);
  assert.deepEqual(next.members.filter(e=>e.echo).map(e=>e.name),['Eco de Koru','Eco de Eira']);
  assert.ok(next.members.every(e=>e.hp===e.maxHp&&e.x===e.home.x&&e.z===e.home.z));
  next.resolve(next.members[0],20);
  next.update(34.99);
  assert.equal(next.members.filter(e=>e.hp===0).length,1);
  next.update(35);
  assert.ok(next.members.every(e=>e.hp===e.maxHp));
});
