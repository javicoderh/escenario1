import {MathUtils,Vector3} from 'three';
import {ataques,duracion,faseCorte,ritmoAtaque} from '../Fabrica de modelos/modelos/bronce/acciones.mjs';
import {ALBA_ENEMIES} from './alba.js';
import {terrainHeight,HUNTING_ZONES} from './island.js';
import {bellFrameCrossing,bellFrameObstacles} from './bell-frame.js';
import {moveBoatWithCollisions} from './boat-motion.js';
import {stepImpact} from './impact-motion.js';

const home=HUNTING_ZONES[7],spec=ALBA_ENEMIES.bronce;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const bearing=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const forward=yaw=>new Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
const floor=p=>terrainHeight(p.x,p.z);
const height=p=>p.y-floor(p);
const {clamp}=MathUtils;
const initialWait=.5/ritmoAtaque;
// Volumen del cuerpo sin el grosor del chorro.
const bodyRadius=(p,pet)=>p===pet?.58:.38;
const saltRadius=.13;

// Intersección de un tramo de sal con el volumen vertical de un combatiente.
function jetContact(from,to,p,pet){
  const dx=to.x-from.x,dz=to.z-from.z,dy=to.y-from.y;
  const x=from.x-p.x,z=from.z-p.z,a=dx*dx+dz*dz,b=x*dx+z*dz;
  const c=x*x+z*z-(bodyRadius(p,pet)+saltRadius)**2;
  let enter=0,exit=1;
  if(a<1e-10){if(c>0)return Infinity;}
  else{
    const disc=b*b-a*c;
    if(disc<0)return Infinity;
    enter=Math.max(0,(-b-Math.sqrt(disc))/a);
    exit=Math.min(1,(-b+Math.sqrt(disc))/a);
  }
  const bottom=p.y-.12,top=p.y+(p===pet?1.32:1.92);
  if(Math.abs(dy)<1e-9){
    if(from.y<bottom || from.y>top)return Infinity;
  }else{
    const u=(bottom-from.y)/dy,v=(top-from.y)/dy;
    enter=Math.max(enter,Math.min(u,v));
    exit=Math.min(exit,Math.max(u,v));
  }
  return enter<=exit?enter:Infinity;
}

