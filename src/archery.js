import * as THREE from 'three';
import {crearAnima} from '../Fabrica de modelos/modelos/nigromante/anima.mjs';
import {ataquesVarita} from '../Fabrica de modelos/modelos/nigromante/guardia.mjs';
import {crearFlecha,largoFlecha} from '../Fabrica de modelos/modelos/blood-elf-hunter/fenix.mjs';
import {crearOla} from '../Fabrica de modelos/lib/ola.mjs';
import {rollPhysicalHit} from './combat.js';
import {disposeMeshes} from './world-guides.js';
import {createWake} from './spell-wake.js';
import {sello} from '../Fabrica de modelos/lib/ritos.mjs';

export function createArchery(hit,random=Math.random,classId='archer'){
  const spectral=classId==='necromancer';
  const tipOffset=spectral?0:largoFlecha;
  const group=new THREE.Group(), nocked=spectral?crearAnima():crearFlecha(), flights=[];
  const spiritTime=nocked.getObjectByName('Velo de ánima')?.material.uniforms.reloj;
  const end=new THREE.Vector3(), forward=new THREE.Vector3(), nose=new THREE.Vector3();
  const burstOrigin=new THREE.Vector3(), side=new THREE.Vector3();
  const origin=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  const frame=new THREE.Matrix4();
  group.add(nocked);nocked.visible=false;
  let draw=null,recoil=0,time=0,castVariant=0,nextCast=0;
  const pulses=[];
  function orient(mesh){
    // The skull faces local +Z. Keep its horns above the jaw on either side of the caster.
    mesh.quaternion.setFromRotationMatrix(frame.lookAt(forward,origin,up));
    if(!spectral)mesh.rotateZ(1.12);
  }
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
      arrow.trail=spectral?createWake(group,0xa537ff,.061):crearOla('blood-elf-hunter',.35,.104);
      if(!spectral)group.add(arrow.trail.malla);
      arrow.lateral=new THREE.Vector3();
    }
    arrow.kind=spectral?'ánima':shot.triple?'tripleShot':shot.second?'doble':'disparo';
    arrow.trail.reset();arrow.lateral.set(0,0,0);
    if(!spectral)arrow.trail.push(nock,time);
    if(shot.triple)arrow.lateral.copy(side).multiplyScalar(shot.fan*.64);
    arrow.start.copy(nock).addScaledVector(forward,tipOffset);arrow.end.copy(end);
    arrow.mesh.position.copy(nock);orient(arrow.mesh);arrow.mesh.visible=true;
    arrow.mesh.scale.setScalar(1);
    const damage=shot.damageMin===shot.damageMax ? shot.damageMin : THREE.MathUtils.lerp(shot.damageMin,shot.damageMax,random());
    const hitResult=rollPhysicalHit(damage,random,true,shot.criticalChances);
    arrow.critical=hitResult.critical;arrow.damage=hitResult.damage;
    arrow.target=shot.target;arrow.centerY=shot.centerY;arrow.elapsed=0;
    arrow.duration=Math.max(.08,arrow.start.distanceTo(end)/19)+extraFlight;
  }
  return {group,cancel,
    get castVariant(){return castVariant;},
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
      if(spectral)castVariant=nextCast;
      draw={target,centerY,damageMin:stats.damageMin??stats.damage,damageMax:stats.damageMax??stats.damage,
        duration:Math.min(.46,stats.interval*.52),elapsed:0,
        doubleShotPercent:stats.doubleShotPercent??0,criticalChances:stats.criticalChances};
      return true;
    },
    pose(nock){
      if(!draw)return;
      aim(draw.target,draw.centerY,end);
      forward.subVectors(end,nock).normalize();
      nocked.position.copy(nock);orient(nocked);
      nocked.visible=true;
      if(spectral) nocked.scale.setScalar(.18+.82*draw.elapsed/draw.duration);
      if(draw.elapsed<draw.duration)return;
      launch(nock,draw);
      if(spectral)nextCast=(castVariant+1)%ataquesVarita.length;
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
        if(!arrow.mesh.visible){if(!spectral)arrow.trail.actualizar(time);continue;}
        arrow.elapsed+=dt;
        const u=Math.min(1,arrow.elapsed/arrow.duration);
        if(arrow.target)aim(arrow.target,arrow.centerY,arrow.end);
        const arc=arrow.duration*(spectral?.86:.55);
        nose.lerpVectors(arrow.start,arrow.end,u);nose.y+=4*arc*u*(1-u);
        nose.addScaledVector(arrow.lateral,4*u*(1-u));
        forward.subVectors(arrow.end,arrow.start).addScaledVector(arrow.lateral,4*(1-2*u));
        forward.y+=4*arc*(1-2*u);forward.normalize();
        arrow.mesh.position.copy(nose).addScaledVector(forward,-tipOffset);
        arrow.trail.push(spectral?nose:arrow.mesh.position,time,.86);
        if(!spectral)arrow.trail.actualizar(time);
        orient(arrow.mesh);
        if(spectral) {
          const breath=Math.sin(u*Math.PI*4);
          arrow.mesh.rotateZ(.14*breath);
          arrow.mesh.scale.set(1+.08*breath,1-.06*breath,1+.15*Math.sin(Math.PI*u));
        }
        if(u===1){
          arrow.mesh.visible=false;
          if(spectral)arrow.trail.reset();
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
