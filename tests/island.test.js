import test from 'node:test';
import assert from 'node:assert/strict';
import {ISLAND,HUNTING_ZONES,groundHeight,terrainHeight} from '../src/island.js';
import {createBoatState,stepBoat} from '../src/boat-motion.js';
import {createCharacterTravel} from '../src/character-motion.js';
import {islandObstacles} from '../src/island.js';
import {buildWorldContent} from '../src/world-content.js';
import {emptyLayout} from '../src/world-layout.js';
import {advanceTutorial,readTutorial,receiveBoat,campaignStep,TUTORIAL_KEY,ENERGY_KEY} from '../src/tutorial.js';
import {characterStorage} from '../src/character-profiles.js';
import {DOCK} from '../src/island.js';

test('island has eight separated walkable clearings and a continuous pier',()=>{
  assert.equal(HUNTING_ZONES.length,8);
  for(const q of HUNTING_ZONES){assert.ok(terrainHeight(q.x,q.z)>0);for(const other of HUNTING_ZONES)if(q!==other)assert.ok(Math.hypot(q.x-other.x,q.z-other.z)>q.radius+other.radius);}
  for(let z=-338;z<-305;z++)assert.ok(groundHeight(170,z)>=1.25);
  assert.equal(groundHeight(0,0),null);
  for(let x=110;x<230;x+=2)for(let z=-470;z<-350;z+=2){const a=terrainHeight(x,z),b=terrainHeight(x+1,z);if(a!==null&&b!==null)assert.ok(Math.abs(a-b)<.5);}
  assert.equal(buildWorldContent(emptyLayout()).find(q=>q.type==='island').available,true);
  assert.equal(buildWorldContent(emptyLayout()).filter(q=>q.type==='hunting-zone'&&q.available).length,8);
});

test('land supports walking downhill and jumping, while boats cannot sail through the island',()=>{
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state);travel.toggle();state.position.set(170,0,-410);
  travel.step({x:0,z:0},1/60,3,[],0,groundHeight);assert.equal(travel.grounded,true);assert.equal(travel.flying,false);
  const initial=state.position.y;assert.equal(travel.jump(),true);travel.step({x:0,z:0},.1,3,[],0,groundHeight);assert.ok(state.position.y>initial);
  for(let i=0;i<90;i++)travel.step({x:0,z:0},1/60,3,[],0,groundHeight);
  assert.equal(travel.grounded,true);assert.ok(Math.abs(state.position.y-groundHeight(state.position.x,state.position.z))<1e-6);
  for(let i=0;i<300;i++)travel.step({x:0,z:1},1/60,5,[],0,groundHeight);
  assert.ok(Math.abs(state.position.y-groundHeight(state.position.x,state.position.z))<1e-6,'descending follows the terrain');
  travel.step({x:0,z:0},.1,3,[],1,groundHeight);assert.equal(travel.flying,true);
  const boat=createBoatState({x:165,z:-300});for(let i=0;i<600;i++)stepBoat(boat,{x:0,z:-1},1/60,12,islandObstacles(true));
  assert.ok(Math.hypot(boat.position.x-ISLAND.x,boat.position.z-ISLAND.z)>=ISLAND.radius+2.49);
});

test('el Alba y la campana son independientes de navegación y ayudas',()=>{
  const t=readTutorial({checkpoints:[]},{getItem:()=>null});
  const story={chapter:0,ending:null};
  assert.equal(campaignStep(t,story),'alba-ruby');
  assert.equal(t.boatUnlocked,false);
  assert.equal(advanceTutorial(t,{sailed:100,greatEnergy:160}),t);
  assert.equal(receiveBoat(t,story,DOCK,true),t);
  for(const ending of ['bell','blossom']){
    const finished={chapter:8,ending};
    assert.equal(campaignStep(t,finished),'AL4');
    assert.equal(receiveBoat(t,finished,DOCK,false),t);
    assert.equal(receiveBoat(t,finished,ISLAND,true),t);
    const sailor=receiveBoat(t,finished,DOCK,true);
    assert.equal(sailor.boatUnlocked,true);
    assert.equal(receiveBoat(sailor,finished,DOCK,true),sailor);
    assert.equal(campaignStep(sailor,finished),'V1');
  }
});

test('se conserva el progreso naval previo, incluso sin haber resuelto la campana',()=>{
  const data=new Map(), storage={getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,v)};
  const a=characterStorage('a',storage),b=characterStorage('b',storage);
  const read=s=>readTutorial({checkpoints:[]},s);
  const fresh=read(b);
  b.setItem(TUTORIAL_KEY,JSON.stringify(fresh));
  b.setItem(ENERGY_KEY,JSON.stringify({delivered:0}));
  data.set('character:a:progress-v2:'+TUTORIAL_KEY,JSON.stringify({version:1,step:3}));
  assert.equal(campaignStep(read(a),{chapter:1},false),'V4');
  a.setItem(TUTORIAL_KEY,JSON.stringify({version:1,step:7,dismissed:true}));
  const legacy=read(a);
  assert.equal(campaignStep(legacy,{chapter:1},true),'alba-wolf');
  assert.equal(campaignStep(legacy,{chapter:1},false),'return-alba');
  assert.equal(campaignStep(legacy,{chapter:8,ending:'bell'}),'V7');
  a.setItem(TUTORIAL_KEY,JSON.stringify(legacy));
  assert.deepEqual(read(a),legacy);
  assert.deepEqual(read(b),fresh);
});

test('las lecciones reconocen acciones anticipadas, salto real y señal del orbe',()=>{
  const story={chapter:8,ending:'bell'};
  let t=receiveBoat(readTutorial({checkpoints:[]},{getItem:()=>null}),story,DOCK,true);
  for(const [facts,id] of [
    [{sailed:7,received:true},'V1'],[{sailed:8},'V3'],[{greatEnergy:1},'V4'],
    [{orb:{active:true}},'V4'],[{orb:{active:true,signal:{intensity:.1}}},'V5'],
    [{teleported:true,greatEnergy:159},'V6'],[{greatEnergy:160},'V7'],
  ]){
    t=advanceTutorial(t,facts);
    assert.equal(campaignStep(t,story),id);
    assert.equal(advanceTutorial(t,facts),t);
  }
});
