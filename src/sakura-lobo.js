import {ISLAND,terrainHeight} from './island.js';
import {madera,copas,altura} from '../Fabrica de modelos/modelos/sakura-lobo/estructura.mjs';

// La nariz mira hacia poniente. Transformar la estructura con el mismo giro
// de cuarto de vuelta que la malla, sin incluirla entre los objetivos.
const x=ISLAND.x-2,z=ISLAND.z-19,y=terrainHeight(x,z);
export const SAKURA={x,y,z,rotation:Math.PI/2,top:y+altura};
const volumes=[];
function add(a,b,c,r){volumes.push({x:x+c,y:y+b,z:z-a,r});}
for(const {nudos} of madera){
  for(let i=1;i<nudos.length;i++){
    const [a,b,c,r]=nudos[i-1],[d,e,f,q]=nudos[i];
    const count=Math.ceil(Math.hypot(d-a,e-b,f-c)/Math.max(.39,Math.min(q,r)*.7));
    for(let j=0;j<=count;j++){
      const t=j/count;
      add(a+t*(d-a),b+t*(e-b),c+t*(f-c),Math.max(.12,(r+t*(q-r))*1.07));
    }
  }
}
for(const [a,b,c,r] of copas)add(a,b,c,r*1.36);

export function nearSakura(p,extra=0){
  return Math.abs(p.x-x)<28+extra && Math.abs(p.z-z)<13+extra && p.y>y-5-extra && p.y<SAKURA.top+2+extra;
}

// Barrer la cápsula del personaje en vertical y después entregar el corte
// horizontal al mismo solucionador continuo que usa la navegación.
export function sakuraObstacles(position,previousY,radius=.55,height=2.15,margin=0){
  const result=[];
  if(!nearSakura(position,margin+Math.abs(previousY-position.y)))return result;
  const head=height-radius;
  const local=[];
  for(const v of volumes){
    const distance=Math.hypot(position.x-v.x,position.z-v.z),reach=v.r+radius;
    if(distance>reach+margin+.02)continue;
    local.push(v);
    if(distance>=reach)continue;
    const dy=Math.sqrt(reach*reach-distance*distance);
    const top=v.y+dy-radius,bottom=v.y-dy-head;
    if(previousY>=top-1e-5 && position.y<top)position.y=top;
    if(previousY<=bottom+1e-5 && position.y>bottom)position.y=bottom;
  }
  for(const v of local){
    const dy=Math.max(0,position.y+radius-v.y,v.y-position.y-head);
    const total=(v.r+radius)**2-dy**2;
    if(total<=radius*radius)continue;
    result.push({x:v.x,y:position.y,z:v.z,diameter:2*(Math.sqrt(total)-radius)});
  }
  return result;
}
export function sakuraBlocks(x,y,z,radius=.42){
  const p={x,y,z};
  return sakuraObstacles(p,y,radius,1.9).some(o=>Math.hypot(x-o.x,z-o.z)<radius+o.diameter*.5);
}
