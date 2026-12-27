import {Vector3} from 'three';
import {groundMark} from './forest-effects.js';
import {groundHeight} from './island.js';
import {intercept} from './forest-cover.js';
import {forestBarriers} from './forest-solids.js';

// Una descarga puede seguir viajando cuando termina la pose. Cada frente
// comparte el registro de blancos de la descarga y conserva su borde visible.
export function createCurrents(group,hit){
  const waves=new Set();
  function prepare(m,e){
    const {a,origin}=m;
    m.lines=Array.from({length:a.lanes},(_,i)=>{
      const angle=m.yaw+(a.lanes===2?0:i*Math.PI/3);
      const dir=new Vector3(-Math.sin(angle),0,-Math.cos(angle));
      const start=origin.clone();
      if(a.lanes===2)start.addScaledVector(new Vector3(-dir.z,0,dir.x),i?2:-2);
      const end=start.clone().addScaledVector(dir,a.length);
      let length=a.length*intercept(forestBarriers(start,end,.08),start,end,.08);
      length=Math.min(a.length,length);
      for(let d=0;d<length;d+=.25){
        if(groundHeight(start.x+dir.x*d,start.z+dir.z*d)===null){length=d;break;}
      }
      return {start,angle,dir,length,zone:groundMark(group,a.length),wait:a.lanes===2?0:i%3*.32};
    });
    m.owner=e;
  }
  function release(m){
    for(const line of m.lines??[])line.zone.dispose();
    m.lines=null;waves.delete(m);
  }
  function warn(m,before){
    if(!m.lines)return;
    const {t,a}=m,at=a.times[0];
    if(before<at&&t>=at){waves.add({...m});m.lines=null;return;}
    for(const {start,angle,length,zone,wait} of m.lines){
      if(t>=wait&&length>0)zone.set(start,angle,length,7,(t-wait)/(at-wait),a.width);
    }
  }
  function step(dt,victims){
    for(const m of waves){
      const {a}=m,last=m.travel??0,d=m.travel=last+dt*a.speed;
      for(const {start,angle,dir,length,zone} of m.lines){
        if(last>length||!length){zone.hide();continue;}
        zone.set(start,angle,length,8,d/length,a.width);
        for(const p of victims){
          if(m.hits.has(p))continue;
          const dx=p.x-start.x,dz=p.z-start.z,u=dx*dir.x+dz*dir.z;
          if(u<last||u>Math.min(d,length)||Math.abs(dx*dir.z-dz*dir.x)>a.width/2)continue;
          const y=groundHeight(p.x,p.z);
          if(y===null||p.y-y>.65||p.y<y-1.4)continue;
          m.hits.add(p);
          hit(m.owner,a,0,p,new Vector3(p.x,y+.22,p.z),dir);
        }
      }
      if(d>=a.length)release(m);
    }
  }
  return {prepare,warn,release,step,clear(){for(const m of waves)release(m);}};
}
