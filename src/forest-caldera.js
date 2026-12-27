import {CALDERA} from './forest-plan.js';
import {craft,seeded} from './forest-craft.js';
import {pavilion,lantern,roof} from './forest-architecture.js';

const charcoal='#252130',shadow='#382634',red='#9e2738',gold='#e4a04f';
const jade='#394450',silver='#84818b',basalt='#392f42';

// Rostros pétreos de la escalinata. La boca, los ojos y los cuernos se leen
// desde el patio, con contorno violeta y un interior rojo en contraluz.
function mask(k,x,y,z,s){
  k.rock(charcoal,x,y+1.58,z,4.3,4.65,3.65,[0,.19,0]);
  k.oval('#130f1c',x,y+1.08,z+1.36,2.57,1.74,.81);
  for(const side of [-1,1]){
    const a=x+.76*side;
    k.oval('#ff3451',a,y+2.26,z+1.63,.83,.27,.25,[0,0,side*.41],'LIGHT');
    k.rock(basalt,a,y+2.52,z+1.59,1.76,.56,.71,[0,0,side*.38]);
    k.rock(jade,x+side*1.2,y+1.42,z+1.24,1.41,1.71,.75,[0,0,-side*.2]);
    k.limb(silver,[a,y+2.93,z+.87],[x+side*1.4,y+4.68,z+.68],.44,true);
    k.limb('#f1d9aa',[a,y+1.71,z+1.83],[x+side*.55,y+.61,z+1.93],.19,true);
    for(let i=0;i<6;i++){
      const tip=[x+side*(2.21+.32*Math.sin(i)),y+1.71+i*.52,z-.65+i*.18];
      k.limb(i%2?basalt:jade,[a,y+1.33+i*.29,z+.62],tip,.4,true);
    }
  }
  k.rock(charcoal,x,y+1.87,z+1.78,.99,.77,.61);
  k.limb(gold,[x,y+2.6,z+1.85],[x+s*.53,y+3.6,z+1.24],.086,true);
}

function elder(k,solid,x,y,z,side,rand){
  const path=[[0,0,0],[1,4,-.4],[-.9,8,.53],[-.23,12,1.23],[1.43,16,.35],[-.82,19,-.62]];
  const at=([a,b,c])=>[x+side*a,y+b,z+c];
  for(let i=1;i<path.length;i++){
    const a=at(path[i-1]),b=at(path[i]);
    k.limb(charcoal,a,b,2.25-i*.25);
    k.oval(charcoal,...b,4.66-i*.49,4.66-i*.49,4.66-i*.49);
    for(let j=-2;j<=2;j++){
      const angle=j*.65;
      const ridge=([u,v,w])=>[u+Math.sin(angle)*(2.23-i*.25),v,w+Math.cos(angle)*(2.23-i*.25)];
      k.limb(j%2?basalt:shadow,ridge(a),ridge(b),.15);
    }
  }
  solid(x,y,z,4.6,14);
  solid.ceiling(x,z,30,30,y+24);
  for(let i=0;i<13;i++){
    const a=i*2.39,b=at([Math.cos(a)*3.9,.52,Math.sin(a)*3.9]);
    k.limb(shadow,at([0,2.56,0]),b,.68);
    k.limb(charcoal,b,at([Math.cos(a)*8.9,-1.1,Math.sin(a)*8.9]),.69,true);
  }
  for(let i=0;i<19;i++){
    const a=i*2.4,r=6+6*rand(),t=11.8+rand()*9;
    const start=at(path[2+i%4]),elbow=at([Math.sin(a)*r*.54,t-1.86,Math.cos(a)*r*.6]);
    const end=at([Math.sin(a)*r,t,Math.cos(a)*r]);
    k.limb(charcoal,start,elbow,.37+.33*rand());
    k.limb(shadow,elbow,end,.39,true);
    for(let j=0;j<10;j++){
      const dx=(rand()-.5)*7,dz=(rand()-.5)*6;
      const tone=['#77162e','#b01f40','#d53544','#fa5155'][j%4];
      k.rock(tone,end[0]+dx,end[1]+.4*j-1.5,end[2]+dz,3+rand()*3,1.43+rand()*1.3,3+rand()*2,
        [rand()*.41,rand()*6,.29-rand()*.42]);
    }
  }
}

