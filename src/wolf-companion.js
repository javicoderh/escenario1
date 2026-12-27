import * as THREE from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/wargo/modelo.mjs';
import {ataques as combo,alturaSalto,duracionSalto} from '../Fabrica de modelos/modelos/wargo/cuerpo.mjs';
import {companionRankBonus,experienceProgress,rollPhysicalHit} from './combat.js';
import {stepBoat,relocateBoat} from './boat-motion.js';
import {groundHeight} from './island.js';
import {sakuraObstacles} from './sakura-lobo.js';
import {bellFrameObstacles} from './bell-frame.js';
import {createHealthBar} from './combat-visuals.js';
import {hasTorso,torsoSurface,planLeap,leapWeight,chestContact} from './torso-contact.js';
import {createWolfAttackEffects} from './wolf-attack-effects.js';
import {createKnockback} from './impact-motion.js';

const {clamp,damp,lerp,smoothstep}=THREE.MathUtils;

export function createWolfCompanion(combat,hitTarget,renderer,random=Math.random){
  const bar=createHealthBar(), group=new THREE.Group(), position=group.position;
  group.name='Wargo de la Hunter';
  let model=null, llegada=0, evasión=0;
  group.add(bar.sprite);bar.sprite.position.y=1.63;group.visible=false;
  const fx=createWolfAttackEffects(), secondTip=new THREE.Vector3();
  const ray=new THREE.Raycaster(), solids=[], intersections=[], normalMatrix=new THREE.Matrix3();
  const surfacePoint=new THREE.Vector3(),surfaceNormal=new THREE.Vector3(),localContact=new THREE.Vector3();
  const reach=new THREE.Vector3(),correction=new THREE.Vector3(),tip=new THREE.Vector3(),aim=new THREE.Vector3();
  const approach=new THREE.Vector3(),across=new THREE.Vector3(),rayStart=new THREE.Vector3();
  let claws,fang,missedTarget=null,missedDistance=0,comboTarget=null,comboStep=0,stalk=0;
  const state={position,velocity:new THREE.Vector3(),heading:0,destination:null,distance:0,radius:.65};
  const recoil=createKnockback(70,'wargo');
  const previousOffset=new THREE.Vector3();
  const goal=new THREE.Vector3(), zero={x:0,z:0};
  let hp=0,maxHp=0,regen=0,revive=0,cooldown=0,time=0,jump=0,ready=false,manualTarget=null;
  let aboard=false,strike=null,queuedJump=false,gaitPhase=0,gaitSpeed=0,lastDistance=0;
  let lastHeading=0,turn=0,tailTurn=0,transition=[],recover=0;
  let stats={level:1,agi:0,str:0,damage:0,canCrit:false};

  function capturePose(){
    previousOffset.copy(model.grupo.position);
    for(const {bone,p,q} of transition){
      p.copy(bone.position);
      q.copy(bone.quaternion);
    }
  }
  function blendFromPose(weight){
    // La corrección de alcance mueve todo el cuerpo además de los huesos.
    model.grupo.position.lerp(previousOffset,weight);
    for(const {bone,p,q} of transition){
      bone.position.lerp(p,weight);
      bone.quaternion.slerp(q,weight);
    }
  }

  function resetTravel(){
    strike=null;
    model.grupo.position.set(0,0,0);
    fx.clear();
    lastDistance=state.distance;lastHeading=state.heading;
    gaitSpeed=gaitPhase=turn=tailTurn=stalk=recover=jump=0;
    queuedJump=false;
  }

  function animateTravel(dt){
    const distance=Math.max(0,state.distance-lastDistance);
    lastDistance=state.distance;
    const delta=state.heading-lastHeading;
    lastHeading=state.heading;
    turn=damp(turn,clamp(Math.atan2(Math.sin(delta),Math.cos(delta))/(dt*5),-1,1),10,dt);
    tailTurn=damp(tailTurn,turn,5,dt);
    const speed=distance/dt;
    gaitSpeed=damp(gaitSpeed,speed,13,dt);
    const trot=smoothstep(gaitSpeed,.65,2.55),gallop=smoothstep(gaitSpeed,2.55,5.35);
    const mezcla=.36*trot+.64*gallop;
    const longitud=lerp(lerp(.87,1.39,trot),2.42,gallop);
    const impulso=smoothstep(gaitSpeed,.035,.95);
    // Al frenar completa el último apoyo sin congelar la fase de vuelo.
    const stride=speed<gaitSpeed?lerp(gaitSpeed*dt,distance,.65):distance;
    gaitPhase=(gaitPhase+stride/longitud)%1;
    const faseReposo=(time/4)%1;
    model.posar(impulso>0?'galope':'reposo',impulso>0?gaitPhase:faseReposo,{
      mezcla,longitud,impulso,faseReposo,giro:turn,arrastre:tailTurn,
      reaccion:recoil.reaction(state.heading),
      acecho:stalk,salto:jump>0?1-jump/duracionSalto:0,tiempo:time,
      esquiva:evasión?smoothstep(1-evasión/.46,0,.48)*smoothstep(evasión/.46,0,.52):0,invocado:Math.max(llegada,evasión*2),
    });
    if(recover>0){
      recover=Math.max(0,recover-dt);
      blendFromPose(smoothstep(recover,0,.16));
    }
  }

  function startAttack(order,enemy,chest){
    if(comboTarget!==order){comboTarget=order;comboStep=0;}
    const style=combo[comboStep];
    const interval=Math.max(.65,1.45/(1+stats.agi/(80+stats.agi)));
    const dx=goal.x-position.x,dz=goal.z-position.z,range=Math.hypot(dx,dz);
    if(range>.001)state.heading=Math.atan2(-dx,-dz);
    state.velocity.set(0,0,0);
    state.destination=null;
    cooldown=interval;
    strike={order,style,damage:stats.damage*lerp(.8,1.2,random()),canCrit:stats.canCrit,
      duration:Math.min(interval,style.duration),phase:0,
      poseOptions:{acecho:stalk},tip:claws[style.side]??fang};
    group.rotation.y=state.heading;
    capturePose();
    model.grupo.position.set(0,0,0);
    recover=0;
    model.posar(style.pose,style.contact,strike.poseOptions);
    group.worldToLocal(strike.tip.getWorldPosition(reach));
    if(chest){
      strike.leap=planLeap(chest,strike.tip.getWorldPosition(tip));
      strike.poseOptions.asalto=!!strike.leap;
      strike.surface=chest.mesh;
      surfaceNormal.copy(chest.normal);
    }else findSurface(enemy);
    fx.begin();
  }

  // Intersect the facing skin at the height of the animated claw or muzzle.
  // Aim towards the torso if the first ray passes between a tall enemy's legs.
  function findSurface(enemy){
    const object=strike.order,radius=enemy.radius??.7,centerY=enemy.centerY??radius;
    object.updateWorldMatrix(true,true);
    object.getWorldPosition(goal);
    strike.tip.getWorldPosition(tip);
    const height=clamp(tip.y,goal.y+.12,goal.y+centerY*1.6);
    approach.set(goal.x-position.x,0,goal.z-position.z);
    if(approach.lengthSq()<.0001)approach.set(-Math.sin(state.heading),0,-Math.cos(state.heading));
    approach.normalize();
    across.set(-approach.z,0,approach.x);
    rayStart.copy(tip).addScaledVector(approach,-(radius*3+1));rayStart.y=height;
    solids.length=intersections.length=0;
    object.traverseVisible(part=>{
      if(part.isMesh && !part.userData.noContact && part.material?.visible!==false &&
        part.material?.blending!==THREE.AdditiveBlending)solids.push(part);
    });
    let best=null,bestDistance=Infinity;
    for(const offset of [0,-.23,.23]){
      ray.ray.origin.copy(rayStart).addScaledVector(across,offset);
      ray.ray.direction.copy(approach);
      intersections.length=0;ray.intersectObjects(solids,false,intersections);
      const first=intersections[0];
      if(!first)continue;
      const distance=tip.distanceToSquared(first.point);
      if(distance<bestDistance){best=first;bestDistance=distance;}
      if(bestDistance<.04)break;
    }
    if(!best && solids.length){
      ray.ray.origin.copy(rayStart);
      aim.copy(goal);aim.y+=centerY;
      ray.ray.direction.subVectors(aim,ray.ray.origin).normalize();
      ray.intersectObjects(solids,false,intersections);
      best=intersections[0];
    }
    if(best){
      surfacePoint.copy(best.point);
      surfaceNormal.copy(best.face.normal).applyMatrix3(normalMatrix.getNormalMatrix(best.object.matrixWorld)).normalize();
      if(surfaceNormal.dot(ray.ray.direction)>0)surfaceNormal.negate();
    }else{
      surfaceNormal.copy(approach).negate();
      surfacePoint.copy(goal).addScaledVector(surfaceNormal,radius);surfacePoint.y=height;
    }
    strike.surface=best?.object??object;
    strike.surface.worldToLocal(localContact.copy(surfacePoint));
    return Boolean(best) || !solids.length;
  }

  function poseAttack(phase,sampleTime){
    const {style}=strike;
    if(strike.leap){
      const w=leapWeight(phase,style.contact);
      position.y=strike.ground+strike.leap.y*w;
      group.worldToLocal(correction.copy(position).addScaledVector(strike.leap,w).setY(position.y));
      model.grupo.position.copy(correction);
    }else{
      // Tras el acento, recoger la extensión en el espacio del wargo.
      // El retroceso del rival sólo debe arrastrar la marca de impacto.
      if(!strike.recovering){
        strike.surface.localToWorld(surfacePoint.copy(localContact));
        group.worldToLocal(correction.copy(surfacePoint)).sub(reach);
        correction.z=clamp(correction.z,-.68,1.0);
        correction.y=clamp(correction.y,-.04,.55);
        correction.x=clamp(correction.x,-.28,.28);
      }
      const weight=smoothstep(phase,.29,style.contact)*(1-smoothstep(phase,style.contact,.94));
      model.grupo.position.copy(correction).multiplyScalar(weight);
    }
    model.posar(style.pose,phase,strike.poseOptions);
    if(phase<.25)blendFromPose(1-smoothstep(phase,0,.25));
    if(strike.cancelled || phase<style.from || phase>style.to)return;
    strike.tip.getWorldPosition(tip);
    fx.trace(sampleTime,tip,style.both?claws[1].getWorldPosition(secondTip):null);
  }

  function animateAttack(dt,enemy){
    const {style,phase:previous}=strike;
    strike.poseOptions.reaccion=recoil.reaction(state.heading);
    strike.ground=position.y;
    const phase=Math.min(1,previous+dt/strike.duration);
    function traceBetween(from,to){
      for(let i=Math.max(Math.ceil(style.from*36),Math.floor(from*36)+1);i/36<to && i/36<=style.to;i++){
        poseAttack(i/36,time-(phase-i/36)*strike.duration);
      }
    }
    if(previous<style.contact && phase>=style.contact){
      traceBetween(previous,style.contact);
      model.grupo.position.set(0,0,0);
      model.posar(style.pose,style.contact,strike.poseOptions);
      const hasSurface=!!strike.leap || findSurface(enemy);
      poseAttack(style.contact,time-(phase-style.contact)*strike.duration);
      strike.recovering=true;
      strike.tip.getWorldPosition(tip);
      const touch=strike.leap&&!strike.cancelled?chestContact(strike.order,tip):null;
      if(touch)surfacePoint.copy(touch);
      const nearSkin=strike.leap?!!touch && !strike.cancelled:tip.distanceTo(surfacePoint)<.12;
      if(hasSurface && nearSkin){
        comboStep=(comboStep+1)%combo.length;
        const hit=rollPhysicalHit(strike.damage,random,strike.canCrit);
        fx.impact(time,strike.surface,surfacePoint,surfaceNormal,style.side);
        const direction=surfacePoint.clone().sub(position).setY(0).normalize();
        direction.applyAxisAngle(THREE.Object3D.DEFAULT_UP,-style.cross);
        hitTarget(strike.order,hit.damage,'physical',hit.critical,surfacePoint.clone(),position,
          {direction,power:style.power,lift:style.lift,gesture:style.pose});
        missedTarget=null;
      }else if(!strike.cancelled){
        missedDistance=Math.max(.48,Math.hypot(position.x-goal.x,position.z-goal.z)-.35);
        missedTarget=strike.order;
      }
      traceBetween(style.contact,phase);
    }else traceBetween(previous,phase);
    poseAttack(phase,time);
    strike.phase=phase;
    if(phase===1)finishAttack();
  }

  function finishAttack(){
    capturePose();recover=.16;strike=null;
  }

  function cancelStrike(){
    if(!strike)return;
    // Una orden nueva cancela el daño, pero el cuerpo que ya despegó
    // termina su parábola antes de pasar al siguiente movimiento.
    if(strike.leap && strike.phase>.12 && strike.phase<.96)strike.cancelled=true;
    else finishAttack();
  }

  const pet={group,effects:fx.group,state,selected:false,
    get alive(){return group.visible && hp>0;},
    get deployed(){return pet.alive && !aboard;},
    get snapshot(){return {...stats,hp:Math.ceil(hp),maxHp,regen,selected:pet.selected,auto:combat.petAuto};},
    order(target){if(!pet.deployed)return;manualTarget=target;state.destination=null;},
    clear(){
      manualTarget=null;queuedJump=false;missedTarget=null;comboTarget=null;
      state.destination=null;state.velocity.set(0,0,0);fx.clear();
      if(pet.deployed)cancelStrike();
      else {strike=null;jump=evasión=recover=0;}
      if(!strike && !recover)model?.grupo.position.set(0,0,0);
    },
    evade(){evasión=.46;},
    jump(){
      if(!pet.deployed||jump>0)return;
      if(strike)queuedJump=true;
      else jump=duracionSalto;
    },
    receive(amount,type,source,impact){
      if(!pet.deployed)return 0;
      const dealt=Math.min(amount,hp);hp-=dealt;
      if(dealt && hp>0 && source)recoil.hit(position,source,impact);
      if(hp<=0){revive=12;group.visible=false;pet.selected=false;pet.clear();}
      return dealt;
    },
    move(input,dt,sprint,obstacles){
      if(!pet.deployed)return;
      if(input.x || input.z){manualTarget=null;cancelStrike();}
      if(strike || manualTarget)return;
      stepBoat(state,input,dt,sprint?6.2:4.6,obstacles.concat(sakuraObstacles(position,position.y,.65,1.5,7*dt)),{
        velocityResponse:18,turnResponse:16,boxes:bellFrameObstacles(position,position.y,.65,1.5,7*dt),
      });
    },
    update(dt,enabled,hero,heroStats,target,findTarget,obstacles,island,onDeck=false){
      if(!enabled || !combat.ranks.companion || combat.hp<=0){
        group.visible=false;
        if(combat.hp<=0)ready=false;
        pet.selected=false;pet.clear();
        return;
      }
      if(!model){
        model=crearModelo({partida:true});group.add(model.grupo);
        transition=Object.values(model.rig).map(bone=>({bone,p:new THREE.Vector3(),q:new THREE.Quaternion()}));
        model.listo.catch(error=>console.warn('Se mantiene el wargo de origen.',error));
        fang=model.grupo.getObjectByName('Colmillo superior');
        claws={
          1:model.rig['Garra 0'],
          [-1]:model.rig['Garra I 0'],
        };
      }
      const level=experienceProgress(combat.petXp).level;
      const bonus=companionRankBonus(combat.ranks.companion);
      stats={level,agi:3*(level-1)+bonus.agi,str:2*(level-1),
        damage:(heroStats.baseDamage??heroStats.damage)*.55*(1+bonus.damagePercent/100),canCrit:bonus.canCrit};
      const nextMax=heroStats.maxHp*.85;
      if(nextMax!==maxHp && ready && hp>0)hp=Math.min(nextMax,hp+Math.max(0,nextMax-maxHp));
      maxHp=nextMax;regen=heroStats.hpRegen*1.5+stats.str*.08;
      const heroGround=island?groundHeight(hero.x,hero.z):null;
      function alongside() {
        const x=hero.x+2,z=hero.z+1.3;
        const ground=island?groundHeight(x,z):null;
        if(heroGround!==null && ground===null) return goal.set(hero.x,heroGround,hero.z);
        return goal.set(x,ground??hero.y,z);
      }
      const changedMode=onDeck!==aboard;
      if(changedMode){
        recoil.reset();
        aboard=onDeck;pet.selected=false;pet.clear();jump=0;
        resetTravel();
      }
      revive=Math.max(0,revive-dt);
      if(revive>0)return;
      if(!aboard && (changedMode || !ready || hp<=0)){
        recoil.reset();
        llegada=1;relocateBoat(state,alongside());resetTravel();
        model.posar('reposo',(time/4)%1);
      }
      if(!ready || hp<=0){hp=maxHp;ready=true;}
      group.visible=true;
      bar.sprite.visible=!aboard;
      hp=Math.min(maxHp,hp+regen*dt);
      bar.update(hp,maxHp);
      cooldown=Math.max(0,cooldown-dt);
      time+=dt;llegada=Math.max(0,llegada-dt/1.12);evasión=Math.max(0,evasión-dt);
      // En cubierta el wargo ocupa el espacio de 64 cm del compañero echado.
      // El pelaje baja 10,6 cm respecto del origen de la postura a tamaño natural.
      group.scale.setScalar(aboard?.60:1);
      if(aboard){
        position.set(.38,.373+.106*group.scale.y,-.035);
        group.rotation.set(0,0,0);
        model.posar('echado',(time*.26)%1);
        return;
      }
      if(!dt)return;
      if(!pet.selected && Math.hypot(position.x-hero.x,position.z-hero.z)>36){
        recoil.reset();
        relocateBoat(state,alongside());resetTravel();
      }
      const order=combat.petAuto?target:manualTarget;
      const enemy=findTarget(order);
      if(strike && strike.phase<strike.style.contact && (strike.order!==order || !enemy))cancelStrike();
      if(manualTarget && !combat.petAuto && !enemy){manualTarget=null;state.destination=null;}
      const high=enemy&&hasTorso(order);
      const chest=high&&!strike?torsoSurface(order,position,1.18,true):null;
      if(chest)goal.copy(chest.anchor).setY(position.y);
      else if(enemy)order.getWorldPosition(goal);
      const targetDistance=enemy?Math.hypot(goal.x-position.x,goal.z-position.z):Infinity;
      stalk=damp(stalk,enemy?1-smoothstep(targetDistance,4,10):0,5,dt);
      const attackReach=chest?chest.depth+1.16:
        enemy && missedTarget===order?missedDistance:(enemy?.radius??.7)+.70;
      if(!strike && (!pet.selected || enemy)){
        if(!enemy)alongside();
        const distance=Math.hypot(goal.x-position.x,goal.z-position.z);
        const stop=enemy?attackReach:1.4;
        state.destination=distance>stop?new THREE.Vector3(goal.x,position.y,goal.z):null;
        const travelSpeed=enemy?lerp(1.35,6,smoothstep(distance,stop+1,9)):5.2;
        stepBoat(state,zero,dt,travelSpeed,obstacles.concat(sakuraObstacles(position,position.y,.65,1.5,travelSpeed*dt)),{
          boxes:bellFrameObstacles(position,position.y,.65,1.5,7*dt),
          facing:enemy?Math.atan2(position.x-goal.x,position.z-goal.z):null,
          velocityResponse:8,turnResponse:8,
        });
      }
      const onLand=island && recoil.active && groundHeight(position.x,position.z)!==null;
      recoil.stepCompanion(position,dt,.65,1.5,obstacles,onLand?groundHeight:null);
      const ground=island?groundHeight(position.x,position.z):null;
      if(queuedJump&&!strike){jump=duracionSalto;queuedJump=false;}
      jump=Math.max(0,jump-dt);
      position.y=(ground??heroGround??Math.max(0,hero.y))+(jump>0?alturaSalto(1-jump/duracionSalto):0);
      group.rotation.y=state.heading;
      if(!strike && !jump && enemy && cooldown===0 && (!high || chest) && position.distanceTo(goal)<=attackReach+.16)
        startAttack(order,enemy,chest);
      if(strike){
        animateAttack(dt,enemy);
        lastDistance=state.distance;lastHeading=state.heading;gaitSpeed=turn=tailTurn=0;
      }else {model.grupo.position.set(0,0,0);animateTravel(dt);}
      fx.update(time);
    },
    dispose(){fx.dispose();bar.dispose();model?.liberar();group.removeFromParent();},
  };
  return pet;
}
