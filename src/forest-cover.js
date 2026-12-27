import {Box3,Vector3} from 'three';
import {THUMB_DOCK,forestHeight} from './forest.js';
import {forestCenter,forestHome} from './forest-population.js';

const beam=(x,y,z,w,h,d,trim=false)=>({x,y,z,w,h,d,trim,
  box:new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d))});
export const dockPosts=[],windowFrames=[];
export const shelters=[],roofs=[];
for(const id of ['M1','M3','M6','M7']){
  for(const index of [1,id==='M1'?5:4]){
    const {x,z}=forestHome(id,index),y=forestHeight(x,z);
    shelters.push({x,y,z,species:id});
    const h=id==='M7'?3.75:id==='M6'?3.2:2.59;
    for(const side of [-1,1])roofs.push(beam(x+side*1.36,y+h/2-.21,z,.19,h+.51,.2));
    for(let j=-2;j<=2;j++)roofs.push(beam(x,y+h-.089*Math.abs(j),z+j*.51,3.28,.17,.54));
  }
}
for(const side of [-2.42,2.42])for(const dz of [-6,-2,2,6])
  dockPosts.push(beam(THUMB_DOCK.x+side,.2,THUMB_DOCK.z+dz,.27,3.6,.27));

// Tras ampliar la costa el amarre queda fuera del alcance del topetazo.
// Repetir sus postes junto al camino, dentro del claro de M1.
const clearing=forestCenter('M1');
for(const [dx,dz] of [[-11,-5],[-4,11],[5,-10],[10,8]]){
  const x=clearing.x+dx,z=clearing.z+dz;
  dockPosts.push(beam(x,forestHeight(x,z)+.6,z,.45,2.8,.45));
}

// Cuatro marcos de encuentro provisionales alrededor de los puntos M4.
// El vano queda libre. La geometría visible y los impactos usan las mismas piezas.
for(const i of [0,2,4,6]){
  const {x,z}=forestHome('M4',i),y=forestHeight(x,z);
  for(const side of [-1,1]){
    windowFrames.push(beam(x+side*1.43,y+1.55,z,.3,4.15,.32));
    windowFrames.push(beam(x+side*1.43,y+2.96,z,.36,.19,.38,true));
  }
  windowFrames.push(beam(x,y+.57,z,3.06,.24,.37),beam(x,y+3.64,z,3.58,.36,.54),
    beam(x,y+3.91,z,3.09,.18,.43,true));
}

const box=new Box3();
// Primera fracción de entrada en una viga durante el avance.
export function intercept(parts,from,to,radius){
  let first=Infinity;
  for(const part of parts){
    box.copy(part.box).expandByScalar(radius);
    let a=0,b=1;
    for(const k of ['x','y','z']){
      const d=to[k]-from[k];
      if(Math.abs(d)<1e-8){
        if(from[k]<box.min[k]||from[k]>box.max[k]){b=-1;break;}
      }else{
        const u=(box.min[k]-from[k])/d,v=(box.max[k]-from[k])/d;
        a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));
      }
    }
    if(a<=b)first=Math.min(first,a);
  }
  return first;
}
