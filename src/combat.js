import { readInventory, readHunt } from './ruby-hunt.js';

export const SKILLS = {
  orb: { name: 'Orbe ilusorio', cost: 12, power: (rank, int) => 10 + int + 8 * rank },
  heal: { name: 'Recuperación', cost: 18, cooldown: 8, power: (rank, int) => 20 + int + 10 * rank },
};
export const MAX_SKILL_RANK = 5;
export const LEVEL_GAIN = { str: 2, agi: 3, int: 2, points: 1, attributePoints: 2 };
export const ATTRIBUTES = { str: 'Fuerza', agi: 'Agilidad', int: 'Inteligencia' };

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

export function createCombat(save = {}) {
  const xp = Number.isSafeInteger(save.xp) && save.xp >= 0 ? save.xp : 0;
  const { level } = experienceProgress(xp);
  const equipment = Object.hasOwn(ITEMS, save.equipment) ? save.equipment : '';
  const ranks = { orb: 1, heal: 1 };
  let points = (level - 1) * LEVEL_GAIN.points;
  for (const id of Object.keys(ranks)) {
    const rank = save.ranks?.[id];
    if (Number.isInteger(rank) && rank >= 1 && rank <= MAX_SKILL_RANK && rank - 1 <= points) {
      ranks[id] = rank;
      points -= rank - 1;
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
  const state = { xp, level, equipment, ranks, points, allocations, attributePoints, cooldown: 0, attackTimer: 0, engaged: 0 };
  const stats = combatStats(state);
  return { ...state, hp: stats.maxHp, mana: stats.maxMana,
    inventory: readInventory(save.inventory), hunt: readHunt(save.hunt, Date.now()/1000) };
}

export function readCombat() {
  try { return createCombat(JSON.parse(localStorage.getItem(SAVE_KEY)) ?? {}); }
  catch { return createCombat(); }
}

export function saveCombat({ xp, equipment, ranks, allocations, inventory, hunt }) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ xp, equipment, ranks, allocations, inventory, hunt })); }
  catch {}
}

export function consumeApple(state) {
  const { maxHp } = combatStats(state);
  if (!state.inventory.apples || state.hp <= 0 || state.hp >= maxHp) return false;
  state.inventory.apples--;
  state.hp = Math.min(maxHp, state.hp + maxHp * .15);
  saveCombat(state);
  return true;
}

export function combatStats(state, vessel = false) {
  const item = ITEMS[state.equipment] ?? {};
  const growth = state.level - 1;
  const str = 8 + growth * LEVEL_GAIN.str + (state.allocations?.str ?? 0) + (item.str ?? 0);
  const agi = 12 + growth * LEVEL_GAIN.agi + (state.allocations?.agi ?? 0) + (item.agi ?? 0);
  const int = 9 + growth * LEVEL_GAIN.int + (state.allocations?.int ?? 0) + (item.int ?? 0);
  return { str, agi, int, maxHp: 60 + str * 5, maxMana: 25 + int * 4,
    hpRegen: .6 + str * .08, manaRegen: 1 + int * .1,
    damage: ((vessel ? 12 : 6) + Math.max(str, agi, int)) * (item.damageMultiplier ?? 1),
    range: (vessel ? 24 : 16) + (item.range ?? 0), interval: 1.5 / (1 + agi * .025) };
}

export function grantCombatXp(state, xp) {
  if (!Number.isSafeInteger(xp) || xp <= 0 || !Number.isSafeInteger(state.xp + xp)) return;
  state.xp += xp;
  const { level } = experienceProgress(state.xp);
  state.points += (level - state.level) * LEVEL_GAIN.points;
  state.attributePoints += (level - state.level) * LEVEL_GAIN.attributePoints;
  state.level = level;
  saveCombat(state);
}

export function allocateAttribute(state, id) {
  if (!Object.hasOwn(ATTRIBUTES, id) || state.attributePoints < 1) return false;
  state.allocations[id]++;
  state.attributePoints--;
  saveCombat(state);
  return true;
}

export function upgradeCombatSkill(state, id) {
  if (!Object.hasOwn(SKILLS, id) || state.points < 1 || state.ranks[id] >= MAX_SKILL_RANK) return false;
  state.ranks[id]++;
  state.points--;
  saveCombat(state);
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
