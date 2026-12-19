import * as THREE from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/lobo-de-sombras/modelo.mjs';
import {crearModelo as crearGolem} from '../Fabrica de modelos/modelos/golem-de-madera/modelo.mjs';
import {HUNTING_ZONES, terrainHeight} from './island.js';
import {SLIME_HP, SLIME_DAMAGE, SLIME_XP} from './ruby-hunt.js';
import {createHealthBar} from './combat-visuals.js';
import {stepImpact} from './impact-motion.js';

const count=5, respawnSeconds=30;
const windup=.65, recovery=.40, interval=2.7;
const maxHp=SLIME_HP*7, damage=SLIME_DAMAGE*1.2;
const wolf={zone:HUNTING_ZONES[1],createModel:crearModelo,saveKey:'wolfRespawns',maxHp,damage,xp:SLIME_XP*2,
  radius:.91,centerY:.87,barY:2.05,shotSize:.16,shotColor:0xbf83ff,haloColor:0x8351ee};
const golem={...wolf,zone:HUNTING_ZONES[2],createModel:crearGolem,saveKey:'golemRespawns',maxHp:maxHp*15,damage:damage*1.3*5,xp:wolf.xp*5,
  radius:1.35,centerY:1.65,barY:3.65,shotSize:.25,shotColor:0xffc45b,haloColor:0xe88728,damageType:'magic',attackRange:16};

export const WOOD_GOLEM_HP=golem.maxHp, WOOD_GOLEM_DAMAGE=golem.damage;
export const WOOD_GOLEM_XP=golem.xp, WOOD_GOLEM_ATTACK_INTERVAL=interval;
export const EARTH_DRAGON_HP=15*WOOD_GOLEM_HP, EARTH_DRAGON_DAMAGE=4*WOOD_GOLEM_DAMAGE;
export const EARTH_DRAGON_XP=10*WOOD_GOLEM_XP;
export const OBSIDIAN_GOLEM_COUNT=10;
export const OBSIDIAN_GOLEM_HP=10*EARTH_DRAGON_HP, OBSIDIAN_GOLEM_DAMAGE=3*EARTH_DRAGON_DAMAGE;
const obsidian={...golem,zone:HUNTING_ZONES[5],createModel:()=>crearGolem({obsidiana:true}),saveKey:'obsidianRespawns',
  count:OBSIDIAN_GOLEM_COUNT, formationRadius:11, maxHp:OBSIDIAN_GOLEM_HP,damage:OBSIDIAN_GOLEM_DAMAGE,attackRate:2,
  shotColor:0xd7a8ff,haloColor:0x9e52ed,xp:2*EARTH_DRAGON_XP};

export function readRangedRespawns(saved,now,slots=count){
  return Array.from({length:slots},(_,i)=>{
    const end=saved?.[i];
    return Number.isFinite(end)&&end>now?Math.min(end,now+respawnSeconds):0;
  });
}

export function createShadowWolves(combat, register, damagePlayer, save, now=()=>Date.now()/1000){
  return createRangedEncounter(wolf,combat,register,damagePlayer,save,now);
}

export function createWoodGolems(combat, register, damagePlayer, save, now=()=>Date.now()/1000){
  return createRangedEncounter(golem,combat,register,damagePlayer,save,now);
}

export function createObsidianGolems(combat, register, damagePlayer, save, now=()=>Date.now()/1000){
  return createRangedEncounter(obsidian,combat,register,damagePlayer,save,now);
}

