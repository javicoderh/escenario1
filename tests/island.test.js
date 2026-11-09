import test from 'node:test';
import assert from 'node:assert/strict';
import {ISLAND,HUNTING_ZONES,groundHeight,terrainHeight} from '../src/island.js';
import {createBoatState,stepBoat} from '../src/boat-motion.js';
import {createCharacterTravel} from '../src/character-motion.js';
import {islandObstacles} from '../src/island.js';
import {buildWorldContent} from '../src/world-content.js';
import {emptyLayout} from '../src/world-layout.js';
import {advanceTutorial,readTutorial} from '../src/tutorial.js';

test('island has eight separated walkable clearings and a continuous pier',()=>{
  assert.equal(HUNTING_ZONES.length,8);
  for(const q of HUNTING_ZONES){assert.ok(terrainHeight(q.x,q.z)>0);for(const other of HUNTING_ZONES)if(q!==other)assert.ok(Math.hypot(q.x-other.x,q.z-other.z)>q.radius+other.radius);}
  for(let z=-338;z<-305;z++)assert.ok(groundHeight(170,z)>=1.25);
  assert.equal(groundHeight(0,0),null);
  for(let x=110;x<230;x+=2)for(let z=-470;z<-350;z+=2){const a=terrainHeight(x,z),b=terrainHeight(x+1,z);if(a!==null&&b!==null)assert.ok(Math.abs(a-b)<.5);}
  assert.equal(buildWorldContent(emptyLayout()).find(q=>q.type==='island').available,false);
  assert.equal(buildWorldContent(emptyLayout(),{islandRevealed:true}).filter(q=>q.type==='hunting-zone'&&q.available).length,8);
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

test('tutorial requires navigation, delivery, casting, real sensing and restoration before revealing the island',()=>{
  let t=readTutorial({checkpoints:[]},{getItem:()=>null});
  assert.equal(advanceTutorial(t,{charge:1}).step,0);
  assert.equal(advanceTutorial(t,{charge:1,nearSource:true}).step,0,'standing at spawn cannot skip the sailing lesson');
  t=advanceTutorial(t,{charge:1,nearSource:true,sailed:10});assert.equal(t.step,1);
  t=advanceTutorial(t,{greatEnergy:25});assert.equal(t.step,2);
  assert.equal(advanceTutorial(t,{greatEnergy:160}).step,2);
  t=advanceTutorial(t,{orb:{active:true}});assert.equal(t.step,3);
  assert.equal(advanceTutorial(t,{orb:{active:true}}).step,3);
  t=advanceTutorial(t,{orb:{active:true,signal:{intensity:.1}}});assert.equal(t.step,4);
  t=advanceTutorial(t,{greatEnergy:160});assert.equal(t.step,5);
  t=advanceTutorial(t,{atDock:true});assert.equal(t.step,6);
  assert.equal(advanceTutorial(t,{onIsland:true,grounded:false}).step,6);
  assert.equal(advanceTutorial(t,{onIsland:true,grounded:true}).step,7);
});
