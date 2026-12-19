// Hoja de cálculo reproducible. Ejecutar con node balance-alba.mjs.
// Cada columna usa daño medio antes de gastar puntos de habilidad o equiparse.
import {ALBA,albaLevel,chapterReward,xpAtLevel} from './src/alba.js';
import {createCombat,combatStats,experienceProgress,rollAttack} from './src/combat.js';
import {clawDamage} from './src/dragon.js';
import {secuencia} from './Fabrica de modelos/modelos/iguana-dragon/combo.mjs';
import {huntXp} from './src/island-story.js';

function hits(stage,level,classId){
  const n=level-1, mage=classId==='necromancer';
  const hero=createCombat({xp:xpAtLevel(level),
    allocations:{str:2*n,agi:mage?0:2*n,int:mage?3*n:n}},classId);
  const stats=combatStats(hero);
  // Cuadratura por cuantiles de 0,5 puntos porcentuales, sin aleatoriedad.
  let damage=0;
  for(let j=0;j<200;j++)damage+=rollAttack(stats.damage,stats,()=>(j+.5)/200).damage/200;
  if(classId==='dragon')damage*=secuencia.reduce((sum,g)=>sum+g.fuerza,0)/secuencia.length;
  damage*=100/(100+stage.armor);
  if(hero.ranks.garras)damage+=clawDamage(hero.ranks.garras,stats.int)*100/(100+stage.resistance);
  return +(stage.hp/damage).toFixed(1);
}

let xp=0;
console.table(ALBA.map((stage,i)=>{
  const level=albaLevel(i),start=xp;
  const foe={species:stage.id,xp:stage.xp};
  for(let j=0;j<stage.quota;j++)xp+=huntXp(foe,experienceProgress(xp).level,0);
  const kills=xp-start,reward=chapterReward(i);
  xp+=reward;
  return {rival:stage.name,entrada:level,bajas:stage.quota,xpCaza:kills,premio:reward,xp,
    salida:experienceProgress(xp).level,cazadora:hits(stage,level,'archer'),
    nigromante:hits(stage,level,'necromancer'),chamán:hits(stage,level,'shaman'),
    iguana:hits(stage,level,'dragon')};
}));