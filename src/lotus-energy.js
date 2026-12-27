import {WORLD_RADIUS} from './world-limits.js';
export const SOURCE_REFILL_SECONDS = 60;
export const LOTUS_SIZES = {
  small: { diameter: 2, capacity: 10 }, 'small-mid': { diameter: 3, capacity: 20 },
  mid: { diameter: 5, capacity: 35 }, big: { diameter: 8, capacity: 60 },
  giant: { diameter: 13, capacity: 100 }, huge: { diameter: 20, capacity: 160 },
};
export const BOAT_LEVELS = [
  { threshold: 0, capacity: 100, consumption: 2.50, scale: 1 },
  { threshold: 100, capacity: 140, consumption: 1.55, scale: 1.15 },
  { threshold: 250, capacity: 190, consumption: 1.35, scale: 1.3 },
  { threshold: 500, capacity: 250, consumption: 1.25, scale: 1.45 },
  { threshold: 900, capacity: 330, consumption: 1.20, scale: 1.6 },
  { threshold: 1600, capacity: 430, consumption: 1.15, scale: 1.6 },
  { threshold: 2600, capacity: 560, consumption: 1.10, scale: 1.6 },
  { threshold: 4200, capacity: 720, consumption: 1.05, scale: 1.6 },
].map(stats=>({...stats, autonomy:stats.capacity/stats.consumption}));

const levelAt = received => BOAT_LEVELS.findLastIndex(item=>received+1e-8>=item.threshold)+1;
const finite = (value, fallback, min, max) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
export function createWaterLotus(value = {}) {
  const size = LOTUS_SIZES[value.size] ? value.size : 'small';
  const preset = LOTUS_SIZES[size], energyRole = value.energyRole === 'taker' ? 'taker' : 'giver';
  const capacity = finite(value.capacity, energyRole === 'giver' ? preset.capacity * 20 : preset.capacity, 1, 100000);
  return { id: String(value.id || 'water-lotus').slice(0, 80), name: String(value.name || 'Loto').slice(0, 60),
    x: finite(value.x, 0, -WORLD_RADIUS, WORLD_RADIUS), y: 0, z: finite(value.z, 0, -WORLD_RADIUS, WORLD_RADIUS), visible: value.visible !== false,
    energyRole, size, diameter: finite(value.diameter, preset.diameter, .5, 60),
    palette: ['ember','sakura','moon'].includes(value.palette) ? value.palette : 'ember', capacity,
    energy: finite(value.energy, energyRole === 'giver' ? capacity : 0, 0, capacity),
    rate: finite(value.rate, energyRole === 'giver' ? 10 : 5, .1, 1000),
    range: finite(value.range, 30, 1, 200), regeneration: finite(value.regeneration, energyRole === 'giver' ? 1 : 0, 0, 1000) };
}
export function createEnergyState(saved={}) {
  const delivered=finite(saved.delivered,0,0,1e9);
  const reserve=finite(saved.energy,0,0,BOAT_LEVELS.at(-1).capacity);
  const floor=Number.isInteger(saved.level)?BOAT_LEVELS[saved.level-1]?.threshold??0:0;
  // Las partidas anteriores solo conocían la entrega y la reserva. No volver
  // a sumarlas cuando ya existe un contador de entrada.
  const received=Math.max(floor,finite(saved.received,delivered+reserve,0,1e9));
  const level=levelAt(received);
  return {energy:Math.min(reserve,BOAT_LEVELS[level-1].capacity),received,delivered,level,
    restored:Math.floor(finite(saved.restored,0,0,1e9)),linkId:null,linkOpacity:0,linkPosition:null};
}
export function boatStats(state) { return BOAT_LEVELS[state.level - 1]; }
// A partial source always needs one uninterrupted minute from its last disconnect.
export function restoreLotus(definition, old) {
  const signature = JSON.stringify(definition);
  const saved = old?.signature === signature && Number.isFinite(old.energy);
  const energy = saved ? Math.max(0, Math.min(definition.capacity, old.energy)) : definition.energy;
  const lotus = { ...definition, signature, energy };
  if (saved && definition.energyRole === 'giver' && energy < definition.capacity) {
    lotus.refillLeft = finite(old.refillLeft, SOURCE_REFILL_SECONDS, 0, SOURCE_REFILL_SECONDS);
    lotus.waitForExit = old.waitForExit === true;
  }
  return lotus;
}

