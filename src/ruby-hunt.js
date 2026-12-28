import { HUNTING_ZONES, terrainHeight } from './island.js';
import {CORPSE_SECONDS, RESPAWN_SECONDS,deathOf,readRespawns,restoreLifetime} from './hunt-time.js';
import {revive} from './respawn.js';
import {stepImpact} from './impact-motion.js';
import {MathUtils} from 'three';

import {ALBA_ENEMIES} from './alba.js';

const {ruby,jade}=ALBA_ENEMIES;
const meadow = HUNTING_ZONES[0];
export const SLIME_COUNT = ruby.count;
export const JADE_SLIME_COUNT = jade.count;
export {RESPAWN_SECONDS,CORPSE_SECONDS};
export const SLIME_HP = ruby.hp;
export const SLIME_DAMAGE = ruby.damage;
export const SLIME_ATTACK_INTERVAL = 2.2;
export const SLIME_XP = ruby.xp;
export const SWORD_VALUE = 2;
export const BITE_WINDUP = .34;
export const BITE_RECOVERY = .18;
export const biteLaunch=slime=>(slime.species??slime.variant)===jade.id?.72:.66;

const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
export function readInventory(value) {
  return { gp: count(value?.gp), swords: count(value?.swords), apples: count(value?.apples),
    ...(value?.wingPrisms!==undefined?{wingPrisms:count(value.wingPrisms)}:{}) };
}

export function readHunt(value, now, {zone=meadow,size=SLIME_COUNT,duration}={}) {
  const respawns=readRespawns(value?.respawns,now,size,duration);
  const drops=[],ids=new Set();
  let serial=count(value?.serial);
  for(const drop of Array.isArray(value?.drops)?value.drops:[]){
    const life=restoreLifetime(drop,now,duration?60:undefined);
    if(!life||!Number.isFinite(drop.x)||!Number.isFinite(drop.z)||
      Math.hypot(drop.x-zone.x,drop.z-zone.z)>zone.radius+1)continue;
    const number=count(drop.number)||serial+1;
    const id=typeof drop.id==='string'&&drop.id?drop.id:[zone.id,number,life.diedAt].join(':');
    if(ids.has(id))continue;
    ids.add(id);
    serial=Math.max(serial,number);
    drops.push({id,number,...readInventory(drop),x:drop.x,z:drop.z,
      heading:Number.isFinite(drop.heading)?drop.heading:0,...life});
  }
  return {respawns,drops,serial};
}

export function createRubySlimes(hunt, {zone=meadow,size=SLIME_COUNT,species=ruby,maxHp=SLIME_HP,attackDamage=SLIME_DAMAGE,xp=SLIME_XP}={}) {
  return Array.from({ length: size }, (_, index) => {
    const phase = index * Math.PI * (3 - Math.sqrt(5));
    const r = Math.sqrt((index + .5) / size) * (zone.radius - 2);
    const homeX = zone.x + Math.sin(phase) * r, homeZ = zone.z + Math.cos(phase) * r;
    return { index, phase, homeX, homeZ, x: homeX, z: homeZ, y: terrainHeight(homeX, homeZ),
      zone, hp: hunt.respawns[index] ? 0 : maxHp, maxHp, attackDamage, attackInterval: SLIME_ATTACK_INTERVAL, species:species.id, armor:species.armor, resistance:species.resistance, xp, radius: .93,
      centerY: .72, mass:10, heading: phase, alert: false, drive:0, bank:0,
      biteTimer: 1.1, biteWindup: 0, biteRecovery: 0, flash: 0 };
  });
}

