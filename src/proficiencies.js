// Each row defines the starting training cost and the initial bonus per stat.
export const PROFICIENCIES = {
  distance: {name:'Distance Fighting', cost:20, bonuses:{damage:3, speed:1, range:.25}},
  magic: {name:'Magic Level', cost:100, bonuses:{magicDamage:3}},
  sword: {name:'Sword Fighting', cost:20, bonuses:{damage:3, speed:1}},
  mace: {name:'Mace Fighting', cost:20, bonuses:{damage:3, speed:1}},
  axe: {name:'Axe Fighting', cost:20, bonuses:{damage:3, speed:1}},
  shielding: {name:'Shielding', cost:25, bonuses:{armor:1}},
  spirit: {name:'Spirit', cost:25, bonuses:{auraDamage:3,auraDefense:3}},
  fishing: {name:'Fishing', cost:15, bonuses:{fishing:1}},
  fist: {name:'Fist Fighting', cost:20, bonuses:{damage:3, speed:1}},
  claws: {name:'Claws Attack', cost:20, bonuses:{damage:3, speed:1}},
};

export function trainProficiency(progress, id, amount = 1) {
  if (!Object.hasOwn(PROFICIENCIES,id) || !Number.isSafeInteger(amount) || amount<=0) return;
  progress[id]=Math.min(Number.MAX_SAFE_INTEGER,(progress[id] ?? 0)+amount);
}

// Spirit exige 25, 55, 85… puntos por nivel.
export function spiritPointsForLevel(level) {
  return 15*level**2+10*level;
}

// El primer rango entrega el bono completo. Después cada punto rinde menos.
// El límite es asintótico incluso para partidas antiguas con mucho entrenamiento.
const ceilings={damage:48,speed:20,range:2,magicDamage:60,armor:25,auraDamage:30,auraDefense:30,fishing:30};
export function trainingBonus(stat,base,level){
  if(level<=0)return 0;
  return Math.round(100*base*level/(1+(level-1)*base/ceilings[stat]))/100;
}

export function proficiencyStats(progress, id) {
  const {cost,bonuses}=PROFICIENCIES[id];
  let points=progress?.[id];
  if (!Number.isSafeInteger(points) || points<0) points=0;
  let level=0, required=cost;
  if(id==='spirit') {
    // Costs are 25, 55, 85… and the total to reach level n is 15n² + 10n.
    level=Math.floor((Math.sqrt(100+60*points)-10)/30);
    points-=spiritPointsForLevel(level);
    required=cost+level*30;
  }
  while(points>=required) {
    points-=required;
    level++;
    required=Math.ceil(required*1.18);
  }
  const total=Object.fromEntries(Object.entries(bonuses).map(([stat,base])=>
    [stat,trainingBonus(stat,base,level)]));
  return {level,points,required,bonuses:total};
}
