export const ISLAND = {x:170,z:-410,radius:84,name:'Isla del Alba'};
export const ISLAND_GRID = {size:190, segments:100};
export const DOCK = {x:170,y:0,z:-307};
const names=['Pradera del Despertar','Bosque de Seda','Claro de las Luciérnagas','Terrazas de Ámbar','Jardín de Bruma','Lomas del Viento','Santuario Lunar','Mirador del Alba'];
export const HUNTING_ZONES=names.map((name,i)=>{
  const a=i*Math.PI/4;
  return {id:`zone-1-hunt-${i+1}`,zoneId:1,type:'hunting-zone',name,x:ISLAND.x+Math.sin(a)*49,y:0,z:ISLAND.z+Math.cos(a)*49,radius:16,reveal:'zone',available:true,discoveryRadius:23,visitRadius:17};
});
export const ISLAND_CONTENT=[{id:'zone-1-island-tutorial',zoneId:1,type:'island',name:ISLAND.name,x:ISLAND.x,y:0,z:ISLAND.z,reveal:'zone',available:true,discoveryRadius:105,visitRadius:85},...HUNTING_ZONES];
export function terrainHeight(x,z) {
  const dx=x-ISLAND.x,dz=z-ISLAND.z,r=Math.hypot(dx,dz);
  if(r>ISLAND.radius)return null;
  const shore=Math.min(1,Math.max(0,(ISLAND.radius-r)/15));
  const smooth=shore*shore*(3-2*shore);
  // Broad, gentle hills; the radial approaches and coastal ring remain walkable.
  return .15+smooth*(2.5+1.1*Math.sin(dx*.045)*Math.cos(dz*.045)+1.2*Math.exp(-(dx*dx+dz*dz)/1100));
}
export function onPier(x,z) {
  return Math.abs(x-DOCK.x)<=3.5 && z>=-340 && z<=DOCK.z+3;
}
export function groundHeight(x,z) {
  const terrain=terrainHeight(x,z);
  return onPier(x,z)?Math.max(terrain??0,1.25):terrain;
}
export function islandObstacles(enabled) {
  return enabled?[{id:'island-shore',x:ISLAND.x,y:0,z:ISLAND.z,diameter:ISLAND.radius*2,visible:true},
    ...Array.from({length:9},(_,i)=>({id:`island-pier-${i}`,x:DOCK.x,y:0,z:-307-i*4,diameter:7,visible:true}))]:[];
}
