import test from 'node:test';
import assert from 'node:assert/strict';
import {consumeApple, createCombat, combatStats} from '../src/combat.js';
import {HUNTING_ZONES} from '../src/island.js';
import {SLIME_HP,BITE_WINDUP,createRubySlimes,defeatSlime,updateSlime,lootCorpse,readHunt,readInventory} from '../src/ruby-hunt.js';
import {createRubyModels} from '../src/ruby-slime-model.js';
import {EARTH_DRAGON_HP, EARTH_DRAGON_DAMAGE} from '../src/sandstone-dragons.js';
import {JADE_SLIMES} from '../src/ruby-encounter.js';

test('a bite faces its victim, reaches full lunge on contact and only damages targets still in reach',()=>{
  const models=createRubyModels(null);
  try{
    for(const dodge of [false,true]){
      const hunt=readHunt(null,0),[slime]=createRubySlimes(hunt);
      const view=models.create(slime),hits=[];
      const player={x:slime.x+1.4,y:slime.y,z:slime.z};
      const step=dt=>{updateSlime(slime,hunt,1,0,dt,player,(...args)=>hits.push(args));view.pose(0);};
      slime.biteTimer=0;
      step(.01);assert.equal(slime.biteWindup,BITE_WINDUP);
      step(.2);assert.ok(view.jelly.position.z<0);
      assert.equal(hits.length,0);
      if(dodge)player.x+=4;
      step(.15);
      const facing=Math.atan2(player.x-slime.x,player.z-slime.z);
      assert.ok(Math.cos(facing-slime.heading)>.999);
      assert.ok(view.jelly.position.z>.6,'the body is fully extended at the strike');
      step(.2);assert.equal(view.jelly.position.z,0);
      assert.deepEqual(hits,dodge?[]:[[3,'physical',slime]]);
    }
  }finally{models.dispose();}
});

test('18 distinct meadow homes have independent 40-second respawns across reloads',()=>{
  const hunt=readHunt(null,100), flock=createRubySlimes(hunt), zone=HUNTING_ZONES[0];
  assert.equal(flock.length,18);
  assert.equal(new Set(flock.map(s=>s.homeX+','+s.homeZ)).size,18);
  for(const s of flock)assert.ok(Math.hypot(s.x-zone.x,s.z-zone.z)<zone.radius);
  for(const [i,time] of [[0,100],[1,105]]){
    flock[i].hp=0;
    defeatSlime(flock[i],hunt,time,()=>.99);
  }
  const restored=readHunt(JSON.parse(JSON.stringify(hunt)),120);
  const [first,second]=createRubySlimes(restored);
  const step=(s,t)=>updateSlime(s,restored,t,1,0,null,()=>{});
  step(first,139.99);assert.equal(first.hp,0);
  step(first,140);assert.equal(first.hp,SLIME_HP);assert.equal(first.x,first.homeX);
  step(second,140);assert.equal(second.hp,0);
  step(second,145);assert.equal(second.hp,SLIME_HP);
  first.hp=0;defeatSlime(first,restored,147,()=>.99);
  step(first,186);assert.equal(first.hp,0);
  step(first,187);assert.equal(first.hp,SLIME_HP);
});

test('each corpse is lootable once within reach, independently of the live replacement',()=>{
  const hunt=readHunt(null,100), [s]=createRubySlimes(hunt), inventory=readInventory();
  s.hp=0;
  defeatSlime(s,hunt,100,()=>0);
  defeatSlime(s,hunt,100,()=>0);
  assert.equal(hunt.drops.length,1);
  assert.equal(lootCorpse(hunt,inventory,hunt.drops[0],{x:s.x,y:s.y+10,z:s.z},110),null);
  assert.deepEqual(inventory,{gp:0,swords:0,apples:0});
  const restored=readHunt(hunt,115);
  const corpse=restored.drops[0];
  updateSlime(s,restored,140,1,0,null,()=>{});
  assert.equal(s.hp,SLIME_HP);
  assert.deepEqual(lootCorpse(restored,inventory,corpse,s,159.99),{gp:1,swords:1,apples:1});
  assert.equal(lootCorpse(restored,inventory,corpse,s,159.99),null);
  assert.deepEqual(inventory,{gp:1,swords:1,apples:1});
  assert.equal(lootCorpse(hunt,inventory,hunt.drops[0],s,160),null);
  assert.equal(readHunt(hunt,160).drops.length,0);
});

test('an apple restores 15% of current maximum HP, caps healing and cannot be wasted at full HP',()=>{
  const state=createCombat({xp:400,equipment:'charm',inventory:{apples:3}});
  const max=combatStats(state).maxHp;
  state.hp=3;
  assert.ok(consumeApple(state));
  assert.equal(state.hp,3+max*.15);
  state.hp=max-1;
  assert.ok(consumeApple(state));assert.equal(state.hp,max);
  assert.equal(consumeApple(state),false);state.hp=0;
  assert.equal(consumeApple(state),false);assert.equal(state.inventory.apples,1);
});
test('the fifth hunting ground has 36 slimes with earth dragon HP and bite damage',()=>{
  const combat=createCombat(), jade=createRubySlimes(combat.jadeHunt,JADE_SLIMES);
  assert.equal(jade.length,createRubySlimes(combat.hunt).length*2);
  const zone=HUNTING_ZONES[4], hits=[];
  for(const slime of jade) {
    assert.ok(Math.hypot(slime.x-zone.x,slime.z-zone.z)<zone.radius);
    assert.equal(slime.hp,EARTH_DRAGON_HP);
    assert.equal(slime.attackDamage,EARTH_DRAGON_DAMAGE);
    assert.equal(slime.xp,1200);
  }
  const slime=jade[0], player={x:slime.x,y:slime.y,z:slime.z};
  slime.biteWindup=.01;
  updateSlime(slime,combat.jadeHunt,1,0,.02,player,damage=>hits.push(damage));
  assert.deepEqual(hits,[EARTH_DRAGON_DAMAGE]);
  slime.hp=0;
  defeatSlime(slime,combat.jadeHunt,1,()=>.99);
  assert.equal(combat.hunt.respawns[0],0);
  updateSlime(slime,combat.jadeHunt,41,0,0,null,()=>{});
  assert.equal(slime.hp,EARTH_DRAGON_HP);
});
