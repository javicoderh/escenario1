import { readNecromancy, skeletonBonuses } from './necromancy.js';
import { readInventory, readHunt } from './ruby-hunt.js';
import { readRangedRespawns } from './shadow-wolves.js';

export const MAX_SKILL_RANK = 20;
export const SKILLS = {
  orb: { name: 'Orbe ilusorio', description: 'Daña a los enemigos que atraviesa. Puedes transportarte hasta el orbe.',
    effect: 'Daño mágico', cost: 12, maxRank: MAX_SKILL_RANK, power: (rank, int) => (10 + 8 * rank) * (1 + int / 100) },
  heal: { name: 'Recuperación', description: 'Restaura parte de tu vida.',
    effect: 'Vida recuperada', cost: 18, cooldown: 8, maxRank: MAX_SKILL_RANK, power: (rank, int) => 20 + int + 10 * rank },
  companion: { name: 'Lobo de sombras', description: 'Invoca un lobo que gana experiencia contigo. Golpea con la garra izquierda, luego con la derecha y salta a morder. Cada golpe inflige entre el 80 % y el 120 % de su daño. Desde el rango 2 puede asestar los mismos críticos que tu personaje.',
    passive: true, minLevel: 6, maxRank: MAX_SKILL_RANK, effect: 'Bonificación del lobo' },
  doubleShot: { name: 'Disparo doble', description: 'Tu ataque a distancia puede lanzar un segundo proyectil al mismo objetivo.',
    effect: 'Probabilidad', unit: ' %', passive: true, bindable: false, maxRank: MAX_SKILL_RANK,
    power: rank => rank > 0 ? Math.min(100, 25 + 3 * (rank - 1)) : 0 },
};
export const SLOT_SKILLS = Object.fromEntries(Object.entries(SKILLS).filter(([,skill]) => skill.bindable !== false));
const raise = {
  name:'Alzar esqueleto', cost:25, maxRank:MAX_SKILL_RANK, effect:'Invocación',
  description:'Alza al enemigo caído más cercano en un radio de 8 m. El guerrero conserva el 150 % de su vida máxima original y combate en tierra.',
  power(rank) {
    const {capacity, damagePercent, speedPercent}=skeletonBonuses(rank);
    return `${capacity} máx. · ${damagePercent} % daño · ${speedPercent} % velocidad`;
  },
};
const necromancerSkills={raise};
const necromancerSlots={raise};
export const skillsForClass=id=>id==='necromancer'?necromancerSkills:SKILLS;
export const slotsForClass=id=>id==='necromancer'?necromancerSlots:SLOT_SKILLS;
const BONUS_SKILL_POINTS = 1;
export const LEVEL_GAIN = { str: 2, agi: 3, int: 2, points: 1, attributePoints: 2, hp: 30, mana: 20 };
export const ATTRIBUTES = { str: 'Fuerza', agi: 'Agilidad', int: 'Inteligencia' };

export function companionRankBonus(rank) {
  return { agi: rank * 5, damagePercent: rank * 10, canCrit: rank >= 2 };
}

export function rollPhysicalHit(damage, random = Math.random, canCrit = true) {
  const roll = canCrit ? random() : 1;
  if (roll < .05) return { damage: damage * 5, critical: 'exceptional' };
  if (roll < .30) return { damage: damage * 2.5, critical: 'critical' };
  return { damage, critical: null };
}

export function experienceProgress(xp) {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const start = 100 * (level - 1) ** 2;
  const next = 100 * level ** 2;
  return { level, earned: xp - start, required: next - start, remaining: next - xp };
}

export const ITEMS = {
  ring: { name: 'Anillo de seda', rarity: 'Común', agi: 3, range: 2 },
  charm: { name: 'Amuleto del Alba', rarity: 'Inusual', str: 2, int: 4, damageMultiplier: 1.1 },
};

const SAVE_KEY = 'flamming-lottus-combat-v1';

export function createCombat(save = {}, classId = 'archer') {
  const xp = Number.isSafeInteger(save.xp) && save.xp >= 0 ? save.xp : 0;
  const { level } = experienceProgress(xp);
  const equipment = Object.hasOwn(ITEMS, save.equipment) ? save.equipment : '';
  const ranks = {};
  let points = BONUS_SKILL_POINTS + (level - 1) * LEVEL_GAIN.points;
  for (const [id, skill] of Object.entries(skillsForClass(classId))) {
    const startingRank = skill.passive ? 0 : 1;
    ranks[id] = startingRank;
    const savedRank = save.ranks?.[id];
    // Older saves could spend up to 26 points on Double Shot. Refund ranks above the new cap.
    const rank = id === 'doubleShot' && Number.isInteger(savedRank) && savedRank <= 26
      ? Math.min(savedRank, skill.maxRank) : savedRank;
    if (level >= (skill.minLevel ?? 1) && Number.isInteger(rank) && rank > startingRank &&
        rank <= skill.maxRank && rank - startingRank <= points) {
      ranks[id] = rank;
      points -= rank - startingRank;
    }
  }
  const allocations = { str: 0, agi: 0, int: 0 };
  let attributePoints = (level - 1) * LEVEL_GAIN.attributePoints;
  for (const id of Object.keys(allocations)) {
    const spent = save.allocations?.[id];
    if (Number.isSafeInteger(spent) && spent > 0 && spent <= attributePoints) {
      allocations[id] = spent;
      attributePoints -= spent;
    }
  }
  const state = { classId, xp, level, equipment, ranks, points, allocations, attributePoints, cooldown: 0, attackTimer: 0, engaged: 0 };
  const stats = combatStats(state);
  return { ...state, necromancy: ranks.raise ? readNecromancy(save.necromancy,ranks.raise) : undefined, hp: stats.maxHp, mana: stats.maxMana,
    inventory: readInventory(save.inventory), hunt: readHunt(save.hunt, Date.now()/1000),
    wolfRespawns: readRangedRespawns(save.wolfRespawns, Date.now()/1000),
    golemRespawns: readRangedRespawns(save.golemRespawns, Date.now()/1000),
    dragonRespawns: readRangedRespawns(save.dragonRespawns, Date.now()/1000,2),
    petXp: Number.isSafeInteger(save.petXp) && save.petXp>=0 ? save.petXp : 0,
    petAuto: save.petAuto===true };
}

