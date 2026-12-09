import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCharacter,CHARACTER_HOVER_CLEARANCE} from '../src/character.js';
import {disposeMeshes} from '../src/world-guides.js';

test('both elbows stay outside their shoulders with the forearms bent ahead or inward',()=>{
  const elf=createCharacter(),skeleton=elf.group.children[0].skeleton;
  const chest=skeleton.getBoneByName('Chest');
  const point=name=>chest.worldToLocal(skeleton.getBoneByName(name).getWorldPosition(new THREE.Vector3()));
  let frame=0;
  try{
    for(const pose of [{seated:true},{grounded:true,speed:5},{speed:5,fastFlight:true},
      {grounded:true,attacking:true,tension:0},{grounded:true,attacking:true,tension:1}]){
      for(let i=0;i<90;i++){
        elf.update(++frame/60,pose);
        if(i<45)continue;
        for(const [side,sign] of [['R',1],['L',-1]]){
          const shoulder=point('UpperArm'+side),elbow=point('Forearm'+side),hand=point('Hand'+side);
          assert.ok(sign*(elbow.x-shoulder.x)>.02);
          assert.ok(sign*(elbow.x-hand.x)>.04 || elbow.z-hand.z>.06);
        }
      }
    }
  }finally{elf.dispose();disposeMeshes(elf.group);}
});

test('the elf skin binds its silhouette, equipment and braid to a single valid skeleton',()=>{
  const elf=createCharacter();
  try {
    const skin=elf.group.children[0],bones=skin.skeleton.bones;
    assert.ok(skin.isSkinnedMesh);
    const {skinWeight,skinIndex,position,uv}=skin.geometry.attributes;
    assert.equal(uv.count,position.count);
    const influences=new Set();
    for(let i=0;i<position.count;i++){
      const a=skinWeight.getX(i),b=skinWeight.getY(i);
      assert.ok(a>=0 && b>=0 && Math.abs(a+b-1)<1e-6);
      if(a)influences.add(bones[skinIndex.getX(i)].name);
      if(b)influences.add(bones[skinIndex.getY(i)].name);
    }
    for(const name of ['Head','ShinL','ShinR','FootL','FootR','HandL','HandR','Quiver',
      'SkirtL','SkirtR','BraidEnd','WingWristL','WingWristR','WingFingersL','WingFingersR']){
      assert.ok(influences.has(name),name);
    }
    elf.group.position.set(17,4,32);
    elf.update(0,{seated:true});
    const anchor=elf.getLinkPosition(new THREE.Vector3());
    assert.ok(anchor.distanceTo(elf.group.position)<2 && anchor.y>4);
  } finally {elf.dispose();disposeMeshes(elf.group);}
});

test('the bow rests behind the chest and follows the left hand in attack stance',()=>{
  const elf=createCharacter();
  try {
    const {skeleton}=elf.group.children[0];
    const bow=skeleton.getBoneByName('Bow');
    const hand=skeleton.getBoneByName('HandL');
    elf.update(0,{grounded:true});
    const stowed=bow.position.clone();
    assert.ok(stowed.z>0);
    for(let frame=1;frame<=30;frame++)elf.update(frame/60,{grounded:true,attacking:true});
    assert.ok(bow.getWorldPosition(new THREE.Vector3()).distanceTo(hand.getWorldPosition(new THREE.Vector3()))<1e-6);
    for(let frame=31;frame<=60;frame++)elf.update(frame/60,{seated:true,attacking:true});
    assert.ok(bow.position.distanceTo(stowed)<1e-6);
  } finally {elf.dispose();disposeMeshes(elf.group);}
});

test('the drawing hand stays on the string from nocking through full draw',()=>{
  const elf=createCharacter();
  try {
    const skeleton=elf.group.children[0].skeleton;
    const nock=skeleton.getBoneByName('BowNock'),hand=skeleton.getBoneByName('HandR');
    const p=new THREE.Vector3(),q=new THREE.Vector3();
    const rest=nock.position.x;
    for(let i=0;i<=60;i++){
      elf.update(i/60,{grounded:true,attacking:true,shooting:true,tension:i/60});
      assert.ok(elf.getNockPosition(p).distanceTo(hand.getWorldPosition(q))<.025);
    }
    assert.ok(nock.position.x<rest-.2);
    elf.update(61/60,{grounded:true,attacking:true,recoil:1});
    assert.equal(nock.position.x,rest);
  } finally {elf.dispose();disposeMeshes(elf.group);}
});

