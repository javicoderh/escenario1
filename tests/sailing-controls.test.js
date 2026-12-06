import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSailingControls } from '../src/sailing-controls.js';
import { RUN_SPEED, SPRINT_SPEED } from '../src/character-motion.js';

test('manual flight lean and target-relative roll use current keyboard or helm input',()=>{
  const previousDocument=globalThis.document,previousWindow=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  const canvas=new EventTarget();document.activeElement=canvas;
  let target=null;
  const controls=createSailingControls(new THREE.PerspectiveCamera(),canvas,{x:0,z:0},()=>{},undefined,undefined,()=>target);
  const key=(code,down)=>document.dispatchEvent(Object.assign(new Event(down?'keydown':'keyup'),{code}));
  const advance=n=>{for(let i=0;i<n;i++)controls.update(1/60,5,true);};
  try{
    controls.setEnabled(true);controls.toggleCharacter();
    key('ShiftRight',true);assert.equal(controls.fastFlight,false);
    key('KeyD',true);assert.equal(controls.fastFlight,true);
    key('Space',true);assert.equal(controls.character.roll,null);
    key('KeyD',false);assert.equal(controls.fastFlight,false);advance(70);
    target=controls.state.position.clone();target.x+=15;
    const start=controls.state.position.clone();
    key('KeyS',true);key('KeyD',true);key('Space',true);
    const roll=controls.character.roll;assert.ok(roll && roll.direction.x<-.70 && roll.direction.z>.70);
    assert.equal(controls.jump(),false);
    key('KeyS',false);key('KeyD',false);advance(20);
    assert.ok(roll.progress>0 && roll.progress<1);
    assert.ok(controls.state.position.x<start.x && controls.state.position.z>start.z);
    const progress=roll.progress;controls.update(.5,5,false);assert.equal(roll.progress,progress);
    advance(60);assert.equal(controls.character.roll,null);
    controls.setIslandEnabled(true);controls.state.position.set(170,0,-410);advance(1);
    assert.ok(controls.character.grounded);
    target=controls.state.position.clone();target.z-=15;
    controls.setHelm(-.8,0);assert.ok(controls.jump());
    assert.ok(controls.character.roll.direction.x<-.99);advance(80);
    assert.ok(controls.character.grounded && !controls.character.roll);
    controls.setHelm(0,0);assert.ok(controls.jump());assert.equal(controls.character.roll,null);
  }finally{controls.dispose();globalThis.document=previousDocument;globalThis.window=previousWindow;}
});

test('holding backward input keeps a straight course instead of chasing camera yaw', () => {
  const previousDocument = globalThis.document, previousWindow = globalThis.window;
  globalThis.document = new EventTarget(); globalThis.window = new EventTarget();
  const canvas = new EventTarget(); globalThis.document.activeElement = canvas;
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 24000);
  const controls = createSailingControls(camera, canvas, { x: 0, z: 0 }, () => {});
  try {
    controls.setEnabled(true); controls.focus();
    const start = controls.state.position.clone();
    const direction = camera.getWorldDirection(new THREE.Vector3()); direction.y = 0; direction.normalize().negate();
    document.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { code: 'KeyS' }));
    for (let i = 0; i < 300; i++) controls.update(1 / 60, 4, true);
    const movement = controls.state.position.clone().sub(start);
    assert.ok(movement.length() > 18, 'boat travels away from the source');
    assert.ok(movement.normalize().dot(direction) > .9999, 'camera following does not rotate the movement basis');
  } finally {
    controls.dispose();
    if (previousDocument === undefined) delete globalThis.document; else globalThis.document = previousDocument;
    if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
  }
});

test('ground controls retreat and circle a selected enemy with keyboard or analogue helm', () => {
  const previousDocument=globalThis.document,previousWindow=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  const canvas=new EventTarget();document.activeElement=canvas;
  const controls=createSailingControls(new THREE.PerspectiveCamera(),canvas,{x:0,z:0},()=>{});
  const key=(code,down)=>document.dispatchEvent(Object.assign(new Event(down?'keydown':'keyup'),{code}));
  const dt=1/60, target=new THREE.Vector3(182,3,-410);
  const advance=frames=>{for(let i=0;i<frames;i++)controls.update(dt,5,true,[],dt,target);};
  try {
    controls.setEnabled(true);controls.setIslandEnabled(true);controls.toggleCharacter();
    const {state}=controls;
    state.position.set(170,0,-410);advance(1);
    key('KeyS',true);advance(30);
    assert.ok(state.position.x<168 && Math.abs(state.position.z+410)<.001);
    assert.ok(Math.abs(state.velocity.length()-RUN_SPEED)<.01);
    assert.ok(Math.sin(state.heading)<-.99,'facing the target to the east while retreating west');
    key('KeyS',false);key('KeyW',true);key('ShiftLeft',true);advance(9);
    assert.ok(state.velocity.x>SPRINT_SPEED*.85,'quick reversal into a sprint');
    key('KeyD',true);advance(25);
    assert.ok(Math.abs(state.velocity.length()-SPRINT_SPEED)<.02,'diagonals respect sprint speed');
    key('KeyW',false);key('KeyD',false);key('ShiftLeft',false);advance(30);
    const start=state.position.clone();
    controls.setHelm(.5,0);advance(90);
    assert.ok(state.position.z-start.z>2.8);
    assert.ok(Math.abs(start.distanceTo(target)-state.position.distanceTo(target))<.25);
    assert.ok(Math.abs(state.velocity.length()-RUN_SPEED*.5)<.01,'partial stick gives a walking pace');
    const toward=target.clone().sub(state.position);toward.y=0;toward.normalize();
    assert.ok(toward.dot(new THREE.Vector3(-Math.sin(state.heading),0,-Math.cos(state.heading)))>.99);
  } finally {
    controls.dispose();globalThis.document=previousDocument;globalThis.window=previousWindow;
  }
});
