import {CatmullRomCurve3,MathUtils,Raycaster,Vector3} from 'three';
import {madera} from '../Fabrica de modelos/modelos/sakura-lobo/estructura.mjs';
import {SAKURA,sakuraBlocks} from './sakura-lobo.js';
import {MINDFULL_SPOT} from './spirit-focus.js';

const {clamp,smoothstep}=MathUtils;
const point=(x,y,z)=>new Vector3(SAKURA.x+x,SAKURA.y+y,SAKURA.z+z);
// Hueco entre las dos horquillas centrales, sobre la superficie del GLB.
export const SAKURA_SPOT={
  id:'sakura-lobo',type:MINDFULL_SPOT,name:'Lomo del sakura',position:point(1.32,15.58,1.38),
};
const seat=SAKURA_SPOT.position;
const roots=madera.filter(({zona,nudos})=>zona.startsWith('Raíces')&&nudos.length>5)
  .map(({nudos})=>nudos.slice().reverse());
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const above=seat.clone().setY(SAKURA.top+2.8);
const curve=points=>new CatmullRomCurve3(points);

// El clic decide entre los apoyos cercanos. Desde el lado opuesto de la
// isla prima la raíz accesible para no caminar a través de otro tronco.
function entrance(start,hit,groundAt){
  let best;
  for(const [index,nodes] of roots.entries()){
    const [a,,c]=nodes[0],base=point(c,0,-a);
    const normal=Math.atan2(start.x-base.x,start.z-base.z);
    const foot=base.clone();
    for(let r=2.6;r<7.5;r+=.2){
      foot.set(base.x+r*Math.sin(normal),0,base.z+r*Math.cos(normal));
      foot.y=groundAt(foot.x,foot.z);
      if(!sakuraBlocks(foot.x,foot.y,foot.z,.6))break;
    }
    const length=distance(start,foot);
    let score=length+.24*distance(base,hit);
    const sample=new Vector3();
    for(let i=.8;i<length;i+=.7){
      sample.lerpVectors(start,foot,i/length);
      if(sakuraBlocks(sample.x,groundAt(sample.x,sample.z),sample.z,.54)){score+=30;break;}
    }
    if(!best||score<best.score)best={index,foot,normal,score};
  }
  return best;
}

const cycle=.88,stepLength=cycle/2;
const automaticSteps=5;
function facing(entry,y){
  const outward=roots[entry.index][0][0]<0?0:Math.PI;
  return entry.normal+wrap(outward-entry.normal)*smoothstep(y-SAKURA.y,0,10.4);
}

// Proyectar las presas sobre la corteza real, sin contar el contorno de tinta.
// Limitar el rayo a esta pata evita enganchar otra rama al otro lado del árbol.
function barkPoint(mesh,p,yaw,offset){
  if(!mesh)return p;
  const normal=new Vector3(Math.sin(yaw),0,Math.cos(yaw));
  const from=p.clone().addScaledVector(normal,1.25);
  const hits=new Raycaster(from,normal.clone().negate(),0,2.65).intersectObject(mesh,false);
  const hit=hits.find(h=>Math.abs(h.distance-1.25-offset)<.85);
  return hit?p.copy(hit.point).addScaledVector(normal,offset):null;
}

// Elegir una hendidura alcanzable tanto al agarrar como al soltar. La
// distancia se evalúa a ambos extremos del apoyo, antes de mover la mano.
function findHold(climb,bark,t,side,hand){
  const location=phase=>climb.getPointAt(clamp(phase*cycle/climb.getLength(),0,1));
  const anchor=location(t),yaw=facing(bark.entry,anchor.y);
  const right=new Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const out=new Vector3(Math.sin(yaw),0,Math.cos(yaw));
  anchor.addScaledVector(right,(hand?.275:.205)*side).addScaledVector(out,hand?-.36:-.24);
  anchor.y+=hand?1.535:.55;
  if(!bark.mesh)return anchor;
  const limits=[-.36,.36].map(delta=>{
    const p=location(t+delta);
    p.y+=hand?1.51:.96;
    return p.addScaledVector(right,side*(hand?.20:.125)).addScaledVector(out,hand?-.06:0);
  });
  let best=anchor,score=Infinity;
  for(const [x,y] of [[0,0],[-.12,0],[0,-.14],[0,.14],[.11,0],[-.13,-.17],[-.13,.17]]){
    const p=anchor.clone().addScaledVector(right,side*x);
    p.y+=y;
    if(!barkPoint(bark.mesh,p,yaw,hand?.078:.185))continue;
    const reach=Math.max(p.distanceTo(limits[0]),p.distanceTo(limits[1]));
    const cost=reach+.36*p.distanceTo(anchor);
    if(cost<score){score=cost;best=p;}
    if(reach<(hand?.49:.74)&&p.distanceTo(anchor)<.21)break;
  }
  return best;
}

