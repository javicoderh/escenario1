import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {ALBA,ALBA_ENDINGS} from '../src/alba.js';
import {characterStorage,CHARACTER_CLASSES} from '../src/character-profiles.js';
import {readCombat,grantCombatXp,grantHuntXp} from '../src/combat.js';
import {miradorOpen,resolveChapter,VESTIGES} from '../src/island-story.js';
import {ALBA_START,DOCK,MOORING,groundHeight} from '../src/island.js';
import {createSailingControls} from '../src/sailing-controls.js';
import {chargedBoatSpeed} from '../src/boat-motion.js';
import {createEnergyState,boatStats,stepEnergy} from '../src/lotus-energy.js';
import {buildOrbPath,launchOrb} from '../src/illusory-orb.js';
import {planSeaRoute} from '../src/sea-route.js';
import {seededLotuses} from '../src/world-zones.js';
import {buildWorldContent} from '../src/world-content.js';
import {readWorldProgress,saveWorldProgress,updateWorldProgress,placeStatus} from '../src/world-progress.js';
import {THUMB_DOCK,THUMB_MOORING} from '../src/forest.js';
import {readTutorial,TUTORIAL_KEY,campaignStep,receiveBoat,advanceTutorial,
  setHintClosed,tutorialTarget,FIRST_LOTUS,moorAtForest,beginForestStory} from '../src/tutorial.js';

function setup(ctx,classId,onOrbChange){
  const doc=globalThis.document,win=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  const canvas=new EventTarget();
  canvas.focus=()=>{document.activeElement=canvas;};
  const controls=createSailingControls(new PerspectiveCamera(),canvas,{x:0,z:0},()=>{},onOrbChange,undefined,undefined,canvas,classId);
  ctx.after(()=>{controls.dispose();globalThis.document=doc;globalThis.window=win;});
  controls.setIslandEnabled(true);
  controls.setBoatUnlocked(false);
  controls.startInAlba();
  controls.setEnabled(true);
  controls.update(1/60);
  return controls;
}

