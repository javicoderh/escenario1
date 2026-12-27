import {deathOf,huntNow} from './hunt-time.js';
import {revive} from './respawn.js';
import * as THREE from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/dragon-de-arenisca/modelo.mjs';
import {createHealthBar} from './combat-visuals.js';
import {HUNTING_ZONES,terrainHeight} from './island.js';
import {stepImpact} from './impact-motion.js';
import {groundedPose} from './creature-pose.js';
import {createContactTracker} from './melee-contact.js';
import {bindMovingBody} from './torso-contact.js';
import {supportHeight} from './physics/shaman-feet.js';
import {groundPath,waveContact} from './physics/ground-wave.js';
import {firstCrossing} from './physics/projectile.js';
import {ALBA_ENEMIES} from './alba.js';
import {WOOD_GOLEM_ATTACK_INTERVAL} from './shadow-wolves.js';
export {EARTH_DRAGON_HP,EARTH_DRAGON_DAMAGE} from './shadow-wolves.js';

const attackInterval=WOOD_GOLEM_ATTACK_INTERVAL/2;
const sandstone={...ALBA_ENEMIES.sand,zone:HUNTING_ZONES[3],key:'dragonRespawns',attackRate:1};
const lunar={...ALBA_ENEMIES.lunar,zone:HUNTING_ZONES[6],key:'lunarDragonRespawns',attackRate:1.12};
// Se conserva el nombre público del encuentro para las partidas del Alba.
export {createBaphomet as createEcho} from './baphomet.js';
export const LUNAR_DRAGON_COUNT=lunar.count;
const detectionRadius=12.5, rockRange=22, waveRadius=15, waveSpeed=10;
const rockWindup=.45, stompWindup=.575, recovery=.275;
const rockLock=rockWindup*.67;
const {clamp,smoothstep}=THREE.MathUtils;