export function createCaldera(root,solid){
  const {x,z}=CALDERA,k=craft(root,'Santuario carmesí de la Caldera');
  const rand=seeded(883);
  // Tres lomos quedan más allá de la patrulla y el filo. El acceso sur queda libre.
  for(const [dx,dz] of [[-20,4],[20,1],[-10,-18]]){
    const a=x+dx,b=z+dz;
    k.rock(basalt,a,13.32,b,4.8,5.4,3.9,[.07,.12,-.16]);
    k.rock(jade,a+.32,14.39,b,4.24,3.13,3.57,[0,.13,-.13]);
    k.rock(shadow,a-.42,12.45,b+.43,5.47,2.28,3.84);
    solid(a,11.9,b,4.16,4.03,3.33);
  }
  pavilion(k,solid,{x,y:17.4,z:z-57.5},29,22,5,'#302234',true);
  for(let i=0;i<25;i++){
    const top=12+5.76*(i+1)/25,b=z-32-(i+.5)*.58;
    k.box(i%3?jade:'#535266',x,top-.41,b,10,.82,.6);
    k.box(silver,x,top-.061,b+.29,10,.12,.064);
    if(i%4===0)for(const side of [-1,1]){
      const a=x+side*5.27;
      k.box(charcoal,a,top+.39,b,.71,1.68,.71);
      k.box(gold,a,top+1.24,b,.88,.11,.88);
      k.oval('#ff6248',a,top+1.57,b,.42,.61,.42,null,'LIGHT');
      solid(a,top-.8,b,.72,2.22,.72);
    }
  }
  for(const side of [-1,1]){
    mask(k,x+side*8,12,z-32.8,side);solid(x+side*8,12,z-32.8,4,4);
    elder(k,solid,x+side*19,14,z-41,side,rand);
    for(let i=0;i<8;i++){
      const a=x+side*(6.4+i*2.91),b=z-45.5;
      for(let j=0;j<5;j++)k.box((i+j)%2?jade:basalt,a,12.6+j*1.16,b,2.88,1.13,3.27);
      k.box(red,a,19,b,2.9,1.6,.39);
      k.box(charcoal,a,20,b,3.1,.34,1.28);
      solid(a,12,b,2.9,8,3.27);
    }
    for(let i=0;i<5;i++){
      const angle=(i-2)*.43;
      const a=x+side*Math.cos(angle)*37,b=z+Math.sin(angle)*37;
      const h=5+rand()*6;
      k.rock(basalt,a,13.1,b,5,h,4,[.19,rand()*3,.2*side]);
      solid(a,11,b,4,h*.5+2);
    }
    const a=x+side*4.8;
    k.limb(red,[a,11.5,z+34],[a,20,z+34],.52,false,'TIMBER');
    k.box(gold,a,13.4,z+34,1.38,.32,1.38);
    solid(a,11.5,z+34,1.08,8.5);
    lantern(k,a,18.5,z+35,1.4);
  }
  k.box(red,x,19.64,z+34,13.4,.82,.96);
  roof(k,x,20,z+34,16,4,2.48,charcoal);
  solid.ceiling(x,z+34,16,4,22.6);
  // Nueve círculos de cobre quedan enrasados con el piso del combate.
  for(let i=0;i<9;i++){
    const t=i*Math.PI*2/9,a=x+Math.sin(t)*25,b=z+Math.cos(t)*25;
    k.oval('#ac6751',a,12.012,b,3.35,.077,3.35);
    k.oval('#493442',a,12.041,b,2.99,.071,2.99);
    k.oval(gold,a,12.077,b,.75,.041,1.95,[0,t,0]);
  }
  return k.finish();
}
