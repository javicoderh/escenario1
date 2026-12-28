import {sites,PALM} from './forest-plan.js';
import {craft,seeded} from './forest-craft.js';
const stone='#858389',light='#aaa19a',dark='#393846',moss='#397266',ivory='#e8ce9c',gold='#be9055';

function barquera(k,{x,y,z},solid){
  // De costado, el perfil se lee desde el sur. Las trenzas continúan bajo la roca.
  const rnd=seeded(171);
  const head=x+20;
  k.oval(stone,head,y+6.8,z,12.7,12,11.4,[0,.17,-.34]);
  k.oval(stone,head-2.4,y+5.67,z+2,8,7.5,8);
  k.oval(light,head-.75,y+6.41,z+5.45,1.7,1.32,2.35,[0,0,-.34]);
  for(const s of [-1,1]){
    const dx=head+.61+s*1.23;
    k.oval(light,dx,y+7.82-s*.56,z+5.07,2.48,1.09,1.06,[0,0,-.42]);
    for(let i=0;i<6;i++){
      const eye=t=>[dx+t,y+7.63-s*.56-t*.39+.18*t*t,z+5.59-.08*t*t];
      k.limb(dark,eye(i/3-1),eye((i+1)/3-1),.088);
    }
  }
  k.oval(dark,head-2.14,y+4.9,z+5.62,1.93,.22,.35,[0,0,-.42]);
  k.oval(light,head-2.07,y+4.66,z+5.61,1.74,.41,.39,[0,0,-.42]);
  for(let i=0;i<12;i++){
    const tone=i%3?dark:moss;
    const curl=t=>[head+1+7*Math.sin(t*1.85)+i*.29,y+10.65-11*t+1.64*Math.sin(4*t+i*.26),z+4-i*.78+Math.sin(t*9+i*.9)];
    for(let n=0;n<9;n++)k.limb(tone,curl(n/9),curl((n+1)/9),.66);
  }
  k.oval(stone,x+8,y+4,z,21,11,10,[0,0,.14]);
  k.oval('#696374',x-8,y+2.87,z,27,9.6,12,[0,0,-.087]);
  for(let j=0;j<10;j++)k.oval(j%2?stone:'#697077',x-12+j*1.42,y+3.39,z,10,8.5,12.2,[.1,.08,.38]);
  k.limb(stone,[x-14,y+3,z],[x-26,y+1.58,z+1],3.35);
  k.oval(stone,x-26.5,y+1.3,z+1,5,6.2,6.6,[0,.2,-.4]);
  k.limb(light,[x+11,y+5,z+3],[x-1,y+2,z+8],2.19);
  k.limb(stone,[x-1,y+2,z+8],[x-15,y+1,z+9],1.85);
  k.oval(light,x-16.4,y+1.25,z+9,6.5,2.6,5.45);
  k.box(light,PALM.x,PALM.y-.37,PALM.z,PALM.w,.74,PALM.d);
  for(let i=0;i<5;i++)k.oval(stone,x-20.2,y+1.18,z+6.88+i*1.13,6-Math.abs(i-2)*.57,1.51,1.15,[0,.11*(2-i),0]);
  k.limb(dark,[x-14,y+2.5,z+6.3],[x+14,y+5,z+7.4],.42);
  k.oval(stone,x+10,y+4.74,z+7.4,10,3.47,1.56,[0,0,.12]);
  for(let i=0;i<8;i++)k.oval(gold,x+6.5+i,y+4.31+i*.11,z+8.16,.39,.61,.12,[0,0,.19]);
  for(let i=0;i<52;i++){
    const a=rnd()*34-19;
    k.rock(moss,x+a,y+7.35+Math.sin(a*.14),z+(rnd()-.5)*5,3+rnd()*3,1.47,2.49,[.36,rnd(),.2]);
  }
  solid(x,y-1,z,44,9,10);solid(head,y,z,11,12.9);solid(x-9,y,z+8,22,3,4);
}

function elephant(k,{x,y,z},solid){
  k.oval(stone,x,y+1.9,z-.64,5.1,4.4,6.8);
  k.oval(light,x,y+2.45,z+1.5,3.62,3.65,3.5);
  for(const s of [-1,1]){
    k.oval(stone,x+s*2.05,y+2.32,z+1.24,2.61,3.32,1.14,[.1,-s*.44,s*.24]);
    k.oval(dark,x+s*.86,y+2.77,z+2.97,.29,.18,.26);
    for(const dz of [1.24,-2.11])k.oval(stone,x+s*1.46,y+.61,z+dz,1.83,1.9,2.75);
    k.limb(ivory,[x+s*.85,y+1.86,z+2.82],[x+s*1.35,y+1.68,z+3.66],.235);
    if(s<0)k.limb(ivory,[x-1.35,y+1.68,z+3.66],[x-1.45,y+2.3,z+4.86],.215,true);
    else k.limb(moss,[x+1.35,y+1.68,z+3.66],[x+2.53,y,z+4.29],.21);
  }
  for(let n=0;n<14;n++){
    const t=n/13;
    k.oval(stone,x+.89*t*t,y+2.76-2.2*Math.sin(t*2.37),z+3.09+t*1.4,.94-.4*t,.94-.4*t,.94-.4*t);
  }
  for(let n=-1;n<=1;n++)k.limb(gold,[x+n*.31,y+4.14,z+2],[x+n*.31,y+3.17,z+3.18],.046);
  solid(x,y-.3,z,5.11,4.5);
}

