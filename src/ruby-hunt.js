import { HUNTING_ZONES, terrainHeight } from './island.js';

const meadow = HUNTING_ZONES[0];
export const SLIME_COUNT = 18;
export const RESPAWN_SECONDS = 40;
export const CORPSE_SECONDS = 60;
export const SLIME_HP = 36;
export const SLIME_DAMAGE = 3;
export const SLIME_ATTACK_INTERVAL = 2.2;
export const SLIME_XP = 12;
export const SWORD_VALUE = 2;
export const BITE_WINDUP = .34;
export const BITE_RECOVERY = .18;

const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
export function readInventory(value) {
  return { gp: count(value?.gp), swords: count(value?.swords), apples: count(value?.apples) };
}

export function readHunt(value, now) {
  const respawns = Array.from({ length: SLIME_COUNT }, (_, i) => {
    const end = value?.respawns?.[i];
    return Number.isFinite(end) && end > now ? Math.min(end, now + RESPAWN_SECONDS) : 0;
  });
  const drops = [];
  for (const drop of Array.isArray(value?.drops) ? value.drops : []) {
    if (!Number.isFinite(drop?.expires) || drop.expires <= now ||
      !(Math.hypot(drop.x-meadow.x, drop.z-meadow.z) <= meadow.radius + 1)) continue;
    const diedAt = Number.isFinite(drop.diedAt) ? drop.diedAt : drop.expires - 180;
    const expires = diedAt + CORPSE_SECONDS;
    if(expires > now) drops.push({ ...readInventory(drop), x: drop.x, z: drop.z,
      heading: Number.isFinite(drop.heading) ? drop.heading : 0, diedAt, expires });
  }
  return { respawns, drops };
}

export function createRubySlimes(hunt) {
  return Array.from({ length: SLIME_COUNT }, (_, index) => {
    const phase = index * Math.PI * (3 - Math.sqrt(5));
    const r = Math.sqrt((index + .5) / SLIME_COUNT) * (meadow.radius - 2);
    const homeX = meadow.x + Math.sin(phase) * r, homeZ = meadow.z + Math.cos(phase) * r;
    return { index, phase, homeX, homeZ, x: homeX, z: homeZ, y: terrainHeight(homeX, homeZ),
      hp: hunt.respawns[index] ? 0 : SLIME_HP, maxHp: SLIME_HP, attackDamage: SLIME_DAMAGE, attackInterval: SLIME_ATTACK_INTERVAL, armor: 2, resistance: 0, xp: SLIME_XP, radius: .93,
      centerY: .72, heading: phase, alert: false, biteTimer: 1.1, biteWindup: 0, biteRecovery: 0, flash: 0 };
  });
}

export function defeatSlime(slime, hunt, now, random = Math.random) {
  if (slime.hp !== 0 || hunt.respawns[slime.index]) return;
  hunt.respawns[slime.index] = now + RESPAWN_SECONDS;
  const gp = random() < .8 ? 1 + Math.floor(random() * 4) : 0;
  const swords = Number(random() < .1), apples = Number(random() < .3);
  hunt.drops.push({ x: slime.x, z: slime.z, heading: slime.heading, diedAt: now,
    expires: now + CORPSE_SECONDS, gp, swords, apples });
}

export function updateSlime(slime, hunt, now, time, dt, player, damagePlayer) {
  if (slime.hp <= 0) {
    if (now < hunt.respawns[slime.index]) return;
    hunt.respawns[slime.index] = 0;
    Object.assign(slime, { hp: SLIME_HP, x: slime.homeX, z: slime.homeZ, heading: slime.phase,
      y: terrainHeight(slime.homeX, slime.homeZ), alert: false, flash: 0, biteTimer: 1.1, biteWindup: 0, biteRecovery: 0 });
  }
  slime.flash = Math.max(0, slime.flash - dt);
  const inMeadow = player && Math.hypot(player.x-meadow.x, player.z-meadow.z) <= meadow.radius;
  const distance = player ? Math.hypot(player.x-slime.x, player.z-slime.z, player.y-slime.y) : Infinity;
  slime.alert = inMeadow && distance < (slime.alert ? 16 : 4.2);
  let x = slime.homeX + Math.sin(time*.55+slime.phase)*.8;
  let z = slime.homeZ + Math.cos(time*.44+slime.phase)*.8;
  slime.biteTimer = Math.max(0, slime.biteTimer - dt);
  slime.biteRecovery = Math.max(0, slime.biteRecovery - dt);
  const windingUp = slime.biteWindup > 0;
  if (slime.alert) {
    // Approach from individual angles so the flock does not collapse into one point.
    x = player.x + Math.sin(slime.phase)*.9;
    z = player.z + Math.cos(slime.phase)*.9;
    if (distance < 1.8 && slime.biteTimer === 0 && !windingUp && slime.biteRecovery===0) {
      slime.biteTimer = SLIME_ATTACK_INTERVAL;
      slime.biteWindup = BITE_WINDUP;
    }
  }
  if (windingUp) slime.biteWindup=Math.max(0,slime.biteWindup-dt);
  const striking=windingUp && slime.biteWindup===0;
  if (striking) slime.biteRecovery=BITE_RECOVERY;
  const dx = x-slime.x, dz = z-slime.z, remaining = Math.hypot(dx,dz);
  if (remaining > .06) {
    const step = Math.min(1, dt*(slime.alert ? 2.3 : .85)/remaining);
    slime.x += dx*step;
    slime.z += dz*step;
    slime.heading = Math.atan2(dx,dz);
  }
  slime.y = terrainHeight(slime.x,slime.z);
  if (player && (slime.biteWindup>0 || slime.biteRecovery>0)) {
    const aimX=player.x-slime.x, aimZ=player.z-slime.z;
    if (Math.hypot(aimX,aimZ)>.01) slime.heading=Math.atan2(aimX,aimZ);
    if (striking && slime.alert && Math.hypot(aimX,aimZ,player.y-slime.y)<2)
      damagePlayer(SLIME_DAMAGE,'physical',slime);
  }
}

export function corpseDistance(drop, position) {
  return position ? Math.hypot(position.x-drop.x,position.z-drop.z,position.y-terrainHeight(drop.x,drop.z)) : Infinity;
}

export function lootCorpse(hunt, inventory, drop, position, now) {
  const index=hunt.drops.indexOf(drop);
  if(index<0 || now>=drop.expires || corpseDistance(drop,position)>2.6)return null;
  const loot=readInventory(drop);
  for(const key of Object.keys(loot))inventory[key]+=loot[key];
  hunt.drops.splice(index,1);
  return loot;
}
