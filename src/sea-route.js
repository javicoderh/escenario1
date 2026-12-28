import { BOAT_RADIUS, NAVIGATION_RADIUS } from './boat-motion.js';
import { islandObstacles, ISLAND } from './island.js';
import { THUMB_MOORING,forestPoint,NEEDLE } from './forest.js';

export const WEST_PASS={x:ISLAND.x-ISLAND.radius-32,y:0,z:ISLAND.z};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function firstObstacle(a,b,obstacles){
  const x=b.x-a.x,z=b.z-a.z,length=x*x+z*z||1;
  let nearest,first=Infinity;
  for(const p of obstacles){
    const t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/length));
    if(t>=first)continue;
    const r=p.diameter/2+BOAT_RADIUS+.005;
    if(Math.hypot(a.x+x*t-p.x,a.z+z*t-p.z)<r){
      // La salida de un contacto tangente ya es libre.
      if(t===0 && (a.x-p.x)*x+(a.z-p.z)*z>=0)continue;
      first=t;nearest=p;
    }
  }
  return nearest;
}

// Solo se calcula al pedir un rumbo. Explorar puntos de paso alrededor del
// primer obstáculo de cada tramo, sin modificar las flores del editor.
function leg(start,end,obstacles){
  const open=[{point:start,route:[],cost:0}],seen=new Set();
  for(let n=0;open.length&&n<128;n++){
    open.sort((a,b)=>b.cost-a.cost);
    const {point,route}=open.pop();
    const collision=firstObstacle(point,end,obstacles);
    if(!collision)return [...route,end];
    if(distance(collision,end)<collision.diameter/2+BOAT_RADIUS)return null;
    const r=(collision.diameter/2+BOAT_RADIUS+2)/Math.cos(Math.PI/12);
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      const via={x:collision.x+Math.cos(angle)*r,y:0,z:collision.z+Math.sin(angle)*r};
      const key=via.x+','+via.z;
      if(seen.has(key)||Math.hypot(via.x,via.z)>NAVIGATION_RADIUS||firstObstacle(point,via,obstacles))continue;
      seen.add(key);
      open.push({point:via,route:[...route,via],cost:distance(via,end)+route.length*2});
    }
  }
  return null;
}

export function planSeaRoute(start,end,lotuses=[]){
  if(start.y!==0 || end.y!==0 || Math.hypot(end.x,end.z)>NAVIGATION_RADIUS)return null;
  const obstacles=[...islandObstacles(true),...lotuses.filter(l=>l.visible!==false&&l.y===0)];
  // Bordear la costa sur evita buscar un paso entre los discos solapados de la isla.
  const outbound=distance(start,THUMB_MOORING)<38&&distance(end,NEEDLE)<55;
  if(outbound||distance(start,NEEDLE)<55&&distance(end,THUMB_MOORING)<38){
    const bends=[[-135,134],[156,134],[156,-64]].map(([u,v])=>({...forestPoint(u,v),y:0}));
    if(!outbound)bends.reverse();
    const route=[];
    for(const next of [...bends,end]){
      const stretch=leg(route.at(-1)??start,next,obstacles);
      if(!stretch)return null;
      route.push(...stretch);
    }
    return route;
  }
  const crossesAlba=(start.z-ISLAND.z)*(end.z-ISLAND.z)<0;
  const forestTrip=distance(end,THUMB_MOORING)<30||distance(start,THUMB_MOORING)<40;
  if(crossesAlba&&forestTrip){
    for(const dx of [0,-20,-44,-76]){
      const west={...WEST_PASS,x:WEST_PASS.x+dx};
      const a=leg(start,west,obstacles),b=a&&leg(west,end,obstacles);
      if(a&&b)return [...a,...b];
    }
    return null;
  }
  return leg(start,end,obstacles);
}
