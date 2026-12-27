import {HUNTING_ZONES,terrainHeight} from './island.js';

const mirador=HUNTING_ZONES[7],x=mirador.x-9,z=mirador.z+8;
const base=terrainHeight(x,z);
export const BELL={x,z,base};

// El dibujo y los obstáculos usan las mismas piezas. Los postes se dividen
// en tramos para seguir su inclinación a la altura del personaje.
export const bellFrame=[];
const boxes=[];
function timber(dx,dy,width,height,depth,color,roll=0){
  bellFrame.push({x:x+dx,y:base+dy,z,width,height,depth,color,roll});
  const c=Math.cos(roll),s=Math.sin(roll);
  const count=Math.ceil(height),h=height/count;
  const halfX=(width*c+h*Math.abs(s))/2,halfY=(h*c+width*Math.abs(s))/2;
  for(let i=0;i<count;i++){
    const offset=(i+.5)*h-height/2,cy=base+dy+c*offset;
    boxes.push({x:x+dx-s*offset,z,halfX,halfZ:depth/2,bottom:cy-halfY,top:cy+halfY});
  }
}
for(const side of [-1,1]){
  timber(side*2.6,2.85,.78,7.8,.84,'#4d394b',side*.04);
  timber(side*2.5,6,1.02,.42,1.02,'#d59654');
}
timber(0,6.65,8,.62,1.15,'#623849');
for(let i=-9;i<=9;i++){
  const u=i/9,h=7.08+.54*u**4;
  timber(i*.5,h,.56,.34,2.4,'#344255',.43*u**3);
  timber(i*.5,h-.19,.55,.11,2.46,'#e7a15d',.43*u**3);
}
BELL.top=Math.max(...boxes.map(b=>b.top));

// Primer cruce del chorro con una pieza real del marco, incluido el dintel.
// Devolver una fracción del segmento permite comparar poste y víctima.
export function bellFrameCrossing(from,to,radius=0){
  if(!nearBellFrame(from,radius+Math.hypot(to.x-from.x,to.z-from.z)))return Infinity;
  let first=Infinity;
  for(const b of boxes){
    let enter=0,exit=1;
    for(const [axis,min,max] of [['x',b.x-b.halfX,b.x+b.halfX],['y',b.bottom,b.top],['z',b.z-b.halfZ,b.z+b.halfZ]]){
      const d=to[axis]-from[axis];
      if(Math.abs(d)<1e-9){
        if(from[axis]<min-radius || from[axis]>max+radius){exit=-1;break;}
      }else{
        const a=(min-radius-from[axis])/d,c=(max+radius-from[axis])/d;
        enter=Math.max(enter,Math.min(a,c));
        exit=Math.min(exit,Math.max(a,c));
      }
    }
    if(enter<=exit)first=Math.min(first,enter);
  }
  return first;
}

export function nearBellFrame(p,margin=0){
  return Math.abs(p.x-x)<=5+margin && Math.abs(p.z-z)<=1.25+margin;
}

function overlaps(p,box,radius){
  const dx=Math.max(0,Math.abs(p.x-box.x)-box.halfX);
  const dz=Math.max(0,Math.abs(p.z-box.z)-box.halfZ);
  return dx*dx+dz*dz<radius*radius;
}

export function bellFrameBlocks(p,radius,height){
  return nearBellFrame(p,radius)&&boxes.some(b=>p.y<b.top&&p.y+height>b.bottom&&overlaps(p,b,radius));
}

// Resolver primero el ascenso o descenso y barrer en horizontal sólo las
// piezas que se solapan con la altura del cuerpo. El vano queda abierto.
export function bellFrameObstacles(p,previousY,radius,height,margin){
  if(!nearBellFrame(p,radius+margin))return [];
  for(const b of boxes){
    if(!overlaps(p,b,radius))continue;
    if(previousY>=b.top && p.y<b.top)p.y=b.top;
    if(previousY+height<=b.bottom && p.y+height>b.bottom)p.y=b.bottom-height;
  }
  return boxes.filter(b=>p.y<b.top-1e-6&&p.y+height>b.bottom+1e-6&&overlaps(p,b,radius+margin+.01));
}