export function readCombat(storage = globalThis.localStorage, classId = 'archer') {
  try { return createCombat(JSON.parse(storage.getItem(SAVE_KEY)) ?? {},classId); }
  catch { return createCombat({},classId); }
}

export function saveCombat({ xp, equipment, ranks, allocations, inventory, hunt, wolfRespawns, golemRespawns, dragonRespawns, petXp, petAuto, necromancy }, storage = globalThis.localStorage) {
  try { storage.setItem(SAVE_KEY, JSON.stringify({ xp, equipment, ranks, allocations, inventory, hunt, wolfRespawns, golemRespawns, dragonRespawns, petXp, petAuto, necromancy })); }
  catch {}
}

export function consumeApple(state, storage) {
  const { maxHp } = combatStats(state);
  if (!state.inventory.apples || state.hp <= 0 || state.hp >= maxHp) return false;
  state.inventory.apples--;
  state.hp = Math.min(maxHp, state.hp + maxHp * .15);
  saveCombat(state, storage);
  return true;
}

export function combatStats(state, vessel = false) {
  const item = ITEMS[state.equipment] ?? {};
  const growth = state.level - 1;
  const str = 8 + growth * LEVEL_GAIN.str + (state.allocations?.str ?? 0) + (item.str ?? 0);
  const agi = 12 + growth * LEVEL_GAIN.agi + (state.allocations?.agi ?? 0) + (item.agi ?? 0);
  const int = 9 + growth * LEVEL_GAIN.int + (state.allocations?.int ?? 0) + (item.int ?? 0);
  const primaryAttribute = state.classId === 'necromancer' ? 'int' : 'agi';
  const damage = ((vessel ? 12 : 6) + 2 * (primaryAttribute === 'int' ? int : agi)) * (item.damageMultiplier ?? 1);
  return { str, agi, int, primaryAttribute, maxHp: 60 + str * 5 + growth * LEVEL_GAIN.hp,
    maxMana: 25 + int * 4 + growth * LEVEL_GAIN.mana,
    hpRegen: .6 + str * .08, manaRegen: 1 + int * .1,
    damage, damageMin: damage - 2, damageMax: damage + 2,
    doubleShotPercent: SKILLS.doubleShot.power(state.ranks?.doubleShot ?? 0),
    range: (vessel ? 24 : 16) + (item.range ?? 0), interval: 1.5 / (1 + agi * .025) };
}

export function grantCombatXp(state, xp, storage) {
  if (!Number.isSafeInteger(xp) || xp <= 0 || !Number.isSafeInteger(state.xp + xp)) return;
  state.xp += xp;
  const { level } = experienceProgress(state.xp);
  state.points += (level - state.level) * LEVEL_GAIN.points;
  state.attributePoints += (level - state.level) * LEVEL_GAIN.attributePoints;
  state.level = level;
  saveCombat(state, storage);
}

export function allocateAttribute(state, id, storage) {
  if (!Object.hasOwn(ATTRIBUTES, id) || state.attributePoints < 1) return false;
  state.allocations[id]++;
  state.attributePoints--;
  saveCombat(state, storage);
  return true;
}

export function upgradeCombatSkill(state, id, storage) {
  const skills=skillsForClass(state.classId);
  const skill=Object.hasOwn(skills,id)?skills[id]:null;
  if (!skill || state.points < 1 || state.level<(skill.minLevel??1) || state.ranks[id] >= skill.maxRank) return false;
  state.ranks[id]++;
  state.points--;
  saveCombat(state, storage);
  return true;
}

export function applyDamage(target, amount, type) {
  if (!(target?.hp > 0) || !Number.isFinite(amount) || amount <= 0) return 0;
  const defense = type === 'magic' ? target.resistance : target.armor;
  const damage = Math.min(target.hp, amount * 100 / (100 + Math.max(0, defense ?? 0)));
  target.hp -= damage;
  return damage;
}

export function stepCombat(state, dt, stats) {
  state.cooldown = Math.max(0, state.cooldown - dt);
  state.attackTimer = Math.max(0, state.attackTimer - dt);
  state.engaged = Math.max(0, state.engaged - dt);
  if (state.hp <= 0) return;
  state.hp = Math.min(stats.maxHp, state.hp + stats.hpRegen * dt);
  state.mana = Math.min(stats.maxMana, state.mana + stats.manaRegen * dt);
}
