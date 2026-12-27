import {Group,Vector3,MathUtils} from 'three';
import {forestBarriers} from './forest-solids.js';
import {intercept,roofs} from './forest-cover.js';
import {groundHeight} from './island.js';
import {groundMark,flare} from './forest-effects.js';
import {distance,yaw,wrap} from './forest-attacks.js';

const point=p=>new Vector3(p.x,p.y,p.z);
const {clamp,smoothstep}=MathUtils;

// La piel vacía usa las dos valvas del modelo. No se registra como enemigo.
export function shed(group,actor,m){
  const shell=new Group();
  group.add(shell);
  shell.position.copy(m.origin);
  for(const l of ['D','I']){
    const plate=actor.model.rig['Exuvia'+l],copy=plate.clone(false);
    plate.getWorldPosition(copy.position).sub(m.origin);
    plate.getWorldQuaternion(copy.quaternion);
    shell.add(copy);
  }
  const shadow=groundMark(group,1.3);
  m.release=()=>{shell.removeFromParent();shadow.dispose();m.release=null;};
  m.dig=(e,t)=>{
    shadow.set(e,m.yaw,1.27,10,1);
    const pulse=t<1.2?Math.sin(Math.PI*(t/1.2*8))**2:0;
    shell.scale.setScalar(1+.105*pulse);
    shell.visible=t>=.16&&t<1.4;
    if(t<1.4)actor.warning.set(m.origin,m.yaw,m.a.radius,11,pulse);
    else actor.warning.hide();
  };
}

// Muestreo continuo del arco. Se detiene toda la mecánica al bloquear el eje.
export function wheel(group,actor,m,before,victims,hit,bursts){
  const {t,a,origin}=m,at=a.times[0],mark=actor.warning;
  const progress=x=>clamp((x-at)/a.swing,0,1);
  if(t<at){mark.set(origin,m.yaw,a.length,1,t/at,0,a.angle);return;}
  if(m.stop!==undefined||before>=at+a.swing){mark.hide();return;}
  const u=progress(t),v=progress(before),angle=f=>m.yaw+(f-.5)*a.angle;
  const center=origin.clone().add(new Vector3(0,1.58,0));
  const start=angle(v),end=angle(u);
  const tip=y=>center.clone().addScaledVector(new Vector3(-Math.sin(y),0,-Math.cos(y)),a.length);
  const p=tip(end);
  const block=Math.min(intercept(forestBarriers(center,p,.24),center,p,.24),intercept(roofs,center,p,.24));
  if(block<=1){
    m.stop=u;
    mark.hide();
    bursts.push(flare(group,center.clone().lerp(p,block),false));
    return;
  }
  mark.set(origin,end,.001+a.length,1,1,0,.185);
  for(const target of victims){
    if(m.hits.has(target)||distance(target,center)>a.length||target.y>center.y+.36||target.y+1.85<center.y-.36)continue;
    const theta=wrap(yaw(origin,target)-m.yaw)+m.yaw;
    if(theta<start-.07||theta>end+.07||Math.abs(theta-m.yaw)>a.angle/2)continue;
    m.hits.add(target);
    hit(actor.enemy,a,0,target,point(target).setY(center.y),new Vector3(-Math.cos(end),0,Math.sin(end)));
  }
}

export function strikeBox(actor,m,i,victims,hit,group,bursts){
  const {a,origin,dir}=m;
  const tip=actor.model.rig[i?'DienteI':a.tool].getWorldPosition(new Vector3());
  const pointOnGround=origin.clone().addScaledVector(dir,a.length*.68);
  pointOnGround.y=groundHeight(pointOnGround.x,pointOnGround.z)??origin.y;
  bursts.push(flare(group,pointOnGround,false));
  for(const v of victims){
    const dx=v.x-origin.x,dz=v.z-origin.z,d=dx*dir.x+dz*dir.z;
    const ground=groundHeight(v.x,v.z);
    if(ground===null||d<0||d>a.length||Math.abs(dx*dir.z-dz*dir.x)>a.width/2)continue;
    if(v.y-ground>(a.height??.65)||v.y+1.7<ground)continue;
    const p=point(v).setY(ground+clamp(tip.y-ground,.17,a.height??.65));
    const start=origin.clone().setY(p.y);
    if(intercept(forestBarriers(start,p,.06),start,p,.06)>1)hit(actor.enemy,a,i,v,p,dir);
  }
}

export function burrow(actor,m,place){
  const {origin,t,dir,a}=m;
  const p=origin.clone().addScaledVector(dir,a.length*smoothstep(t,.3,1.38));
  if(groundHeight(p.x,p.z)!==null)place(actor.enemy,p);
  m.dig(actor.enemy,t);
}
