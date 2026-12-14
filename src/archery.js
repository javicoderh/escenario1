import * as THREE from 'three';
import {crearAnima} from '../Fabrica de modelos/modelos/nigromante/anima.mjs';
import {rollPhysicalHit} from './combat.js';
import {disposeMeshes} from './world-guides.js';
import {createWake} from './spell-wake.js';
import {sello} from '../Fabrica de modelos/lib/ritos.mjs';

function makeArrow(){
  // Local +Z points toward the tip. The tail sits on the animated string.
  const arrow=new THREE.Group();
  arrow.name='Destello solar de la Hunter';
  const wood=new THREE.MeshStandardMaterial({color:0x935439});
  const metal=new THREE.MeshStandardMaterial({color:0xffcc83,metalness:.45,roughness:.4,
    emissive:0x88602c,emissiveIntensity:.42});
  const feather=new THREE.MeshStandardMaterial({color:0xc14257,side:THREE.DoubleSide});
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.65,7),wood);
  shaft.rotation.x=Math.PI/2;shaft.position.z=.325;
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.054,.14,4),metal);
  tip.rotation.x=Math.PI/2;tip.position.z=.705;
  const fin=new THREE.BufferGeometry();
  fin.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.02,0,.064,0,0,.043,.14,0,0,.20],3));
  fin.setIndex([0,1,2,0,2,3]);fin.computeVertexNormals();
  arrow.add(shaft,tip);
  for(let i=0;i<3;i++){const mesh=new THREE.Mesh(fin,feather);mesh.rotation.z=i*2*Math.PI/3;arrow.add(mesh);}
  return arrow;
}