export function createBronceCombat(enemy,damage,pose,muzzle){
  const cd={carrera:0,campanada:0,chorro:0};
  const position=new Vector3(),delta=new Vector3(),velocity=new Vector3();
  const motion={position,velocity,radius:enemy.radius};
  let move=null,ring=null,jet=null,flash=null,time=0,cuts=0,wait=initialWait;
  let engaged=false,returning=false,walk=0,side=1,targets=[],pet=null;
  const point=()=>new Vector3(enemy.x,enemy.y,enemy.z);
  const finish=()=>{move=null;enemy.action=null;};
  function reset(){
    finish();
    ring=jet=flash=null;
    engaged=returning=false;
    time=cuts=walk=cd.carrera=cd.campanada=cd.chorro=0;
    wait=initialWait;side=1;
    enemy.heading=-.65;
  }
  function spark(p,salt=false){
    flash={point:p.clone(),salt,age:0};
  }
  function strike(action,p,contact,direction){
    const a=ataques[action];
    damage(a.dano,a.tipo,enemy,p,contact,{power:a.empuje,direction,gesture:a.nombre});
    spark(contact,action==='chorro'||action==='campanada');
  }
  function turn(yaw,dt,speed=5.3){
    const d=angle(yaw-enemy.heading);
    enemy.heading+=clamp(d,-speed*dt,speed*dt);
    return Math.abs(d)<=speed*dt+.015;
  }
  function limitPatio(){
    const radius=distance(enemy,home);
    if(radius<=home.radius)return false;
    const f=home.radius/radius;
    enemy.x=home.x+(enemy.x-home.x)*f;
    enemy.z=home.z+(enemy.z-home.z)*f;
    enemy.y=floor(enemy)+(enemy.motion?.offset.y??0);
    return true;
  }
  function displace(direction,meters){
    position.copy(enemy);
    velocity.copy(direction);
    delta.copy(direction).multiplyScalar(meters);
    const boxes=bellFrameObstacles(position,position.y,enemy.radius,2.4,meters);
    const post=moveBoatWithCollisions(motion,delta,[],boxes);
    enemy.x=position.x;enemy.z=position.z;enemy.y=floor(enemy)+(enemy.motion?.offset.y??0);
    const edge=limitPatio();
    return {post,edge};
  }
  function start(id,target){
    const a=ataques[id];
    move={id,a,elapsed:0,origin:point(),dir:forward(enemy.heading),hits:new Set(),lado:1};
    enemy.action=a.nombre;
    if(a.recarga)cd[id]=a.recarga;
    if(id==='pinza')cuts++;
    if(id==='carrera'){
      cuts=0;
      // Girar el costado más cercano hacia el objetivo antes de fijar rumbo.
      move.lado=angle(bearing(enemy,target)-enemy.heading)>0?-1:1;
      move.dir=forward(bearing(enemy,target));
    }
    if(id==='chorro'){
      move.mark=new Vector3(target.x,target.y+(target===pet?.68:.94),target.z);
      move.elevacion=clamp(Math.atan2(move.mark.y-enemy.y-.95,distance(target,enemy)),-.3,1.2);
    }
    if(id==='campanada')move.dir=forward(enemy.heading+.407);
  }
  function cut(m,before){
    const a=m.a,start=a.arco*(.5-faseCorte(before)),end=a.arco*(.5-faseCorte(m.elapsed));
    for(const p of targets){
      if(m.hits.has(p) || height(p)>1.42)continue;
      // Punto más próximo del sector recorrido en este paso. El borde de
      // la víctima puede cruzar el filo antes que el centro de sus pies.
      const d=distance(enemy,p),r=bodyRadius(p,pet);
      if(d>a.alcance+r)continue;
      const az=angle(enemy.heading-bearing(enemy,p)),sweep=clamp(az,end,start);
      const reach=clamp(d*Math.cos(az-sweep),0,a.alcance);
      const yaw=enemy.heading-sweep;
      const hit=point().addScaledVector(forward(yaw),reach);
      if(distance(hit,p)>r)continue;
      hit.y=p.y+.65;
      m.hits.add(p);
      strike(m.id,p,hit,forward(yaw+Math.PI/2));
    }
  }
  function charge(m,seconds){
    const from=point(),a=m.a;
    const {post,edge}=displace(m.dir,seconds*a.velocidad);
    // El costado delantero toca antes de que el centro pase sobre el rival.
    // Limitar el contacto a la franja anunciada, incluso al frenar en un poste.
    const front=Math.min(a.alcance,point().sub(m.origin).dot(m.dir)+enemy.radius);
    const back=clamp(from.sub(m.origin).dot(m.dir),0,a.alcance);
    for(const p of targets){
      if(m.hits.has(p)||height(p)>1.93)continue;
      const rel=new Vector3().subVectors(p,m.origin).setY(0);
      const along=rel.dot(m.dir),across=m.dir.x*rel.z-m.dir.z*rel.x;
      const x=clamp(across,-a.ancho/2,a.ancho/2),z=clamp(along,back,Math.max(back,front));
      if(Math.hypot(across-x,along-z)>bodyRadius(p,pet))continue;
      const hit=m.origin.clone().addScaledVector(m.dir,z);
      hit.x-=m.dir.z*x;
      hit.z+=m.dir.x*x;
      hit.y=p.y+.82;
      if(bellFrameCrossing(point(),hit)<=1)continue;
      m.hits.add(p);
      strike(m.id,p,hit,m.dir);
    }
    if(post){
      spark(point().addScaledVector(m.dir,enemy.radius).add(new Vector3(0,.8,0)));
      start('choque');
      move.lado=m.lado;
    }else if(edge)m.elapsed=a.aviso+a.activo;
  }
  function wave(dt){
    if(!ring)return;
    const a=ataques.campanada,previous=ring.radius;
    ring.radius=Math.min(a.alcance,previous+a.velocidad*dt);
    for(const p of targets){
      if(ring.hits.has(p)||height(p)>.55)continue;
      const d=distance(p,ring.origin);
      if(d>ring.radius || d<previous-a.ancho)continue;
      const dir=new Vector3().subVectors(p,ring.origin).setY(0).normalize();
      if(dir.dot(ring.dir)>Math.cos(a.abertura*.5))continue;
      ring.hits.add(p);
      strike('campanada',p,new Vector3(p.x,floor(p)+.21,p.z),dir);
    }
    if(ring.radius>=a.alcance)ring=null;
  }
  function salt(dt){
    if(!jet)return;
    const a=ataques.chorro,step=Math.min(jet.left,a.velocidad*dt);
    const next=jet.point.clone().addScaledVector(jet.dir,step);
    let fraction=bellFrameCrossing(jet.point,next,saltRadius),victim=null;
    if(next.y<floor(next))fraction=Math.min(fraction,1);
    for(const p of targets){
      const t=jetContact(jet.point,next,p,pet);
      if(t<fraction){fraction=t;victim=p;}
    }
    if(fraction<=1){
      const hit=jet.point.clone().lerp(next,fraction);
      if(victim)strike('chorro',victim,hit,jet.dir);
      else spark(hit,true);
      jet=null;
    }else{
      jet.point.copy(next);jet.left-=step;
      if(jet.left<=1e-7)jet=null;
    }
  }
  function advance(m,dt,target){
    const before=m.elapsed,a=m.a;
    if(before<a.aviso)m.origin.copy(enemy);
    m.elapsed=Math.min(duracion(a),before+dt);
    if(m.id==='carrera' && before<a.fijar && target){
      m.dir=forward(bearing(enemy,target));
    }
    if(m.id==='carrera' && before<a.aviso){
      turn(Math.atan2(-m.dir.z*m.lado,m.dir.x*m.lado),dt,7.6*ritmoAtaque);
    }
    const active=Math.min(m.elapsed,a.aviso+a.activo)-Math.max(before,a.aviso);
    if(active>0){
      if(m.id==='pinza')cut(m,before);
      if(m.id==='carrera')charge(m,active);
    }
    if(move!==m){pose(move.id,0,dt,move);return;}
    pose(m.id,m.elapsed/duracion(a),dt,m);
    if(before<a.aviso && m.elapsed>=a.aviso){
      if(m.id==='campanada'){
        ring={origin:point(),dir:m.dir,radius:0,hits:new Set()};
        wave(m.elapsed-a.aviso);
      }
      if(m.id==='chorro'){
        const startPoint=muzzle();
        jet={point:startPoint,dir:m.mark.clone().sub(startPoint).normalize(),left:a.alcance};
        // Una pinza que ya toca un poste tampoco puede disparar a través de él.
        const hinge=point().add(new Vector3(0,.8,0));
        const t=bellFrameCrossing(hinge,startPoint,saltRadius);
        if(t<=1){spark(hinge.lerp(startPoint,t),true);jet=null;}
        else salt(m.elapsed-a.aviso);
      }
    }
    if(m.elapsed>=duracion(a)){
      wait=m.id==='pinza'?Math.max(0,spec.interval-duracion(a)):0;
      finish();
    }
  }
  function approach(destination,dt,run){
    const yaw=bearing(enemy,destination);
    side=angle(yaw-enemy.heading)>0?-1:1;
    if(!turn(yaw+side*Math.PI/2,dt)){
      pose('reposo',time/3.2%1,dt);return;
    }
    const before=point(),meters=Math.min(distance(enemy,destination),(run?spec.run:spec.walk)*dt);
    displace(forward(yaw),meters);
    walk=(walk+distance(before,enemy)/(run?.875:.63))%1;
    pose(run?'trote':'caminata',walk,dt,{lado:side});
  }
  function decide(dt,target){
    wait=Math.max(0,wait-dt);
    const d=target?distance(enemy,target):Infinity;
    const outside=!target || distance(target,home)>spec.leash;
    if(outside){
      // No perseguir fuera del patio. Queda el disparo contra quien lo ataca
      // desde el borde, hasta el alcance real de la descarga.
      if(engaged && target && d>7 && d<=ataques.chorro.alcance && cd.chorro<=0){
        if(turn(bearing(enemy,target),dt) && wait<=0){
          start('chorro',target);advance(move,dt,target);
        }else pose('reposo',time/3.2%1,dt);
        return;
      }
      returning=engaged || distance(enemy,home)>.3;
      engaged=false;cuts=0;
    }else if(!enemy.passive && d<=spec.alert)engaged=true;
    if(!engaged){
      if(returning && distance(enemy,home)>.3){approach(home,dt,false);return;}
      returning=false;
      pose('reposo',time/3.2%1,dt);
      return;
    }
    const high=height(target)>.8;
    let next=null;
    if(cuts>=2 && cd.carrera<=0)next='carrera';
    else if(enemy.hp<=enemy.maxHp/2 && cd.campanada<=0 && d<=ataques.campanada.alcance)next='campanada';
    else if((high||d>7) && cd.chorro<=0 && d<=ataques.chorro.alcance)next='chorro';
    else if((d>ataques.pinza.alcance && !high) || d>ataques.chorro.alcance){approach(target,dt,true);return;}
    else if(!high && cuts<2)next='pinza';
    const yaw=bearing(enemy,target),facing=turn(yaw,dt);
    // Para iniciar el aviso basta con tener al rival en la mitad central
    // del barrido. Al empezar la pinza se fija el rumbo hasta el recobro.
    const linedUp=next==='pinza' && Math.abs(angle(yaw-enemy.heading))<=ataques.pinza.arco*.25;
    if(next && wait<=0 && (facing || linedUp || next==='carrera')){
      start(next,target);
      advance(move,dt,target);
    }else pose('reposo',time/3.2%1,dt);
  }
  reset();
  return {
    reset,
    alert(){engaged=true;enemy.passive=false;},
    get effects(){return {move,ring,jet,flash,time};},
    step(dt,target,victims,companion){
      targets=victims;pet=companion;
      for(let left=dt;left>1e-8;){
        const real=Math.min(left,1/60);
        left-=real;
        if(flash && (flash.age+=real)>.32)flash=null;
        if(enemy.motion){stepImpact(enemy,real);limitPatio();}
        wave(real);salt(real);
        const speed=enemy.dragonStun>0?0:clamp(1-(enemy.graveCurse?.slow??0),0,1)*clamp(1-(enemy.dragonSlow??0),0,1);
        if(!speed)continue;
        const tick=real*speed;
        time+=tick;
        for(const id of Object.keys(cd))cd[id]=Math.max(0,cd[id]-tick);
        if(move)advance(move,tick,target);
        else decide(tick,target);
      }
    },
  };
}
