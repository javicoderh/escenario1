export const POSSESSION_SECONDS = 1.15;
export const FUSION_SECONDS = 1.2;
export const FIRE_SECONDS = 1;
export const FIRE_MOVE = 2;
export const FIRE_JUMP = 1.4;
const speedBonus='+'+Math.round((FIRE_MOVE-1)*100)+' %';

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
  fireSandals: {
    name:'Paso ígneo', startingRank:0, minLevel:2, maxRank:1, cost:0,
    description:'El zorro entra en las sandalias. Al completar la posesión corres más rápido y saltas más alto. Pulsa otra vez para devolverlo al hombro.',
    effect:'Bonificación', power:()=>'+40 % de altura de salto · '+speedBonus+' de velocidad en tierra',
  },
  fireWings: {
    name:'Alas de fuego', startingRank:0, minLevel:4, maxRank:1, cost:0,
    description:'El zorro se aloja en el ala izquierda. Cuando las dos alas se encienden, vuelas al doble de velocidad. Pulsa otra vez para liberarlo.',
    effect:'Bonificación',power:()=>speedBonus+' de velocidad de vuelo',
  },
};

export function toggleFireSpirit(state,id){
  if(state.classId!=='shaman' || state.hp<=0 || !['fireSandals','fireWings'].includes(id) ||
    !state.ranks[id] || state.level<SHAMAN_SKILLS[id].minLevel) return false;
  state.fireTarget=state.fireTarget===id?null:id;
  return true;
}

// Un solo zorro. La fase cero es el hombro, +1 las sandalias y −1 el ala.
function advanceFireSpirit(state,dt){
  if(state.hp<=0) state.fireTarget=null;
  const goal=state.fireTarget==='fireSandals'?1:state.fireTarget==='fireWings'?-1:0;
  const delta=goal-state.firePhase;
  state.firePhase=Math.abs(delta)<=dt/FIRE_SECONDS+1e-9 ? goal : state.firePhase+Math.sign(delta)*dt/FIRE_SECONDS;
}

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
  advanceFireSpirit(state,dt);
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
