import test from 'node:test';
import assert from 'node:assert/strict';
import {ALBA} from '../src/alba.js';
import {FOREST_REWARDS} from '../src/hunt-catalog.js';
import {createCombat,grantCombatXp,grantHuntXp,readCombat} from '../src/combat.js';
import {huntXp,huntReward,miradorOpen,readStory,resolveChapter,trainingAdvice,VESTIGES} from '../src/island-story.js';
import {createMirador} from '../src/baphomet.js';
import {readTutorial} from '../src/tutorial.js';

function memory(){
  const db=new Map();
  return {getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
}

test('cada baja usa el nivel previo y la práctica, sin superar la cuota ni repetir la entrega',()=>{
  const storage=memory(),hero=createCombat({xp:2499,story:{chapter:0,kills:9}});
  const first=grantHuntXp(hero,{species:'ruby'},10,storage);
  assert.equal(first.playerLevel,5);
  assert.equal(first.xp,26);
  assert.equal(hero.level,6);
  const extra=grantHuntXp(hero,{species:'ruby'},10,storage);
  assert.equal(extra.gap,1);
  assert.equal(extra.xp,17);
  assert.equal(hero.story.kills,10);
  assert.equal(grantHuntXp(hero,{training:true,xp:99},10,storage),null);
  const reward=resolveChapter(hero.story,VESTIGES[0],true,false);
  assert.equal(reward,120);
  grantCombatXp(hero,reward,storage);
  const restored=readCombat(storage);
  assert.equal(restored.xp,2499+26+17+120);
  assert.equal(resolveChapter(restored.story,VESTIGES[0],true,false),0);
});

test('el nivel sugerido no bloquea el Mirador y la ayuda se actualiza al subir',()=>{
  const hero=createCombat({xp:6780,story:{chapter:7}});
  assert.ok(miradorOpen(hero.story));
  const before=trainingAdvice(hero);
  assert.equal(before.target.level,12);
  assert.equal(before.missing,5320);
  assert.equal(before.prey.id,'obsidian');
  assert.equal(before.xpPerKill,155);
  grantCombatXp(hero,1320,memory());
  const after=trainingAdvice({...hero,trainingXp:10});
  assert.equal(hero.level,10);
  assert.equal(after.prey.id,'lunar');
  assert.notEqual(after.zoneId,before.zoneId);
  assert.equal(after.xpPerKill,347);
  assert.equal(after.missing,4000);
  grantCombatXp(hero,4000,memory());
  assert.equal(trainingAdvice(hero).missing,0);
  assert.equal(trainingAdvice(hero).target.level,12);
  assert.equal(trainingAdvice(hero).prey.id,'lunar');
  assert.equal(hero.story.kills,0);
  assert.equal(miradorOpen(createCombat({xp:22499,story:{chapter:6,kills:4}}).story),false);
});

test('la cuota cumplida deja visible el siguiente tramo, incluido el desembarco',()=>{
  const hero=createCombat({xp:240,story:{chapter:0,kills:10}});
  const advice=trainingAdvice(hero);
  assert.equal(advice.next.id,'wolf');
  assert.equal(advice.missing,160);
  assert.equal(advice.prey.id,'ruby');
  const arrival=trainingAdvice(createCombat({xp:8441,story:{ending:'bell'}}));
  assert.equal(arrival.next.level,13);
  assert.equal(arrival.missing,5959);
  assert.equal(arrival.prey.id,'lunar');
});

test('compatibilidad del Mirador y separación de las recompensas de los dos jefes',()=>{
  const story=readStory({chapterId:'echo',chapter:0,kills:1});
  assert.deepEqual(story,{chapter:7,kills:1,ending:null});
  const save={version:2,closed:['alba-echo']};
  const t=readTutorial({checkpoints:[]},{getItem:()=>JSON.stringify(save)});
  assert.deepEqual(t.closed,['alba-bronce']);
  let enemy;
  const battle=createMirador(createCombat(),(_,e)=>{enemy=e;return ()=>{};},()=>{},()=>{});
  try{
    battle.update(true,true,0,null);
    assert.equal(enemy.species,ALBA[7].id);
    assert.deepEqual([enemy.hp,enemy.maxHp,enemy.armor,enemy.resistance],[25200,25200,12,8]);
    assert.deepEqual([enemy.attackDamage,enemy.attackInterval],[84,1.05]);
    assert.equal(huntXp(enemy,12),1800);
    assert.equal(huntXp({species:'J0'},12),1800);
    assert.equal(huntXp({species:'echo'},25),33600);
    assert.equal(huntXp({species:'J3'},30),10500);
    assert.equal(huntReward({species:'J3'},30).gap,4);
    assert.equal(huntXp({species:'ruby'},9999),1);
  }finally{battle.dispose();}
});

const refA=[0,2,4,4,6,7,7],refB=[8,8,9,8,8,7,7,9];
const scenarios=[
  ['solo historia',[],[],0,6780,21268,21294],
  ['poca caza',[0,1,1,1,2,2,2],[7,8,10,5,2,4,5,4],0,8285,61951,58070],
  ['referencia',refA,refB,0,12100,84100,84100],
  ['práctica al 10 %',refA,refB,10,13083,91443,91443],
  ['caza intensiva',[0,5,8,10,12,15,20],[8,8,8,10,12,18,25,42],0,20090,120038,119898],
];
for(const [name,alba,forest,bonus,beforeBronce,q4,q5] of scenarios){
  test('curva de XP de las dos islas en ambos órdenes de Q4 y Q5 · '+name,()=>{
    for(const reverse of [false,true]){
      const hero=createCombat(),storage=memory();
      const hunt=(species,count)=>{
        for(let n=0;n<count;n++)grantHuntXp(hero,{species},bonus,storage);
      };
      for(const [i,stage] of ALBA.entries()){
        if(i===7)assert.equal(hero.xp,beforeBronce);
        hunt(stage.id,stage.quota+(alba[i]??0));
        grantCombatXp(hero,resolveChapter(hero.story,VESTIGES[i],true,true,'bell'),storage);
      }
      if(name==='referencia')assert.equal(hero.xp,14400);
      // Simular las entregas del bosque sin avanzar las misiones de una partida.
      for(const i of reverse?[1,2,3,5,4,6,7,8]:[1,2,3,4,5,6,7,8]){
        hunt('M'+i,[4,3,2,4,3,2,3,3][i-1]+(forest[i-1]??0));
        if(i===3||i===6)hunt(i===3?'J1':'J2',1);
        grantCombatXp(hero,FOREST_REWARDS['Q'+i],storage);
      }
      assert.equal(hero.xp,reverse?q5:q4);
      if(name==='referencia'){
        assert.equal(hero.level,30);
        hunt('J3',1);
        grantCombatXp(hero,FOREST_REWARDS.Q9,storage);
        assert.equal(hero.xp,95800);
        assert.equal(hero.level,31);
      }
    }
  });
}
