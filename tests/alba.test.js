import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {ALBA,ALBA_ENDINGS} from '../src/alba.js';
import {HUNTING_ZONES,terrainHeight} from '../src/island.js';
import {CALDERA,forestGround} from '../src/forest.js';
import {createForestPopulation} from '../src/forest-population.js';
import {VESTIGES,storyKill,storyTarget,huntXp,resolveChapter,readStory} from '../src/island-story.js';
import {characterStorage} from '../src/character-profiles.js';
import {createCombat,combatStats,grantCombatXp,readCombat,saveCombat} from '../src/combat.js';
import {proficiencyStats,spiritPointsForLevel} from '../src/proficiencies.js';
import {createEcho} from '../src/sandstone-dragons.js';

for(const ending of Object.keys(ALBA_ENDINGS)){
  test('44 bajas obligatorias y 30 opcionales llevan al nivel 13 con final '+ending,()=>{
    const db=new Map(),storage={getItem:key=>db.get(key),setItem:(key,value)=>db.set(key,value)};
    let hero=createCombat({},'dragon'),kills=0;
    for(const [i,stage] of ALBA.entries()){
      if(i===7)assert.equal(hero.xp,12100);
      const site=VESTIGES[i],zone=HUNTING_ZONES[i],enemy={species:stage.id,xp:stage.xp,hp:stage.hp,...zone};
      const targets=new Map([[{},enemy]]);
      assert.ok(terrainHeight(site.x,site.z)>0);
      assert.ok(stage.count>=stage.quota);
      storyKill(hero.story,'dummy');
      assert.equal(hero.story.kills,0);
      assert.equal(storyTarget(hero.story,site,targets),enemy);
      assert.equal(resolveChapter(hero.story,site,true,true,ending),0);
      const extras=[0,2,4,4,6,7,7,0];
      for(let j=0;j<stage.quota+extras[i];j++){
        storyKill(hero.story,stage.id);
        grantCombatXp(hero,huntXp(enemy,hero.level,0),storage);
        kills++;
      }
      hero=readCombat(storage,'dragon');
      assert.equal(hero.story.kills,stage.quota);
      assert.equal(storyTarget(hero.story,site,targets),site);
      assert.equal(resolveChapter(hero.story,site,false,true,ending),0);
      assert.equal(resolveChapter(hero.story,{x:0,z:0},true,true,ending),0);
      if(stage.focus)assert.equal(resolveChapter(hero.story,site,true,false,ending),0);
      if(stage.id==='bronce')assert.equal(resolveChapter(hero.story,site,true,true,'otro'),0);
      const reward=resolveChapter(hero.story,site,true,true,ending);
      assert.equal(resolveChapter(hero.story,site,true,true,ending),0);
      grantCombatXp(hero,reward,storage);
      assert.equal(reward,[120,220,300,350,400,475,520,500][i]);
      assert.equal(hero.xp,[360,1035,2295,4325,5625,8115,12100,14400][i]);
    }
    assert.equal(kills,74);
    assert.equal(hero.xp,14400);
    assert.equal(hero.level,13);
    assert.equal(hero.points,17);
    assert.equal(hero.attributePoints,60);
    assert.equal(readCombat(storage,'dragon').story.ending,ending);
    assert.equal(storyTarget(hero.story,null,null),null);
  });
}

