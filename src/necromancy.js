import { groundHeight } from './island.js';
import {deathOf,huntNow,restoreLifetime} from './hunt-time.js';

export const RAISE_RANGE = 8;
export const MAX_RAISE_RANK = 10;

// El refuerzo de cada soldado sigue aportando, con rendimientos decrecientes.
export function companyFactor(size){
  return 1/Math.max(1,size)**.65;
}

export function skeletonBonuses(rank) {
  const level = Math.max(0, Math.min(MAX_RAISE_RANK, Math.trunc(rank) || 0));
  const upgrades = Math.max(0, level - 1);
  return {
    capacity: level ? 1 + level + Number(level===MAX_RAISE_RANK) : 0,
    damagePercent: 100 + 5 * upgrades,
    speedPercent: 110 + 4 * upgrades,
  };
}

// Keep the original attack interval (seconds per hit), not attacks per second.
// A rank upgrade also applies to skeletons that have already been raised.
export function skeletonStats(source, rank, {agi=0,int=0} = {}) {
  const bonus = skeletonBonuses(rank);
  return {
    maxHp: sourceHp(source.maxHp) * 1.5,
    damage: Math.min(125,source.damage) * bonus.damagePercent / 100 + .45*agi,
    interval: Math.max(.95,source.interval * 100 / (bonus.speedPercent + .35*int)),
  };
}

const sourceHp=maxHp=>Math.min(1500,maxHp);

function validSource(source) {
  return typeof source?.name === 'string' && [source.maxHp, source.damage, source.interval]
    .every(value => Number.isFinite(value) && value > 0);
}

export function readNecromancy(saved, rank, now=huntNow(),legacy=false) {
  const warriors = (Array.isArray(saved?.warriors) ? saved.warriors : [])
    .filter(unit => validSource(unit) && Number.isFinite(unit.hp) && unit.hp > 0)
    .slice(0, skeletonBonuses(rank).capacity)
    .map(unit => ({...unit, hp: Math.min(unit.hp, sourceHp(unit.maxHp) * 1.5)}));
  const remains=[],ids=new Set();
  for(const body of Array.isArray(saved?.remains)?saved.remains:[]){
    const life=restoreLifetime(body,now,legacy?60:undefined);
    if(!life||!validSource(body)||!Number.isFinite(body.x)||!Number.isFinite(body.z)||
      groundHeight(body.x,body.z)===null)continue;
    const id=body.id??[body.name,body.x,body.z,life.diedAt].join(':');
    if(ids.has(id))continue;
    ids.add(id);
    remains.push({...body,id,...life});
  }
  return {warriors,remains};
}

export function recordRemains(state, target, name, now) {
  if(target.hp!==0||target.training||target.echo||['bronce','echo','baphomet','J0','J1','J2','J3'].includes(target.species))return;
  const death=deathOf(target,now);
  if(death.recorded||now>=death.expires)return;
  const {id,x,z,diedAt,expires}=death;
  const body={id,name,x,z,diedAt,expires,maxHp:target.maxHp,damage:target.attackDamage,interval:target.attackInterval};
  if(!validSource(body)||groundHeight(x,z)===null||state.remains.some(item=>item.id===id))return;
  death.recorded=true;
  state.remains.push(body);
}

export function nearestRemains(state, position, now) {
  if (!position) return null;
  let nearest = null, range = RAISE_RANGE;
  for (const body of state.remains) {
    const distance = Math.hypot(position.x-body.x,position.z-body.z);
    if(body.expires>now&&(distance<range||(distance===range&&(!nearest||body.expires<nearest.expires)))){
      range=distance;nearest=body;
    }
  }
  return nearest;
}

export function raiseSkeleton(state, rank, position, now) {
  const capacity=skeletonBonuses(rank).capacity;
  if (!capacity) return null;
  const body = nearestRemains(state,position,now);
  if (!body) return null;
  const {name, maxHp, damage, interval} = body;
  if(state.warriors.length>=capacity) state.warriors.shift();
  state.warriors.push({name, maxHp, damage, interval, hp:sourceHp(maxHp) * 1.5});
  state.remains.splice(state.remains.indexOf(body),1);
  return body;
}