test('aimed footwork reverses the stride and steps sideways while retaining the bow grip',()=>{
  function sample(x,z){
    const elf=createCharacter(),points=[];
    const skeleton=elf.group.children[0].skeleton,foot=skeleton.getBoneByName('FootL');
    const nock=new THREE.Vector3(),hand=new THREE.Vector3(),velocity=new THREE.Vector3(x,0,z);
    try{
      for(let i=0;i<70;i++){
        elf.update(i/60,{grounded:true,attacking:true,tension:.8,velocity,speed:velocity.length()});
        if(i<30)continue;
        points.push(foot.getWorldPosition(new THREE.Vector3()));
        assert.ok(elf.getNockPosition(nock).distanceTo(skeleton.getBoneByName('HandR').getWorldPosition(hand))<.025);
      }
      return points;
    }finally{elf.dispose();disposeMeshes(elf.group);}
  }
  const forward=sample(0,-4.6),backward=sample(0,4.6),side=sample(4.6,0);
  const extent=(points,axis)=>Math.max(...points.map(p=>p[axis]))-Math.min(...points.map(p=>p[axis]));
  assert.ok(extent(forward,'z')>.65 && extent(backward,'z')>.65);
  const opposite=forward.slice(1).every((p,i)=>
    (p.z-forward[i].z)*(backward[i+1].z-backward[i].z)<.0003);
  assert.ok(opposite,'backpedalling reverses foot travel at the same gait phase');
  assert.ok(extent(side,'x')>.35 && extent(forward,'x')<.12);
});

test('jump pose tucks near the apex, extends before touchdown and absorbs the landing',()=>{
  const elf=createCharacter(),bones=elf.group.children[0].skeleton;
  const knee=bones.getBoneByName('ShinR'),hips=bones.getBoneByName('Hips');
  try{
    let t=0;
    const advance=state=>elf.update(++t/60,state);
    for(let i=0;i<30;i++)advance({grounded:true});
    const standing=hips.position.y,angles=[];
    for(let i=0;i<55;i++){
      advance({jumping:true,verticalSpeed:8.2-18*i/60});
      angles.push(knee.rotation.x);
    }
    assert.ok(angles[27]<angles[4]-.35 && angles[27]<angles[53]-.45);
    let lowest=standing;
    for(let i=0;i<40;i++){advance({grounded:true});lowest=Math.min(lowest,hips.position.y);}
    assert.ok(lowest<standing-.04 && Math.abs(hips.position.y-standing)<.012);
  }finally{elf.dispose();disposeMeshes(elf.group);}
});

test('resting keeps the boots planted; successive hover strokes move the limbs and reach different heights',()=>{
  const elf=createCharacter();
  try {
    const skin=elf.group.children[0], bones=skin.skeleton;
    const travel=values=>Math.max(...values)-Math.min(...values);
    const sole=new THREE.Vector3(0,-.18,0);
    const planted=new THREE.Box3(), wrist=[], knee=[], peaks=[];
    let frame=0, last=0, beforeLast=0;
    for(;frame<480;frame++){
      elf.update(frame/60,{seated:true});
      skin.updateMatrixWorld(true);
      planted.expandByPoint(bones.getBoneByName('FootL').localToWorld(sole.clone()));
      wrist.push(bones.getBoneByName('HandL').rotation.x);
      knee.push(bones.getBoneByName('ShinL').rotation.x);
    }
    assert.ok(planted.getSize(new THREE.Vector3()).length()<.015);
    assert.ok(travel(wrist)>.04 && travel(knee)>.07);
    wrist.length=knee.length=0;
    for(;frame<1380;frame++){
      elf.update(frame/60,{speed:2});
      const height=bones.getBoneByName('Hips').position.y;
      if(frame>540 && last>height && last>beforeLast)peaks.push(last);
      wrist.push(bones.getBoneByName('HandL').rotation.x);
      knee.push(bones.getBoneByName('ShinL').rotation.x);
      beforeLast=last;
      last=height;
    }
    assert.ok(peaks.length>=6 && travel(peaks)>.05);
    assert.ok(travel(wrist)>.07 && travel(knee)>.20);
    assert.equal(elf.group.position.y,0);
  } finally {elf.dispose();disposeMeshes(elf.group);}
});

