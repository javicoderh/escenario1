import {deathOf,huntNow,readRespawns} from './hunt-time.js';
import {revive} from './respawn.js';
import * as THREE from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/lobo-de-sombras/modelo.mjs';
import {crearModelo as crearGolem} from '../Fabrica de modelos/modelos/golem-de-madera/modelo.mjs';
import {HUNTING_ZONES, terrainHeight} from './island.js';
import {ALBA_ENEMIES} from './alba.js';
import {createHealthBar} from './combat-visuals.js';
import {stepImpact} from './impact-motion.js';
import {wolfSteps} from './shadow-wolf.js';
import {groundedPose} from './creature-pose.js';
import {createChargedShot} from './ranged-shot.js';

const {wolf:shadow,wood,sand,obsidian:dark}=ALBA_ENEMIES;
const count=shadow.count;
const windup=.65, recovery=.40, interval=2.7;
const wolf={...shadow,zone:HUNTING_ZONES[1],createModel:crearModelo,saveKey:'wolfRespawns',attackRange:12,
  radius:.91,centerY:.87,barY:2.05,shotSize:.16,shotColor:0xbf83ff,haloColor:0x8351ee};
const golem={...wood,zone:HUNTING_ZONES[2],createModel:crearGolem,saveKey:'golemRespawns',
  radius:1.35,centerY:1.65,barY:3.65,shotSize:.25,shotColor:0xffc45b,haloColor:0xe88728,damageType:'magic',attackRange:13};
const obsidian={...golem,...dark,radius:golem.radius,zone:HUNTING_ZONES[5],createModel:()=>crearGolem({obsidiana:true}),saveKey:'obsidianRespawns',
  formationRadius:11,attackRate:1.2,shotColor:0xd7a8ff,haloColor:0x9e52ed};

export const WOOD_GOLEM_HP=wood.hp, WOOD_GOLEM_DAMAGE=wood.damage;
export const WOOD_GOLEM_XP=wood.xp, WOOD_GOLEM_ATTACK_INTERVAL=interval;
export const EARTH_DRAGON_HP=sand.hp, EARTH_DRAGON_DAMAGE=sand.damage, EARTH_DRAGON_XP=sand.xp;
export const OBSIDIAN_GOLEM_COUNT=dark.count;
export const OBSIDIAN_GOLEM_HP=dark.hp, OBSIDIAN_GOLEM_DAMAGE=dark.damage;

export function readRangedRespawns(saved,now,slots=count,duration){
  return readRespawns(saved,now,slots,duration);
}

export function createShadowWolves(combat, register, damagePlayer, save, now=huntNow){
  return createRangedEncounter(wolf,combat,register,damagePlayer,save,now);
}

export function createWoodGolems(combat, register, damagePlayer, save, now=huntNow){
  return createRangedEncounter(golem,combat,register,damagePlayer,save,now);
}

export function createObsidianGolems(combat, register, damagePlayer, save, now=huntNow){
  return createRangedEncounter(obsidian,combat,register,damagePlayer,save,now);
}

