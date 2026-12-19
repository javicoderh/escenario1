import * as THREE from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/dragon-de-arenisca/modelo.mjs';
import {createHealthBar} from './combat-visuals.js';
import {HUNTING_ZONES,terrainHeight} from './island.js';
import {stepImpact} from './impact-motion.js';
import {ALBA_ENEMIES} from './alba.js';
import {WOOD_GOLEM_ATTACK_INTERVAL} from './shadow-wolves.js';
export {EARTH_DRAGON_HP,EARTH_DRAGON_DAMAGE} from './shadow-wolves.js';

const attackInterval=WOOD_GOLEM_ATTACK_INTERVAL/2;
const sandstone={...ALBA_ENEMIES.sand,zone:HUNTING_ZONES[3],key:'dragonRespawns',attackRate:1};
const lunar={...ALBA_ENEMIES.lunar,zone:HUNTING_ZONES[6],key:'lunarDragonRespawns',attackRate:1.12};
const echo={...ALBA_ENEMIES.echo,zone:HUNTING_ZONES[7],attackRate:1.2};
export const LUNAR_DRAGON_COUNT=lunar.count;
const detectionRadius=12.5, rockRange=22, waveRadius=15, waveSpeed=10;
const rockWindup=.45, stompWindup=.575, recovery=.275;

