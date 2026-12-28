import {ALBA} from './alba.js';
import {forestGround,FOREST_OBSTACLES,shoalObstacles} from './forest.js';

export const ISLAND = {x:170,z:-410,radius:84,name:'Isla del Alba'};
export const ISLAND_GRID = {size:190, segments:100};
export const DOCK = {x:170,y:0,z:-307};
export const ALBA_START = {x:DOCK.x,z:-333};
export const MOORING = {x:DOCK.x,y:0,z:DOCK.z+11};
export function atAlbaDock(position, grounded) {
  return grounded && onPier(position.x,position.z) && position.z>=DOCK.z-8;
}
export const HUNTING_ZONES=ALBA.map(({place,x,z,radius},i)=>({
  id:`zone-1-hunt-${i+1}`,zoneId:1,type:'hunting-zone',name:place,
  x:ISLAND.x+x,y:0,z:ISLAND.z+z,radius,reveal:'zone',available:true,
  discoveryRadius:radius+7,visitRadius:radius+1,
}));
export const ISLAND_CONTENT=[
  {id:'zone-1-island-tutorial',zoneId:1,type:'island',name:ISLAND.name,x:ISLAND.x,y:0,z:ISLAND.z,reveal:'initial',available:true,discoveryRadius:105,visitRadius:85,radius:ISLAND.radius},
  {id:'zone-1-dock-alba',zoneId:1,type:'dock',name:'Muelle del Alba',...DOCK,reveal:'initial',available:true,visitRadius:8},
  ...HUNTING_ZONES,
];
export function terrainHeight(x,z) {
  const dx=x-ISLAND.x,dz=z-ISLAND.z,r=Math.hypot(dx,dz);
  if(r>ISLAND.radius)return null;
  const shore=Math.min(1,Math.max(0,(ISLAND.radius-r)/15));
  const smooth=shore*shore*(3-2*shore);
  // Terrazas altas al este, cuenca de jade al norte y promontorio del faro.
  const hill=(a,b,width)=>Math.exp(-((dx-a)**2+(dz-b)**2)/width);
  return .15+smooth*(2.5+1.1*Math.sin(dx*.045)*Math.cos(dz*.045)+1.2*hill(0,0,1100)
    +2.3*hill(38,-39,510)-1.35*hill(-5,-54,420)+1.9*hill(-32,39,340));
}
export function onPier(x,z) {
  return Math.abs(x-DOCK.x)<=3.5 && z>=-340 && z<=DOCK.z+3;
}
export function groundHeight(x,z) {
  const terrain=terrainHeight(x,z);
  return onPier(x,z)?Math.max(terrain??0,1.25):terrain??forestGround(x,z);
}
export function islandObstacles(enabled) {
  return enabled?[...FOREST_OBSTACLES,...shoalObstacles(),{id:'island-shore',x:ISLAND.x,y:0,z:ISLAND.z,diameter:ISLAND.radius*2,visible:true},
    ...Array.from({length:9},(_,i)=>({id:`island-pier-${i}`,x:DOCK.x,y:0,z:-307-i*4,diameter:7,visible:true}))]:[];
}
