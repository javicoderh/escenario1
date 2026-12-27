import { zoneAt } from './world-zones.js';
import { validLevel } from './world-levels.js';

import {WORLD_RADIUS} from './world-limits.js';
export const CHART_CELL = 100;
export const CHART_SIZE = 2*WORLD_RADIUS/CHART_CELL;
const index=v=>Math.max(0,Math.min(CHART_SIZE-1,Math.floor((v+WORLD_RADIUS)/CHART_CELL)));
export const DISCOVERY_RADIUS = 130;
export function chartCell(x,z) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x,z)>WORLD_RADIUS) return null;
  return index(z)*CHART_SIZE+index(x);
}
export function discoverChart(progress,position) {
  const y=position?.y ?? 0;
  if (!position || !validLevel(y) || chartCell(position.x,position.z)===null) return progress;
  const cells=new Set(progress.charted?.[y] || []),before=cells.size;
  const reach=DISCOVERY_RADIUS+CHART_CELL*.5;
  for(let row=index(position.z-reach);row<=index(position.z+reach);row++)
    for(let col=index(position.x-reach);col<=index(position.x+reach);col++){
    const x=(col+.5)*CHART_CELL-WORLD_RADIUS,z=(row+.5)*CHART_CELL-WORLD_RADIUS;
    if(Math.hypot(x-position.x,z-position.z)<=reach && Math.hypot(x,z)<=WORLD_RADIUS+CHART_CELL*.5)
      cells.add(row*CHART_SIZE+col);
  }
  return cells.size===before?progress:{...progress,charted:{...progress.charted,[y]:[...cells].sort((a,b)=>a-b)}};
}
export function isCharted(progress,point,y=point.y ?? 0) {
  if (!validLevel(y) || (point.y ?? 0)!==y) return false;
  if(progress.revealedZones.includes(zoneAt(point).id))return true;
  return (progress.charted?.[y] || []).includes(chartCell(point.x,point.z));
}
