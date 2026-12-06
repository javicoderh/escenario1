import * as THREE from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/lobo-espiritu-negro/modelo.mjs';
import {companionRankBonus,experienceProgress,rollPhysicalHit} from './combat.js';
import {stepBoat,relocateBoat,moveBoatWithCollisions} from './boat-motion.js';
import {groundHeight} from './island.js';
import {createHealthBar} from './combat-visuals.js';
import {createWolfAttackEffects} from './wolf-attack-effects.js';

const attacks=[
  {pose:'arañazo', multiplier:.8, duration:.46, contact:.54},
  {pose:'mordida', multiplier:1, duration:.52, contact:.55},
  {pose:'dash', multiplier:1.2, duration:.63, contact:.58},
];
const {clamp,damp,lerp,smoothstep}=THREE.MathUtils;

export function createWolfCompanion(combat,hitTarget,renderer,random=Math.random){
  const bar=createHealthBar(), group=new THREE.Group(), position=group.position;
  group.name='Lobo espíritu negro';
  let model=null, textura=null;
  group.add(bar.sprite);bar.sprite.position.y=1.44;group.visible=false;
  const fx=createWolfAttackEffects(), tips=Array.from({length:4},()=>new THREE.Vector3());
  const ray=new THREE.Raycaster(), solids=[], intersections=[], normalMatrix=new THREE.Matrix3();
  const surfacePoint=new THREE.Vector3(),surfaceNormal=new THREE.Vector3(),localContact=new THREE.Vector3();
  const reach=new THREE.Vector3(),correction=new THREE.Vector3(),tip=new THREE.Vector3(),aim=new THREE.Vector3();
  let claws,upperFang,lowerFang,nose,missedTarget=null;
  const state={position,velocity:new THREE.Vector3(),heading:0,destination:null,distance:0,radius:.65};
  const goal=new THREE.Vector3(), dashStep=new THREE.Vector3(), zero={x:0,z:0};
  let hp=0,maxHp=0,regen=0,revive=0,cooldown=0,time=0,jump=0,ready=false,manualTarget=null;
  let aboard=false,strike=null,gaitPhase=0,gaitSpeed=0,lastDistance=0;
  let stats={level:1,agi:0,str:0,damage:0,canCrit:false};

  function animateTravel(dt){
    const distance=state.distance-lastDistance;
    lastDistance=state.distance;
    gaitSpeed=damp(gaitSpeed,distance/dt,14,dt);
    const mezcla=smoothstep(gaitSpeed,1.45,3.8);
    const longitud=lerp(.55,1.32,smoothstep(gaitSpeed,.4,5.2));
    gaitPhase=(gaitPhase+distance/longitud)%1;
    if(gaitSpeed<.04)model.posar('reposo',(time*.65)%1);
    else model.posar(mezcla>.5?'trote':'caminata',gaitPhase,{
      mezcla,longitud,impulso:clamp(gaitSpeed/.45,0,1),
    });
  }

  function startAttack(order,enemy,heroStats){
    const style=attacks[Math.floor(random()*attacks.length)];
    const interval=heroStats.interval/(1+stats.agi*.025);
    const dx=goal.x-position.x,dz=goal.z-position.z,range=Math.hypot(dx,dz);
    if(range>.001)state.heading=Math.atan2(-dx,-dz);
    state.velocity.set(0,0,0);
    state.destination=null;
    cooldown=interval;
    strike={order,style,damage:stats.damage*style.multiplier,canCrit:stats.canCrit,duration:Math.min(interval,style.duration),
      phase:0,dashDistance:clamp(range-(enemy.radius??.7)-.32,0,.9)};
    group.rotation.y=state.heading;
    model.grupo.position.set(0,0,0);
    model.posar(style.pose,style.contact);
    strike.tip=style.pose==='arañazo'?claws[1]:style.pose==='mordida'?upperFang:nose;
    group.worldToLocal(strike.tip.getWorldPosition(reach));
    findSurface(enemy);
    fx.begin(style.pose);
  }

  // Intersect the facing skin at the height of the animated claw or muzzle.
  // Aim towards the torso if the first ray passes between a tall enemy's legs.
  function findSurface(enemy){
    const object=strike.order,radius=enemy.radius??.7,centerY=enemy.centerY??radius;
    object.updateWorldMatrix(true,true);
    object.getWorldPosition(goal);
    strike.tip.getWorldPosition(tip);
    const height=clamp(tip.y,goal.y+.12,goal.y+centerY*1.6);
    ray.ray.direction.set(goal.x-position.x,0,goal.z-position.z);
    if(ray.ray.direction.lengthSq()<.0001)ray.ray.direction.set(-Math.sin(state.heading),0,-Math.cos(state.heading));
    ray.ray.direction.normalize();
    ray.ray.origin.copy(goal).addScaledVector(ray.ray.direction,-(radius*3+1));
    ray.ray.origin.y=height;
    solids.length=intersections.length=0;
    object.traverseVisible(part=>{if(part.isMesh && part.material?.blending!==THREE.AdditiveBlending)solids.push(part);});
    ray.intersectObjects(solids,false,intersections);
    if(!intersections.length && solids.length){
      aim.copy(goal);aim.y+=centerY;
      ray.ray.direction.subVectors(aim,ray.ray.origin).normalize();
      ray.intersectObjects(solids,false,intersections);
    }
    if(intersections.length){
      const hit=intersections[0];
      surfacePoint.copy(hit.point);
      surfaceNormal.copy(hit.face.normal).applyMatrix3(normalMatrix.getNormalMatrix(hit.object.matrixWorld)).normalize();
      if(surfaceNormal.dot(ray.ray.direction)>0)surfaceNormal.negate();
    }else{
      surfaceNormal.set(ray.ray.origin.x-goal.x,0,ray.ray.origin.z-goal.z).normalize();
      surfacePoint.copy(goal).addScaledVector(surfaceNormal,radius);surfacePoint.y=height;
    }
    object.worldToLocal(localContact.copy(surfacePoint));
  }

  function poseAttack(phase,sampleTime){
    const {style,order}=strike;
    order.localToWorld(surfacePoint.copy(localContact));
    group.worldToLocal(correction.copy(surfacePoint)).sub(reach);
    correction.z=clamp(correction.z,-.68,.19);
    correction.y=clamp(correction.y,-.04,.55);
    correction.x=clamp(correction.x,-.28,.28);
    const weight=smoothstep(phase,.12,style.contact)*(1-smoothstep(phase,style.contact,.94));
    model.grupo.position.copy(correction).multiplyScalar(weight);
    model.posar(style.pose,phase);
    if(phase<.14 || phase>.78 || style.pose==='dash')return;
    if(style.pose==='arañazo'){
      for(let i=0;i<3;i++)claws[i].localToWorld(tips[i].set((i-1)*.043,(i-1)*.036,0));
    }else{
      for(let i=0;i<4;i++){
        const jaw=i<2?upperFang:lowerFang;
        jaw.localToWorld(tips[i].set((i%2?1:-1)*.055,0,0));
      }
    }
    fx.trace(sampleTime,tips);
  }

  function animateAttack(dt,enemy,obstacles){
    const {style,phase:previous}=strike;
    const phase=Math.min(1,previous+dt/strike.duration);
    if(style.pose==='dash'){
      const advance=smoothstep(phase,.25,style.contact)-smoothstep(previous,.25,style.contact);
      if(advance>0){
        dashStep.set(-Math.sin(state.heading),0,-Math.cos(state.heading)).multiplyScalar(strike.dashDistance*advance);
        moveBoatWithCollisions(state,dashStep,obstacles);
      }
    }
    if(previous<style.contact && phase>=style.contact){
      findSurface(enemy);
      poseAttack(style.contact,time-(phase-style.contact)*strike.duration);
      strike.tip.getWorldPosition(tip);
      const nearSkin=tip.distanceTo(surfacePoint)<.30;
      const inside=aim.subVectors(tip,surfacePoint).dot(surfaceNormal)<0 &&
        tip.distanceTo(surfacePoint)<(enemy.radius??.7) && Math.abs(tip.y-surfacePoint.y)<.35;
      if(nearSkin || inside){
        const hit=rollPhysicalHit(strike.damage,random,strike.canCrit);
        fx.impact(time,strike.order,surfacePoint,surfaceNormal,style.pose);
        hitTarget(strike.order,hit.damage,'physical',hit.critical,surfacePoint);
        missedTarget=null;
      }else missedTarget=strike.order;
    }
    poseAttack(phase,time);
    strike.phase=phase;
    if(phase===1)strike=null;
  }

  const pet={group,effects:fx.group,state,selected:false,
    get alive(){return group.visible && hp>0;},
    get deployed(){return pet.alive && !aboard;},
    get snapshot(){return {...stats,hp:Math.ceil(hp),maxHp,regen,selected:pet.selected,auto:combat.petAuto};},
    order(target){if(!pet.deployed)return;manualTarget=target;state.destination=null;},
    clear(){manualTarget=null;strike=null;missedTarget=null;state.destination=null;state.velocity.set(0,0,0);fx.clear();model?.grupo.position.set(0,0,0);},
    jump(){if(pet.deployed && jump===0)jump=.8;},
    receive(amount){
      if(!pet.deployed)return 0;
      const dealt=Math.min(amount,hp);hp-=dealt;
      if(hp<=0){revive=12;group.visible=false;pet.selected=false;pet.clear();}
      return dealt;
    },
    move(input,dt,sprint,obstacles){
      if(!pet.deployed)return;
      if(input.x || input.z){manualTarget=null;strike=null;}
      if(strike || manualTarget)return;
      stepBoat(state,input,dt,sprint?6.2:4.6,obstacles,{velocityResponse:18,turnResponse:16});
    },
    update(dt,enabled,hero,heroStats,target,findTarget,obstacles,island,onDeck=false){
      if(!enabled || !combat.ranks.companion || combat.hp<=0){
        group.visible=false;
        if(combat.hp<=0)ready=false;
        pet.selected=false;pet.clear();
        return;
      }
      if(!model){
        if(renderer){
          textura=new THREE.TextureLoader().load(new URL('../Fabrica de modelos/modelos/lobo-espiritu-negro/referencia.png',import.meta.url).href);
          textura.colorSpace=THREE.SRGBColorSpace;
          textura.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
        }
        model=crearModelo({textura});group.add(model.grupo);
        claws=[-1,0,1].map(i=>model.grupo.getObjectByName('Garra '+i));
        upperFang=model.grupo.getObjectByName('Colmillo superior');
        lowerFang=model.grupo.getObjectByName('Colmillo inferior');nose=model.grupo.getObjectByName('Nariz');
      }
      const level=experienceProgress(combat.petXp).level;
      const bonus=companionRankBonus(combat.ranks.companion);
      stats={level,agi:5*(level-1)+bonus.agi,str:2*(level-1),
        damage:heroStats.damage*(1+bonus.damagePercent/100),canCrit:bonus.canCrit};
      const nextMax=heroStats.maxHp*1.25;
      if(nextMax!==maxHp && ready && hp>0)hp=Math.min(nextMax,hp+Math.max(0,nextMax-maxHp));
      maxHp=nextMax;regen=heroStats.hpRegen*1.5+stats.str*.08;
      const alongside=()=>goal.set(hero.x+2,hero.y,hero.z+1.3);
      const changedMode=onDeck!==aboard;
      if(changedMode){
        aboard=onDeck;pet.selected=false;pet.clear();jump=0;
        lastDistance=state.distance;gaitSpeed=0;gaitPhase=0;
      }
      revive=Math.max(0,revive-dt);
      if(revive>0)return;
      if(!aboard && (changedMode || !ready || hp<=0)){
        relocateBoat(state,alongside());
        model.posar('reposo',0);
      }
      if(!ready || hp<=0){hp=maxHp;ready=true;}
      group.visible=true;
      bar.sprite.visible=!aboard;
      hp=Math.min(maxHp,hp+regen*dt);
      bar.update(hp,maxHp);
      cooldown=Math.max(0,cooldown-dt);
      time+=dt;
      if(aboard){
        position.set(.38,.373,-.035);
        group.rotation.set(0,0,0);
        model.posar('echado',(time*.26)%1);
        return;
      }
      if(!dt)return;
      if(!pet.selected && position.distanceTo(hero)>36)relocateBoat(state,alongside());
      const order=combat.petAuto?target:manualTarget;
      const enemy=findTarget(order);
      if(strike && strike.phase<strike.style.contact && (strike.order!==order || !enemy))strike=null;
      if(manualTarget && !combat.petAuto && !enemy){manualTarget=null;state.destination=null;}
      if(enemy)order.getWorldPosition(goal);
      const attackReach=(enemy?.radius??.7)+(missedTarget===order ? .35 : .70);
      if(!strike && (!pet.selected || enemy)){
        if(!enemy)alongside();
        const distance=Math.hypot(goal.x-position.x,goal.z-position.z);
        const stop=enemy?attackReach:1.4;
        state.destination=distance>stop?new THREE.Vector3(goal.x,position.y,goal.z):null;
        stepBoat(state,zero,dt,enemy?6:5.2,obstacles,{
          facing:enemy?Math.atan2(position.x-goal.x,position.z-goal.z):null,
        });
      }
      const ground=island?groundHeight(position.x,position.z):null;
      jump=Math.max(0,jump-dt);
      position.y=(ground??Math.max(0,hero.y))+(jump>0?1.45*Math.sin(Math.PI*jump/.8):0);
      if(!strike && enemy && cooldown===0 && position.distanceTo(goal)<=attackReach+.16)
        startAttack(order,enemy,heroStats);
      if(strike){
        animateAttack(dt,enemy,obstacles);
        lastDistance=state.distance;gaitSpeed=0;
      }else {model.grupo.position.set(0,0,0);animateTravel(dt);}
      fx.update(time);
      group.rotation.y=state.heading;
    },
    dispose(){fx.dispose();bar.dispose();model?.liberar();textura?.dispose();group.removeFromParent();},
  };
  return pet;
}
