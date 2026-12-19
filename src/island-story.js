import {ALBA, ALBA_ENDINGS, ALBA_ENEMIES, chapterReward} from './alba.js';
import {HUNTING_ZONES, ISLAND} from './island.js';

export const RITUAL_RADIUS=3.5;
export const VESTIGES=ALBA.map(({site:[x,z]})=>({x:ISLAND.x+x,z:ISLAND.z+z}));
export function readStory(saved){
  const ending=Object.hasOwn(ALBA_ENDINGS,saved?.ending)?saved.ending:null;
  if(ending)return {chapter:ALBA.length,kills:0,ending};
  const chapter=Number.isInteger(saved?.chapter)&&ALBA[saved.chapter]?saved.chapter:0;
  const kills=Number.isInteger(saved?.kills)?Math.max(0,Math.min(saved.kills,ALBA[chapter].quota)):0;
  return {chapter,kills,ending:null};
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

export function huntXp(enemy,level,trainingBonus){
  const species=ALBA_ENEMIES[enemy.species];
  if(!species)return enemy.xp;
  // Mantener la recompensa plena durante el tramo y sus dos niveles vecinos.
  const gap=Math.max(0,species.level-level-2,level-species.level-4);
  return Math.max(1,Math.round(enemy.xp*(1+trainingBonus/100)/(1+gap*.55)));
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