export function defeatSlime(slime, hunt, now, random = Math.random) {
  if (slime.hp !== 0 || hunt.respawns[slime.index]) return;
  const death=deathOf(slime,now);
  hunt.respawns[slime.index]=death.respawnAt;
  const gp = random() < .8 ? 1 + Math.floor(random() * 4) : 0;
  const swords = Number(random() < .1), apples = Number(random() < .3);
  hunt.drops.push({ id:death.id,number:++hunt.serial,x:death.x,z:death.z,heading:slime.heading,diedAt:death.diedAt,
    expires:death.expires,gp,swords,apples });
  if(slime.motion){
    // Keep transient momentum off the save file.
    Object.defineProperty(hunt.drops.at(-1),'motion',{value:slime.motion,writable:true});
    slime.motion=null;
  }
  return hunt.drops.at(-1);
}

// Rumbo y alcance se resuelven en sus instantes respectivos. La última
// muestra del blanco es relativa al cuerpo, incluido el retroceso del slime.
function resolveBite(slime,player,previous,attackDt,striking,damagePlayer){
  if(!player || (slime.biteTarget && player!==slime.biteTarget)){
    slime.biteAim=null;
    return;
  }
  const x=player.x-slime.x,y=player.y-slime.y,z=player.z-slime.z;
  const last=slime.biteAim;
  const lock=BITE_WINDUP*(1-biteLaunch(slime));
  if(!previous || previous>lock){
    const t=last && attackDt>0?Math.min(1,(previous-lock)/attackDt):1;
    const dx=last?MathUtils.lerp(last.x,x,t):x;
    const dz=last?MathUtils.lerp(last.z,z,t):z;
    if(Math.hypot(dx,dz)>.01){
      const initial=slime.biteHeading??slime.heading;
      const angle=Math.atan2(dx,dz)-initial;
      const align=MathUtils.smoothstep(BITE_WINDUP-slime.biteWindup,0,.16);
      slime.heading=initial+Math.atan2(Math.sin(angle),Math.cos(angle))*align;
    }
  }
  if(!striking){
    const aim=slime.biteAim??={};
    aim.x=x;aim.y=y;aim.z=z;
    return;
  }
  const t=last && attackDt>0?Math.min(1,previous/attackDt):1;
  const dx=last?MathUtils.lerp(last.x,x,t):x;
  const dz=last?MathUtils.lerp(last.z,z,t):z;
  const height=last?MathUtils.lerp(last.y,y,t):y;
  const sin=Math.sin(slime.heading),cos=Math.cos(slime.heading);
  const forward=dx*sin+dz*cos,lateral=dx*cos-dz*sin;
  if(slime.alert && forward>=-.1 && Math.abs(lateral)<.76 &&
      Math.abs(height)<.95 && Math.hypot(dx,dz,height)<2){
    slime.biteLanded=damagePlayer(slime.attackDamage,'physical',slime)!==0;
  }
}