function play(ctx,classId,ending){
  const db=new Map(),storage=characterStorage(classId,{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)});
  const controls=setup(ctx,classId,(_,event)=>{
    if(event==='teleport')tutorial=advanceTutorial(tutorial,{teleported:true});
  });
  const {state,character}=controls;
  let progress=readWorldProgress(storage),tutorial=readTutorial(progress,storage);
  let hero=readCombat(storage,classId);
  const step=()=>campaignStep(tutorial,hero.story,character.active);
  function reloadJournal(){
    storage.setItem(TUTORIAL_KEY,JSON.stringify(tutorial));
    tutorial=readTutorial(progress,storage);
  }
  function resumeHint(id){
    assert.equal(step(),id);
    const original=tutorial;
    tutorial=setHintClosed(tutorial,id,true);
    reloadJournal();
    assert.ok(tutorial.closed.includes(id));
    assert.equal(step(),id);
    tutorial=setHintClosed(tutorial,id,false);
    reloadJournal();
    assert.deepEqual(tutorial,original);
  }
  assert.ok(character.onLand&&character.grounded);
  assert.equal(state.position.z,ALBA_START.z);
  assert.equal(controls.toggleCharacter().allowed,false);
  assert.equal(tutorial.boatUnlocked,false);
  reloadJournal();

  // Simular los eventos de baja y los desplazamientos terrestres hasta los recuerdos.
  for(const [index,stage] of ALBA.entries()){
    assert.equal(step(),'alba-'+stage.id);
    assert.equal(miradorOpen(hero.story),index===ALBA.length-1);
    if(index===ALBA.length-1){
      assert.equal(hero.level,9);
      assert.equal(hero.xp,6780);
    }
    for(let i=0;i<stage.quota;i++){
      grantHuntXp(hero,{species:stage.id,xp:stage.xp},0,storage);
      if(!index&&!i)resumeHint('alba-'+stage.id);
    }
    hero=readCombat(storage,classId);
    assert.equal(hero.story.kills,stage.quota);
    const site=VESTIGES[index];
    if(index===ALBA.length-1)resumeHint('alba-'+stage.id);
    const reward=resolveChapter(hero.story,site,true,true,ending);
    assert.ok(reward>0);
    grantCombatXp(hero,reward,storage);
    hero=readCombat(storage,classId);
    assert.equal(resolveChapter(hero.story,site,true,true,ending),0);
  }
  assert.equal(hero.story.ending,ending);
  assert.equal(step(),'AL4');
  assert.equal(receiveBoat(tutorial,hero.story,state.position,true),tutorial);
  const {x,z}=DOCK;
  character.restoreLocation({...character.saveLocation(),player:{position:[x,groundHeight(x,z),z],heading:0}});
  tutorial=receiveBoat(tutorial,hero.story,state.position,character.grounded);
  reloadJournal();
  assert.ok(tutorial.boatUnlocked);
  controls.boardAtDock(new Vector3(MOORING.x,0,MOORING.z));
  assert.equal(character.active,false);
  assert.equal(step(),'V1');

  const lotuses=seededLotuses(),content=buildWorldContent({lotuses});
  const great=lotuses.find(l=>l.id===FIRST_LOTUS),energy=createEnergyState();
  const orb=controls.orb.state;
  const charge=()=>energy.energy/boatStats(energy).capacity;
  function tick(){
    controls.update(.05,chargedBoatSpeed(4.8,charge()),true,lotuses);
    stepEnergy(energy,lotuses,state.position,.05,state.velocity.lengthSq()>.001);
    tutorial=advanceTutorial(tutorial,{sailed:state.distance,received:energy.received>0,
      greatEnergy:great.energy,greatCapacity:great.capacity,orb});
  }
  function sail(waitSeconds=0){
    const target=tutorialTarget(step(),lotuses,{...state.position,charge:charge()});
    assert.ok(target,'destino en '+step());
    const route=planSeaRoute(state.position,target,lotuses);
    assert.ok(controls.followRoute(route),'ruta a '+step());
    for(let i=0;i<5000&&state.destination;i++)tick();
    assert.ok(Math.hypot(target.x-state.position.x,target.z-state.position.z)<.2,'llegada a '+JSON.stringify(target));
    for(let i=0;i<waitSeconds*20;i++)tick();
  }
  sail(14);
  assert.equal(step(),'V3');
  sail(12);
  assert.ok(great.energy>0&&great.energy<great.capacity);
  assert.equal(step(),'V4');
  controls.selectOrb();
  const source=tutorialTarget(step(),lotuses,state.position);
  assert.ok(launchOrb(orb,buildOrbPath(state.position,source)));
  for(let i=0;i<150&&!orb.signal;i++)tick();
  resumeHint('V5');
  assert.ok(controls.teleportToOrb());
  assert.equal(step(),'V6');
  controls.update(.05,4.8,true,lotuses,2);
  assert.equal(orb.jaunt,null);
  for(let i=0;i<5&&step()==='V6';i++)sail(24);
  assert.equal(great.energy,160);
  assert.equal(step(),'V7');
  progress=updateWorldProgress(progress,content,lotuses,state.position).progress;
  assert.deepEqual(progress.checkpoints,[FIRST_LOTUS]);
  saveWorldProgress(progress,storage);
  progress=readWorldProgress(storage);
  reloadJournal();
  sail();
  const lit=progress.checkpoints.includes(FIRST_LOTUS);
  tutorial=moorAtForest(tutorial,hero.story,state.position,lit);
  reloadJournal();
  assert.equal(step(),'arrival');
  assert.equal(tutorial.arrival,ending);
  tutorial=beginForestStory(tutorial,hero.story,state.position,lit);
  reloadJournal();
  assert.equal(step(),'Q1');
  assert.equal(beginForestStory(tutorial,hero.story,state.position,lit),tutorial);
  // Sin caza extra, el nivel 9 permite entrar al Mirador y cobrar la campana.
  assert.equal(readCombat(storage,classId).xp,8441);
}

for(const classId of Object.keys(CHARACTER_CLASSES))for(const ending of Object.keys(ALBA_ENDINGS)){
  test(classId+' · del Alba a Q1 con final '+ending,ctx=>play(ctx,classId,ending));
}

test('la exploración anticipada se conserva al recargar y no adelanta Q1',()=>{
  const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
  const lotuses=seededLotuses(),content=buildWorldContent({lotuses});
  const dock=content.find(p=>p.id===THUMB_DOCK.id),story={chapter:8,ending:'bell'};
  storage.setItem(TUTORIAL_KEY,JSON.stringify({version:1,step:4}));
  let progress=updateWorldProgress(readWorldProgress(storage),content,lotuses,THUMB_MOORING).progress;
  saveWorldProgress(progress,storage);
  progress=readWorldProgress(storage);
  assert.equal(placeStatus(progress,dock),'visited');
  const early=readTutorial(progress,storage);
  assert.equal(moorAtForest(early,story,THUMB_MOORING,false),early);
  assert.equal(beginForestStory(early,story,THUMB_MOORING,false),early);
  lotuses.find(l=>l.id===FIRST_LOTUS).energy=160;
  progress=updateWorldProgress(progress,content,lotuses,null).progress;
  assert.equal(placeStatus(progress,dock),'visited');
  const restored=readTutorial(progress,storage);
  assert.equal(campaignStep(restored,{chapter:3},false),'return-alba');
  assert.equal(campaignStep(restored,story,false),'V7');
  const arrived=moorAtForest(restored,story,THUMB_MOORING,true);
  assert.ok(beginForestStory(arrived,story,THUMB_MOORING,true).q1Started);
});
