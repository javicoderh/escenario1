import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FOREST,THUMB_DOCK,THUMB_MOORING,FOREST_COAST,CALDERA,forestHeight,atForestMooring} from '../src/forest.js';
import {NAVIGATION_RADIUS} from '../src/world-limits.js';
import {createForest} from '../src/forest-visual.js';
import {groundHeight,MOORING,ISLAND,islandObstacles} from '../src/island.js';
import {createSailingControls} from '../src/sailing-controls.js';
import {supportHeight} from '../src/physics/shaman-feet.js';
import {seededLotuses,zoneAt} from '../src/world-zones.js';
import {buildWorldContent} from '../src/world-content.js';
import {planCheckpointTravel} from '../src/checkpoint-travel.js';
import {emptyWorldProgress,parseWorldProgress,placeStatus,updateWorldProgress} from '../src/world-progress.js';
import {planSeaRoute,WEST_PASS} from '../src/sea-route.js';
import {readTutorial,moorAtForest,campaignStep} from '../src/tutorial.js';
import {readStory,saveStory} from '../src/island-story.js';

test('el terreno, los pies y la carta comparten el muelle y la caldera en Cuna del Alba',()=>{
  const forest=createForest();
  forest.group.traverse(mesh=>{
    if(mesh.geometry)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  });
  forest.dispose();
  for(const p of FOREST_COAST){
    assert.equal(zoneAt(p).id,1);
    assert.ok(Math.hypot(p.x,p.z)+p.diameter/2<NAVIGATION_RADIUS);
    assert.ok(p.z+p.diameter/2<ISLAND.z-ISLAND.radius-86);
  }
  assert.equal(forestHeight(CALDERA.x,CALDERA.z),12);
  assert.equal(groundHeight(THUMB_MOORING.x,THUMB_MOORING.z),null);
  for(let z=THUMB_DOCK.z+7;z>=THUMB_DOCK.z-17;z-=.25){
    assert.ok(groundHeight(THUMB_DOCK.x,z)>0);
    assert.equal(supportHeight(THUMB_DOCK.x,z),groundHeight(THUMB_DOCK.x,z));
  }
});

test('159/160 no revela el bosque, 160/160 revela ambas islas y permite activar una segunda zona y volver',()=>{
  const lotuses=seededLotuses(),content=buildWorldContent({lotuses});
  const first=lotuses.find(l=>l.id==='zone-1-taker-1'), second=lotuses.find(l=>l.id==='zone-2-taker-1');
  const forest=content.find(p=>p.id===FOREST.id),dock=content.find(p=>p.id===THUMB_DOCK.id);
  let p=emptyWorldProgress();
  first.energy=159;
  assert.equal(updateWorldProgress(p,content,lotuses,null).progress,p);
  assert.equal(placeStatus(p,forest),'hidden');
  assert.equal(placeStatus(updateWorldProgress(p,content,lotuses,THUMB_MOORING).progress,dock),'visited');
  first.energy=160;
  p=parseWorldProgress(JSON.parse(JSON.stringify(updateWorldProgress(p,content,lotuses,null).progress)));
  assert.deepEqual(p.revealedZones,[1]);
  for(const item of content.filter(i=>i.zoneId===1))assert.equal(placeStatus(p,item),'revealed');
  assert.match(planCheckpointTravel(p,content,first,first.id,lotuses).reason,/Enciende otro/);
  second.energy=second.capacity;
  p=updateWorldProgress(p,content,lotuses,null).progress;
  assert.deepEqual(p.revealedZones,[1,2]);
  const obstacles=[...lotuses,...islandObstacles(true)];
  assert.equal(planCheckpointTravel(p,content,first,second.id,obstacles,{onFoot:true}).allowed,false);
  const to=planCheckpointTravel(p,content,first,second.id,obstacles);
  assert.ok(to.allowed);
  assert.ok(planCheckpointTravel(p,content,to.landing,first.id,obstacles).allowed);
});

test('ida al Pulgar y regreso al muelle a velocidad base por el oeste, incluso con una flor editada',()=>{
  const doc=globalThis.document,win=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  try{
    const canvas=new EventTarget(),camera=new THREE.PerspectiveCamera();
    const controls=createSailingControls(camera,canvas,{x:0,z:0},()=>{});
    controls.setIslandEnabled(true);controls.setEnabled(true);
    const lotuses=seededLotuses();
    for(const edited of [false,true]){
      if(edited)lotuses.push({...WEST_PASS,visible:true,diameter:28});
      controls.state.position.set(61,0,-166);
      for(const port of [THUMB_MOORING,MOORING]){
        const course=planSeaRoute(controls.state.position,port,lotuses);
        assert.ok(controls.followRoute(course));
        let west=false;
        for(let i=0;controls.state.destination && i<9000;i++){
          controls.update(.05,4.8,true,lotuses);
          assert.equal(controls.state.blocked,false);
          const {x,z}=controls.state.position;
          if(Math.abs(z-ISLAND.z)<1 && x<ISLAND.x-ISLAND.radius-4)west=true;
        }
        assert.ok(west);
        assert.ok(Math.hypot(controls.state.position.x-port.x,controls.state.position.z-port.z)<.2);
      }
    }
    controls.dispose();
  }finally{globalThis.document=doc;globalThis.window=win;}
});

test('una visita temprana no concede la llegada y las dos variantes se conservan por personaje',()=>{
  assert.ok(atForestMooring(THUMB_MOORING));
  const t=readTutorial({checkpoints:['zone-1-taker-1']},{getItem:()=>null});
  assert.equal(moorAtForest(t,{},THUMB_MOORING,true),t);
  for(const ending of ['bell','blossom']){
    const story={chapter:8,ending};
    assert.equal(moorAtForest(t,story,MOORING,true),t);
    assert.equal(moorAtForest(t,story,THUMB_MOORING,false),t);
    const arrived=moorAtForest(t,story,THUMB_MOORING,true);
    const restored=readTutorial({checkpoints:['zone-1-taker-1']},{getItem:()=>JSON.stringify(arrived)});
    assert.equal(restored.arrival,ending);assert.equal(campaignStep(restored,story),'arrival');
    assert.equal(moorAtForest(restored,story,THUMB_MOORING,true),restored);
  }
  const old={chapter:1,kills:2,ending:null};
  assert.deepEqual(readStory({...saveStory(old),chapter:4}),old);
});
