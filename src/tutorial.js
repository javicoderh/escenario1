import {DOCK} from './island.js';
export const TUTORIAL_KEY='flamming-lottus-tutorial-v1';
export const TUTORIAL_STEPS=[
  ['Ilumina el gran loto','Primero carga el loto de cubierta en una fuente. Sigue las luces sobre el agua; puedes corregir el rumbo con WASD o el timón.'],
  ['Tu primera entrega','Acércate al gran loto. La energía pasa automáticamente del velero a la flor. La primera entrega sólo encenderá una parte.'],
  ['El orbe ilusorio','T o el icono selecciona el orbe. Haz clic o toca el agua para lanzarlo hacia una fuente; viaja hasta 300 m.'],
  ['Escucha a los lotos','El sensor del orbe aumenta por franjas de 10 m al acercarse a una fuente con energía. Las barras del velero muestran tu señal local. Busca una señal con el orbe.'],
  ['Devuelve la luz al Alba','Recarga en las fuentes y vuelve al gran loto hasta llenarlo. R o el icono te transporta al orbe; el velero sigue pudiendo navegar sin energía.'],
  ['La isla ha despertado','El gran loto ilumina Cuna del Alba y revela la Isla del Alba. Sigue el rumbo al embarcadero y pulsa I para desembarcar con tu personaje.'],
  ['Tus primeros pasos en tierra','Aterriza en el embarcadero o en la costa. Corre con WASD o el timón, acelera con Shift o Esprint y salta con Espacio. Puedes cambiar de dirección en el aire.'],
  ['Bienvenido a la Isla del Alba','Haz clic derecho o toca un slime rubí de la Pradera del Despertar. Retrocede con S o rodéalo con A y D mientras disparas. Con el timón, arrastra hacia atrás o a los lados. Acércate al cuerpo para saquearlo antes de que pase un minuto.'],
];
export function readTutorial(progress,storage=globalThis.localStorage){
  try{const v=JSON.parse(storage?.getItem(TUTORIAL_KEY));if(v?.version===1&&Number.isInteger(v.step)&&v.step>=0&&v.step<=7)return v;}catch{}
  return {version:1,step:progress.checkpoints.includes('zone-1-taker-1')?5:0};
}
export function advanceTutorial(t,{charge=0,greatEnergy=0,greatCapacity=160,orb,grounded=false,onIsland=false,atDock=false,nearSource=false,sailed=0}){
  let step=t.step;
  if(step===0&&charge>=.5&&nearSource&&sailed>=8)step=1;
  else if(step===1&&greatEnergy>=25)step=2;
  else if(step===2&&orb?.active)step=3;
  else if(step===3&&orb?.active&&orb.signal)step=4;
  else if(step===4&&greatEnergy>=greatCapacity)step=5;
  else if(step===5&&(atDock||onIsland))step=6;
  else if(step===6&&grounded&&onIsland)step=7;
  return step===t.step?t:{...t,step};
}
export function tutorialTarget(t,lotuses,position){
  if(t.step===6&&position.onFoot)return {x:170,y:0,z:-350};
  if(t.step===5||t.step===6)return {...DOCK,z:DOCK.z+10};
  if(t.step===7)return null;
  const great=lotuses.find(l=>l.id==='zone-1-taker-1');
  if(t.step===1||(t.step===4&&position.charge>.2))return great?{x:great.x,y:0,z:great.z+Math.min(great.range-2,great.diameter/2+10)}:null;
  const source=lotuses.filter(l=>l.visible&&l.y===0&&l.energyRole==='giver'&&l.energy>1&&l.id!=='water-lotus'&&l.id.startsWith('zone-1-'))
    .sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z))[0];
  return source?{x:source.x,y:0,z:source.z+Math.min(source.range-3,source.diameter/2+10)}:null;
}
