import {MathUtils, Vector3} from 'three';
import {groundHeight} from './island.js';
import {moveBoatWithCollisions} from './boat-motion.js';
import {sakuraObstacles} from './sakura-lobo.js';
import {bellFrameObstacles} from './bell-frame.js';
import {nearbyForestSolids} from './forest-solids.js';
import {GRAVITY} from './physics/shaman-body.js';
import {duracionReaccion,perfilesImpacto,sumarReaccion} from '../Fabrica de modelos/lib/reaccion.mjs';

// Frecuencia de retorno horizontal en s⁻¹. Un golpe corto debe soltar al
// blanco antes del siguiente corte. Una carga tarda más en perder velocidad.
const recovery={ruby:7.8,jade:7.3,wolf:8.2,wood:6.8,obsidian:7.6,sand:6.5,lunar:7.1,bronce:8,echo:7.5};
function braking(impact){
  return impact?.braking??MathUtils.clamp(1+.2*(1-(impact?.power??1)),.87,1.14);
}

// Una flecha que alcanza al enemigo durante una carga no debe sustituir
// de golpe toda la respuesta que aún conserva del primer contacto.
function blendRate(rate,speed,next,kick){
  return speed>0?MathUtils.lerp(rate,next,kick/(speed+kick)):next;
}

// Solución cerrada de un resorte con amortiguamiento crítico en el plano horizontal.
function settle(offset,velocity,rate,dt){
  const decay=Math.exp(-rate*dt);
  for(const axis of ['x','z']){
    const slope=velocity[axis]+rate*offset[axis];
    offset[axis]=(offset[axis]+slope*dt)*decay;
    velocity[axis]=(velocity[axis]-slope*rate*dt)*decay;
  }
}

// Gameplay masses and restitution. Resolve only the closing component of
// relative velocity. Sliding along a surface transfers very little momentum.
export function resolveImpact(contact,enemy,weapon) {
  const mass=enemy.mass??12;
  const effectiveMass=weapon==='staff'?5:weapon==='greatsword'?6:weapon?3.5:2;
  const impulse=1.12*Math.min(18,contact.speed)/(1/effectiveMass+1/mass);
  const strength=MathUtils.clamp(impulse/(effectiveMass*8),0,1);
  const velocity=contact.normal.clone().multiplyScalar(-impulse/mass);
  return {point:contact.point.clone(),velocity,strength,impulse,
    damageFactor:.22+.78*strength};
}

// A power of one is a normal hit on an 85 kg fighter. Compress the mass
// response so heavy monsters still react and a light target stays in reach.
export function knockbackVelocity(target,source,mass,{direction,power=1,lift=0}={}){
  const v=new Vector3(direction?.x??0,0,direction?.z??0);
  if(v.lengthSq()<1e-6 && source)v.set(target.x-source.x,0,target.z-source.z);
  const speed=Math.min(18,6.6*power*Math.cbrt(85/Math.max(10,mass)));
  v.normalize().multiplyScalar(speed);
  v.y=speed*lift;
  return v;
}

export function pushEnemy(enemy,source,impact,critical,secondary=false){
  if(secondary || enemy.training || !(enemy.hp>0))return;
  const boost=critical==='exceptional'?1.4:critical?1.2:1;
  const velocity=knockbackVelocity(enemy,source,enemy.mass??85,{
    direction:impact?.direction??impact?.velocity,
    power:(impact?.power??1)*boost,lift:impact?.lift??0,
  });
  if(!velocity.lengthSq())return;
  const base=recovery[enemy.species]??7;
  if(velocity.y>0){
    // Conservar la altura calibrada del impulso aislado v/(e·frecuencia).
    // El despegue y la caída siguen la misma gravedad que el jugador.
    const peak=velocity.y/(Math.E*base);
    velocity.y=Math.sqrt(2*GRAVITY*peak);
  }
  applyImpulse(enemy,{velocity,rate:base*braking(impact)});
}

export function applyImpulse(body,{velocity,rate=recovery[body.species]??7}){
  const motion=body.motion ??= {offset:new Vector3(),velocity:new Vector3(),rate};
  const v=motion.velocity;
  motion.rate=blendRate(motion.rate??rate,Math.hypot(v.x,v.z),rate,Math.hypot(velocity.x,velocity.z));
  v.add(velocity);
  // No acumular altura indefinidamente con invocaciones o impactos simultáneos.
  const remaining=Math.max(0,.62-motion.offset.y);
  v.y=Math.min(v.y,Math.sqrt(2*GRAVITY*remaining));
  v.clampLength(0,20);
}

