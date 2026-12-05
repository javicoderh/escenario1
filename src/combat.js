import { readInventory, readHunt } from './ruby-hunt.js';

export const SKILLS = {
  orb: { name: 'Orbe ilusorio', cost: 12 },
  heal: { name: 'Recuperación', cost: 18, cooldown: 8 },
};

export const ITEMS = {
  ring: { name: 'Anillo de seda', rarity: 'Común', agi: 3, range: 2 },
  charm: { name: 'Amuleto del Alba', rarity: 'Inusual', str: 2, int: 4, damageMultiplier: 1.1 },
};

const SAVE_KEY = 'flamming-lottus-combat-v1';

export function createCombat(save = {}) {
  const xp = Number.isSafeInteger(save.xp) && save.xp >= 0 ? save.xp : 0;
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const equipment = Object.hasOwn(ITEMS, save.equipment) ? save.equipment : '';
  const ranks = { orb: 1, heal: 1 };
  let points = level - 1;
  for (const id of Object.keys(ranks)) {
    const rank = save.ranks?.[id];
    if (Number.isInteger(rank) && rank >= 1 && rank <= 5 && rank - 1 <= points) {
      ranks[id] = rank;
      points -= rank - 1;
    }
  }
  const state = { xp, level, equipment: Object.hasOwn(ITEMS, equipment) ? equipment : '', ranks, points, cooldown: 0, attackTimer: 0, engaged: 0 };
  const stats = combatStats(state);
  return { ...state, hp: stats.maxHp, mana: stats.maxMana,
    inventory: readInventory(save.inventory), hunt: readHunt(save.hunt, Date.now()/1000) };
}

export function readCombat() {
  try { return createCombat(JSON.parse(localStorage.getItem(SAVE_KEY)) ?? {}); }
  catch { return createCombat(); }
}

export function saveCombat({ xp, equipment, ranks, inventory, hunt }) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ xp, equipment, ranks, inventory, hunt })); }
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
  const str = 8 + growth * 2 + (item.str ?? 0);
  const agi = 12 + growth * 3 + (item.agi ?? 0);
  const int = 9 + growth * 2 + (item.int ?? 0);
  return { str, agi, int, maxHp: 60 + str * 5, maxMana: 25 + int * 4,
    hpRegen: .6 + str * .08, manaRegen: 1 + int * .1,
    damage: ((vessel ? 12 : 6) + Math.max(str, agi, int)) * (item.damageMultiplier ?? 1),
    range: (vessel ? 24 : 16) + (item.range ?? 0), interval: 1.5 / (1 + agi * .025) };
}

export function grantCombatXp(state, xp) {
  if (!Number.isSafeInteger(xp) || xp <= 0 || !Number.isSafeInteger(state.xp + xp)) return;
  state.xp += xp;
  const level = Math.floor(Math.sqrt(state.xp / 100)) + 1;
  state.points += level - state.level;
  state.level = level;
  saveCombat(state);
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
