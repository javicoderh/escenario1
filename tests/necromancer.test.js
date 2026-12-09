import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createCharacter } from '../src/character.js';
import { createArchery } from '../src/archery.js';
import { disposeMeshes } from '../src/world-guides.js';

test('the necromancer keeps both elbows low at 50 degrees and her braid down her back',()=>{
  const caster=createCharacter(null,'necromancer');
  const bone=name=>caster.group.getObjectByName(name);
  const inChest=name=>bone('Chest').worldToLocal(bone(name).getWorldPosition(new THREE.Vector3()));
  const down=new THREE.Vector3(0,-1,0);
  const poses=[{seated:true},{grounded:true},{grounded:true,speed:5},
    {grounded:true,attacking:true,shooting:true,tension:1},{attacking:true,recoil:1},
    {fastFlight:true,speed:9},{jumping:true}];
  let time=0;
  try {
    caster.group.rotation.y=1.1;
    for(const pose of poses) for(let i=0;i<18;i++) {
      caster.update(time+=.05,pose);
      for(const [side,sign] of [['L',-1],['R',1]]) {
        const elbow=inChest('Forearm'+side);
        const upper=elbow.clone().sub(inChest('UpperArm'+side)).normalize();
        const lower=inChest('Hand'+side).sub(elbow).normalize();
        assert.ok(upper.angleTo(down)<THREE.MathUtils.degToRad(35));
        assert.ok(sign*upper.x>0 && sign*lower.x>sign*upper.x);
        assert.ok(Math.abs(THREE.MathUtils.radToDeg(upper.negate().angleTo(lower))-50)<1e-5);
      }
      const root=inChest('BraidBase'), mid=inChest('BraidMiddle'), end=inChest('BraidEnd');
      assert.ok(root.y>mid.y && mid.y>end.y);
      for(const p of [mid,end]) assert.ok(Math.abs(p.x)<.04 && p.z>.075);
    }
  } finally {caster.dispose();disposeMeshes(caster.group);}
});

test('the necromancer casts from her moving wand and deals physical damage only on impact', () => {
  const caster=createCharacter(null,'necromancer');
  const hits=[];
  const attack=createArchery((...hit)=>hits.push(hit),()=>.9,'necromancer');
  try {
    const wand=caster.group.getObjectByName('Varita de ánimas');
    const shield=caster.group.getObjectByName('Escudo de hueso');
    assert.equal(wand.parent.name,'HandL');
    assert.equal(shield.parent.name,'HandR');
    assert.equal(caster.group.getObjectByName('Bow'),undefined);
    const target=new THREE.Object3D();
    target.position.set(4,3,-9);
    caster.group.position.set(1,1,2);
    caster.group.rotation.y=.52;
    caster.update(0,{grounded:true});
    const rest=caster.getProjectileOrigin(new THREE.Vector3());
    attack.prepare(0,target,{interval:1,damage:21},true,0);
    attack.prepare(.5,target,{},false,0);
    caster.update(.5,{attacking:true,shooting:true,tension:attack.tension,aimPoint:target.position});
    const origin=caster.getProjectileOrigin(new THREE.Vector3());
    assert.ok(rest.distanceTo(origin)>.1);
    assert.ok(origin.distanceTo(wand.getObjectByName('Foco de la varita').getWorldPosition(new THREE.Vector3()))<1e-6);
    attack.pose(origin);
    const spirit=attack.group.children.find(mesh=>mesh.visible);
    assert.equal(spirit.name,'Espíritu oscuro');
    assert.ok(spirit.position.distanceTo(origin)<1e-6);
    attack.advance(.05);
    assert.ok(spirit.position.distanceTo(origin)>.1);
    assert.deepEqual(hits,[]);
    attack.advance(2);
    attack.advance(2);
    assert.deepEqual(hits,[[target,21,'physical',null]]);
  } finally {
    attack.dispose();
    caster.dispose();
    disposeMeshes(caster.group);
  }
});
