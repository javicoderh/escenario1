import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {createSailingControls} from '../src/sailing-controls.js';
import {createBoatState} from '../src/boat-motion.js';
import {createCharacterTravel} from '../src/character-motion.js';
import {groundHeight} from '../src/island.js';
import {SAKURA} from '../src/sakura-lobo.js';
import {SAKURA_SPOT} from '../src/sakura-route.js';
import {createSpiritFocus} from '../src/spirit-focus.js';

const seat=SAKURA_SPOT.position;
test('W, S y F siguen disponibles bajo el bloqueo de movimiento de Mind Focus',()=>{
  const prior=[globalThis.document,globalThis.window];
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  const canvas=new EventTarget();
  canvas.focus=()=>{document.activeElement=canvas;};
  const controls=createSailingControls(new PerspectiveCamera(),canvas,{x:0,z:0},()=>{});
  const {character}=controls;
  const key=(code,down)=>document.dispatchEvent(Object.assign(new Event(down?'keydown':'keyup'),{code}));
  const tick=()=>controls.update(1/30,5,true,[],1/30,null,!!character.sakura);
  try{
    controls.setEnabled(true);controls.setIslandEnabled(true);canvas.focus();
    character.restoreLocation(setup('archer',SAKURA.x+13,SAKURA.z+9).travel.saveLocation());
    assert.ok(controls.visitSakura(seat));
    key('KeyW',true);
    for(let i=0;i<600&&!character.spot;i++)tick();
    assert.equal(character.spot,SAKURA_SPOT);
    key('KeyW',false);key('KeyS',true);tick();
    assert.equal(character.sakura.mode,'climb');
    key('KeyS',false);key('KeyW',true);tick();tick();
    assert.equal(character.spot,SAKURA_SPOT);
    key('KeyW',false);key('KeyF',true);tick();key('KeyF',false);
    for(let i=0;i<200&&character.sakura;i++)tick();
    assert.ok(character.flying&&!character.sakura);
  }finally{
    controls.dispose();[globalThis.document,globalThis.window]=prior;
  }
});

function setup(id,x,z,y){
  const state=createBoatState({x:0,z:0});
  const travel=createCharacterTravel(state,id);
  travel.restoreLocation({
    player:{position:[x,y??groundHeight(x,z),z],heading:0},
    vessel:{position:[170,0,-307],heading:0},grounded:y==null,flying:y!=null,
  });
  return {state,travel};
}
function advance(travel,until,axis=0){
  for(let i=0;i<1800&&!until();i++)travel.stepSakura(1/60,axis);
  assert.ok(until());
}

test('un clic a pie inicia cinco pasos sin teclado y deja el agarre listo para W y S',()=>{
  for(const [id,x,z] of [['shaman',-14,-11],['archer',-14,11],['necromancer',12,-10],['dragon',12,10]]){
    const {state,travel}=setup(id,SAKURA.x+x,SAKURA.z+z);
    assert.ok(travel.visitSakura(seat));
    advance(travel,()=>travel.sakura.automatic);
    const foot=state.position.clone();
    advance(travel,()=>!travel.sakura.automatic);
    assert.equal(travel.sakura.mode,'climb');
    assert.equal(travel.sakura.steps,5);
    assert.equal(travel.sakura.climbWeight,1);
    assert.equal(travel.spot,null);
    const hold=state.position.clone(),progress=travel.sakura.progress;
    assert.ok(hold.y>foot.y);
    for(let i=0;i<100;i++)travel.stepSakura(1/60,0);
    assert.ok(state.position.equals(hold));
    travel.stepSakura(.05,-1);
    assert.ok(travel.sakura.progress<progress);
    travel.stepSakura(.05,1);travel.stepSakura(.05,1);
    assert.ok(travel.sakura.progress>progress);
  }
});

test('cada pata lleva al mismo asiento, permite pausar y bajar por el mismo camino',()=>{
  const entrances=new Set();
  for(const [id,x,z] of [['shaman',-14,-11],['archer',-14,11],['necromancer',12,-10],['dragon',12,10]]){
    const {state,travel}=setup(id,SAKURA.x+x,SAKURA.z+z);
    assert.ok(travel.visitSakura(new Vector3(SAKURA.x+x,SAKURA.top,SAKURA.z+z)));
    advance(travel,()=>travel.sakura.mode==='climb');
    const foot=state.position.clone();
    for(let i=0;i<120;i++)travel.stepSakura(1/60,1);
    const hold=state.position.clone();
    assert.ok(hold.y>foot.y);
    travel.stepSakura(.05,0);
    assert.ok(state.position.distanceTo(hold)<.001);
    assert.equal(travel.spot,null);
    travel.stepSakura(.05,-1);
    assert.ok(state.position.y<hold.y);
    advance(travel,()=>travel.spot===SAKURA_SPOT,1);
    assert.ok(travel.grounded&&!travel.flying&&state.position.equals(seat));
    assert.equal(travel.jump(),false);
    const saved=travel.saveLocation();
    entrances.add(saved.sakura.index);
    travel.restoreLocation(JSON.parse(JSON.stringify(saved)));
    assert.equal(travel.spot,SAKURA_SPOT);
    advance(travel,()=>!travel.sakura,-1);
    assert.ok(travel.grounded&&state.position.distanceTo(foot)<.01);
    assert.equal(travel.spot,null);
  }
  assert.equal(entrances.size,4);
});

test('en vuelo el sakura admite aproximaciones desde arriba y abajo y devuelve el control al despegar',()=>{
  for(const id of ['shaman','archer','necromancer','dragon'])for(const h of [seat.y-8,seat.y+19]){
    const {state,travel}=setup(id,SAKURA.x+16,SAKURA.z+17,h);
    assert.ok(travel.visitSakura(seat));
    assert.equal(travel.sakura.mode,'landing');
    advance(travel,()=>!!travel.spot);
    assert.ok(state.position.equals(seat)&&travel.grounded);
    travel.stepSakura(.02,0,true);
    assert.equal(travel.spot,null);
    advance(travel,()=>!travel.sakura);
    assert.ok(travel.flying&&!travel.grounded&&state.position.y>SAKURA.top);
  }
});

test('la bonificación se limita por lugar, distingue una semi de +2 y se reinicia al fallar',()=>{
  for(const [spot,expected,semi] of [[null,[2,3,4,4,4],1],[SAKURA_SPOT,[4,5,6,7,7],2]]){
    const f=createSpiritFocus();f.reset(spot);
    for(const [i,points] of expected.entries()){
      f.update(i===0?.625:1.25,0,true);
      assert.equal(f.attempt(),points);
      assert.equal(f.result,'perfect');
    }
    f.update(1.18,0,true);
    assert.equal(f.attempt(),semi);
    assert.equal(f.result,'near');
    assert.equal(f.streak,0);
    f.update(1.32,0,true);
    assert.equal(f.attempt(),expected[0]);
    assert.equal(f.attempt(),0);
    assert.equal(f.nextPerfect,expected[0]);
    assert.equal(f.cooldown,10);
    f.reset(spot);
    assert.equal(f.cooldown,10);
    f.update(10,0,false);f.update(.625,0,true);
    assert.equal(f.attempt(),expected[0]);
  }
});