export function createArchery(hit,random=Math.random,classId='archer'){
  const spectral=classId==='necromancer';
  const tipOffset=spectral?0:.775;
  const group=new THREE.Group(), nocked=spectral?crearAnima():makeArrow(), flights=[];
  const spiritTime=nocked.getObjectByName('Velo de ánima')?.material.uniforms.reloj;
  const end=new THREE.Vector3(), forward=new THREE.Vector3(), nose=new THREE.Vector3();
  const burstOrigin=new THREE.Vector3(), side=new THREE.Vector3();
  const axis=new THREE.Vector3(0,0,1);
  group.add(nocked);nocked.visible=false;
  let draw=null,recoil=0,time=0;
  const pulses=[];
  function impact(arrow){
    let effect=pulses.find(p=>!p.grupo.visible);
    if(!effect){effect=sello(group,'Eco del impacto');pulses.push(effect);}
    effect.grupo.position.copy(arrow.end);
    effect.grupo.quaternion.copy(arrow.mesh.quaternion);
    effect.start=time;effect.kind=arrow.kind;
    effect.actualizar(effect.kind,time,1,.15,.09);
  }
  function aim(target,centerY,result){
    target.getWorldPosition(result);result.y+=centerY;return result;
  }
  function cancel(){draw=null;recoil=0;nocked.visible=false;}
  function launch(nock,shot,extraFlight=0) {
    aim(shot.target,shot.centerY,end);
    forward.subVectors(end,nock).normalize();
    const arrow=flights.find(f=>!f.mesh.visible)??{mesh:nocked.clone(),start:new THREE.Vector3(),end:new THREE.Vector3()};
    if(!arrow.mesh.parent){
      group.add(arrow.mesh);flights.push(arrow);
      arrow.trail=createWake(group,spectral?0x69ffcd:0xff9b3d,spectral?.097:.042);
      arrow.lateral=new THREE.Vector3();
    }
    arrow.kind=spectral?'ánima':shot.triple?'tripleShot':shot.second?'doble':'disparo';
    arrow.trail.reset();arrow.lateral.set(0,0,0);
    if(shot.triple)arrow.lateral.copy(side).multiplyScalar(shot.fan*.64);
    arrow.start.copy(nock).addScaledVector(forward,tipOffset);arrow.end.copy(end);
    arrow.mesh.position.copy(nock);arrow.mesh.quaternion.setFromUnitVectors(axis,forward);arrow.mesh.visible=true;
    arrow.mesh.scale.setScalar(1);
    const damage=shot.damageMin===shot.damageMax ? shot.damageMin : THREE.MathUtils.lerp(shot.damageMin,shot.damageMax,random());
    const hitResult=rollPhysicalHit(damage,random,true,shot.criticalChances);
    arrow.critical=hitResult.critical;arrow.damage=hitResult.damage;
    arrow.target=shot.target;arrow.centerY=shot.centerY;arrow.elapsed=0;
    arrow.duration=Math.max(.08,arrow.start.distanceTo(end)/19)+extraFlight;
  }
  return {group,cancel,
    get tension(){return draw?THREE.MathUtils.smoothstep(draw.elapsed/draw.duration,0,.92):0;},
    get recoil(){return recoil/.18;},
    get shooting(){return !!draw || recoil>0;},
    get secondShot(){return !!draw?.second;},
    prepare(dt,target,stats,canStart,centerY){
      recoil=Math.max(0,recoil-dt);
      if(draw&&draw.target!==target){draw=null;nocked.visible=false;}
      if(draw){draw.elapsed=Math.min(draw.duration,draw.elapsed+dt);return false;}
      if(!target||!canStart)return false;
      recoil=0;
      draw={target,centerY,damageMin:stats.damageMin??stats.damage,damageMax:stats.damageMax??stats.damage,
        duration:Math.min(.46,stats.interval*.52),elapsed:0,
        doubleShotPercent:stats.doubleShotPercent??0,criticalChances:stats.criticalChances};
      return true;
    },
    pose(nock){
      if(!draw)return;
      aim(draw.target,draw.centerY,end);
      forward.subVectors(end,nock).normalize();
      nocked.position.copy(nock);nocked.quaternion.setFromUnitVectors(axis,forward);
      nocked.visible=true;
      if(spectral) nocked.scale.setScalar(.18+.82*draw.elapsed/draw.duration);
      if(draw.elapsed<draw.duration)return;
      launch(nock,draw);
      // The second arrow draws on the same attack timer and cannot start another pair.
      if(draw.doubleShotPercent>0 && random()*100<draw.doubleShotPercent){
        draw={...draw,duration:Math.min(.19,draw.duration*.55),elapsed:0,doubleShotPercent:0,second:true};
      }else draw=null;
      nocked.visible=false;recoil=.18;
    },
    tripleShot(nock,target,stats,centerY=0){
      aim(target,centerY,end);
      side.set(end.z-nock.z,0,nock.x-end.x).normalize();
      const shot={target,centerY,damageMin:stats.damageMin??stats.damage,damageMax:stats.damageMax??stats.damage,
        criticalChances:stats.criticalChances};
      for(let i=0;i<3;i++){
        burstOrigin.copy(nock).addScaledVector(side,(i-1)*.22);
        launch(burstOrigin,{...shot,triple:true,fan:i-1},i*.045);
      }
    },
    advance(dt){
      time+=dt;
      if(spiritTime)spiritTime.value=time;
      for(const pulse of pulses)if(pulse.grupo.visible){
        const f=Math.min(1,(time-pulse.start)/.36);
        pulse.actualizar(pulse.kind,time,(1-f)**1.3,.18+.43*f,.45*f);
      }
      for(const arrow of flights){
        if(!arrow.mesh.visible)continue;
        arrow.elapsed+=dt;
        const u=Math.min(1,arrow.elapsed/arrow.duration);
        if(arrow.target)aim(arrow.target,arrow.centerY,arrow.end);
        const arc=arrow.duration*(spectral?.86:.55);
        nose.lerpVectors(arrow.start,arrow.end,u);nose.y+=4*arc*u*(1-u);
        nose.addScaledVector(arrow.lateral,4*u*(1-u));
        forward.subVectors(arrow.end,arrow.start).addScaledVector(arrow.lateral,4*(1-2*u));
        forward.y+=4*arc*(1-2*u);forward.normalize();
        arrow.mesh.position.copy(nose).addScaledVector(forward,-tipOffset);
        arrow.trail.push(nose,time,spectral?.86:.72);
        arrow.mesh.quaternion.setFromUnitVectors(axis,forward);
        if(spectral) {
          const breath=Math.sin(u*Math.PI*4);
          arrow.mesh.rotateZ(.14*breath);
          arrow.mesh.scale.set(1+.08*breath,1-.06*breath,1+.15*Math.sin(Math.PI*u));
        }
        if(u===1){
          arrow.mesh.visible=false;
          arrow.trail.reset();
          if(arrow.target)impact(arrow);
          if(arrow.target)hit(arrow.target,arrow.damage,'physical',arrow.critical);
          arrow.target=null;
        }
      }
    },
    forget(object){
      if(draw?.target===object)cancel();
      for(const arrow of flights)if(arrow.target===object)arrow.target=null;
    },
    dispose(){group.removeFromParent();disposeMeshes(group);}
  };
}
