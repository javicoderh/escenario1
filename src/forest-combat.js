import {MathUtils,Vector3} from 'three';
import {groundHeight} from './island.js';
import {stepImpact} from './impact-motion.js';
import {forestAttacks as attacks,repertoire,firstContact,yaw,wrap,distance,mud} from './forest-attacks.js';
import {dockPosts,windowFrames,roofs,intercept} from './forest-cover.js';
import {groundMark,missile,flare} from './forest-effects.js';
import {disposeMeshes} from './world-guides.js';
import {forestBarriers,nearbyForestSolids} from './forest-solids.js';
import {moveBoatWithCollisions} from './boat-motion.js';
import {createCurrents} from './forest-currents.js';
import {burrow,shed,wheel,strikeBox} from './forest-heavy.js';
import {ram} from './forest-dam.js';

const {clamp,smoothstep}=MathUtils;
const point=p=>new Vector3(p.x,p.y,p.z);
const floor=p=>groundHeight(p.x,p.z)??0;
const facing=y=>new Vector3(-Math.sin(y),0,-Math.cos(y));
const hitHeight=p=>p.y-floor(p);
const terrain=(x,z)=>groundHeight(x,z);
const beamSet=[...dockPosts,...windowFrames,...roofs];

export function createForestCombat(group,damage){
  const shots=[],patches=[],strong=new Map();
  let clock=0,bursts=[],victims=[],pet;
  const currents=createCurrents(group,hit);
  function cancel(actor){
    actor.mirage?.hide();
    actor.move?.release?.();
    if(actor.move?.lines)currents.release(actor.move);
  }
  function clear(){
    currents.clear();
    for(const patch of patches)patch.mark.dispose();
    patches.length=0;
    for(const burst of bursts)burst(.22);
    bursts=[];victims=[];pet=null;
    for(const s of shots){s.mesh.removeFromParent();disposeMeshes(s.mesh);}
    shots.length=0;
  }
  function hit(e,a,index,p,where,dir){
    damage(a.damage[index],a.type,e,p,where,{power:a.power,direction:dir,gesture:a.name});
    bursts.push(flare(group,where,a.type==='magic'));
  }
  function launch(actor,m){
    const {enemy:e,model}=actor,a=m.a;
    const p=model.rig[a.muzzle].getWorldPosition(new Vector3());
    const dir=m.mark.clone().sub(p).normalize();
    const mesh=missile(group,m.id==='escupitajo'||m.id==='chorro');
    if(m.id==='chorro')mesh.scale.set(2.33,2.33,5);
    if(m.id==='gota')mesh.scale.set(6,6,1.34);
    mesh.position.copy(p);mesh.lookAt(m.mark);
    shots.push({e,a,dir,mesh,left:a.length});
  }
  function updateShots(dt){
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i],p=s.mesh.position,a=s.a;
      const step=Math.min(s.left,dt*a.speed),next=p.clone().addScaledVector(s.dir,step);
      const spit=a===attacks.escupitajo;
      let u=Math.min(intercept(beamSet,p,next,a.radius),intercept(forestBarriers(p,next,a.radius),p,next,a.radius)),target=null;
      const h=hitHeight(p)-a.radius,h1=hitHeight(next)-a.radius;
      if(h1<=0)u=Math.min(u,h<=0?0:h/(h-h1));
      for(const v of victims){
        const t=firstContact(p,next,a.radius,v,pet);
        if(t<u){u=t;target=v;}
      }
      s.left-=step;
      if(u>1&&s.left>1e-6){p.copy(next);continue;}
      const end=p.clone().lerp(next,Math.min(1,u));
      if(target)hit(s.e,a,0,target,end,s.dir);
      else bursts.push(flare(group,end,true));
      if(spit&&terrain(end.x,end.z)!=null){
        const mark=groundMark(group,mud.radius);
        mark.set(end,0,mud.radius,5,1);
        patches.push({end,mark,expires:clock+mud.duration});
      }
      s.mesh.removeFromParent();disposeMeshes(s.mesh);shots.splice(i,1);
    }
  }
  function step(dt,targets,companion){
    victims=targets;pet=companion;clock+=dt;
    bursts=bursts.filter(update=>update(dt));
    updateShots(dt);
    currents.step(dt,victims);
    for(let i=patches.length-1;i>=0;i--){
      if(clock<patches[i].expires)continue;
      patches[i].mark.dispose();patches.splice(i,1);
    }
  }
  function speedAt(p){
    return hitHeight(p)<.16&&patches.some(b=>distance(p,b.end)<=mud.radius)?mud.multiplier:1;
  }
  function prepare(actor,id,target){
    const e=actor.enemy,a=attacks[id],origin=point(e),dir=facing(e.heading);
    const m=actor.move={id,a,origin,dir,t:0,yaw:e.heading,hits:new Set(),previous:[],index:-1};
    actor.brake=0;
    e.action=a.name;
    if(a.lanes)currents.prepare(m,e);
    if(id==='muda')shed(group,actor,m);
    if(a.cooldown){actor.special=a.cooldown;strong.set(e.species,clock+.9);}
    else actor.wait=e.interval;
    if(e.guardian&&a.cooldown)actor.cooldowns[id]=a.cooldown;
    if(a.muzzle)m.mark=point(target).add(new Vector3(0,target===pet?.65:.87,0));
    if(a.takeoff){
      const length=id==='tallo'?a.length:Math.min(a.length,distance(e,target));
      m.departure=origin.clone();
      if(id==='tallo'){
        // La raíz salta cuatro metros y la hoz llega 1,24 m más lejos.
        // Recoger el cuerpo antes del despegue para cortar sobre el aviso.
        const back=origin.clone().addScaledVector(dir,-1.24);
        if(terrain(back.x,back.z)!==null&&intercept(beamSet,origin,back,e.radius)>1)m.departure=back;
      }
      m.landing=m.departure.clone().addScaledVector(dir,length);
      m.landing.y=floor(m.landing);
      if(id==='tallo'){
        m.cut=m.landing.clone().addScaledVector(dir,1.24);
        m.cut.y=floor(m.cut);
      }
    }
    if(a.reach){
      // Acompañar el arma con un paso de todo el cuerpo, sin estirar las juntas.
      const gap=distance(e,target)-(id==='tijera'?1.26:.77);
      m.stride=clamp(gap,id==='tijera'?-.63:-.24,a.reach);
      if(a.blade)m.stride=Math.min(a.stride,Math.max(0,distance(e,target)-e.radius-.48));
    }
  }
  function markMove(actor,m){
    const {id,t,a,origin,yaw:y}=m,mark=actor.warning;
    if(id==='rueda'||id==='muda')return;
    const first=a.times[0];
    if(a.muzzle||id==='vuelco'||id==='choque'){mark.hide();return;}
    const last=a.times.at(-1);
    if(t>last+(id==='mecha'||id==='dique'?a.length/a.speed:.095)){mark.hide();return;}
    const phase=t<=first?t/first:last>first?(t-first)/(last-first):1;
    if(a.angle&&a.reach)mark.set(origin,y,a.reach+actor.enemy.radius,1,phase,0,a.angle);
    if(id==='mecha'||id==='dique')mark.set(origin,y,a.length,2,phase,a.width);
    if(a.box)mark.set(origin,y,a.length,2,phase,a.width);
    if(id==='tallo')mark.set(m.cut,y,.35,4,phase,a.width);
    if(id==='desborde'||id==='musgo'||id==='afluente')mark.set(m.landing,y,a.radius,id==='musgo'?9:0,phase);
    if(id==='roseton')mark.set(origin,y,a.radius,3,phase,0,a.angle);
  }
  function area(actor,m,i){
    const {a,landing,origin,id}=m,e=actor.enemy,center=m.cut??landing??origin;
    for(const v of victims){
      const d=distance(center,v),theta=wrap(yaw(center,v)-m.yaw);
      if(id==='tallo'){
        const radius=v===pet?.58:.38;
        if(Math.abs(d*Math.sin(theta))>a.width*.5+radius||Math.abs(d*Math.cos(theta))>.35+radius||
            v.y>center.y+a.height||v.y+1.32<center.y)continue;
      }else{
        if(hitHeight(v)>.65||d>a.radius)continue;
        if(id==='roseton'&&Math.abs(wrap(4*theta))>2*a.angle)continue;
      }
      const p=point(v);p.y+=id==='tallo'?.79:.16;
      hit(e,a,i,v,p,point(v).sub(center).setY(0).normalize());
    }
    if(id==='desborde'||id==='musgo'||id==='afluente')bursts.push(flare(group,center,id!=='musgo'));
  }
  // Usar el hueso para situar la estela y el borde del barrido para el contacto.
  // El sector queda fijado al comienzo. Se barre de extremo a extremo incluso
  // cuando un paso de física cruza el instante central del ataque.
  function arc(actor,m,before){
    const {a,t,origin}=m,at=a.times[0];
    if(t<at-.12||before>at+.12)return;
    const parts=a.blade.map(k=>actor.model.rig[k].getWorldPosition(new Vector3()));
    const samples=parts.slice(1).flatMap(p=>[p,parts[0].clone().lerp(p,.5)]).concat(parts[0]);
    const start=point(actor.enemy);start.y+=a.height;
    const reach=a.reach+actor.enemy.radius;
    const side=time=>a.angle*(clamp((time-at)/.2,-.5,.5));
    const tip=time=>origin.clone().setY(start.y).addScaledVector(facing(m.yaw+side(time)),reach);
    const left=tip(before),right=tip(t);
    for(const v of victims){
      if(m.hits.has(v)||distance(v,origin)>reach+.38)continue;
      const delta=wrap(yaw(origin,v)-m.yaw);
      if(Math.abs(delta)>a.angle/2+.04)continue;
      const end=point(v).setY(start.y);
      const walls=forestBarriers(start,end,.1);
      if(intercept(walls,start,end,.07)<=1||intercept(beamSet,start,end,.07)<=1)continue;
      const touched=samples.some((p,j)=>firstContact(m.previous[j]??p,p,.21,v,pet)<=1);
      const swept=firstContact(left,right,.15,v,pet)<=1||
        (delta>=side(before)-.05&&delta<=side(t)+.05&&firstContact(origin.clone().setY(start.y),end,.16,v,pet)<=1);
      if(!touched&&!swept)continue;
      m.pending??=new Map();m.pending.set(v,end);
    }
    m.previous=samples;
    if(t>=at&&m.pending)for(const [v,p] of m.pending){
      if(!victims.includes(v)||m.hits.has(v)||distance(v,p)>.75)continue;
      m.hits.add(v);hit(actor.enemy,a,0,v,p,p.clone().sub(origin).setY(0).normalize());
    }
  }
  function sweep(actor,m,before){
    const {a,t,id}=m;
    const i=a.times.findIndex(x=>t>=x-.135&&before<x+.08);
    if(i<0)return;
    if(m.index!==i){m.hits.clear();m.previous=[];m.index=i;}
    const r=actor.model.rig,l=i?'I':'D',horn=id==='topetazo';
    const root=(horn?r.Cabeza:r['Hoz'+l]).getWorldPosition(new Vector3());
    const end=(horn?r.Testa:r['Filo'+l]).getWorldPosition(new Vector3());
    const samples=[root,root.clone().lerp(end,.5),end];
    if(m.previous.length&&t>=a.times[i]){
      for(const v of victims){
        const d=distance(v,m.origin);
        if(m.hits.has(v)||d>a.reach+actor.enemy.radius+.38||
           Math.abs(wrap(yaw(m.origin,v)-m.yaw))>a.angle*.5)continue;
        for(let j=0;j<samples.length;j++){
          const p=m.previous[j],q=samples[j];
          const u=firstContact(p,q,horn?.15:.105,v,pet);
          if(u>1||intercept(beamSet,p,q,.05)<u)continue;
          const contact=p.clone().lerp(q,u);
          if(intercept(beamSet,root,contact,.045)<=1)continue;
          m.hits.add(v);
          hit(actor.enemy,a,i,v,contact,q.clone().sub(p).normalize());break;
        }
      }
    }
    // Conservar el inicio del cruce. Publicar el contacto al cumplirse el
    // aviso, aunque el filo haya cruzado el eje entre dos fotogramas.
    if(!m.previous.length||t<=a.times[i]-.036||t>=a.times[i])m.previous=samples;
  }
  function place(e,p){
    const y=terrain(p.x,p.z);
    if(y===null)return false;
    e.x=p.x;e.z=p.z;e.y=y+(e.motion?.offset.y??0);
    return true;
  }
  function charge(actor,m,before){
    const {a,t,dir}=m,e=actor.enemy;
    const metres=s=>clamp((s-a.times[0])*a.speed,0,a.length);
    const delta=metres(t)-metres(before);
    if(delta<=0)return;
    const from=point(e),to=from.clone().addScaledVector(dir,delta);
    const block=intercept(dockPosts,from,to,e.radius);
    if(block<=1)to.lerp(from,1-block);
    if(!place(e,to))return;
    for(const v of victims){
      if(m.hits.has(v)||hitHeight(v)>1.05)continue;
      const rel=point(v).sub(m.origin),along=rel.dot(dir);
      if(Math.abs(rel.x*dir.z-rel.z*dir.x)>a.width*.5||along<0||along>a.length)continue;
      if(firstContact(from,to,e.radius,v,pet)>1)continue;
      m.hits.add(v);hit(e,a,0,v,point(v).add(new Vector3(0,.49,0)),dir);
    }
    if(block<=1){bursts.push(flare(group,to,false));prepare(actor,'vuelco');}
  }
  function steer(e,target,dt,speed){
    const change=wrap(yaw(e,target)-e.heading);
    e.heading+=clamp(change,-speed*dt,speed*dt);
    return Math.abs(change)<=speed*dt+.01;
  }
  function advance(actor,dt,target){
    const m=actor.move,{id,a}=m,e=actor.enemy,before=m.t;
    const t=m.t=Math.min(a.duration,before+dt);
    if(a.lanes)currents.warn(m,before);
    if(id==='afluente'){
      actor.mirage.update(m,e.hp<=e.maxHp*.5);
      if(before<1.07&&t>=1.07)bursts.push(flare(group,m.landing,false));
    }
    if(id==='gota'&&before<.6&&target)m.mark.copy(target).y+=target===pet?.65:.87;
    if(id==='rueda')wheel(group,actor,m,before,victims,hit,bursts);
    if(id==='muda')burrow(actor,m,place);
    if(id==='mecha'||id==='dique'){
      if(before<a.lock&&target){
        steer(e,target,Math.min(dt,a.lock-before),4.8);
        m.yaw=e.heading;m.dir=facing(e.heading);
      }
      if(before<a.times[0])m.origin.copy(e);
      if(id==='dique'){
        if(ram(actor,m,before,victims,pet,hit,place,group,bursts)){
          actor.warning.hide();
          prepare(actor,'choque');
          actor.pose('choque',0,dt);
          if(e.lostBells>=3)actor.release();
          return;
        }
      }else charge(actor,m,before);
      if(actor.move!==m){actor.warning.hide();actor.pose('vuelco',0,dt);return;}
    }else if(a.reach){
      const lunge=time=>smoothstep(time,a.times[0]-.16,a.times[0])*
        (1-smoothstep(time,a.times.at(-1)+.085,a.duration));
      const next=point(e).addScaledVector(m.dir,(lunge(t)-lunge(before))*m.stride);
      if(intercept(beamSet,point(e),next,.08)>1&&intercept(forestBarriers(e,next,.12),point(e),next,.12)>1)place(e,next);
    }else if(a.takeoff){
      if(a.lock&&before<a.lock&&target){
        m.yaw=e.heading=yaw(m.origin,target);m.dir=facing(m.yaw);
        const goal=m.origin.clone().addScaledVector(m.dir,Math.min(distance(m.origin,target),a.length));
        if(terrain(goal.x,goal.z)!==null)m.landing.copy(goal).setY(floor(goal));
      }
      const u=clamp((t-a.takeoff)/(a.times[0]-a.takeoff),0,1);
      const next=t<a.takeoff?m.origin.clone().lerp(m.departure,smoothstep(t,0,a.takeoff)):
        m.departure.clone().lerp(m.landing,u);
      if(place(e,next))e.y+=.5*18*(a.times[0]-a.takeoff)**2*u*(1-u);
    }
    if(e.species==='M4'){
      const lower=id==='aguja'?smoothstep(t,0,.49)*(1-smoothstep(t,.6,1.1)):
        smoothstep(t,1.75,2.36)*(1-smoothstep(t,3.46,3.95));
      e.y=floor(e)+(2.8-e.centerY)-(id==='aguja'?1.4:2.8-e.centerY)*lower+(e.motion?.offset.y??0);
    }
    actor.pose(id,t/a.duration,dt);
    markMove(actor,m);
    if(a.blade)arc(actor,m,before);
    else if(a.reach)sweep(actor,m,before);
    for(const [i,when] of a.times.entries()){
      if(before>=when||t<when)continue;
      if(a.muzzle)launch(actor,m);
      else if(a.box)strikeBox(actor,m,i,victims,hit,group,bursts);
      else if(id==='muda'){area(actor,m,i);bursts.push(flare(group,m.origin,true));}
      else if(a.takeoff||id==='roseton')area(actor,m,i);
    }
    if(t>=a.duration){
      if(id==='choque'||id==='dique'){actor.returning=true;e.exposed=false;}
      cancel(actor);
      actor.move=null;e.action=null;actor.warning.hide();
    }
  }

  function waitForTurn(actor,dt){
    if(actor.brake>0){
      actor.brake=Math.max(0,actor.brake-dt);
      actor.pose('frenada',1-actor.brake/.24,dt);
    }else if(actor.angry){
      actor.alertTime=Math.min(.4,actor.alertTime+dt);
      actor.pose('alerta',actor.alertTime/.4,dt);
    }else{
      const flying=actor.enemy.species==='M4';
      actor.pose(flying?'vuelo':'reposo',actor.time/(flying?.72:2.4)%1,dt);
    }
  }
  function walk(actor,p,dt,run){
    const e=actor.enemy,flying=e.species==='M4',d=distance(p,e);
    const aligned=steer(e,p,dt,run?5.8:3.4);
    if(!aligned||d<.06){waitForTurn(actor,dt);return;}
    actor.brake=.24;actor.alertTime=0;
    const step=Math.min(d,(run?e.run:e.walk)*dt);
    const next=point(e).addScaledVector(facing(e.heading),step);
    if(!flying&&intercept(dockPosts,point(e),next,e.radius*.6)<=1){
      e.heading+=.66;
      next.copy(e).addScaledVector(facing(e.heading),step);
    }
    const blocks=[];
    nearbyForestSolids(e,e.radius+step,blocks);
    if(blocks.length){
      const delta=next.clone().sub(e);
      moveBoatWithCollisions({position:next.copy(e),velocity:delta.clone(),radius:e.radius},delta,[],blocks);
    }
    const travel=distance(e,next);
    if(place(e,next)){
      actor.walk=(actor.walk+travel/(run?actor.runStride:actor.walkStride))%1;
      if(flying)e.y+=2.8-e.centerY;
    }
    actor.pose(flying?'vuelo':run?'carrera':'marcha',flying?actor.time/.72%1:actor.walk,dt);
  }

  function decide(actor,dt,target){
    const e=actor.enemy,id=e.species,flying=id==='M4';
    if(flying)e.y=floor(e)+2.8-e.centerY+(e.motion?.offset.y??0);
    if(!target||distance(e.home,target)>e.leash){
      actor.angry=false;actor.high=0;actor.alertTime=0;actor.look=0;
      if(distance(e,e.home)>(flying?2.6:.25)){walk(actor,e.home,dt,false);return;}
      if(flying){
        const s=actor.time*.68+e.index;
        walk(actor,{x:e.home.x+1.65*Math.sin(s),z:e.home.z+1.65*Math.cos(s)},dt,false);
      }else waitForTurn(actor,dt);
      return;
    }
    const [basic,special]=repertoire[id],a=attacks[basic],b=attacks[special],d=distance(target,e);
    const high=hitHeight(target)>1.2;
    if(e.guardian){
      const cd=actor.cooldowns;
      actor.high=high?actor.high+dt:0;
      let move;
      if(id==='J2'){
        move=['asta','afluente','brazos'][actor.sequence];
        if((move==='asta'&&d>8)||actor.high>=.7)move='gota';
      }else if(actor.high>=.7&&!cd.chorro&&d<=attacks.chorro.length)move='chorro';
      else if(actor.returning){
        if(distance(e,e.home)>.65){walk(actor,e.home,dt,true);return;}
        actor.returning=false;
      }
      if(!move){
        if(actor.sequence<2)move=basic;
        else if(actor.sequence===2&&e.hp<e.maxHp*.55)move='chorro';
        else move=special;
      }
      const action=attacks[move];
      if(d>(action.reach?e.radius+action.reach:action.length)){walk(actor,target,dt,true);return;}
      actor.look=clamp(wrap(yaw(e,target)-e.heading),-.57,.57);
      if(!steer(e,target,dt,3.6)||cd[move]>0||actor.wait>0||high&&move==='cornada'){
        waitForTurn(actor,dt);return;
      }
      if(move==='cornada')actor.sequence++;
      if(move==='chorro'&&actor.sequence===2)actor.sequence++;
      if(move==='dique')actor.sequence=0;
      if(id==='J2'&&(move!=='gota'||actor.sequence===0))actor.sequence=(actor.sequence+1)%3;
      actor.look=0;prepare(actor,move,target);advance(actor,dt,target);return;
    }
    const outOfReach=high&&(id==='M1'||id==='M6'||id==='M7'&&hitHeight(target)>1.94||id==='M3'&&Math.hypot(d,target.y-e.y)>a.length);
    actor.high=outOfReach?actor.high+dt:0;
    if(actor.high>=3){
      walk(actor,actor.cover,dt,true);return;
    }
    const canUse=actor.special<=0 && (strong.get(id)??0)<=clock;
    let choice=null;
    if(canUse&&(
      id==='M1'&&!high&&d>2&&d<=b.length||
      id==='M2'&&d>2.35&&Math.abs(d-b.length)<.68||
      id==='M3'&&!high&&d<=b.length||
      id==='M4'&&!high&&d<=b.radius||
      id==='M5'&&!high&&d>2.7&&d<=b.length||
      id==='M6'&&!high&&d>3&&d<=b.length||
      id==='M7'&&!outOfReach&&d<=b.length||
      id==='M8'&&!high&&d<=b.radius))choice=special;
    else if(a.muzzle?Math.hypot(d,target.y-e.y)<=a.length:d<=(a.box?a.length:a.reach+e.radius)&&!outOfReach)choice=basic;
    if(!choice&&!outOfReach){walk(actor,target,dt,true);return;}
    actor.look=clamp(wrap(yaw(e,target)-e.heading),-.6,.6);
    if(steer(e,target,dt,id==='M2'?4.2:5.5)&&choice&&actor.wait<=0){
      actor.look=0;
      prepare(actor,choice,target);
      advance(actor,dt,target);
    }else waitForTurn(actor,dt);
  }

  function update(actor,dt,target){
    const e=actor.enemy;
    for(let left=dt;left>1e-8&&e.hp>0;){
      const real=Math.min(left,1/60);
      left-=real;
      if(e.motion){
        const lift=e.y-floor(e)-e.motion.offset.y;
        stepImpact(e,real);
        e.y+=lift;
      }
      actor.wound=Math.max(0,actor.wound-real*5);
      const speed=e.dragonStun>0?0:clamp(1-Math.max(e.graveCurse?.slow??0,e.dragonSlow??0),0,1);
      if(speed<=0){
        if(actor.move)actor.pose(actor.move.id,actor.move.t/actor.move.a.duration,real);
        else actor.pose(e.species==='M4'?'vuelo':'reposo',actor.time%1,real);
        continue;
      }
      const tick=real*speed;
      actor.time+=tick;
      actor.wait=Math.max(0,actor.wait-tick);
      actor.special=Math.max(0,actor.special-tick);
      if(e.guardian)for(const key in actor.cooldowns)actor.cooldowns[key]=Math.max(0,actor.cooldowns[key]-tick);
      if(actor.move)advance(actor,tick,target);
      else decide(actor,tick,target);
    }
  }
  return {step,update,speedAt,cancel,clear};
}