function createShockwave(lunar){
  const segments=80, positions=new THREE.Float32BufferAttribute((segments+1)*3*3,3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const geometry=new THREE.BufferGeometry(), indices=[], colors=[];
  const directions=Array.from({length:segments+1},(_,i)=>{
    const angle=i*Math.PI*2/segments;
    if(lunar)colors.push(.12,.18,.43,.68,.94,1,.23,.42,.86);
    else colors.push(.35,.12,.035,1,.66,.24,.68,.30,.075);
    if(i<segments)for(let row=0;row<2;row++){
      const a=i*3+row;indices.push(a,a+1,a+3,a+1,a+4,a+3);
    }
    return [Math.cos(angle),Math.sin(angle)];
  });
  geometry.setAttribute('position',positions);geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.index.setUsage(THREE.DynamicDrawUsage);
  const limits=new Float32Array(segments+1);
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Onda de choque';mesh.frustumCulled=false;mesh.visible=false;
  const struck=new Set(),center=new THREE.Vector3();
  const start=new THREE.Vector3(),end=new THREE.Vector3(),at=new THREE.Vector3();
  let radius=0;
  return {mesh,
    begin(point){
      const ground=supportHeight(point.x,point.z);
      if(ground==null || Math.abs(ground-point.y)>.025)return;
      center.copy(point).y=ground;
      radius=0;struck.clear();mesh.visible=true;
      geometry.setDrawRange(0,0);
      // Medir el terreno una vez por frente. Excluir los triángulos que
      // unirían las dos orillas y conservar la franja en el lado de origen.
      directions.forEach(([dx,dz],i)=>{
        let last=ground;
        limits[i]=0;
        for(let j=1;j<=45;j++){
          const r=j/3;
          const y=supportHeight(center.x+dx*r,center.z+dz*r);
          if(y==null||Math.abs(y-last)>.65)break;
          last=y;limits[i]=r;
        }
      });
    },
    update(dt,from,victims,previous,onHit){
      if(!mesh.visible)return;
      const before=radius;
      radius=Math.min(waveRadius,radius+dt*(1-from)*waveSpeed);
      const to=dt>0?Math.min(1,from+(radius-before)/(dt*waveSpeed)):from;
      let count=0;
      directions.forEach(([dx,dz],i)=>{
        if(i<segments && radius-.76<Math.min(limits[i],limits[i+1])){
          for(let k=0;k<12;k++)geometry.index.array[count++]=indices[12*i+k];
        }
        for(let row=0;row<3;row++){
          const r=Math.min(limits[i],Math.max(0,radius-(2-row)*.38));
          const x=center.x+dx*r,z=center.z+dz*r;
          positions.setXYZ(i*3+row,x,(supportHeight(x,z)??center.y)+(row===1?.28:.045),z);
        }
      });
      geometry.index.needsUpdate=true;
      geometry.setDrawRange(0,count);
      positions.needsUpdate=true;material.opacity=.9*(1-THREE.MathUtils.smoothstep(radius,12.5,waveRadius));
      for(const victim of victims){
        if(!victim || struck.has(victim))continue;
        const last=previous.get(victim)??victim;
        start.lerpVectors(last,victim,from);end.lerpVectors(last,victim,to);
        const t=waveContact(center,start,end,.45,before,radius);
        if(t==null)continue;
        at.lerpVectors(start,end,t);
        const distance=Math.hypot(at.x-center.x,at.z-center.z);
        if(distance>waveRadius)continue;
        const dx=(at.x-center.x)/(distance||1),dz=(at.z-center.z)/(distance||1);
        const ground=groundPath(center,dx,dz,distance);
        if(ground!=null && Math.abs(at.y-ground)<.95){
          const point=new THREE.Vector3(at.x,ground+.08,at.z);
          struck.add(victim);onHit(victim,center,point);
        }
      }
      if(radius>=waveRadius)mesh.visible=false;
    },
    dispose(){geometry.dispose();material.dispose();},
  };
}

export function createSandstoneDragons(combat,register,damagePlayer,save,renderer=null,now=huntNow){
  return createDragonEncounter(sandstone,combat,register,damagePlayer,save,renderer,now);
}

export function createLunarDragons(combat,register,damagePlayer,save,renderer=null,now=huntNow){
  return createDragonEncounter(lunar,combat,register,damagePlayer,save,renderer,now);
}

function createDragonEncounter(species,combat,register,damagePlayer,save,renderer,now){
  const {zone,hp:maxHp,damage,key,attackRate}=species;
  const respawns=combat[key],isLunar=species!==sandstone;
  const group=new THREE.Group();group.visible=false;
  const texture=renderer?new THREE.TextureLoader().load(new URL('../Fabrica de modelos/modelos/dragon-de-arenisca/referencia.png',import.meta.url).href):null;
  if(texture){texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
  const stoneGeometry=new THREE.DodecahedronGeometry(.32);
  const stoneMaterial=new THREE.MeshStandardMaterial({color:isLunar?0x6386a3:0xc58b59,roughness:1,flatShading:true});
  const previous=new Map();
  const aim=new THREE.Vector3(),end=new THREE.Vector3(),relative=new THREE.Vector3(),travel=new THREE.Vector3();
  const startBody=new THREE.Vector3(),endBody=new THREE.Vector3(),at=new THREE.Vector3();
  const members=Array.from({length:species.count},(_,i)=>{
    const angle=isLunar ? i*2*Math.PI/LUNAR_DRAGON_COUNT : (i?1:5)*Math.PI/4;
    const r=13, x=zone.x+r*Math.sin(angle),z=zone.z-r*Math.cos(angle);
    const model=crearModelo({textura:texture,lunar:isLunar}),bar=createHealthBar(),wave=createShockwave(isLunar);
    model.grupo.name=species.name;
    const rock=new THREE.Mesh(stoneGeometry,stoneMaterial);rock.name='Roca de arenisca';rock.visible=false;
    rock.scale.set(1.27,.88,1);
    const heldRock=rock.clone();heldRock.name='Roca en preparación';model.hocico.add(heldRock);
    heldRock.userData.noContact=true;
    group.add(model.grupo,rock,wave.mesh);
    model.grupo.position.set(x,terrainHeight(x,z),z);
    model.grupo.rotation.y=(i?1:-1)*Math.PI/4;
    model.grupo.add(bar.sprite);bar.sprite.position.y=4.15;
    const enemy={index:i,home:{x,z},x,y:model.grupo.position.y,z,maxHp,hp:respawns[i]?0:maxHp,mass:isLunar?460:360,
      attackDamage:damage,attackInterval:attackInterval/attackRate,species:species.id,armor:species.armor,resistance:species.resistance,xp:species.xp,radius:1.65,centerY:1.55};
    const stance=groundedPose(model,enemy,isLunar?7.1:6.5);
    stance.reset();
    const tracker=createContactTracker(model.pecho);
    bindMovingBody(model.grupo,model.nucleo,.12,tracker,-.88);
    const member={model,bar,wave,rock,heldRock,enemy,unregister:null,engaged:false,shots:0,action:null,
      stance,tracker,resetFrame:true,target:null,mark:new THREE.Vector3(),origin:new THREE.Vector3(),
      elapsed:0,wait:0,flight:0,flightDuration:0,launch:new THREE.Vector3(),landing:new THREE.Vector3()};
    enemy.onHit=()=>{
      if(enemy.hp>0){member.engaged=true;return;}
      if(respawns[i])return;
      respawns[i]=deathOf(enemy,now()).respawnAt;
      enemy.motion=null;
      member.unregister?.();member.unregister=null;member.engaged=false;
      model.grupo.visible=wave.mesh.visible=rock.visible=heldRock.visible=false;
      member.flightDuration=member.elapsed=member.flight=0;member.shots=0;member.action=member.target=null;member.wait=.6;
      save(combat);
    };
    return member;
  });
  // Recortar el vuelo y el recorrido de cada blanco al mismo intervalo.
  // Al preparar otra roca, sólo cambia la marca de la nueva descarga.
  function advanceRock(m,dt,victims,from=0){
    if(!m.flightDuration)return;
    const step=Math.min(m.flightDuration-m.flight,dt*attackRate*(1-from));
    const to=Math.min(1,from+step/(dt*attackRate));
    m.flight+=step;
    const t=m.flight/m.flightDuration;
    const start=m.rock.position;
    end.lerpVectors(m.launch,m.landing,t);
    end.y+=4*t*(1-t)*Math.min(2.8,m.flightDuration*1.6);
    let first=null,earliest=Infinity;
    for(const victim of victims){
      if(!victim)continue;
      const last=previous.get(victim)??victim;
      startBody.lerpVectors(last,victim,from);
      endBody.lerpVectors(last,victim,to);
      relative.subVectors(start,startBody).y-=.8;
      travel.subVectors(end,start).add(startBody).sub(endBody);
      const hit=firstCrossing(relative,travel,.8);
      if(hit>1 || hit>=earliest)continue;
      at.lerpVectors(startBody,endBody,hit);
      if(at.distanceToSquared(m.origin)>rockRange**2)continue;
      first=victim;earliest=hit;
    }
    m.rock.rotation.x+=5*step;m.rock.rotation.z+=3*step;
    if(first){
      const contact=at.lerpVectors(start,end,earliest).clone();
      damagePlayer(damage,'physical',m.enemy,first,contact,
        {direction:new THREE.Vector3().subVectors(end,start),power:isLunar?1.55:1.4});
    }
    start.copy(end);
    if(first || t>=1-1e-9){m.flightDuration=0;m.rock.visible=false;}
  }

  function faceMark(m,before,duration){
    const dx=m.enemy.x-m.mark.x,dz=m.enemy.z-m.mark.z;
    if(Math.hypot(dx,dz)<.01)return;
    const rotation=m.model.grupo.rotation;
    const diff=Math.atan2(dx,dz)-rotation.y;
    const a=smoothstep(before,0,duration),b=smoothstep(m.elapsed,0,duration);
    const weight=b===1?1:(b-a)/(1-a);
    rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*weight;
  }

  function animateAttack(m,dt,attackDt,elapsed,victims,respiro){
    const stomp=m.action==='pisoton',windup=stomp?stompWindup:rockWindup;
    const before=m.elapsed;
    m.elapsed+=elapsed;
    if(attackDt>0 && Math.abs(m.elapsed-windup)<1e-9)m.elapsed=windup;
    if(attackDt>0 && !stomp && before<rockLock){
      const target=m.target;
      if(target && victims.includes(target) && m.model.grupo.position.distanceTo(target)<=rockRange){
        const fraction=clamp(1-(m.elapsed-rockLock)/attackDt,0,1);
        m.mark.lerpVectors(previous.get(target)??target,target,fraction).y+=.8;
      }
      faceMark(m,before,rockLock);
    }else if(attackDt>0 && stomp && before<.18)faceMark(m,before,.18);
    const pose=m.stance.update(dt);
    pose.respiro=respiro;
    const release=before<windup && m.elapsed>=windup;
    const phase=m.elapsed<windup?.5*m.elapsed/windup:.5+.5*Math.min(1,(m.elapsed-windup)/recovery);
    let waveFrom=0;
    if(release){
      // Muestrear el anclaje justo en el acento, incluso si el cuadro
      // termina durante la recuperación.
      const from=clamp(1-(m.elapsed-windup)/attackDt,0,1);
      m.model.posar(m.action,.5,pose);
      if(stomp){
        m.model.impacto.getWorldPosition(aim);
        m.wave.begin(aim);waveFrom=from;m.shots=0;
      }else{
        m.model.hocico.getWorldPosition(m.launch);
        m.model.hocico.getWorldQuaternion(m.rock.quaternion);
        m.origin.copy(m.enemy);m.landing.copy(m.mark);
        m.rock.position.copy(m.launch);m.rock.visible=true;
        m.flight=0;m.flightDuration=Math.max(.32,m.launch.distanceTo(m.landing)/11);
        m.shots++;
        advanceRock(m,dt,victims,from);
      }
      m.target=null;
    }
    m.model.posar(m.action,phase,pose);
    m.heldRock.visible=!stomp && m.elapsed<windup;
    if(m.heldRock.visible){
      const progress=m.elapsed/windup;
      m.heldRock.scale.set(1.27,.88,1).multiplyScalar(.25+.75*smoothstep(progress,0,.67));
    }
    if(m.elapsed>=windup+recovery)m.action=null;
    return waveFrom;
  }
  let time=0;
  return {group,
    update(visible,active,dt,hero,chooseTarget,pet=null,allies=[],occupants){
      const victims=[hero,pet,...allies];
      group.visible=visible;
      if(!visible || !active)previous.clear();
      if(!visible)return;
      if(active)time+=dt;
      for(const [i,m] of members.entries()){
        const {enemy,model}=m;
        if(active && enemy.motion){
          stepImpact(enemy,dt);
          model.grupo.position.copy(enemy);
        }
        if(active && enemy.hp<=0 && now()>=respawns[i] &&
          revive(enemy,enemy.home,occupants?.()??[...victims,...members.map(m=>m.enemy)])){
          respawns[i]=0;
          model.grupo.position.copy(enemy);model.grupo.rotation.set(0,(i?1:-1)*Math.PI/4,0);
          model.posar('reposo',0);
          m.stance.reset();m.resetFrame=true;
        }
        model.grupo.visible=enemy.hp>0;
        if(!model.grupo.visible)continue;
        m.unregister??=register(model.grupo,enemy);m.bar.update(enemy.hp,maxHp);
        if(!active || dt<=0)continue;
        advanceRock(m,dt,victims);
        const target=chooseTarget?chooseTarget(enemy,hero):hero;
        const reach=m.engaged?rockRange:detectionRadius;
        const inRange=target && model.grupo.position.distanceTo(target)<=reach;
        const attackDt=enemy.dragonStun>0?0:dt*attackRate*(1-(enemy.graveCurse?.slow??0))*(1-(enemy.dragonSlow??0));
        if(attackDt>0 && !inRange)m.engaged=false;
        const wait=m.wait;
        m.wait=Math.max(0,wait-attackDt);
        let elapsed=attackDt,waveFrom=0;
        if(!m.action && inRange && attackDt>0 && m.wait<1e-9){
          elapsed=Math.max(0,attackDt-wait);
          // Puede preparar la siguiente roca mientras la anterior termina
          // su arco. Reservar el instante de salida para una sola piedra.
          if(m.shots>=3 || m.flightDuration-m.flight<=rockWindup-elapsed){
            m.mark.copy(target).y+=.8;
            m.target=target;m.engaged=true;
            m.action=m.shots>=3?'pisoton':'disparo';m.elapsed=0;
            m.wait=attackInterval-elapsed;
          }
        }
        const respiro=(time*.34+i*.37)%1;
        if(m.action)waveFrom=animateAttack(m,dt,attackDt,elapsed,victims,respiro);
        else{
          const pose=m.stance.update(dt);
          pose.respiro=respiro;
          model.posar('reposo',respiro,pose);
        }
        m.tracker.frame(m.resetFrame);
        m.resetFrame=false;
        m.wave.update(dt,waveFrom,victims,previous,(v,center,point)=>damagePlayer(damage*1.5,'magic',enemy,v,point,
          {direction:new THREE.Vector3().subVectors(point,center),power:isLunar?2.12:1.95}));
      }
      if(active && dt>0){
        for(const v of previous.keys())if(!victims.includes(v))previous.delete(v);
        for(const v of victims){
          if(!v)continue;
          if(!previous.has(v))previous.set(v,new THREE.Vector3());
          previous.get(v).copy(v);
        }
      }
    },
    dispose(){
      for(const m of members){m.unregister?.();m.heldRock.removeFromParent();m.bar.sprite.removeFromParent();m.bar.dispose();m.model.liberar();m.wave.dispose();}
      stoneGeometry.dispose();stoneMaterial.dispose();texture?.dispose();group.removeFromParent();
    },
  };
}
