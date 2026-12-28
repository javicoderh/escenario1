import {atAlbaDock, DOCK, MOORING} from './island.js';
import {THUMB_MOORING,atForestMooring} from './forest.js';
import {ALBA} from './alba.js';

export const TUTORIAL_KEY='flamming-lottus-tutorial-v1';
export const ENERGY_KEY='flamming-lottus-energy-v1';
export const FIRST_LOTUS='zone-1-taker-1';
export const LESSONS={
  V1:['Navegar en calma','Usa WASD o el timón para navegar 8 m. Con la flor dormida todavía podemos navegar. Fíjate en la estela.'],
  V2:['Tomar luz','Acércate a una fuente dorada de Cuna del Alba. Cada unidad recibida sube el progreso naval. Al subir de nivel cabe más luz y gastas menos al navegar.'],
  V3:['Tu primera entrega','Deja que se cargue la cubierta y acércate al Gran Loto. Conserva cada aporte aunque te alejes. Entregar luz no reduce tu nivel naval.'],
  V4:['El orbe ilusorio','Pulsa T o toca el orbe. Apunta hacia una fuente y pulsa sobre el agua. H cancela. Compara las dos señales cada 10 m durante el vuelo de hasta 300 m.'],
  V5:['Salto etéreo','Lanza el orbe hacia agua libre y pulsa R o toca el icono otra vez en pleno vuelo. Si la trayectoria se agota, espera un segundo y vuelve a intentarlo.'],
  V6:['Enciende Cuna del Alba','Recarga y vuelve al Gran Loto hasta encenderlo. Cada Gran Loto ilumina una zona y permite viajar a las demás que hayas encendido.'],
  V7:['Rumbo al bosque','Navega por el oeste del Alba hacia el Embarcadero del Pulgar. Puedes llegar incluso con el depósito vacío.'],
};
const seaSteps=Object.keys(LESSONS);
function readSave(storage,key){
  try{return JSON.parse(storage?.getItem(key)??'null');}catch{return null;}
}

export function readTutorial(progress,storage=globalThis.localStorage) {
  const saved=readSave(storage,TUTORIAL_KEY);
  const illuminated=progress.checkpoints.includes(FIRST_LOTUS);
  if(saved?.version===2){
    return {version:2,boatUnlocked:saved.boatUnlocked===true,
      completed:seaSteps.filter(id=>Array.isArray(saved.completed)&&saved.completed.includes(id)),
      arrival:['bell','blossom'].includes(saved.arrival)?saved.arrival:null,
      q1Started:saved.q1Started===true && ['bell','blossom'].includes(saved.arrival),
      closed:Array.isArray(saved.closed)?saved.closed.filter(id=>typeof id==='string').map(id=>id==='alba-echo'?'alba-bronce':id):[]};
  }
  // Antes de la versión 2 todos los personajes que habían jugado tenían velero.
  const step=saved?.version===1&&Number.isInteger(saved.step)?saved.step:-1;
  const legacy=step>=0 || progress.checkpoints.length>0 || !!readSave(storage,ENERGY_KEY)
    || !!readSave(storage,'flamming-lottus-combat-v1') || !!readSave(storage,'flamming-lottus-exploration-v1');
  const completed=[];
  if(step>=1)completed.push('V1','V2');
  if(step>=2)completed.push('V3');
  if(step>=4)completed.push('V4');
  if(step>=5||illuminated)return {version:2,boatUnlocked:true,completed:seaSteps.slice(0,6),arrival:null,q1Started:false,closed:[]};
  return {version:2,boatUnlocked:legacy,completed,arrival:null,q1Started:false,closed:[]};
}

export function campaignStep(t,story,onAlba=true,forestStep='Q1'){
  if(!story.ending && (!t.boatUnlocked||onAlba))return 'alba-'+ALBA[story.chapter].id;
  if(!t.boatUnlocked)return 'AL4';
  if(t.arrival && story.ending)return t.q1Started?forestStep:'arrival';
  const pending=seaSteps.find(id=>!t.completed.includes(id));
  if(!story.ending && (!pending||pending==='V7'))return 'return-alba';
  return pending??'arrival';
}

export function receiveBoat(t,story,position,grounded){
  if(t.boatUnlocked||!story.ending||!atAlbaDock(position,grounded))return t;
  return {...t,boatUnlocked:true};
}

// Los hitos se acreditan por hechos independientes, incluso con el diario cerrado.
export function advanceTutorial(t,{sailed=0,received=false,greatEnergy=0,greatCapacity=160,
  orb,teleported=false,lit=false}){
  if(!t.boatUnlocked)return t;
  const achievements={V1:sailed>=8,V2:received,V3:greatEnergy>0,
    V4:orb?.active && !!orb.signal,V5:teleported,V6:lit || (greatCapacity>0 && greatEnergy>=greatCapacity-1e-8)};
  const gained=Object.keys(achievements).filter(id=>achievements[id]&&!t.completed.includes(id));
  return gained.length?{...t,completed:[...t.completed,...gained]}:t;
}

export function moorAtForest(t,story,position,lit){
  if(!t.boatUnlocked || !story.ending || !lit || t.arrival || !atForestMooring(position))return t;
  return {...t,completed:[...t.completed,'V7'],arrival:story.ending};
}

export function beginForestStory(t,story,position,lit){
  if(t.q1Started || !t.arrival || t.arrival!==story.ending || !t.boatUnlocked || !lit || !atForestMooring(position))return t;
  return {...t,q1Started:true};
}

export function setHintClosed(t,id,closed){
  if(!id || t.closed.includes(id)===closed)return t;
  return {...t,closed:closed?[...t.closed,id]:t.closed.filter(item=>item!==id)};
}

export function tutorialTarget(step,lotuses,position){
  if(step==='arrival'||step?.startsWith('Q')||step?.startsWith('S'))return null;
  if(step==='V7')return position.onFoot?null:THUMB_MOORING;
  if(step==='AL4')return DOCK;
  if(step==='return-alba')return position.onFoot?DOCK:MOORING;
  if(position.onFoot || !step || step.startsWith('alba-'))return null;
  const great=lotuses.find(l=>l.id===FIRST_LOTUS && l.visible);
  const source=lotuses.filter(l=>l.visible&&l.y===0&&l.energyRole==='giver'&&l.energy>0&&!l.waitForExit&&l.id.startsWith('zone-1-giver'))
    .sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z))[0];
  const deliver=(step==='V3'||step==='V6')&&position.charge>0&&
    (position.charge>.2 || !source || (great && Math.hypot(position.x-great.x,position.z-great.z)<=great.range));
  const target=deliver?great:source;
  if(!target)return null;
  const margin=Math.min(target.range-1,target.diameter/2+8);
  const distance=Math.hypot(position.x-target.x,position.z-target.z)||1;
  return {x:target.x+(position.x-target.x)*margin/distance,y:0,z:target.z+(position.z-target.z)*margin/distance};
}