// Mobile allies and the player brake at the new position. Their steering,
// facing and attack timers remain independent of the external impulse.
export function createKnockback(mass,kind){
  const velocity=new Vector3(),delta=new Vector3(),lean=new Vector3();
  const profile=perfilesImpacto[kind]??{freno:9,choque:MathUtils.clamp(Math.sqrt(mass/85)/12,.065,.095),apoyo:.15};
  const hits=[],total={x:0,z:0,carga:0,lado:0,fondo:0};
  let drag=profile.freno;
  const stopSpeed=.05;
  // Integrar sólo hasta el umbral de reposo, aunque caiga entre cuadros.
  function speedAfter(speed,dt){
    return Math.min(speed,Math.max(stopSpeed,speed*Math.exp(-drag*dt)));
  }
  function clearPose(){
    total.x=total.z=total.carga=total.lado=total.fondo=0;
    lean.set(0,0,0);
  }
  function pose(dt){
    clearPose();
    for(let i=hits.length-1;i>=0;i--){
      const hit=hits[i];
      hit.t+=dt;
      if(hit.t>=duracionReaccion){hits.splice(i,1);continue;}
      sumarReaccion(total,profile,hit.t,hit.x,hit.z);
    }
    lean.set(total.x,0,total.z).clampLength(0,1).multiplyScalar(.24);
  }
  return {
    get active(){return velocity.lengthSq()>0;},
    get reacting(){return hits.length>0;},
    get lean(){return lean;},
    // Proyectar en el rumbo actual incluso si el receptor se giró al
    // contraatacar. Dos impactos opuestos aún cargan las piernas.
    reaction(yaw){
      if(!hits.length)return null;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      return {x:(lean.x*c-lean.z*s)/.24,z:(lean.x*s+lean.z*c)/.24,
        carga:Math.min(1,total.carga),lado:(total.lado*c-total.fondo*s)/Math.max(1,total.carga)};
    },
    travel(dt){
      const speed=velocity.length();
      return (speed-speedAfter(speed,dt))/drag;
    },
    reset(){velocity.set(0,0,0);hits.length=0;clearPose();drag=profile.freno;},
    hit(position,source,impact){
      const kick=knockbackVelocity(position,source,mass,impact).setY(0);
      if(!kick.lengthSq())return;
      drag=blendRate(drag,velocity.length(),profile.freno*braking(impact),kick.length());
      velocity.add(kick).clampLength(0,14);
      kick.multiplyScalar(.022/.24).clampLength(0,1);
      hits.push({x:kick.x,z:kick.z,t:0});
    },
    stepCompanion(position,dt,radius,height,lotuses=[],groundAt){
      if(!this.active){
        if(dt>0&&hits.length)pose(dt);
        return;
      }
      const {x,y,z}=position,margin=this.travel(dt);
      const tree=sakuraObstacles(position,y,radius,height,margin);
      this.step(position,dt,radius,lotuses.concat(tree),bellFrameObstacles(position,y,radius,height,margin));
      if(groundAt){
        const floor=groundAt(position.x,position.z);
        if(floor===null){position.set(x,y,z);velocity.set(0,0,0);}
        else position.y=floor;
      }
    },
    step(position,dt,radius,obstacles,boxes){
      if(dt<=0)return;
      if(hits.length)pose(dt);
      if(!this.active)return;
      const speed=velocity.length(),next=speedAfter(speed,dt);
      const decay=next/speed;
      delta.copy(velocity).multiplyScalar((1-decay)/drag);
      moveBoatWithCollisions({position,velocity,radius},delta,obstacles,boxes);
      velocity.multiplyScalar(decay);
      if(next<=stopSpeed || velocity.lengthSq()<=stopSpeed**2)velocity.set(0,0,0);
    },
  };
}

// Rotate about the support, with the impact expressed in world space.
export function leanFromImpact(group,lean,scale=1){
  const yaw=group.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
  group.rotation.set(((lean?.x??0)*s+(lean?.z??0)*c)*scale,yaw,
    ((lean?.z??0)*s-(lean?.x??0)*c)*scale,'YXZ');
}

// Integrate a critically damped return to the creature's own moving base.
// Coordinates change in the simulation, so targeting, range and subsequent
// hits see the same displacement as the mesh. Never accumulate drift.
export function stepImpact(body,dt){
  const motion=body.motion;
  if(!motion || dt<=0) return;
  const {offset,velocity}=motion;
  const baseX=body.x-offset.x, baseZ=body.z-offset.z;
  const oldY=body.y??groundHeight(body.x,body.z)??0;
  settle(offset,velocity,motion.rate??recovery[body.species]??7,dt);
  if(offset.y>0 || velocity.y!==0){
    offset.y+=dt*(velocity.y-.5*GRAVITY*dt);
    velocity.y-=GRAVITY*dt;
    if(offset.y<=0){offset.y=0;velocity.y=0;}
  }
  if(offset.lengthSq()<1e-7 && velocity.lengthSq()<1e-5){
    offset.set(0,0,0);body.motion=null;
  }
  const position=new Vector3(body.x,oldY,body.z);
  const delta=new Vector3(baseX+offset.x-body.x,0,baseZ+offset.z-body.z);
  const radius=body.radius??.5,height=2*(body.centerY??.8),margin=delta.length();
  const tree=sakuraObstacles(position,oldY,radius,height,margin);
  const frame=bellFrameObstacles(position,oldY,radius,height,margin);
  nearbyForestSolids(position,margin+radius,frame);
  if(tree.length||frame.length)moveBoatWithCollisions({position,velocity,radius},delta,tree,frame);
  else position.add(delta);
  const floor=groundHeight(position.x,position.z);
  const blocked=floor===null && groundHeight(body.x,body.z)!==null;
  if(blocked){
    velocity.x=velocity.z=0;
  }else{
    body.x=position.x;body.z=position.z;
  }
  offset.x=body.x-baseX;offset.z=body.z-baseZ;
  body.y=(blocked?groundHeight(body.x,body.z):floor??0)+offset.y;
}