export function updateSlime(slime, hunt, now, time, dt, player, damagePlayer, occupants) {
  if (slime.hp <= 0) {
    if (now < hunt.respawns[slime.index]) return;
    if(!revive(slime,{x:slime.homeX,z:slime.homeZ},occupants?.()??[player]))return;
    hunt.respawns[slime.index] = 0;
    Object.assign(slime,{heading:slime.phase,alert:false,flash:0,drive:0,bank:0,biteTimer:1.1,
      biteWindup:0,biteRecovery:0,biteTarget:null,biteAim:null,biteHeading:null,bitePeak:false,biteLanded:false});
    return;
  }
  slime.flash = Math.max(0, slime.flash - dt);
  const realDt=dt;
  if(slime.dragonStun>0){slime.biteAim=null;stepImpact(slime,realDt);return;}
  dt*=1-(slime.dragonSlow??0);
  const zone=slime.zone ?? meadow;
  const inMeadow = player && Math.hypot(player.x-zone.x, player.z-zone.z) <= zone.radius;
  const distance = player ? Math.hypot(player.x-slime.x, player.z-slime.z, player.y-slime.y) : Infinity;
  slime.alert = inMeadow && distance < (slime.alert ? 16 : 4.2);
  let x = slime.homeX + Math.sin(time*.55+slime.phase)*.8;
  let z = slime.homeZ + Math.cos(time*.44+slime.phase)*.8;
  const attackDt=dt*(1-(slime.graveCurse?.slow??0));
  slime.biteTimer = Math.max(0, slime.biteTimer - attackDt);
  const priorRecovery=slime.biteRecovery;
  slime.biteRecovery = Math.max(0, priorRecovery - attackDt);
  const previous=slime.biteWindup;
  if (slime.alert) {
    // Approach from individual angles so the flock does not collapse into one point.
    x = player.x + Math.sin(slime.phase)*.9;
    z = player.z + Math.cos(slime.phase)*.9;
    if (distance < 1.8 && slime.biteTimer === 0 && !previous && slime.biteRecovery===0) {
      slime.biteTimer = SLIME_ATTACK_INTERVAL;
      slime.biteWindup = BITE_WINDUP;
      slime.biteTarget=player;
      slime.biteHeading=slime.heading;
      slime.biteLanded=false;
      slime.biteAim=null;
    }
  }
  if(previous>0)slime.biteWindup=previous-attackDt>1e-9?previous-attackDt:0;
  const striking=previous>0 && slime.biteWindup===0;
  slime.bitePeak=striking;
  if(striking)slime.biteRecovery=Math.max(0,BITE_RECOVERY-Math.max(0,attackDt-previous));
  const dx = x-slime.x, dz = z-slime.z, remaining = Math.hypot(dx,dz);
  const biting=slime.biteWindup>0 || slime.biteRecovery>0 || striking;
  const travelDt=attackDt>0?dt*Math.max(0,1-priorRecovery/attackDt):0;
  let drive=0,bank=0;
  if (!biting && remaining > .06 && travelDt>0) {
    const step = Math.min(1, travelDt*(slime.alert ? 2.3 : .85)/remaining);
    slime.x += dx*step;
    slime.z += dz*step;
    const turn=Math.atan2(dx,dz)-slime.heading;
    const angle=Math.atan2(Math.sin(turn),Math.cos(turn));
    slime.heading+=angle*(1-Math.exp(-11*travelDt));
    drive=step*remaining/(travelDt*2.3);
    bank=MathUtils.clamp(angle,-1,1)*drive;
  }
  slime.drive=MathUtils.damp(slime.drive??0,drive,biting?18:9,dt);
  slime.bank=MathUtils.damp(slime.bank??0,bank,12,dt);
  slime.y = terrainHeight(slime.x,slime.z);
  stepImpact(slime,realDt);
  if(slime.biteWindup>0 || striking)resolveBite(slime,player,previous,attackDt,striking,damagePlayer);
  if(!slime.biteWindup){slime.biteTarget=null;slime.biteAim=null;slime.biteHeading=null;}
}

export function corpseDistance(drop, position) {
  return position ? Math.hypot(position.x-drop.x,position.z-drop.z,position.y-terrainHeight(drop.x,drop.z)) : Infinity;
}

export const LOOT_RANGE=2.6;

export function nearestCorpse(drops,player,now){
  let best=null,distance=LOOT_RANGE;
  for(const drop of drops){
    if(drop.expires<=now)continue;
    const d=corpseDistance(drop,player);
    if(d<distance||(d===distance&&(!best||drop.expires<best.expires))){
      best=drop;distance=d;
    }
  }
  return best;
}

export function lootCorpse(hunt,inventory,drop,position,now,requested){
  const index=hunt.drops.indexOf(drop);
  if(index<0||now>=drop.expires||!(corpseDistance(drop,position)<=LOOT_RANGE))return null;
  const loot=readInventory(requested??drop);
  for(const key of Object.keys(loot))loot[key]=Math.min(loot[key],drop[key]);
  if(requested&&!Object.values(loot).some(Boolean))return null;
  for(const key of Object.keys(loot)){
    inventory[key]+=loot[key];
    drop[key]-=loot[key];
  }
  if(!drop.gp&&!drop.swords&&!drop.apples)hunt.drops.splice(index,1);
  return loot;
}