function createRangedEncounter(species,combat,register,damagePlayer,save,now){
  const {zone,createModel,saveKey,maxHp,damage,radius,centerY,barY,shotSize,shotColor,haloColor,
    count:slots=count,formationRadius=8,damageType='physical',attackRate=1,attackRange}=species;
  const respawns=combat[saveKey];
  const group=new THREE.Group();
  group.visible=false;
  const boltGeometry=new THREE.SphereGeometry(shotSize,12,8);
  const boltMaterial=new THREE.MeshBasicMaterial({color:shotColor});
  const haloMaterial=new THREE.MeshBasicMaterial({color:haloColor,transparent:true,opacity:.38,depthWrite:false,blending:THREE.AdditiveBlending});
  const members=Array.from({length:slots},(_,i)=>{
    const angle=i*2*Math.PI/slots, x=zone.x+Math.cos(angle)*formationRadius, z=zone.z+Math.sin(angle)*formationRadius;
    const model=createModel(), bar=createHealthBar();
    const enemy={x,y:terrainHeight(x,z),z,hp:respawns[i]?0:maxHp,maxHp, attackDamage:damage, attackInterval:interval/attackRate,
      armor:2,resistance:0,xp:species.xp,radius,centerY,mass:species===wolf?36:species===obsidian?250:135};
    model.grupo.position.set(x,enemy.y,z);
    bar.sprite.position.y=barY;
    model.grupo.add(bar.sprite);group.add(model.grupo);
    const glow=new THREE.Mesh(boltGeometry,haloMaterial);
    model.hocico.add(glow);glow.visible=false;
    const bolt=new THREE.Mesh(boltGeometry,boltMaterial);
    const halo=new THREE.Mesh(boltGeometry,haloMaterial);
    halo.scale.setScalar(1.85);bolt.add(halo);bolt.visible=false;group.add(bolt);
    const member={enemy,model,bar,glow,bolt,direction:new THREE.Vector3(),victim:null,remaining:0,timer:i*.28,charge:0,recover:0,unregister:null};
    enemy.onHit=()=>{
      if(enemy.hp>0)return;
      Object.assign(enemy,{x,y:terrainHeight(x,z),z,motion:null});
      model.grupo.position.copy(enemy);
      respawns[i]=now()+respawnSeconds;
      member.unregister?.();member.unregister=null;
      model.grupo.visible=bolt.visible=false;
      member.charge=member.recover=member.remaining=0;
      save(combat);
    };
    return member;
  });
  const aim=new THREE.Vector3(), end=new THREE.Vector3(), nearest=new THREE.Vector3(), segment=new THREE.Line3();
  let time=0;
  return {group,
    update(visible,active,dt,hero,range,chooseTarget){
      group.visible=visible;
      if(!visible)return;
      const reach=attackRange ?? range;
      if(active)time+=dt;
      members.forEach((m,i)=>{
        const {enemy,model,bar,bolt,glow}=m;
        if(active && enemy.motion){stepImpact(enemy,dt);model.grupo.position.copy(enemy);}
        const player=chooseTarget?chooseTarget(enemy,hero):hero;
        if(active && enemy.hp<=0 && now()>=respawns[i]){
          enemy.hp=maxHp;respawns[i]=0;m.timer=.5+i*.25;
        }
        model.grupo.visible=enemy.hp>0;
        if(!model.grupo.visible)return;
        m.unregister ??= register(model.grupo,enemy);
        bar.update(enemy.hp,maxHp);
        if(!active)return;
        if(player)aim.copy(player).y+=.85;
        const withinReach=position=>position && Math.hypot(position.x-enemy.x,position.y-enemy.y,position.z-enemy.z)<=reach;
        const inRange=withinReach(player);
        const stunned=enemy.dragonStun>0;
        if(inRange&&!stunned)model.grupo.rotation.y=Math.atan2(enemy.x-player.x,enemy.z-player.z);
        const attackDt=stunned?0:dt*attackRate*(1-(enemy.graveCurse?.slow??0))*(1-(enemy.dragonSlow??0));
        m.timer=Math.max(0,m.timer-attackDt);
        m.recover=Math.max(0,m.recover-attackDt);
        if(bolt.visible){
          const distance=Math.min(m.remaining,19*dt*attackRate);
          end.copy(bolt.position).addScaledVector(m.direction,distance);
          segment.set(bolt.position,end);
          const victim=m.victim;
          const hit=victim && (attackRange===undefined || withinReach(victim)) &&
            segment.closestPointToPoint(aim.copy(victim).addScaledVector(THREE.Object3D.DEFAULT_UP,.85),true,nearest).distanceToSquared(aim)<.72**2;
          bolt.position.copy(end);m.remaining-=distance;
          if(hit){bolt.visible=false;damagePlayer(damage,damageType,enemy,victim);}
          else if(m.remaining<=0)bolt.visible=false;
        }
        if(stunned)return;
        if(m.charge>0){
          m.charge=Math.max(0,m.charge-attackDt);
          if(m.charge===0 && inRange){
            model.posar('disparo',.5);
            model.hocico.getWorldPosition(bolt.position);
            m.victim=player;
            aim.copy(player).y+=.85;
            m.direction.subVectors(aim,bolt.position).normalize();
            const distanceToTarget=bolt.position.distanceTo(aim);
            m.remaining=attackRange===undefined ? Math.max(reach,distanceToTarget) : Math.min(reach,distanceToTarget);
            bolt.visible=true;m.recover=recovery;
          }
        }else if(inRange && m.timer===0 && !bolt.visible){
          m.charge=windup;m.timer=interval;
        }
        if(m.charge>0)model.posar('disparo',.5*(1-m.charge/windup));
        else if(m.recover>0)model.posar('disparo',1-.5*m.recover/recovery);
        else model.posar('reposo',(time*.46+i*.19)%1);
        glow.visible=m.charge>0;
        glow.scale.setScalar(.45+1.25*(1-m.charge/windup));
      });
    },
    dispose(){
      for(const m of members){m.unregister?.();m.bar.dispose();m.model.liberar();}
      boltGeometry.dispose();boltMaterial.dispose();haloMaterial.dispose();group.removeFromParent();
    },
  };
}
