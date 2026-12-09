import { terrainHeight } from './island.js';
import { CORPSE_SECONDS } from './ruby-hunt.js';

export const RAISE_RANGE = 8;
export const MAX_RAISE_RANK = 10;

export function skeletonBonuses(rank) {
  const level = Math.max(0, Math.min(MAX_RAISE_RANK, Math.trunc(rank) || 0));
  const upgrades = Math.max(0, level - 1);
  return {
    capacity: level ? 1 + level + Number(level===MAX_RAISE_RANK) : 0,
    damagePercent: 120 + 5 * upgrades,
    speedPercent: 150 + 10 * upgrades,
  };
}

// Keep the original attack interval (seconds per hit), not attacks per second.
// A rank upgrade also applies to skeletons that have already been raised.
export function skeletonStats(source, rank, {agi=0,int=0} = {}) {
  const bonus = skeletonBonuses(rank);
  return {
    maxHp: source.maxHp * 1.5,
    damage: source.damage * bonus.damagePercent / 100 + 2*agi,
    interval: source.interval * 100 / (bonus.speedPercent + 1.5*int),
  };
}

function validSource(source) {
  return typeof source?.name === 'string' && [source.maxHp, source.damage, source.interval]
    .every(value => Number.isFinite(value) && value > 0);
}

export function readNecromancy(saved, rank, now = Date.now()/1000) {
  const warriors = (Array.isArray(saved?.warriors) ? saved.warriors : [])
    .filter(unit => validSource(unit) && Number.isFinite(unit.hp) && unit.hp > 0)
    .slice(0, skeletonBonuses(rank).capacity)
    .map(unit => ({...unit, hp: Math.min(unit.hp, unit.maxHp * 1.5)}));
  const remains = (Array.isArray(saved?.remains) ? saved.remains : [])
    .filter(body => validSource(body) && Number.isFinite(body.x) && Number.isFinite(body.z) &&
      terrainHeight(body.x,body.z) !== null && Number.isFinite(body.expires) && body.expires > now);
  return {warriors, remains};
}

export function recordRemains(state, target, name, now) {
  const body = {name, x:target.x, z:target.z, maxHp:target.maxHp, damage:target.attackDamage,
    interval:target.attackInterval, expires:now + CORPSE_SECONDS};
  if (target.hp === 0 && validSource(body) && terrainHeight(body.x,body.z) !== null) state.remains.push(body);
}

export function nearestRemains(state, position, now) {
  if (!position) return null;
  let nearest = null, range = RAISE_RANGE;
  for (const body of state.remains) {
    const distance = Math.hypot(position.x-body.x,position.z-body.z);
    if (body.expires > now && distance <= range) { range = distance; nearest = body; }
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
  state.warriors.push({name, maxHp, damage, interval, hp:maxHp * 1.5});
  state.remains.splice(state.remains.indexOf(body),1);
  return body;
}