function climbPath(entry,mesh){
  const {index,foot}=entry,nodes=roots[index],side=-Math.sign(nodes[0][0]);
  const points=[foot];
  const trunk=curve(nodes.map(([a,h,c])=>point(c,h*.966,-a)));
  // Alinear la ruta a la altura del pecho, dejando sitio para doblar las rodillas.
  const count=4*(nodes.length-1);
  for(let i=1;i<count;i++){
    const p=trunk.getPoint(i/count),k=Math.floor(i/4);
    if(p.y<foot.y+1.87)continue;
    const yaw=facing(entry,p.y-1.42);
    const r=MathUtils.lerp(nodes[k][3],nodes[k+1][3],i/4-k)+.414;
    p.x+=r*Math.sin(yaw);p.z+=r*Math.cos(yaw);
    barkPoint(mesh,p,yaw,.414);
    p.y-=1.42;
    points.push(p);
  }
  const [a,h,c,r]=nodes.at(-1);
  points.push(point(c,h*.97+r*.61,-a+side*1.86),
    point(c*.64,15.62,side*1.82),seat);
  const path=curve(points);
  // Las raíces abiertas obligan a dar más pasos antes del primer agarre.
  const lengths=path.getLengths(8*(points.length-1));
  return {path,mount:lengths[8],top:lengths[8*(points.length-3)]};
}

function flightPath(start){
  const points=[start];
  // Salir de debajo de la copa antes de ganar altura. Si ya está por
  // encima del dosel, la aproximación desciende desde su altura actual.
  const x=start.x-SAKURA.x,z=start.z-SAKURA.z;
  if(start.y>=seat.y&&distance(start,seat)<2)return curve([start,seat]);
  if(start.y<SAKURA.top&&Math.abs(x)<25&&Math.abs(z)<11){
    const outside=start.clone().setZ(SAKURA.z+(z<0?-12:12));
    points.push(outside,outside.clone().setY(above.y));
  }
  const last=points.at(-1);
  if(distance(last,seat)>3){
    const approach=last.clone().lerp(above,.65);
    approach.y=Math.max(above.y,last.y*.35+above.y*.65);
    points.push(approach);
  }
  if(last.y<above.y||distance(last,seat)>1)points.push(above);
  points.push(seat);
  return curve(points);
}

