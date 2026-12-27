import {Vector3} from 'three';
import {craft} from './forest-craft.js';
import {sites} from './forest-plan.js';
import {forestBarriers} from './forest-solids.js';
import {intercept} from './forest-cover.js';
import {firstContact,distance} from './forest-attacks.js';
import {flare} from './forest-effects.js';

const posts=[];
export function createDam(root,solid){
  const {x,y,z}=sites.J1;
  posts.length=0;
  const stone=craft(root,'Dique de Koru');
  for(const side of [-1,1]){
    for(const along of [-6,6]){
      const u=x+side*9,v=z+along;
      for(let j=0;j<6;j++)stone.box(j%2?'#526961':'#3f5757',u,y+.36+j*.72,v,2.6-j*.19,.71,3-j*.19);
      stone.box('#86715b',u,y+4.38,v,2.39,.24,2.89);
      solid(u,y-.1,v,2.21,4.6,2.62);
    }
    const u=x+side*11.8,wood=craft(root,'Poste de yugo');
    wood.box('#9a3333',u,y+1.73,z,1.05,3.9,1.05,null,'TIMBER');
    for(const h of [.55,2.35,2.72,3.39])wood.box('#d8a653',u,y+h,z,1.16,.17,1.16);
    const post=solid(u,y-.2,z,1.08,4,1.08);
    post.wood=wood.finish();
    posts.push(post);
  }
  stone.finish();
}
export function restoreDam(){
  for(const post of posts){post.disabled=false;post.wood.visible=true;}
}

// Una carga termina en el primer obstáculo, incluso al cruzarlo entre dos pasos.
export function ram(actor,m,before,victims,pet,hit,place,group,bursts){
  const {t,a,dir}=m,e=actor.enemy;
  const travel=s=>Math.min(a.length,Math.max(0,s-a.times[0])*a.speed);
  const delta=travel(t)-travel(before);
  if(delta<=0)return false;
  const from=new Vector3(e.x,e.y+.93,e.z);
  const to=from.clone().addScaledVector(dir,delta);
  const blocks=forestBarriers(from,to,1.5);
  let stop,first=Infinity;
  for(const item of blocks){
    const u=intercept([item],from,to,1.38);
    if(u<first){stop=item;first=u;}
  }
  if(stop)to.lerp(from,1-first);
  place(e,to);
  for(const p of victims){
    if(m.hits.has(p)||firstContact(from,to,1.32,p,pet)>1)continue;
    const x=p.x-m.origin.x,z=p.z-m.origin.z;
    if(Math.abs(x*dir.z-z*dir.x)>a.width/2||x*dir.x+z*dir.z<0||distance(m.origin,p)>a.length)continue;
    m.hits.add(p);
    hit(e,a,0,p,new Vector3(p.x,p.y+.72,p.z),dir);
  }
  if(!stop)return false;
  if(stop.wood){stop.wood.visible=false;stop.disabled=true;}
  bursts.push(flare(group,to,false));
  e.lostBells++;
  e.exposed=true;
  return true;
}