test('el perfil experimental conserva el original y tolera un capítulo inválido',()=>{
  const db=new Map(),raw={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
  const key='character:uno:progress-v2:flamming-lottus-combat-v1';
  const legacy=JSON.stringify({xp:400,inventory:{apples:3}});
  db.set(key,legacy);
  const storage=characterStorage('uno',raw),hero=readCombat(storage);
  assert.deepEqual(hero.story,readStory({chapter:800,kills:-1}));
  assert.equal(hero.inventory.apples,3);
  storyKill(hero.story,'ruby');
  saveCombat(hero,storage);
  assert.equal(db.get(key),legacy);
  assert.equal(readCombat(storage).story.kills,1);
  assert.equal(readCombat(characterStorage('dos',raw)).story.kills,0);
});

test('los bonos se saturan y el entrenamiento da hasta un 10 % de XP por enemigo',()=>{
  const stats=combatStats(createCombat({proficiencies:{spirit:spiritPointsForLevel(60),distance:50000}}));
  assert.equal(stats.trainingXp,10);
  assert.ok(stats.auraDefense<30 && stats.auraDefense>20);
  assert.ok(stats.range<=18);
  assert.equal(proficiencyStats({spirit:25},'spirit').bonuses.auraDamage,3);
  assert.equal(huntXp({species:'wolf',xp:65},4,stats.trainingXp),72);
  assert.equal(huntXp({species:'wolf',xp:65},25,stats.trainingXp),7);
});

test('Baphomet reaparece en el punto J3 del bosque quince segundos después de cada baja',()=>{
  const targets=new Map(),hero=createCombat();
  let now=100;
  const echo=createEcho(hero,(object,enemy)=>{
    targets.set(object,enemy);
    return ()=>targets.delete(object);
  },()=>{},()=>{},null,()=>now);
  try{
    echo.update(false,true,.1,null);
    assert.equal(targets.size,0);
    echo.update(true,true,.1,null);
    assert.equal(targets.size,1);
    const [boss]=targets.values();
    const [body]=targets.keys();
    assert.deepEqual(body.scale.toArray(),[2,2,2]);
    assert.equal(boss.radius,2.14);
    assert.equal(boss.centerY,3.64);
    assert.equal(boss.species,'echo');
    assert.equal(boss.maxHp,58400);
    assert.equal(boss.hp,58400);
    assert.equal(boss.attackInterval,1.24/5);
    assert.equal(huntXp(boss,22,0),33600);
    assert.equal(huntXp(boss,25,10),36960);
    const {home}=createForestPopulation(hero).members.find(member=>member.species==='J3');
    assert.deepEqual(home,CALDERA);
    assert.deepEqual({x:boss.x,z:boss.z},home);
    assert.equal(boss.y,forestGround(home.x,home.z));
    const {x,y,z}=boss;
    for(const deadline of [115,130]){
      boss.x+=.3;boss.z-=.2;
      boss.hp=0;
      boss.onHit();
      assert.equal(targets.size,0);
      assert.equal(hero.baphometRespawnAt,deadline);
      now=deadline-.01;
      echo.update(true,true,.01,null);
      assert.equal(targets.size,0);
      now=deadline;
      echo.update(true,true,.01,null);
      assert.equal(targets.size,1);
      assert.equal(hero.baphometRespawnAt,0);
      assert.deepEqual([boss.x,boss.y,boss.z,boss.hp],[x,y,z,58400]);
      assert.equal(boss.xp,33600);
      assert.deepEqual(body.scale.toArray(),[2,2,2]);
      assert.equal(boss.motion,null);
    }
  }finally{echo.dispose();}
});

test('la guadaña acelerada mantiene tres contactos y una media luna a 20 FPS',async()=>{
  let body,enemy;
  const hits=[];
  const echo=createEcho(createCombat(),(model,boss)=>{
    body=model;enemy=boss;
    return ()=>{};
  },(damage,type)=>hits.push([damage,type]),()=>{});
  try{
    await echo.ready;
    echo.update(true,true,0,null);
    const x=enemy.x-Math.sin(body.rotation.y)*6.1,z=enemy.z-Math.cos(body.rotation.y)*6.1;
    const hero=new Vector3(x,forestGround(x,z),z);
    for(let i=0;i<16;i++)echo.update(true,true,.05,hero);
    assert.deepEqual(hits,[[115,'physical'],[99,'physical'],[178,'physical']]);
    for(let i=0;i<24;i++)echo.update(true,true,.05,hero);
    assert.deepEqual(hits.slice(3),[[173,'magic']]);
  }finally{echo.dispose();}
});

test('el plazo de Baphomet se guarda por personaje sin reabrir el final del faro',()=>{
  const db=new Map(),raw={getItem:key=>db.get(key),setItem:(key,value)=>db.set(key,value)};
  const hero=createCombat({story:{ending:'bell'}});
  hero.baphometRespawnAt=Date.now()/1000+8;
  saveCombat(hero,characterStorage('uno',raw));
  const restored=readCombat(characterStorage('uno',raw));
  assert.equal(restored.baphometRespawnAt,hero.baphometRespawnAt);
  assert.equal(readCombat(characterStorage('dos',raw)).baphometRespawnAt,0);
  storyKill(restored.story,'echo');
  assert.deepEqual(restored.story,{chapter:ALBA.length,kills:0,ending:'bell'});
  assert.equal(createCombat({baphometRespawnAt:1}).baphometRespawnAt,0);
});