// A3 y su imagen en el agua comparten la misma fractura. El otro extremo
// sigue cubriendo el taller. Las cinco remeras perdidas solo aparecen en H2.
export const BROKEN_AT=10;
export function quill(s,i){
  return [s*(.92+i*.46),5.52+Math.sin(i*.17)*1.58,-i*.11];
}
export function heron(k,{x,y,z},solid){
  k.limb(stone,[x,y-.63,z],[x,y+5.93,z],.44);
  k.oval(stone,x,y+5.3,z,3.08,2.42,4.41);
  const neck=[[0,5.3,1.3],[-.18,6.53,1.91],[.51,7.53,.95],[.61,8.96,1.44]];
  for(let i=1;i<neck.length;i++){
    const at=([a,b,c])=>[x+a,y+b,z+c];
    k.limb(light,at(neck[i-1]),at(neck[i]),.39);
  }
  k.oval(light,x+.61,y+9,z+1.45,1.4,1.38,2.18);
  k.limb(gold,[x+.61,y+8.93,z+2.18],[x+.61,y+8.65,z+5.7],.36,true);
  k.limb('#dd1e3a',[x+.61,y+8.65,z+5.7],[x+.19,y+4.66,z+5.9],.055);
  for(const s of [-1,1]){
    k.oval(dark,x+.61+s*.61,y+9.13,z+1.69,.21,.27,.28);
    for(let i=0;i<(s<0?BROKEN_AT:15);i++){
      const [dx,dy,dz]=quill(s,i);
      k.oval(i%3?light:stone,x+dx,y+dy,z+dz,
        1.25,.77,5.2-i*.22,[.09*i,-s*.29,.37*s]);
    }
  }
  solid?.(x,y,z,1,7);
}

function stag(k,{x,y,z},solid){
  k.oval(stone,x,y+1.5,z-1.4,6.37,5,12.55);
  k.limb(stone,[x,y+2,z+1.6],[x,y+5.59,z+3.73],1.79);
  k.oval(light,x,y+5.86,z+4.29,3.77,3.62,5.13,[.24,0,0]);
  k.oval(dark,x,y+5.49,z+6.68,2.62,1.65,1.52);
  for(const s of [-1,1]){
    k.oval(stone,x+s*2.08,y+6.31,z+3.39,2.56,1.42,1.27,[.13,0,.69*s]);
    k.oval(gold,x+s*1.49,y+6,z+5.47,.49,.38,.53);
    k.oval(moss,x+s*2.42,y+.89,z+1.19,2.52,2.99,6.52);
    const antler=i=>[x+s*(1.19+.97*i),y+6.87+.66*i+.27*Math.sin(i*2),z+3.81-i*.49];
    for(let i=0;i<6;i++){
      const [a,b,c]=antler(i+1);
      k.limb(stone,antler(i),[a,b,c],.43-i*.042);
      k.limb(i%2?ivory:moss,[a,b,c],[a+s*.63,b+1.61+.4*Math.sin(i+s),c+.62],.29,true);
    }
  }
  // La escalera sube por el lomo. Dejar libres los peldaños sobre el volumen central.
  solid(x,y,z,5.15,3.25,11);solid(x,y,z+4,3.84,6.84);
  k.box(dark,x,y+7.57,z+3.5,2.72,.36,2.8);
  k.oval(gold,x,y+7.765,z+3.5,1.8,.032,1.8);
  k.oval(moss,x,y+7.788,z+3.5,1.64,.03,1.64);
  for(let i=0;i<32;i++){
    const h=y+7.75*(32-i)/33,v=z+1.85-i*.5;
    k.box(stone,x,h-.17,v,2.72,.34,.5);
    k.box(i%4===0?gold:light,x,h-.04,v-.212,2.72,.08,.075);
    if(i%4===0)for(const side of [-1,1])k.limb(dark,[x+side*1.19,y-.75,v],[x+side*1.19,h,v],.14);
  }
}

export function createMonuments(root,solid){
  const k=craft(root,'La Barquera, el Elefante, la Garza y el Ciervo');
  barquera(k,sites.A1,solid);elephant(k,sites.A2,solid);
  heron(k,sites.A3,solid);stag(k,sites.A4,solid);
  return k.finish();
}
