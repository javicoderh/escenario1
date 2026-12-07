import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createBoatState} from '../src/boat-motion.js';
import {createCharacterTravel,CHARACTER_MAX_HEIGHT} from '../src/character-motion.js';
import {createSailingControls} from '../src/sailing-controls.js';

test('resuming a session restores the character and the anchored vessel independently',()=>{
  const state=createBoatState({x:11,z:18}),travel=createCharacterTravel(state);
  travel.toggle();
  state.position.set(58,17,-31);
  state.heading=1.3;
  const saved=JSON.parse(JSON.stringify(travel.saveLocation()));
  const resumed=createBoatState({x:0,z:0}),restored=createCharacterTravel(resumed);
  restored.restoreLocation(saved);
  assert.deepEqual(restored.saveLocation(),saved);
  assert.ok(restored.active && restored.flying);
  assert.ok(restored.toggle().allowed && restored.returning);
  const docked=createBoatState({x:22,z:75});
  docked.position.y=-15;
  restored.restoreLocation(createCharacterTravel(docked).saveLocation());
  assert.equal(restored.active,false);
  assert.ok(resumed.position.equals(docked.position));
});

test('returning flies to the anchored vessel and restores its sailed distance only on arrival',()=>{
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state),start=state.position.clone();state.distance=42;
  assert.equal(travel.toggle().allowed,true);const anchor=travel.vessel.position.clone();
  for(let i=0;i<120;i++)travel.step({x:1,z:0},1/60,5,[]);
  assert.ok(travel.vessel.position.equals(anchor));assert.ok(state.position.distanceTo(start)>6);
  const before=state.position.clone();
  assert.equal(travel.toggle().allowed,true);assert.ok(travel.returning && travel.flying);
  assert.ok(state.position.equals(before));
  for(let i=0;i<600 && travel.active;i++){
    travel.step({x:0,z:0},1/60,5,[]);
    assert.ok(travel.vessel.position.equals(anchor));
  }
  assert.ok(state.position.equals(start));assert.equal(state.distance,42);assert.equal(travel.active,false);
});

test('return takes off from terrain, clears a lotus, pauses and yields to manual movement',()=>{
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state),anchor=state.position.clone();
  travel.toggle();state.position.set(anchor.x+44,0,anchor.z);
  const flower={x:anchor.x+20,z:anchor.z,y:0,diameter:12,visible:true};
  const ground=x=>x>anchor.x+35?3:null;
  const step=(x=0,dt=1/60)=>travel.step({x,z:0},dt,4,[flower],0,ground);
  step();assert.ok(travel.grounded);
  travel.toggle();step();assert.ok(travel.flying && state.position.y>3);
  const paused=state.position.clone();step(0,0);assert.ok(state.position.equals(paused));
  step(1);assert.ok(travel.active && !travel.returning);assert.equal(state.destination,null);
  travel.toggle();let overFlower=false;
  for(let i=0;i<600 && travel.active;i++){
    step();
    if(Math.abs(state.position.x-flower.x)<5){
      assert.ok(state.position.y>=6);overFlower=true;
    }
  }
  assert.ok(overFlower && !travel.active && state.position.equals(anchor));
});

test('return can descend to a submerged vessel underneath a surface lotus',()=>{
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state);
  state.position.y=-15;const anchor=state.position.clone();
  travel.toggle();state.position.set(anchor.x+25,18,anchor.z);
  const lotus={x:anchor.x,z:anchor.z,y:0,diameter:12,visible:true};
  travel.toggle();
  for(let i=0;i<900 && travel.active;i++){
    travel.step({x:0,z:0},1/60,5,[lotus]);
    if(state.position.y>=-1 && state.position.y<6)
      assert.ok(Math.hypot(state.position.x-lotus.x,state.position.z-lotus.z)>=6.55);
  }
  assert.ok(!travel.active && state.position.equals(anchor));
});

