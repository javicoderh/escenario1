import * as THREE from 'three';
import {crearAnima} from '../Fabrica de modelos/modelos/nigromante/anima.mjs';
import {ataquesVarita,vuelosAnima} from '../Fabrica de modelos/modelos/nigromante/guardia.mjs';
import {duracionGesto,sueltaTriple} from '../Fabrica de modelos/lib/elfas.mjs';
import {crearFlecha,largoFlecha} from '../Fabrica de modelos/modelos/blood-elf-hunter/fenix.mjs';
import {crearOla} from '../Fabrica de modelos/lib/ola.mjs';
import {rollPhysicalHit} from './combat.js';
import {disposeMeshes} from './world-guides.js';
import {createWake} from './spell-wake.js';
import {sello} from '../Fabrica de modelos/lib/ritos.mjs';
import {aimAt,hasMovingBody,hasTorso,isTargetVisible,projectileContact} from './torso-contact.js';

export function createArchery(hit,random=Math.random,classId='archer',targets){
  const spectral=classId==='necromancer';
  const tipOffset=spectral?0:largoFlecha;
  const group=new THREE.Group(), nocked=spectral?crearAnima():crearFlecha(), flights=[];
  const spiritTime=nocked.getObjectByName('Velo de ánima')?.material.uniforms.reloj;
  const end=new THREE.Vector3(), forward=new THREE.Vector3(), nose=new THREE.Vector3();
  const side=new THREE.Vector3();
  const origin=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  const frame=new THREE.Matrix4();
  group.add(nocked);nocked.visible=false;
  let draw=null,recoil=0,time=0,castVariant=0,nextCast=0;
  let secondRelease=false,interruptedAt=0,interruptedTension=0;
  let volley=null,impactInfo=null;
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
    return aimAt(target,centerY,result);
  }
  function valid(target){
    return isTargetVisible(target) && (!targets || targets.get(target)?.hp>0);
  }
  function currentTension(){
    const held=draw?THREE.MathUtils.smoothstep(draw.elapsed/draw.duration,0,.92):0;
    const remaining=interruptedTension*(1-THREE.MathUtils.smoothstep(time-interruptedAt,0,.16));
    return Math.max(held,remaining);
  }
  function dropDraw(){
    // Soltar la tensión sin simular el retroceso de un proyectil disparado.
    interruptedTension=currentTension();
    interruptedAt=time;
    draw=null;nocked.visible=false;
  }
  function cancel(){draw=volley=null;interruptedTension=recoil=0;nocked.visible=false;}
  function crossing(arrow){
    if(!arrow.target)return null;
    const enemy=targets?.get(arrow.target);
    return arrow.needsContact||enemy?projectileContact(arrow.target,enemy,arrow.lastTip,nose):null;
  }
  function launch(nock,shot,extraFlight=0) {
    aim(shot.target,shot.centerY,end);
    forward.subVectors(end,nock).normalize();
    const arrow=flights.find(f=>!f.mesh.visible)??{mesh:nocked.clone(),start:new THREE.Vector3(),end:new THREE.Vector3()};
    if(!arrow.mesh.parent){
      group.add(arrow.mesh);flights.push(arrow);
      arrow.trail=spectral?createWake(group,0xa537ff,.061):crearOla('blood-elf-hunter',.35,.104);
      if(!spectral)group.add(arrow.trail.malla);
      arrow.lateral=new THREE.Vector3();
      arrow.lastTip=new THREE.Vector3();
    }
    arrow.kind=spectral?'ánima':shot.triple?'tripleShot':shot.second?'doble':'disparo';
    const variant=spectral?vuelosAnima[castVariant]:null;
    arrow.gesture=spectral?ataquesVarita[castVariant]:arrow.kind;
    arrow.power=variant?.empuje??(shot.triple?.51:shot.second?.58:.69);
    arrow.lift=variant?.elevacion??0;
    arrow.trail.reset();arrow.lateral.set(0,0,0);
    if(!spectral)arrow.trail.push(nock,time);
    if(shot.triple)arrow.lateral.copy(side).multiplyScalar(shot.fan*.82);
    arrow.start.copy(nock).addScaledVector(forward,Math.min(tipOffset,nock.distanceTo(end)));arrow.end.copy(end);
    arrow.lastTip.copy(nock);
    arrow.fixed=hasTorso(shot.target);
    arrow.needsContact=arrow.fixed || hasMovingBody(shot.target);
    arrow.mesh.position.copy(nock);orient(arrow.mesh);arrow.mesh.visible=true;
    arrow.mesh.scale.setScalar(1);
    const damage=shot.damageMin===shot.damageMax ? shot.damageMin : THREE.MathUtils.lerp(shot.damageMin,shot.damageMax,random());
    const hitResult=rollPhysicalHit(damage,random,true,shot.criticalChances);
    arrow.critical=hitResult.critical;arrow.damage=hitResult.damage;
    arrow.target=shot.target;arrow.centerY=shot.centerY;arrow.elapsed=0;
    arrow.duration=Math.max(.08,arrow.start.distanceTo(end)/19)+extraFlight;
    arrow.arc=arrow.duration*(variant?.altura??(shot.second?.38:.55));
    if(variant?.lado)arrow.lateral.set(forward.z,0,-forward.x).normalize().multiplyScalar(variant.lado*arrow.duration);
  }
  return {group,cancel,
    // Read synchronously in the hit callback, before advancing another arrow.
    get impact(){return impactInfo;},
    prepareVolley(target,stats,centerY){
      if(!valid(target))return;
      volley={target,stats,centerY,remaining:duracionGesto.tripleShot*sueltaTriple};
    },
    get releasingVolley(){return !!volley && volley.remaining<=0;},
    get castVariant(){return castVariant;},
    get tension(){return currentTension();},
    get recoil(){return recoil/.18;},
    get shooting(){return !!draw || !!volley || recoil>0;},
    get secondShot(){return recoil>0 ? secondRelease : !!draw?.second;},
    prepare(dt,target,stats,canStart,centerY){
      recoil=Math.max(0,recoil-dt);
      if(!valid(target))target=null;
      if(draw&&draw.target!==target)dropDraw();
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
      if(volley && volley.remaining<=0){
        const {target,stats,centerY}=volley;
        volley=null;
        this.tripleShot(nock,target,stats,centerY);
      }
      if(!draw)return;
      if(!valid(draw.target)){dropDraw();return;}
      aim(draw.target,draw.centerY,end);
      forward.subVectors(end,nock).normalize();
      nocked.position.copy(nock);orient(nocked);
      nocked.visible=true;
      if(spectral) nocked.scale.setScalar(.18+.82*draw.elapsed/draw.duration);
      if(draw.elapsed<draw.duration)return;
      launch(nock,draw);
      // La recuperación pertenece a la flecha que salió, incluso si ya
      // se está preparando la segunda sobre el mismo reloj de ataque.
      secondRelease=!!draw.second;
      interruptedTension=0;
      if(spectral)nextCast=(castVariant+1)%ataquesVarita.length;
      // The second arrow draws on the same attack timer and cannot start another pair.
      if(draw.doubleShotPercent>0 && random()*100<draw.doubleShotPercent){
        draw={...draw,duration:Math.min(.19,draw.duration*.55),elapsed:0,doubleShotPercent:0,second:true};
      }else draw=null;
      nocked.visible=false;recoil=.18;
    },
    tripleShot(nock,target,stats,centerY){
      if(!valid(target))return;
      aim(target,centerY,end);
      side.set(end.z-nock.z,0,nock.x-end.x).normalize();
      const shot={target,centerY,damageMin:stats.damageMin??stats.damage,damageMax:stats.damageMax??stats.damage,
        criticalChances:stats.criticalChances};
      for(let i=0;i<3;i++){
        launch(nock,{...shot,triple:true,fan:i-1},i*.045);
      }
    },
    advance(dt){
      time+=dt;
      if(volley)volley.remaining-=dt;
      if(spiritTime)spiritTime.value=time;
      for(const pulse of pulses)if(pulse.grupo.visible){
        const f=Math.min(1,(time-pulse.start)/.36);
        pulse.actualizar(pulse.kind,time,(1-f)**1.3,.18+.43*f,.45*f);
      }
      for(const arrow of flights){
        if(!arrow.mesh.visible){if(!spectral)arrow.trail.actualizar(time);continue;}
        arrow.elapsed+=dt;
        const u=Math.min(1,arrow.elapsed/arrow.duration);
        // Terminar el vuelo hacia el último punto conocido. Si el mismo
        // objeto reaparece, el disparo anterior ya perdió su blanco.
        if(arrow.target && !valid(arrow.target))arrow.target=null;
        if(arrow.target&&!arrow.fixed)aim(arrow.target,arrow.centerY,arrow.end);
        const arc=arrow.arc;
        nose.lerpVectors(arrow.start,arrow.end,u);nose.y+=4*arc*u*(1-u);
        nose.addScaledVector(arrow.lateral,4*u*(1-u));
        forward.subVectors(arrow.end,arrow.start).addScaledVector(arrow.lateral,4*(1-2*u));
        forward.y+=4*arc*(1-2*u);forward.normalize();
        const contact=crossing(arrow);
        if(contact)nose.copy(contact.point);
        arrow.lastTip.copy(nose);
        arrow.mesh.position.copy(nose).addScaledVector(forward,-tipOffset);
        arrow.trail.push(spectral?nose:arrow.mesh.position,time,.86);
        if(!spectral)arrow.trail.actualizar(time);
        orient(arrow.mesh);
        if(spectral) {
          const breath=Math.sin(u*Math.PI*4);
          arrow.mesh.rotateZ(.14*breath);
          arrow.mesh.scale.set(1+.08*breath,1-.06*breath,1+.15*Math.sin(Math.PI*u));
        }
        if(contact||u===1){
          arrow.mesh.visible=false;
          if(spectral)arrow.trail.reset();
          if(arrow.target&&(!arrow.needsContact||contact)){
            if(contact)arrow.end.copy(contact.point);
            impactInfo={direction:forward.clone(),power:arrow.power,lift:arrow.lift,gesture:arrow.gesture};
            impact(arrow);
            if(!contact)hit(arrow.target,arrow.damage,'physical',arrow.critical);
            else if(!contact.blocked)hit(arrow.target,arrow.damage,'physical',arrow.critical,contact.point);
          }
          arrow.target=null;
        }
      }
      // El primer vuelo puede abatir al blanco en el cuadro de la suelta.
      if(volley && !valid(volley.target))volley=null;
      if(draw && !valid(draw.target))dropDraw();
    },
    forget(object){
      if(volley?.target===object)volley=null;
      if(draw?.target===object)dropDraw();
      for(const arrow of flights)if(arrow.target===object)arrow.target=null;
    },
    dispose(){group.removeFromParent();disposeMeshes(group);}
  };
}
