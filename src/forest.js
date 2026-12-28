import {THUMB_DOCK,THUMB_MOORING,forestPoint,BRIDGE,floors,CALDERA,sites,PALM,
  SHOAL_START,NEEDLE,SHOAL_LENGTH,shoalPoint} from './forest-plan.js';
import {forestHeight} from './forest-terrain.js';
export * from './forest-plan.js';
export {forestHeight};

// El apoyo de los pies y la ruta del velero consultan el mismo bajío que la escena.
let lowTide=false;
export function setForestTide(low){lowTide=low;}
const sandbars=Array.from({length:25},(_,i)=>({...shoalPoint(i/24),id:'shoal-'+i,y:0,diameter:5.6,visible:true}));
export const shoalObstacles=()=>lowTide?sandbars:[];
function aboveShoal(x,z){
  const dx=x-SHOAL_START.x,dz=z-SHOAL_START.z;
  const u=(NEEDLE.x-SHOAL_START.x)/SHOAL_LENGTH,v=(NEEDLE.z-SHOAL_START.z)/SHOAL_LENGTH;
  const d=dx*u+dz*v;
  return d>=0&&d<=SHOAL_LENGTH&&Math.abs(dx*v-dz*u)<2.8;
}

// La escalera asciende por el costado norte hasta el rellano entre las astas.
export function antlerStep(x,z){
  const p=sites.A4,d=p.z+3.5-z;
  if(Math.abs(x-p.x)>1.36||d< -1.4||d>17.4)return null;
  if(d<1.4)return p.y+7.75;
  const n=Math.floor((d-1.4)/.5);
  return p.y+7.75*(32-n)/33;
}
export function forestGround(x,z){
  const land=forestHeight(x,z);
  if(lowTide&&aboveShoal(x,z))return Math.max(1.04,land??0);
  if(Math.abs(x-PALM.x)<=PALM.w/2&&Math.abs(z-PALM.z)<=PALM.d/2)return PALM.y;
  const stair=antlerStep(x,z);
  if(stair!==null)return Math.max(land??0,stair);
  const north=CALDERA.z-z,lateral=Math.abs(x-CALDERA.x);
  if(north>=32&&north<46.5&&lateral<=5)
    return 12+5.76*Math.min(25,1+Math.floor((north-32)/.58))/25;
  if(north>=46.5&&north<=68.5&&lateral<=14.5)return 17.76;
  if(land!==null)for(const p of floors){
    if(Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)return p.y+p.h;
  }
  if(Math.abs(x-THUMB_DOCK.x)<=2.5 && Math.abs(z-THUMB_DOCK.z)<=7.5)
    return Math.max(1.25,land??0);
  const dx=Math.abs(x-BRIDGE.x);
  if(dx<=13&&Math.abs(z-BRIDGE.z)<=2.5)return Math.max(land??0,10.4+1.4*(1-(dx/13)**2));
  return land;
}

export function atForestMooring(position){
  return position.y===0 && Math.hypot(position.x-THUMB_DOCK.x,position.z-THUMB_DOCK.z)<=19;
}

// Una partida antigua puede haberse cerrado en la isla o en su amarre.
// Evitar mover a quien simplemente navegaba por la zona de la antigua costa.
export function restoreForestLocation(saved,arrived){
  const loc=saved.location;
  if(saved.forestVersion===2||!Array.isArray(loc?.player?.position)||!Array.isArray((loc.vessel??loc.player).position))return loc;
  const [x,,z]=loc.player.position;
  const boat=loc.vessel??loc.player;
  const [bx,by,bz]=boat.position??[];
  const docked=by===0&&Math.hypot(bx-176,bz+644)<20;
  const next=forestPoint(x-300,z+720);
  const onLand=loc.vessel&&loc.grounded&&forestHeight(next.x,next.z)!==null;
  if(!onLand&&!(arrived&&docked))return loc;
  const anchored={...boat,position:[THUMB_MOORING.x,0,THUMB_MOORING.z]};
  if(!loc.vessel)return {...loc,player:anchored};
  const player=onLand||Math.hypot(x-176,z+644)<30?
    {...loc.player,position:[THUMB_DOCK.x,1.25,THUMB_DOCK.z]}:loc.player;
  return {...loc,player,vessel:anchored};
}
