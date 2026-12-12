export const POSSESSION_SECONDS = 1.15;
export const FUSION_SECONDS = 1.2;

export function ancestralChance(rank) {
  return rank ? 25 + (rank - 1) * 2.5 : 0;
}

export function possessionBonus(rank) {
  return rank ? { physical: 50 + (rank - 1) * 15, magicPercent: 20 + (rank - 1) * 5 }
    : { physical: 0, magicPercent: 0 };
}

export function fusionBonus(rank) {
  if (!rank) return { damage: 0, evasion: 0, speed: 0 };
  const extra = rank - 1;
  return { damage: 30 + 5 * extra, evasion: 10 + 2.5 * extra, speed: 25 + 2.5 * extra };
}

export const SHAMAN_SKILLS = {
  ancestralStrike: {
    name: 'Golpe ancestral', passive: true, bindable: false, startingRank: 1, maxRank: 10,
    description: 'Añade una posibilidad de infligir 3,5 veces el daño físico de un ataque. No se acumula con otros críticos en el mismo golpe.',
    effect: 'Probabilidad adicional', power: ancestralChance, unit: ' %',
  },
  fusion: {
    name: 'Fusión espiritual', startingRank: 0, minLevel: 6, maxRank: 10, cost: 0,
    description: 'El guardián entra en tu pecho y te envuelve en un aura de jade. Mientras dure la fusión, aumenta tu daño, tu evasión y tu velocidad de ataque. Vuelve a pulsar para liberarlo o usa Posesión de objeto para trasladarlo al arma.',
    effect: 'Bonificación',
    power(rank) {
      const { damage, evasion, speed } = fusionBonus(rank);
      return ('+' + damage + ' % daño · +' + evasion + ' % evasión · +' + speed + ' % velocidad de ataque').replaceAll('.', ',');
    },
  },
  possession: {
    name: 'Posesión de objeto', startingRank: 0, minLevel: 10, maxRank: 10, cost: 0,
    description: 'El guardián entra en el arma principal. Añade daño físico y un golpe mágico calculado sobre el ataque original, antes de la bonificación y del crítico. Vuelve a pulsar para liberarlo.',
    effect: 'Bonificación',
    power(rank) {
      const { physical, magicPercent } = possessionBonus(rank);
      return '+' + physical + ' físico · +' + magicPercent + ' % mágico';
    },
  },
};

export function toggleFusion(state) {
  if (state.classId !== 'shaman' || !state.ranks.fusion || state.hp <= 0) return false;
  state.possessedItem = null;
  state.fusionRequested = !state.fusionRequested;
  return true;
}

export function togglePossession(state) {
  const item = state.gear.equipped.main;
  if (state.classId !== 'shaman' || !state.ranks.possession || !item || state.hp <= 0) return false;
  state.fusionRequested = false;
  state.possessedItem = state.possessedItem ? null : item;
  return true;
}

export function advanceGuardian(state, dt) {
  if (state.hp <= 0) state.fusionRequested = false;
  if (state.hp <= 0 || state.possessedItem !== state.gear.equipped.main) state.possessedItem = null;
  // Una sola trayectoria en segundos. Al pasar del arma al pecho cruza la órbita en cero.
  const current = state.fusion * FUSION_SECONDS - state.possession * POSSESSION_SECONDS;
  const target = state.fusionRequested ? FUSION_SECONDS : state.possessedItem ? -POSSESSION_SECONDS : 0;
  const distance = target - current;
  const next = Math.abs(distance) <= dt + 1e-9 ? target : current + Math.sign(distance) * dt;
  state.fusion = Math.max(0, next) / FUSION_SECONDS;
  state.possession = Math.max(0, -next) / POSSESSION_SECONDS;
}