test('necromancer plants both boots symmetrically and bends both knees forward in guard',()=>{
  const character=createCharacter(null,'necromancer');
  const point=name=>character.group.getObjectByName(name).getWorldPosition(new THREE.Vector3());
  try {
    for(const [frame,attacking] of [false,true].entries()){
      for(let i=0;i<60;i++)character.update(frame+i/60,{grounded:true,attacking});
      for(const joint of ['Shin','Foot']){
        const left=point(joint+'L'),right=point(joint+'R');
        assert.ok(Math.abs(left.x+right.x)<.025);
        assert.ok(Math.abs(left.y-right.y)<.025);
        assert.ok(Math.abs(left.z-right.z)<.025);
      }
    }
  }finally{character.dispose();disposeMeshes(character.group);}
});

for (const classId of ['archer','necromancer']) {
  test(classId+' walks with knees and boots facing forward after mindfocus on deck',()=>{
    const character=createCharacter(null,classId);
    const legs=['L','R'].map(side=>['Thigh','Shin','Foot'].map(name=>character.group.getObjectByName(name+side)));
    const walk={grounded:true,speed:2.7,velocity:new THREE.Vector3(0,0,-2.7)};
    let frame=0;
    const advance=pose=>character.update(++frame/60,pose);
    try {
      for(const airborneFrames of [0,18]) {
        advance({seated:true});
        for(let i=0;i<105;i++) advance({seated:true,mindfocus:true});
        for(let i=0;i<85;i++) advance(i>=85-airborneFrames?{}:{seated:true});
        assert.equal(character.inLotusPose,false);
        for(let i=0;i<90;i++) {
          advance(walk);
          for(const [thigh,shin,foot] of legs) {
            const hip=thigh.getWorldPosition(new THREE.Vector3());
            const knee=shin.getWorldPosition(new THREE.Vector3());
            const ankle=foot.getWorldPosition(new THREE.Vector3());
            const between=hip.lerp(ankle,shin.position.length()/(shin.position.length()+foot.position.length()));
            assert.ok(knee.z<between.z,'knee bends toward the front of the character');
            const rotation=foot.getWorldQuaternion(new THREE.Quaternion());
            assert.ok(new THREE.Vector3(0,1,0).applyQuaternion(rotation).y>0,'boot stays upright');
            assert.ok(new THREE.Vector3(0,0,-1).applyQuaternion(rotation).z<0,'toes point forward');
          }
        }
      }
    } finally {character.dispose();disposeMeshes(character.group);}
  });

  test(classId+' lowers its hips, folds each leg in turn and can reverse the lotus motion',()=>{
    for(const base of [{seated:true},{grounded:true}]) {
      const character=createCharacter(null,classId);
      const point=name=>character.group.getObjectByName(name).getWorldPosition(new THREE.Vector3());
      let frame=0, previous;
      function advance(count,mindfocus) {
        for(let i=0;i<count;i++) {
          character.update(++frame/60,{...base,mindfocus});
          const joints=['Hips','ShinL','ShinR','FootL','FootR','HandL','HandR'].map(point);
          if(previous) for(let j=0;j<joints.length;j++) {
            assert.ok(joints[j].distanceTo(previous[j])<.075,'joints move continuously between frames');
          }
          previous=joints;
        }
      }
      try {
        advance(1,false);
        const standing=point('Hips').y, planted=point('FootR');
        advance(20,true);
        const crouched=point('Hips').y;
        assert.ok(crouched<standing-.065 && crouched>.55);
        assert.ok(point('FootR').distanceTo(planted)<.025,'the supporting boot stays planted in the squat');
        advance(35,true);
        assert.ok(point('FootL').x>point('Hips').x && point('FootR').x>point('Hips').x,'left foot crosses first');
        advance(12,false);
        const rising=point('Hips').y;
        advance(14,true);
        assert.ok(point('Hips').y<rising,'Ctrl reverses the motion from the current pose');
        advance(60,true);
        assert.ok(point('Hips').y<.33 && point('FootR').x<point('Hips').x);
        assert.ok(point('FootR').y>point('FootL').y+.055,'crossed boots rest at different heights');
        advance(85,false);
        assert.equal(character.inLotusPose,false);
        assert.ok(Math.abs(point('Hips').y-standing)<.025);
      } finally {character.dispose();disposeMeshes(character.group);}
    }
  });
}