function createShockwave(){
  const segments=80, positions=new THREE.Float32BufferAttribute((segments+1)*3*3,3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const geometry=new THREE.BufferGeometry(), indices=[], colors=[];
  const directions=Array.from({length:segments+1},(_,i)=>{
    const angle=i*Math.PI*2/segments;
    colors.push(.35,.12,.035,1,.66,.24,.68,.30,.075);
    if(i<segments)for(let row=0;row<2;row++){
      const a=i*3+row;indices.push(a,a+1,a+3,a+1,a+4,a+3);
    }
    return [Math.cos(angle),Math.sin(angle)];
  });
  geometry.setAttribute('position',positions);geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Onda de choque';mesh.frustumCulled=false;mesh.visible=false;
  const struck=new Set(),center=new THREE.Vector3();
  let radius=0;
  return {mesh,
    begin(point){center.copy(point);radius=0;struck.clear();mesh.visible=true;},
    update(dt,victims,onHit){
      if(!mesh.visible)return;
      const before=radius;
      radius=Math.min(waveRadius,radius+dt*waveSpeed);
      directions.forEach(([dx,dz],i)=>{
        for(let row=0;row<3;row++){
          const r=Math.max(0,radius-(2-row)*.38);
          const x=center.x+dx*r,z=center.z+dz*r;
          positions.setXYZ(i*3+row,x,(terrainHeight(x,z)??center.y)+(row===1?.28:.045),z);
        }
      });
      positions.needsUpdate=true;material.opacity=.9*(1-THREE.MathUtils.smoothstep(radius,12.5,waveRadius));
      for(const victim of victims){
        if(!victim || struck.has(victim))continue;
        const distance=Math.hypot(victim.x-center.x,victim.z-center.z);
        const ground=terrainHeight(victim.x,victim.z)??center.y;
        if(distance<=waveRadius && distance+.45>=before && distance-.45<=radius && Math.abs(victim.y-ground)<.95){
          struck.add(victim);onHit(victim);
        }
      }
      if(radius>=waveRadius)mesh.visible=false;
    },
    dispose(){geometry.dispose();material.dispose();},
  };
}

export function createSandstoneDragons(combat,register,damagePlayer,save,renderer=null,now=()=>Date.now()/1000){
  return createDragonEncounter(sandstone,combat,register,damagePlayer,save,renderer,now);
}

export function createLunarDragons(combat,register,damagePlayer,save,renderer=null,now=()=>Date.now()/1000){
  return createDragonEncounter(lunar,combat,register,damagePlayer,save,renderer,now);
}

export function createEcho(combat,register,damagePlayer,save,renderer=null,now=()=>Date.now()/1000){
  return createDragonEncounter(echo,combat,register,damagePlayer,save,renderer,now);
}

function createDragonEncounter(species,combat,register,damagePlayer,save,renderer,now){
  const {zone,hp:maxHp,damage,key,attackRate}=species;
  const boss=species===echo,respawns=boss?[0]:combat[key],isLunar=species!==sandstone;
  const group=new THREE.Group();group.visible=false;
  const texture=renderer?new THREE.TextureLoader().load(new URL('../Fabrica de modelos/modelos/dragon-de-arenisca/referencia.png',import.meta.url).href):null;
  if(texture){texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
  const stoneGeometry=new THREE.DodecahedronGeometry(.32);
  const stoneMaterial=new THREE.MeshStandardMaterial({color:isLunar?0x6386a3:0xc58b59,roughness:1,flatShading:true});
  const aim=new THREE.Vector3(),nearest=new THREE.Vector3(),segment=new THREE.Line3();
  const members=Array.from({length:species.count},(_,i)=>{
    const angle=isLunar ? i*2*Math.PI/LUNAR_DRAGON_COUNT : (i?1:5)*Math.PI/4;
    const r=boss?0:13, x=zone.x+r*Math.sin(angle),z=zone.z-r*Math.cos(angle);
    const model=crearModelo({textura:texture,lunar:isLunar}),bar=createHealthBar(),wave=createShockwave();
    if(boss)model.grupo.scale.multiplyScalar(1.28);
    model.grupo.name=species.name;
    const rock=new THREE.Mesh(stoneGeometry,stoneMaterial);rock.name='Roca de arenisca';rock.visible=false;
    rock.scale.set(1.27,.88,1);
    const heldRock=rock.clone();heldRock.name='Roca en preparación';model.hocico.add(heldRock);
    heldRock.userData.noContact=true;
    group.add(model.grupo,rock,wave.mesh);
    model.grupo.position.set(x,terrainHeight(x,z),z);
    model.grupo.rotation.y=(i?1:-1)*Math.PI/4;
    model.grupo.add(bar.sprite);bar.sprite.position.y=4.15;
    const enemy={x,y:model.grupo.position.y,z,maxHp,hp:respawns[i]?0:maxHp,mass:isLunar?460:360,
      attackDamage:damage,attackInterval:attackInterval/attackRate,species:species.id,armor:species.armor,resistance:species.resistance,xp:species.xp,radius:boss?2.1:1.65,centerY:boss?2:1.55};
    const member={model,bar,wave,rock,heldRock,enemy,unregister:null,engaged:false,shots:0,action:null,
      elapsed:0,wait:0,flight:0,flightDuration:0,launch:new THREE.Vector3(),landing:new THREE.Vector3()};
    enemy.onHit=()=>{
      if(enemy.hp>0){member.engaged=true;return;}
      Object.assign(enemy,{x,y:terrainHeight(x,z),z,motion:null});
      model.grupo.position.copy(enemy);
      respawns[i]=boss?Infinity:now()+30;
      member.unregister?.();member.unregister=null;member.engaged=false;
      model.grupo.visible=wave.mesh.visible=rock.visible=heldRock.visible=false;
      member.flightDuration=0;member.shots=0;member.action=null;member.wait=.6;
      if(!boss)save(combat);
    };
    return member;
  });
  function advanceRock(m,dt,victims){
    if(!m.flightDuration)return;
    m.flight=Math.min(m.flightDuration,m.flight+dt);
    const t=m.flight/m.flightDuration;
    segment.start.copy(m.rock.position);
    segment.end.lerpVectors(m.launch,m.landing,t);
    segment.end.y+=4*t*(1-t)*Math.min(2.8,m.flightDuration*1.6);
    m.rock.position.copy(segment.end);m.rock.rotation.x+=5*dt;m.rock.rotation.z+=3*dt;
    let first=null,earliest=Infinity;
    for(const victim of victims){
      if(!victim || m.model.grupo.position.distanceTo(victim)>rockRange)continue;
      aim.copy(victim).y+=.8;
      const along=segment.closestPointToPointParameter(aim,true);
      if(along<earliest && segment.at(along,nearest).distanceToSquared(aim)<.8**2){first=victim;earliest=along;}
    }
    if(first)damagePlayer(damage,'physical',m.enemy,first);
    if(first || t===1){m.flightDuration=0;m.rock.visible=false;}
  }
  function animateAttack(m,dt,target){
    const stomp=m.action==='pisoton',windup=stomp?stompWindup:rockWindup;
    const before=m.elapsed;
    m.elapsed+=dt;
    const phase=m.elapsed<windup?.5*m.elapsed/windup:.5+.5*Math.min(1,(m.elapsed-windup)/recovery);
    if(before<windup && m.elapsed>=windup){
      m.model.posar(m.action,.5);
      if(stomp){
        m.model.impacto.getWorldPosition(aim);m.wave.begin(aim);m.shots=0;
      }else if(target){
        m.model.hocico.getWorldPosition(m.launch);m.rock.position.copy(m.launch);
        m.rock.visible=true;
        m.landing.copy(target).y+=.8;
        m.flight=0;m.flightDuration=Math.max(.32,m.launch.distanceTo(m.landing)/11);
        m.shots++;
      }else m.rock.visible=false;
    }
    m.model.posar(m.action,phase);
    m.heldRock.visible=!stomp && m.elapsed<windup;
    if(m.heldRock.visible)m.heldRock.scale.set(1.27,.88,1).multiplyScalar(.25+.75*m.elapsed/windup);
    if(m.elapsed>=windup+recovery)m.action=null;
  }
  let time=0;
  return {group,
    update(visible,active,dt,hero,chooseTarget,pet=null,allies=[]){
      const victims=[hero,pet,...allies];
      group.visible=visible;if(!visible)return;
      if(active)time+=dt;
      for(const [i,m] of members.entries()){
        const {enemy,model}=m;
        if(active && enemy.motion){stepImpact(enemy,dt);model.grupo.position.copy(enemy);}
        if(active && enemy.hp<=0 && now()>=respawns[i]){
          enemy.hp=maxHp;respawns[i]=0;
        }
        model.grupo.visible=enemy.hp>0;
        if(!model.grupo.visible)continue;
        m.unregister??=register(model.grupo,enemy);m.bar.update(enemy.hp,maxHp);
        if(!active || dt<=0)continue;
        advanceRock(m,dt*attackRate,victims);
        m.wave.update(dt,victims,v=>damagePlayer(damage*1.5,'magic',enemy,v));
        if(enemy.dragonStun>0)continue;
        const target=chooseTarget?chooseTarget(enemy,hero):hero;
        const reach=m.engaged?rockRange:detectionRadius;
        const inRange=target && model.grupo.position.distanceTo(target)<=reach;
        if(!inRange)m.engaged=false;
        const attackDt=dt*attackRate*(1-(enemy.graveCurse?.slow??0))*(1-(enemy.dragonSlow??0));
        m.wait=Math.max(0,m.wait-attackDt);
        if(m.action){animateAttack(m,attackDt,inRange?target:null);continue;}
        model.posar('reposo',(time*.34+i*.37)%1);
        const readyToCast=m.shots>=3 || m.flightDuration-m.flight<=rockWindup;
        if(inRange && m.wait<1e-8 && readyToCast){
          model.grupo.rotation.y=Math.atan2(enemy.x-target.x,enemy.z-target.z);
          m.engaged=true;m.action=m.shots>=3?'pisoton':'disparo';m.elapsed=0;m.wait=attackInterval;
        }
      }
    },
    dispose(){
      for(const m of members){m.unregister?.();m.heldRock.removeFromParent();m.bar.sprite.removeFromParent();m.bar.dispose();m.model.liberar();m.wave.dispose();}
      stoneGeometry.dispose();stoneMaterial.dispose();texture?.dispose();group.removeFromParent();
    },
  };
}