export function sakuraJourney(state,hit,airborne,groundAt,saved){
  const start=state.position.clone();
  const entry=saved??entrance(start,hit,groundAt);
  let {path:climb,mount,top}=climbPath(entry);
  let length=climb.getLength(),bark=null;
  const holds=new Map();
  let path=airborne?flightPath(start):null,travelled=0;
  let progress=saved?length:0;
  let automatic=!airborne&&!saved;
  // Medir a partir del primer agarre, después de pasar las raíces bajas.
  const firstStep=()=>Math.ceil(mount/stepLength);
  const route={
    mode:saved?'focus':airborne?'landing':'approach',
    direction:1,
    get spot(){return this.mode==='focus'?SAKURA_SPOT:null;},
    get flying(){return this.mode==='landing'||this.mode==='takeoff';},
    fitTrunk(parts){
      if(bark||!parts.length)return;
      const name=roots[entry.index][0][2]<0?'Raíces delanteras':'Raíces traseras';
      bark=parts.find(mesh=>mesh.name===name);
      if(!bark)return;
      bark.updateWorldMatrix(true,false);
      const fraction=progress/length;
      ({path:climb,mount,top}=climbPath(entry,bark));
      length=climb.getLength();progress=length*fraction;
      holds.clear();
    },
    get phase(){return progress/cycle;},
    get automatic(){return automatic&&this.mode==='climb';},
    get steps(){return Math.max(0,Math.floor(progress/stepLength+1e-6)-firstStep());},
    get climbWeight(){
      if(this.mode!=='climb')return 0;
      return smoothstep(progress,Math.max(.05,mount-.86),mount+.38)*(1-smoothstep(progress,top-3,top+.1));
    },
    get walking(){return this.mode==='climb'&&(progress<mount||progress>top-1.65);},
    // Una presa por extremidad y ciclo. Subir y bajar comparten los
    // mismos puntos de apoyo en el mundo, incluso al invertir el sentido.
    hold(t,side,hand){
      const key=Math.round(t*100)*4+(side>0?2:0)+Number(hand);
      if(!holds.has(key)){
        holds.set(key,findHold(climb,{mesh:bark,entry},t,side,hand));
      }
      return holds.get(key);
    },
    get lotus(){
      if(this.spot)return 1;
      if(this.mode==='landing')return 1-smoothstep(path.getLength()-travelled,0,2.6);
      if(this.mode==='climb')return smoothstep(progress/length,.91,1);
      return null;
    },
    get progress(){return progress/length;},
    save(){
      // Recuperar una escalada en el apoyo seguro. El asiento se conserva.
      if(this.spot)return {index:entry.index,foot:entry.foot.toArray(),normal:entry.normal};
      return null;
    },
    get safePosition(){
      if(this.mode==='climb')return entry.foot;
      if(this.flying&&distance(state.position,seat)<11)return above;
      return state.position;
    },
    takeOff(){
      if(this.mode==='takeoff')return;
      automatic=false;
      travelled=0;
      const from=state.position.clone();
      const high=from.clone().setY(Math.max(from.y+2,above.y));
      path=curve([from,high]);
      this.mode='takeoff';
    },
    step(dt,axis){
      const p=state.position,previous=p.clone();
      let yaw=state.heading;
      if(this.mode==='focus'){
        if(axis>=0)return;
        this.mode='climb';
      }
      if(this.mode==='approach'){
        if(axis<0)return 'ground';
        const d=distance(p,entry.foot);
        yaw=Math.atan2(p.x-entry.foot.x,p.z-entry.foot.z);
        p.lerp(entry.foot,Math.min(1,dt*4.6/Math.max(d,.001)));
        p.y=groundAt(p.x,p.z);
        if(distance(p,entry.foot)<.01)this.mode='climb';
      }else if(this.flying){
        const total=path.getLength(),left=total-travelled;
        travelled=Math.min(total,travelled+dt*clamp(2+left*1.8,2,14));
        if(total>0)path.getPointAt(travelled/total,p);
        if(this.mode==='landing'){
          yaw=left<6?Math.PI:Math.atan2(previous.x-p.x,previous.z-p.z);
          if(travelled===total){progress=length;this.mode='focus';}
        }else if(travelled===total)return 'air';
      }else{
        if(axis)automatic=false;
        const stop=automatic?(firstStep()+automaticSteps)*stepLength:length;
        if(automatic)axis=1;
        // Dos impulsos por ciclo, con una pausa corta al cambiar de apoyo.
        if(axis)this.direction=MathUtils.damp(this.direction,Math.sign(axis),7,dt);
        const drive=Math.cos(4*Math.PI*this.phase);
        const pace=MathUtils.lerp(2.6,1.37-.31*drive,this.climbWeight);
        progress=clamp(progress+dt*axis*pace,0,stop);
        if(progress>=stop)automatic=false;
        if(progress===0&&axis<0){p.copy(entry.foot);return 'ground';}
        const u=progress/length,tangent=climb.getTangentAt(u);
        climb.getPointAt(u,p);
        yaw=facing(entry,p.y);
        yaw+=wrap(Math.atan2(-tangent.x,-tangent.z)-yaw)*smoothstep(progress,top-1.3,top+.2);
        yaw+=wrap(Math.PI-yaw)*smoothstep(progress,Math.max(top,length-2),length);
        if(progress===length)this.mode='focus';
      }
      state.heading+=wrap(yaw-state.heading)*(1-Math.exp(-dt*10));
      state.velocity.subVectors(p,previous).divideScalar(dt);
      state.distance+=p.distanceTo(previous);
      if(this.spot){
        p.copy(seat);state.heading=Math.PI;state.velocity.set(0,0,0);
      }
    },
  };
  return route;
}

export function restoreSakura(state,saved,groundAt){
  if(!saved||!roots[saved.index]||!Array.isArray(saved.foot)||saved.foot.length!==3||
    !saved.foot.every(Number.isFinite)||!Number.isFinite(saved.normal))return null;
  const foot=new Vector3().fromArray(saved.foot);
  if(foot.distanceTo(seat)>30||state.position.distanceTo(seat)>.1)return null;
  state.position.copy(seat);state.heading=Math.PI;
  return sakuraJourney(state,seat,false,groundAt,{...saved,foot});
}