test('wing boost returns to a perpetual hover; flight respects limits and pauses at different frame rates',()=>{
  for(const fps of [20,60,144]){
    const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state);travel.toggle();
    assert.equal(travel.jump(),true);
    let peak=0;for(let i=0;i<fps;i++){travel.step({x:0,z:0},1/fps,5,[]);peak=Math.max(peak,state.position.y);}
    assert.ok(peak>1.50 && peak<1.53);assert.equal(state.position.y,0);
    for(let i=0;i<fps*2;i++)travel.step({x:0,z:0},1/fps,5,[],1);
    assert.ok(Math.abs(state.position.y-10)<1e-7);
    const before=state.position.clone();travel.step({x:1,z:1},0,5,[],1);assert.ok(state.position.equals(before));
    for(let i=0;i<fps;i++)travel.step({x:0,z:0},1/fps,5,[]);
    assert.ok(Math.abs(state.position.y-10)<1e-7);
    for(let i=0;i<fps*15;i++)travel.step({x:0,z:0},1/fps,5,[],1);
    assert.equal(state.position.y,CHARACTER_MAX_HEIGHT);
    for(let i=0;i<fps*15;i++)travel.step({x:0,z:0},1/fps,5,[],-1);
    assert.equal(state.position.y,0);assert.equal(travel.flying,true,'descending never changes into a walking state');
  }
});

test('ground jumps stay steerable, clear 1.8 m and land on the current slope',()=>{
  for(const fps of [20,60,144]){
    const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state);
    travel.toggle();state.position.set(0,0,0);
    const slope=x=>3-.12*x,dt=1/fps;
    const move=(x,z,seconds=dt)=>travel.step({x,z},seconds,4.6,[],0,slope);
    move(0,0);assert.ok(travel.grounded);assert.ok(travel.jump());
    const takeoff=state.position.y;
    let peak=takeoff;
    for(let i=0;i<fps*1.3;i++){
      move(i<fps*.4?0:1,i<fps*.4?-1:0);
      peak=Math.max(peak,state.position.y);
      if(i===2){
        assert.equal(travel.jump(),false);
        const p=state.position.clone(),v=travel.verticalSpeed;
        move(0,0,0);assert.ok(p.equals(state.position));assert.equal(travel.verticalSpeed,v);
      }
    }
    assert.ok(peak-takeoff>1.84 && peak-takeoff<1.88);
    assert.ok(state.position.z<-1 && state.position.x>3);
    assert.ok(travel.grounded);assert.equal(state.position.y,slope(state.position.x));
  }
});

test('character orb teleports independently while the anchored vessel and altitude are preserved',()=>{
  const prevDoc=globalThis.document,prevWindow=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  const canvas=new EventTarget();canvas.focus=()=>{document.activeElement=canvas;};canvas.style={};
  const controls=createSailingControls(new THREE.PerspectiveCamera(),canvas,{x:0,z:0},()=>{});
  try {
    controls.setEnabled(true);controls.update(1/60,5,true);controls.toggleCharacter();
    const anchor=controls.character.vessel.position.clone();
    controls.setVertical(1);for(let i=0;i<120;i++)controls.update(1/60,5,true);controls.setVertical(0);
    const y=controls.state.position.y;
    Object.assign(controls.orb.state,{active:true,aiming:false});controls.orb.state.position.copy(controls.state.position).add(new THREE.Vector3(40,0,0));
    const target=controls.orb.state.position.clone();assert.equal(controls.teleportToOrb(),true);
    assert.ok(controls.state.position.equals(target));assert.equal(controls.state.position.y,y);assert.ok(controls.character.vessel.position.equals(anchor));
    controls.setVertical(1);controls.update(1/60,5,false);const paused=controls.state.position.clone();
    controls.update(1,5,false);assert.ok(controls.state.position.equals(paused));
    controls.update(1/60,5,true);assert.equal(controls.state.position.y,paused.y,'pause releases held ascent');
    controls.setVertical(1);window.dispatchEvent(new Event('blur'));controls.update(1/60,5,true);assert.equal(controls.state.position.y,paused.y,'blur releases held ascent');
  }finally{controls.dispose();globalThis.document=prevDoc;globalThis.window=prevWindow;}
});

test('character can arrive at an underwater passage and fly back without snapping to sea level',()=>{
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state);travel.toggle();
  const anchor=travel.vessel.position.clone();state.position.y=-15;travel.arrive(-15);
  travel.step({x:0,z:0},1/60,5,[]);assert.equal(state.position.y,-15);
  travel.step({x:0,z:0},1,5,[],1);assert.equal(state.position.y,-10);
  assert.ok(travel.vessel.position.equals(anchor));
});
