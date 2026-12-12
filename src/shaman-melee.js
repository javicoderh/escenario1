import * as THREE from 'three';
import {superficiesDeGolpe} from '../Fabrica de modelos/modelos/orco-chaman/baston.mjs';
import {createContactTracker} from './melee-contact.js';
import {resolveImpact} from './impact-motion.js';

// Both effects live in world space so that moving the shaman after contact
// doesn't drag the flash or the path of the staff away from the victim.
export function createStrikeEffects() {
  const group=new THREE.Group();
  const flash=new THREE.Group();
  const spark=new THREE.MeshBasicMaterial({color:0xffeb9a,transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  flash.add(new THREE.Mesh(new THREE.RingGeometry(.235,.26,24),spark));
  const shard=new THREE.OctahedronGeometry(.024);
  for(let i=0;i<9;i++) {
    const a=i*2*Math.PI/9;
    const mesh=new THREE.Mesh(shard,spark);
    mesh.position.set(.32*Math.sin(a),.32*Math.cos(a),0);
    mesh.rotation.z=-a;
    mesh.scale.y=3+(i%3)*2;
    flash.add(mesh);
  }
  const path=new THREE.BufferGeometry();
  const samples=8;
  const positions=new THREE.BufferAttribute(new Float32Array(samples*6),3);
  path.setAttribute('position',positions);
  const indices=[];
  for(let i=2;i<samples*2;i+=2) indices.push(i-2,i-1,i,i-1,i+1,i);
  path.setIndex(indices);
  const trail=new THREE.Mesh(path,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,
    side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  trail.frustumCulled=false;
  trail.visible=flash.visible=false;
  group.add(trail,flash);
  const tip=new THREE.Vector3(), hand=new THREE.Vector3();
  let age=1,count=0;
  return {group,
    update(dt,swing,actor,imbued,camera,hit) {
      if(hit){
        flash.position.copy(hit);
        flash.quaternion.copy(camera.quaternion);
        spark.color.set(imbued?0x73ffe3:0xffd478);
        age=0;
      } else age+=dt;
      flash.visible=age<.24;
      flash.scale.setScalar(.34+age*4.7);
      spark.opacity=Math.max(0,1-age/.24);
      if(!swing || swing.struck || swing.phase<.30 || swing.phase>.72) {
        count=0;trail.visible=false;return;
      }
      actor.getStrikePoint(tip);
      actor.getLinkPosition(hand).lerp(tip,.81);
      positions.array.copyWithin(6,0);
      positions.setXYZ(0,tip.x,tip.y,tip.z);
      positions.setXYZ(1,hand.x,hand.y,hand.z);
      positions.needsUpdate=true;
      count=Math.min(samples,count+1);
      path.setDrawRange(0,(count-1)*6);
      trail.visible=count>1;
      trail.material.color.set(imbued?0x4dfadb:0xffce73);
      trail.material.opacity=.42*(1-THREE.MathUtils.smoothstep(swing.phase,.52,.82));
    },
  };
}

// The only authority for a hit is the part of the animated rig that crossed
// the target. Aim can change during preparation, then the swing is committed.
export function createShamanMelee(random = Math.random) {
  let last=-1, swing=null;
  const end=new THREE.Vector3(), center=new THREE.Vector3();
  const rotation=new THREE.Quaternion();
  const {clamp,smoothstep}=THREE.MathUtils;

  function aim(root,enemy,range){
    swing.target.getWorldPosition(center).sub(root.position);
    const distance=Math.hypot(center.x,center.z);
    const reach=clamp(distance-(enemy.radius??0)*.38,range*.69,range-.045);
    swing.offset.copy(center).multiplyScalar(reach/Math.max(.001,distance));
    swing.offset.y=clamp(center.y+(enemy.centerY??1),.63,1.6);
  }

  function sample(actor){
    const frame=actor.getStrikeFrame();
    for(const p of swing.samples){
      p.previous.copy(p.current);
      p.current.copy(p.offset).applyMatrix4(frame);
    }
  }

  return {
    get swing(){ return swing; },
    cancel(){ swing=null; },
    update(dt,time,actor,pose,target,enemy,stats,ready){
      const root=actor.group;
      if(swing && (swing.weapon!==pose.weapon || (!swing.struck && swing.target!==target))) swing=null;
      if(!swing){
        if(!ready || !target || !(enemy?.hp>0) || !(dt>0)){
          actor.update(time,pose);
          return null;
        }
        const pick=Math.floor(random()*(last<0?4:3));
        last=last>=0 && pick>=last?pick+1:pick;
        const zones=pose.weapon==='staff' && actor.staffContacts;
        const samples=zones?zones.map(p=>({...p,previous:new THREE.Vector3(),current:new THREE.Vector3()})):superficiesDeGolpe(pose.weapon);
        swing={target,variant:last,weapon:pose.weapon,elapsed:0,duration:Math.min(.94,stats.interval*.93),
          phase:0,release:0,struck:false,offset:new THREE.Vector3(),aim:new THREE.Vector3(),
          origin:root.position.clone(),rotation:root.quaternion.clone(),
          samples,tracker:createContactTracker(target)};
        aim(root,enemy,stats.range);
        swing.aim.copy(root.position).add(swing.offset);
        actor.update(time,{...pose,swing});
        sample(actor);
        swing.tracker.frame();
        return {started:true};
      }
      if(!(dt>0))return null;
      if(!swing.struck){
        if(!(enemy?.hp>0) || !target.visible){swing=null;actor.update(time,pose);return null;}
        if(swing.phase<.28) aim(root,enemy,stats.range);
        swing.tracker.frame();
      }
      // Subdivide the curved motion as well as sweeping each straight segment.
      // This bounds chord error on slow frames and at high attack speeds.
      const steps=Math.ceil(dt/Math.min(1/100,swing.duration/40));
      const step=dt/steps;
      end.copy(root.position);rotation.copy(root.quaternion);
      let impact=null;
      const animated={...pose,swing};
      for(let i=1;i<=steps;i++){
        const u=i/steps, before=swing.phase;
        root.position.lerpVectors(swing.origin,end,u);
        root.quaternion.slerpQuaternions(swing.rotation,rotation,u);
        swing.aim.copy(root.position).add(swing.offset);
        swing.elapsed+=step;
        const phase=Math.min(1,swing.elapsed/swing.duration);
        swing.bodyPhase=phase;
        if(swing.struck){
          const age=phase-swing.contactPhase;
          swing.phase=swing.contactPhase-swing.recoil*smoothstep(age,0,.1);
          swing.release=smoothstep(phase,swing.contactPhase+.06,1);
        }else swing.phase=phase;
        actor.update(time-dt+u*dt,animated);
        if(swing.struck || before>.69) continue;
        sample(actor);
        if(before<.30 || phase>.72) continue;
        const contact=swing.tracker.sweep(swing.samples,step,(i-1)/steps,u);
        if(!contact || contact.speed<.15) continue;
        swing.struck=true;
        swing.contactPhase=THREE.MathUtils.lerp(before,phase,contact.fraction);
        impact=resolveImpact(contact,enemy,swing.weapon);
        swing.recoil=.009+.034*impact.strength;
      }
      swing.origin.copy(end);swing.rotation.copy(rotation);
      if(swing.elapsed>=swing.duration) swing=null;
      return impact;
    },
  };
}
