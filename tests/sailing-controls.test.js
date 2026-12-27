import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSailingControls } from '../src/sailing-controls.js';
import { RUN_SPEED, SPRINT_SPEED } from '../src/character-motion.js';
import {ALBA_START,MOORING,groundHeight} from '../src/island.js';
import {createRubySlimes,readHunt} from '../src/ruby-hunt.js';

test('las cuatro clases despiertan a salvo y sin acceso al velero ni al orbe',()=>{
  const doc=globalThis.document,win=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  try{
    for(const id of ['archer','necromancer','dragon','shaman']){
      const camera=new THREE.PerspectiveCamera(), canvas=new EventTarget();
      canvas.focus=()=>{};
      const controls=createSailingControls(camera,canvas,{x:0,z:0},()=>{},undefined,undefined,undefined,canvas,id);
      controls.setIslandEnabled(true);controls.setBoatUnlocked(false);
      controls.startInAlba();controls.setEnabled(true);controls.update(1/60);
      const {x,y,z}=controls.state.position;
      assert.deepEqual({x,z},ALBA_START);
      assert.ok(controls.character.grounded && controls.character.active);
      assert.ok(Math.abs(y-groundHeight(x,z))<.05);
      assert.ok(camera.position.z>z && Math.abs(camera.position.x-x)<.1);
      for(const enemy of createRubySlimes(readHunt(null,0)))assert.ok(Math.hypot(enemy.x-x,enemy.z-z)>6);
      controls.selectOrb();assert.equal(controls.orb.state.aiming,false);
      assert.equal(controls.toggleCharacter().allowed,false);
      controls.returnToLotus({x:0,z:0});assert.ok(controls.character.grounded);
      controls.boardAtDock(new THREE.Vector3(MOORING.x,0,MOORING.z));controls.update(1/60);
      assert.equal(controls.character.active,false);
      controls.selectOrb();assert.equal(controls.orb.state.aiming,true);
      controls.dispose();
    }
  }finally{globalThis.document=doc;globalThis.window=win;}
});

test('wheel and touch zoom frame the head up close and restore boat limits on return',()=>{
  const previousDocument=globalThis.document,previousWindow=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  const canvas=new EventTarget(), camera=new THREE.PerspectiveCamera(55,1,.1,24000);
  const controls=createSailingControls(camera,canvas,{x:0,z:0},()=>{});
  const target=()=>new THREE.Vector3().fromArray(controls.getCameraState().target);
  const distance=()=>target().distanceTo(camera.position);
  const head=new THREE.Vector3(), offset=new THREE.Vector3(.01,2.8,-.17);
  function advance(frames){
    for(let i=0;i<frames;i++){
      controls.update(1/60);
      if(controls.character.active) controls.setHeadPosition(head.copy(controls.state.position).add(offset),1/60);
    }
  }
  try{
    controls.setEnabled(true);controls.focus();
    controls.zoom(.01);advance(180);
    assert.ok(Math.abs(distance()-7)<1e-5);
    controls.toggleCharacter();
    for(let i=0;i<20;i++) canvas.dispatchEvent(Object.assign(new Event('wheel'),{deltaY:-150,deltaMode:0}));
    advance(180);
    assert.ok(Math.abs(distance()-.85)<1e-5 && target().distanceTo(head)<1e-5);
    controls.setHelm(0,1);controls.setRunning(true);
    advance(60);
    assert.ok(Math.abs(distance()-.85)<1e-5 && target().distanceTo(head)<1e-5);
    controls.setHelm(0,0);
    controls.zoom(100);advance(180);
    assert.ok(Math.abs(distance()-32)<1e-5);
    assert.ok(Math.abs(target().y-controls.state.position.y-.95)<1e-5);
    controls.zoom(.001);advance(180);
    assert.ok(Math.abs(distance()-.85)<1e-5);
    controls.returnToLotus({x:0,z:0});advance(180);
    assert.ok(Math.abs(distance()-7)<1e-5);
  }finally{controls.dispose();globalThis.document=previousDocument;globalThis.window=previousWindow;}
});

test('the HUD shares movement keys and seated meditation allows sailing and camera drag',()=>{
  const previousDocument=globalThis.document,previousWindow=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  const canvas=new EventTarget(), scope=new EventTarget(), button={};
  scope.contains=node=>node===canvas || node===button;
  canvas.focus=()=>{document.activeElement=canvas;};
  canvas.setPointerCapture=()=>{};
  const camera=new THREE.PerspectiveCamera();
  const controls=createSailingControls(camera,canvas,{x:0,z:0},()=>{},undefined,undefined,undefined,scope);
  const dispatch=(element,type,data)=>element.dispatchEvent(Object.assign(new Event(type),data));
  const advance=()=>controls.update(1/60,5,true,[],1/60,null,true);
  try{
    controls.setEnabled(true);
    advance();
    document.activeElement=button;
    const start=controls.state.position.clone();
    dispatch(document,'keydown',{code:'KeyW'});
    for(let i=0;i<60;i++)advance();
    assert.ok(controls.state.position.distanceTo(start)>1);
    controls.stop();
    const before=camera.position.clone().sub(controls.state.position);
    dispatch(canvas,'pointerdown',{button:0,pointerId:1,clientX:0,clientY:0});
    dispatch(canvas,'pointermove',{pointerId:1,clientX:100,clientY:0});
    for(let i=0;i<30;i++)advance();
    assert.ok(camera.position.clone().sub(controls.state.position).distanceTo(before)>1);
  }finally{controls.dispose();globalThis.document=previousDocument;globalThis.window=previousWindow;}
});

test('clicking HUD text keeps gameplay keys routed when the browser focuses the body',()=>{
  const previousDocument=globalThis.document,previousWindow=globalThis.window;
  globalThis.document=new EventTarget();globalThis.window=new EventTarget();
  document.body={};
  const canvas=new EventTarget(), scope=new EventTarget(), hudText={};
  scope.contains=node=>node===canvas || node===hudText;
  const controls=createSailingControls(new THREE.PerspectiveCamera(),canvas,{x:0,z:0},()=>{},undefined,undefined,undefined,scope);
  function click(target) {
    const event=new Event('pointerdown');
    Object.defineProperty(event,'target',{value:target});
    document.dispatchEvent(event);
    document.activeElement=document.body;
  }
  function key(code) {
    document.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code}));
  }
  try{
    controls.setEnabled(true);
    click(hudText);
    key('KeyT');
    assert.ok(controls.orb.state.aiming);
    key('KeyH');
    key('KeyW');
    const start=controls.state.position.clone();
    for(let i=0;i<30;i++)controls.update(1/60);
    assert.ok(controls.state.position.distanceTo(start)>1);
    click(document.body);
    key('KeyT');
    assert.equal(controls.orb.state.aiming,false);
  }finally{controls.dispose();globalThis.document=previousDocument;globalThis.window=previousWindow;}
});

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
    key('KeyW',true);advance(120);
    const normalSpeed=controls.state.velocity.length();
    key('ShiftLeft',true);advance(120);
    assert.ok(Math.abs(controls.state.velocity.length()/normalSpeed-3)<.001);
    key('ShiftLeft',false);advance(120);
    assert.ok(Math.abs(controls.state.velocity.length()/normalSpeed-1)<.001);
    key('KeyW',false);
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