function refill(lotus, dt) {
  if (lotus.energy >= lotus.capacity) return;
  const left = lotus.refillLeft ?? SOURCE_REFILL_SECONDS;
  if (left <= dt + 1e-8) {
    lotus.energy = lotus.capacity;
    lotus.refillLeft = 0;
    lotus.waitForExit = false;
  } else {
    lotus.energy += (lotus.capacity - lotus.energy) * dt / left;
    lotus.refillLeft = left - dt;
  }
}

export function stepEnergy(state, lotuses, position, seconds, underWay=true) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  // Fixed upper bound per integration step handles capacity/level boundaries consistently.
  let remaining = seconds;
  while (remaining > 1e-9) {
    const dt = Math.min(remaining, .05); remaining -= dt;
    const stats = boatStats(state);
    let current, nearest, nearestTaker, nearestDistance=Infinity, takerDistance=Infinity;
    for (const lotus of lotuses) {
      const distance=(lotus.x-position.x)**2+(lotus.z-position.z)**2;
      if (!lotus.visible || lotus.y !== 0 || (position.y ?? 0) !== 0 || distance > lotus.range ** 2) {
        if (lotus.waitForExit) lotus.waitForExit = false;
        continue;
      }
      if (lotus.energyRole === 'giver') {
        if (lotus.waitForExit || lotus.energy <= 1e-8) continue;
        // Holding the link at capacity suspends both transfer and source refill.
      } else if (lotus.energy >= lotus.capacity - 1e-8 || state.energy <= 1e-8) continue;
      if (lotus.id === state.linkId) current=lotus;
      if (distance < nearestDistance) { nearest=lotus; nearestDistance=distance; }
      if (lotus.energyRole === 'taker' && distance < takerDistance) { nearestTaker=lotus; takerDistance=distance; }
    }
    let active = current || nearest;
    // A full boat can hand its link to a nearby receiver instead of being held
    // indefinitely by an overlapping source that cannot transfer any more.
    if (active?.energyRole === 'giver' && state.energy >= stats.capacity - 1e-8)
      active = nearestTaker || active;
    if (active) {
      const giver = active.energyRole === 'giver';
      const amount = Math.min(active.rate * dt, giver ? active.energy : state.energy,
        giver ? stats.capacity-state.energy : active.capacity-active.energy);
      active.energy += giver ? -amount : amount;
      state.energy += giver ? amount : -amount;
      if (giver) {
        state.received+=amount;
        state.level=levelAt(state.received);
        active.refillLeft = SOURCE_REFILL_SECONDS;
        if (active.energy <= 1e-8) {
          active.energy = 0;
          // Don't drain each regenerated fraction while parked over an exhausted flower.
          active.waitForExit = true;
        }
      } else {
        state.delivered += amount;
        if (active.energy >= active.capacity - 1e-8) { active.energy = active.capacity; state.restored++; }
      }
      state.linkId = giver && active.waitForExit ? null : active.id; state.linkPosition = { x: active.x, y: active.y, z: active.z, diameter: active.diameter };
      state.linkRole = active.energyRole; state.linkName = active.name;
      state.linkOpacity = Math.min(1, state.linkOpacity + dt/.65);
    } else {
      state.linkId = null;
      state.linkOpacity = Math.max(0, state.linkOpacity-dt/1.5);
      if(underWay)state.energy = Math.max(0, state.energy-stats.consumption*dt);
    }
    for (const lotus of lotuses) if (lotus.energyRole === 'giver' && lotus !== active)
      refill(lotus, dt);
  }
}