function createRangedEncounter(species,combat,register,damagePlayer,save,now){
  const {zone,createModel,saveKey,hp:maxHp,damage,radius,centerY,barY,shotSize,shotColor,haloColor,
    count:slots=count,formationRadius=8,damageType='physical',attackRate=1,attackRange}=species;
  const respawns=combat[saveKey];
  const profile={windup,recovery,interval,attackRate,damageType,
    ...(species===wolf?{lock:.74,power:.8,centerY:.72,centerZ:-.4}:
      {lock:.64,power:species===obsidian?1.38:1.18,centerY:.22})};
  const group=new THREE.Group();
  group.visible=false;
  const boltGeometry=new THREE.SphereGeometry(shotSize,12,8);
  const boltMaterial=new THREE.MeshBasicMaterial({color:shotColor});
  const haloMaterial=new THREE.MeshBasicMaterial({color:haloColor,transparent:true,opacity:.38,depthWrite:false,blending:THREE.AdditiveBlending});
  const members=Array.from({length:slots},(_,i)=>{
    const angle=i*2*Math.PI/slots, x=zone.x+Math.cos(angle)*formationRadius, z=zone.z+Math.sin(angle)*formationRadius;
    const model=createModel(), bar=createHealthBar();
    const enemy={index:i,home:{x,z},x,y:terrainHeight(x,z),z,hp:respawns[i]?0:maxHp,maxHp, attackDamage:damage, attackInterval:interval/attackRate,
      species:species.id,armor:species.armor,resistance:species.resistance,xp:species.xp,radius,centerY,mass:species===wolf?36:species===obsidian?250:135};
    model.grupo.position.set(x,enemy.y,z);
    bar.sprite.position.y=barY;
    model.grupo.add(bar.sprite);group.add(model.grupo);
    const glow=new THREE.Mesh(boltGeometry,haloMaterial);
    model.hocico.add(glow);glow.visible=false;
    const bolt=new THREE.Mesh(boltGeometry,boltMaterial);
    const halo=new THREE.Mesh(boltGeometry,haloMaterial);
    halo.scale.setScalar(1.85);bolt.add(halo);bolt.visible=false;group.add(bolt);
    const member={enemy,model,bar,glow,bolt,direction:new THREE.Vector3(),mark:new THREE.Vector3(),
      victim:null,remaining:0,timer:i*.28,charge:0,recover:0,unregister:null};
    const stance=species===wolf?wolfSteps(model,enemy):groundedPose(model,enemy,species===obsidian?7.6:6.8);
    member.shot=createChargedShot(member,damagePlayer,stance,profile);
    enemy.onHit=()=>{
      if(enemy.hp>0){member.alert=5;return;}
      if(respawns[i])return;
      respawns[i]=deathOf(enemy,now()).respawnAt;
      enemy.motion=null;
      member.unregister?.();member.unregister=null;
      model.grupo.visible=bolt.visible=glow.visible=false;
      member.victim=null;member.alert=0;
      member.charge=member.recover=member.remaining=0;
      save(combat);
    };
    return member;
  });
  let time=0;
  return {group,
    update(visible,active,dt,hero,range,chooseTarget,occupants){
      group.visible=visible;
      if(!visible)return;
      const reach=attackRange ?? range;
      if(active)time+=dt;
      members.forEach((m,i)=>{
        const {enemy,model,bar}=m;
        if(active && enemy.motion){
          stepImpact(enemy,dt);
          model.grupo.position.copy(enemy);
        }
        if(active && enemy.hp<=0 && now()>=respawns[i] &&
          revive(enemy,enemy.home,occupants?.()??[hero,...members.map(m=>m.enemy)])){
          respawns[i]=0;m.timer=.5+i*.25;
          model.grupo.position.copy(enemy);model.grupo.rotation.set(0,0,0);
          model.posar('reposo',0);
          m.shot.reset();
        }
        model.grupo.visible=enemy.hp>0;
        if(!model.grupo.visible)return;
        m.unregister ??= register(model.grupo,enemy);
        bar.update(enemy.hp,maxHp);
        if(!active)return;
        const player=chooseTarget?chooseTarget(enemy,hero):hero;
        m.alert=Math.max(0,(m.alert??0)-dt);
        const shotRange=m.alert>0?Math.max(reach,22):reach;
        const inRange=player && Math.hypot(player.x-enemy.x,player.y-enemy.y,player.z-enemy.z)<=shotRange;
        const stunned=enemy.dragonStun>0;
        const attackDt=stunned?0:dt*attackRate*(1-(enemy.graveCurse?.slow??0))*(1-(enemy.dragonSlow??0));
        m.shot.update(dt,time,attackDt,player,hero,inRange,shotRange,occupants);
      });
    },
    dispose(){
      for(const m of members){m.unregister?.();m.bar.dispose();m.model.liberar();}
      boltGeometry.dispose();boltMaterial.dispose();haloMaterial.dispose();group.removeFromParent();
    },
  };
}