test('walking alternates the supporting foot and pause freezes the whole pose',()=>{
  const elf=createCharacter();
  try {
    const skin=elf.group.children[0];
    const bone=name=>skin.skeleton.getBoneByName(name);
    let frame=0;
    const advance=(frames,state)=>{
      for(let i=0;i<frames;i++)elf.update(++frame/60,state);
      skin.updateMatrixWorld(true);
    };
    const bounds=()=>{skin.computeBoundingBox();return skin.boundingBox.clone();};
    advance(60,{seated:true});
    assert.ok(Math.abs(bounds().min.y)<.04);
    for(const running of [false,true]){
      const differences=[],ankleZ=[];
      for(let i=0;i<65;i++){
        advance(1,{grounded:true,speed:running?5.5:2.7,running});
        differences.push(bone('FootR').matrixWorld.elements[13]-bone('FootL').matrixWorld.elements[13]);
        if(i>=30)ankleZ.push(bone('FootL').matrixWorld.elements[14]);
      }
      assert.ok(Math.max(...differences)>.06 && Math.min(...differences)<-.06);
      if(!running)assert.ok(Math.max(...ankleZ)-Math.min(...ankleZ)>.65);
    }
    advance(90,{grounded:true,speed:0});
    advance(120,{speed:5});
    assert.ok(bounds().min.y+CHARACTER_HOVER_CLEARANCE>.5);
    const wingAngle=bone('WingWristR').rotation.z;
    advance(18,{speed:5,heading:.2});
    assert.notEqual(bone('WingWristR').rotation.z,wingAngle);
    const pose=()=>skin.skeleton.bones.map(b=>b.matrixWorld.toArray());
    const previous=pose();
    assert.ok(previous.flat().every(Number.isFinite));
    elf.update(frame/60,{speed:5,heading:.2});
    skin.updateMatrixWorld(true);
    assert.deepEqual(pose(),previous);
    advance(150,{seated:true});
    assert.ok(Math.abs(bounds().min.y)<.04);
  } finally {elf.dispose();disposeMeshes(elf.group);}
});

test('both wings stay spread and beat on deck, on land and in the air',()=>{
  const elf=createCharacter(), skin=elf.group.children[0];
  const {position,skinIndex}=skin.geometry.attributes;
  const wings=skin.skeleton.bones.map(b=>b.name.startsWith('Wing'));
  // Follow points on the membrane itself, including both sides of the body.
  const samples=[];
  for(let i=0;i<position.count;i+=9)if(wings[skinIndex.getX(i)])samples.push(i);
  const point=new THREE.Vector3(), bounds=new THREE.Box3();
  const shoulder=skin.skeleton.getBoneByName('WingArmR');
  let frame=0;
  try{
    for(const state of [{seated:true},{grounded:true},{grounded:true,speed:6.2},
      {grounded:true,attacking:true,tension:1},{jumping:true},{speed:5},{seated:true}]){
      let low=Infinity,high=-Infinity;
      for(let i=0;i<240;i++){
        elf.update(++frame/60,state);
        if(i%4)continue;
        skin.updateMatrixWorld(true);
        bounds.makeEmpty();
        for(const index of samples)bounds.expandByPoint(skin.getVertexPosition(index,point));
        assert.ok(bounds.min.x<-.65 && bounds.max.x>.65,'each wing extends past its shoulder');
        assert.ok(bounds.min.y>0,'wingtips clear the ground or deck');
        if(i>60){low=Math.min(low,shoulder.rotation.z);high=Math.max(high,shoulder.rotation.z);}
      }
      const flying=!(state.grounded || state.seated || state.jumping);
      assert.ok(high-low>(flying?1.1:.45),'sustained stroke at rest and a broader stroke in flight');
    }
  }finally{elf.dispose();disposeMeshes(elf.group);}
});
