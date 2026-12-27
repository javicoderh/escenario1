import {ALBA, ALBA_ENDINGS, chapterReward, xpAtLevel} from './alba.js';
import {FOREST_ENEMIES, HUNT_CATALOG} from './hunt-catalog.js';
import {HUNTING_ZONES, ISLAND} from './island.js';

export const RITUAL_RADIUS=3.5;
export const VESTIGES=ALBA.map(({site:[x,z]})=>({x:ISLAND.x+x,z:ISLAND.z+z}));
export function readStory(saved){
  const ending=Object.hasOwn(ALBA_ENDINGS,saved?.ending)?saved.ending:null;
  const plate=saved?.plate===true?{plate:true,...(saved.plateTaken===true?{plateTaken:true}:{})}:{};
  if(ending)return {chapter:ALBA.length,kills:0,ending,...plate};
  // Las partidas anteriores identificaban la octava campanada como «echo».
  const chapterId=saved?.chapterId==='echo'?'bronce':saved?.chapterId;
  const index=ALBA.findIndex(stage=>stage.id===chapterId);
  const chapter=index>=0?index:Number.isInteger(saved?.chapter)&&ALBA[saved.chapter]?saved.chapter:0;
  const kills=Number.isInteger(saved?.kills)?Math.max(0,Math.min(saved.kills,ALBA[chapter].quota)):0;
  return {chapter,kills,ending:null,...plate};
}

export function saveStory(story){
  return {...story,version:2,chapterId:ALBA[story.chapter]?.id??'complete'};
}

export function storyTarget({chapter,kills},position,targets){
  const stage=ALBA[chapter];
  if(!stage)return null;
  if(kills>=stage.quota)return VESTIGES[chapter];
  let nearest=HUNTING_ZONES[chapter],distance=Infinity;
  for(const enemy of targets.values()){
    if(enemy.species!==stage.id || enemy.hp<=0)continue;
    const d=Math.hypot(enemy.x-position.x,enemy.z-position.z);
    if(d<distance){distance=d;nearest=enemy;}
  }
  return nearest;
}

export function storyKill(story,species){
  const stage=ALBA[story.chapter];
  if(stage && stage.id===species && story.kills<stage.quota)story.kills++;
}

// Se usa el mismo cálculo al apuntar y al cobrar. El nivel es el previo a la baja.
export function huntReward(enemy,level,trainingBonus=0){
  const species=HUNT_CATALOG[enemy.species??enemy.id];
  const base=enemy.xp??species?.xp??0;
  if(!species||enemy.training||base<=0)return {xp:enemy.training?0:base,base,gap:0,bonus:0};
  const gap=Math.max(0,species.level-level-2,level-species.level-4);
  const xp=Math.max(1,Math.round(base*(1+trainingBonus/100)/(1+gap*.55)));
  return {xp,base,gap,bonus:trainingBonus,name:species.name,level:species.level,playerLevel:level};
}

export function huntXp(enemy,level,trainingBonus=0){
  return huntReward(enemy,level,trainingBonus).xp;
}

// El Mirador se abre al recuperar el séptimo recuerdo, incluso sin caza adicional.
export function miradorOpen(story){
  return story.chapter>=ALBA.length-1;
}

const trainingGrounds=ALBA.slice(0,-1);
const firstForestStage={place:'Embarcadero del Pulgar',level:FOREST_ENEMIES.M1.level};

export function trainingAdvice({story,level,xp,trainingXp=0}){
  const stage=ALBA[story.chapter],next=ALBA[story.chapter+1]??firstForestStage;
  const fighting=stage&&story.kills<stage.quota;
  const target=fighting&&(level<stage.level||miradorOpen(story))?stage:next;
  // En caso de empate, preferir la presa de menor nivel. Nunca recomendar al jefe.
  const prey=trainingGrounds.reduce((best,item)=>
    Math.abs(item.level-level)<Math.abs(best.level-level)?item:best);
  return {next,target,missing:Math.max(0,xpAtLevel(target.level)-xp),prey,
    zoneId:HUNTING_ZONES[ALBA.indexOf(prey)].id,xpPerKill:huntXp(prey,level,trainingXp)};
}

export function atVestige(story,position,grounded){
  const stage=ALBA[story.chapter],site=VESTIGES[story.chapter];
  return !!(stage && story.kills>=stage.quota && grounded && position &&
    Math.hypot(position.x-site.x,position.z-site.z)<=RITUAL_RADIUS);
}

// La elección y la recompensa se serializan juntas en la partida del personaje.
export function resolveChapter(story,position,grounded,focus,ending){
  if(!atVestige(story,position,grounded))return 0;
  const index=story.chapter,stage=ALBA[index],final=index===ALBA.length-1;
  if((stage.focus&&!focus)||(final&&!Object.hasOwn(ALBA_ENDINGS,ending)))return 0;
  story.chapter++;
  story.kills=0;
  if(final)story.ending=ending;
  return chapterReward(index);
}
