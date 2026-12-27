import { stepBoat, relocateBoat } from './boat-motion.js';
import { orbLanding } from './illusory-orb.js';
import {SAKURA,nearSakura,sakuraObstacles} from './sakura-lobo.js';
import {BELL,nearBellFrame,bellFrameObstacles} from './bell-frame.js';
import {sakuraJourney,restoreSakura} from './sakura-route.js';
import {groundHeight} from './island.js';
import {nearbyForestSolids,forestCeiling} from './forest-solids.js';
import * as THREE from 'three';
import { createShamanBody, GRAVITY, SHAMAN } from './physics/shaman-body.js';
import { masa as dragonMass } from '../Fabrica de modelos/modelos/iguana-dragon/perfil.mjs';
import {createKnockback} from './impact-motion.js';

export const CHARACTER_MAX_HEIGHT = 60;
export const BOARDING_DISTANCE = .65;
export const RUN_SPEED = 4.6;
export const SPRINT_SPEED = 6.2;
export const JUMP_SPEED = 8.2;
const WING_BOOST_SPEED = 7.4;
const RETURN_SPEED = 12;

function planReturn(start, anchor, lotuses, groundAt, island) {
  // A vessel below a flower needs a clear column for the descent. Finish the
  // last few metres at the hull's level after passing beneath the canopy.
  const overhead=lotuses.filter(l=>l.visible!==false && l.y-1>anchor.y && l.y-1<=start.y+2);
  const end=orbLanding(anchor,overhead.map(l=>({...l,y:anchor.y})),anchor.y) ?? anchor;
  const dx=end.x-start.x, dz=end.z-start.z, length=Math.hypot(dx,dz);
  let altitude=Math.max(start.y,end.y)+Math.min(1.5,length*.15);
  const samples=Math.max(1,Math.ceil(length/4));
  for(let i=0;i<=samples;i++){
    const sample={x:start.x+dx*i/samples,y:start.y,z:start.z+dz*i/samples};
    if(island && nearSakura(sample,2))altitude=Math.max(altitude,SAKURA.top+2);
    if(island && nearBellFrame(sample,2.6))altitude=Math.max(altitude,BELL.top+1);
    if(island && sample.z< -1200){
      const top=forestCeiling(sample.x,sample.z);
      if(top)altitude=Math.max(altitude,top+2);
    }
    const ground=groundAt(sample.x,sample.z);
    if(ground!==null && Math.max(start.y,end.y)>=0) altitude=Math.max(altitude,ground+1);
  }
  for(const lotus of lotuses){
    if(lotus.visible===false || lotus.y-1>altitude)continue;
    const u=THREE.MathUtils.clamp(((lotus.x-start.x)*dx+(lotus.z-start.z)*dz)/(length*length||1),0,1);
    if(Math.hypot(start.x+dx*u-lotus.x,start.z+dz*u-lotus.z)<lotus.diameter/2+.6)
      altitude=Math.max(altitude,lotus.y+Math.max(.6,lotus.diameter/2)+1);
  }
  return {approach:end,altitude:Math.min(CHARACTER_MAX_HEIGHT,altitude),final:false};
}

export function createCharacterTravel(state, classId) {
  const recoil=createKnockback(classId==='dragon'?dragonMass:classId==='shaman'?SHAMAN.mass:75,classId);
  const body = classId === 'dragon' ? createShamanBody(state,dragonMass)
    : classId === 'shaman' ? createShamanBody(state) : null;
  let pendingJump = null, arrival=Infinity;
  let vessel = null, verticalSpeed = 0, flying = false, seaFloor = 0, boostBase = null, grounded=false;
  let roll = null, returning = false, returnRoute = null, sakura=null;
  function cancelReturn() {
    if(returning) {
      state.destination=null;
      pendingJump=null;
      body?.cancel();
    }
    returning=false; returnRoute=null;
  }
  const travel = {
    usesBodyPhysics: !!body,
    get lean(){return recoil.lean;},
    get recoiling(){return recoil.active || recoil.reacting;},
    reaction(yaw){return recoil.reaction(yaw);},
    knockback(source,impact){
      if(!vessel || state.transit || sakura)return;
      recoil.hit(state.position,source,impact);
    },
    get motion() { return vessel && !state.transit && !sakura ? body?.view : null; },
    get sakura(){return sakura;},
    get spot(){return sakura?.spot??null;},
    visitSakura(hit,groundAt=groundHeight){
      if(!vessel||state.transit||sakura||roll||(!grounded&&!flying))return false;
      recoil.reset();
      cancelReturn();
      this.cancelCharge();
      boostBase=null;verticalSpeed=0;
      state.velocity.set(0,0,0);state.destination=null;
      sakura=sakuraJourney(state,hit,flying,groundAt);
      return true;
    },
    stepSakura(dt,input,takeOff=false){
      if(!sakura||dt<=0)return;
      if(takeOff)sakura.takeOff();
      const exit=sakura.step(dt,THREE.MathUtils.clamp(input,-1,1));
      flying=exit?exit==='air':sakura.flying;
      grounded=exit?!flying:!!sakura.spot||sakura.mode==='approach';
      verticalSpeed=state.velocity.y;
      if(exit){
        sakura=null;verticalSpeed=0;state.velocity.set(0,0,0);
        body?.reset();
      }
    },
    get active() { return !!vessel; },
    get flying() { return flying; },
    get grounded(){return grounded;},
    get onLand(){return !!vessel&&!flying;},
    get verticalSpeed(){return verticalSpeed;},
    get arrival(){return arrival;},
    get roll(){return roll;},
    get returning(){return returning;},
    cancelReturn,
    cancelCharge() { pendingJump=null; body?.cancel(); },
    saveLocation() {
      const snapshot = actor => ({
        position: (actor.transit?.from ?? actor.position).toArray(),
        heading: actor.heading,
        distance: actor.distance,
      });
      const player=snapshot(state);
      if(sakura)player.position=sakura.safePosition.toArray();
      return { player, vessel: vessel ? snapshot(vessel) : null,
        flying, grounded:sakura?!flying:grounded, seaFloor, ...(sakura?.spot?{sakura:sakura.save()}:{}) };
    },
    restoreLocation(saved) {
      const valid = actor => Array.isArray(actor?.position) && actor.position.length === 3 &&
        actor.position.every(Number.isFinite) && Number.isFinite(actor.heading);
      if (!valid(saved?.player) || (saved.vessel && !valid(saved.vessel))) return;
      this.reset();
      const restore = (actor, snapshot) => {
        relocateBoat(actor, new THREE.Vector3().fromArray(snapshot.position));
        actor.heading = snapshot.heading;
        actor.distance = Number.isFinite(snapshot.distance) ? Math.max(0, snapshot.distance) : 0;
      };
      restore(state, saved.player);
      if (!saved.vessel) return;
      vessel = {position: new THREE.Vector3(), velocity: new THREE.Vector3()};
      restore(vessel, saved.vessel);
      state.actor = 'character';
      state.radius = .55;
      flying = saved.flying === true;
      grounded = !flying && saved.grounded === true;
      if(grounded)sakura=restoreSakura(state,saved.sakura,groundHeight);
      seaFloor = Number.isFinite(saved.seaFloor) ? Math.min(0, saved.seaFloor) : Math.min(0, vessel.position.y);
      body?.reset(flying && state.position.y === seaFloor);
    },
    get vessel() { return vessel || state; },
    get distanceToBoat() { return vessel ? state.position.distanceTo(vessel.position) : 0; },
    arrive(y) {
      if (!vessel) return;
      recoil.reset();
      sakura=null;
      cancelReturn();
      seaFloor=Math.min(0,y);verticalSpeed=0;boostBase=null;roll=null;grounded=false;flying=true;
      pendingJump=null;
      body?.reset(y === seaFloor);
    },
    toggle(lotuses = []) {
      if (state.transit) return { allowed:false, reason:'Espera a que termine el traslado.' };
      if (vessel) {
        if(returning){cancelReturn();return {allowed:true,reason:'Regreso cancelado · vuelo libre'};}
        const wasGrounded=grounded;
        this.arrive(Math.min(state.position.y,vessel.position.y));
        if(body && wasGrounded) {
          body.reset();
          grounded=true;flying=false;
          pendingJump={flight:true};
          body.prepare();
        }
        returning=true;
        state.destination=vessel.position.clone();
        return {allowed:true,reason:'Volando al velero · usa una dirección o pulsa I para retomar el control'};
      }
      const side = new THREE.Vector3(Math.cos(state.heading)*3.5,0,-Math.sin(state.heading)*3.5);
      const landing=orbLanding(state.position.clone().add(side),lotuses,state.position.y);
      if (!landing) return {allowed:false,reason:'No hay espacio libre para desembarcar.'};
      vessel={position:state.position.clone(),heading:state.heading,velocity:new THREE.Vector3(),destination:null,distance:state.distance,transit:null};
      seaFloor=Math.min(0,state.position.y); flying=true; boostBase=null;
      relocateBoat(state,landing); state.distance=0; state.actor='character'; state.radius=.55;
      body?.reset(true);
      return {allowed:true,reason:'Vuelo rasante · Espacio da impulso · F sube · C baja · I vuelve al velero'};
    },
    jump(direction = null, heightMultiplier=1) {
      if (!vessel || sakura || state.transit || roll || pendingJump || boostBase!==null || (!grounded && !flying)) return false;
      cancelReturn();
      if (body && grounded) {
        pendingJump={direction:direction && {x:direction.x,z:direction.z},heightMultiplier};
        body.prepare();
        return true;
      }
      launch(direction,heightMultiplier);
      return true;
    },
    step(input, dt, speed, lotuses, vertical=0, groundAt=()=>null, facing=null, mobility={},island=false) {
      if (!vessel || sakura || !(dt>0)) return;
      if (!body) return move(input,dt,speed,lotuses,vertical,groundAt,facing,mobility,island);
      body.advance(dt, step => {
        move(input,step,speed,lotuses,vertical,groundAt,facing,mobility,island);
        return !!vessel;
      });
    },
    reset() {
      recoil.reset();
      cancelReturn();vessel=null;sakura=null; verticalSpeed=0; flying=false;grounded=false;boostBase=null;roll=null;
      pendingJump=null;body?.reset();delete state.actor;delete state.radius;
    },
  };
  return travel;

  function launch(direction,heightMultiplier) {
      if (flying) boostBase=state.position.y;
      // La altura del arco varía con el cuadrado de la velocidad inicial.
      verticalSpeed=flying ? WING_BOOST_SPEED : JUMP_SPEED*Math.sqrt(heightMultiplier);
      if (direction && Math.hypot(direction.x,direction.z)>0) {
        const travelDirection=new THREE.Vector3(direction.x,0,direction.z).normalize();
        // Finish the turn before the descending feet reach the ground.
        roll={direction:travelDirection, progress:0, visualProgress:0, duration:1.65*verticalSpeed/GRAVITY};
      }
      grounded=false;
  }

  function move(input, dt, speed, lotuses, vertical, groundAt, facing, mobility,island) {
      const previousY=state.position.y;
      if (body && grounded && vertical>0 && !pendingJump) {
        pendingJump={flight:true};
        body.prepare();
      }
      if(returning && (input.x || input.z || vertical || facing!==null)) cancelReturn();
      if (pendingJump) {
        if (body.release()) {
          if (grounded) body.pushOff();
          if (grounded && pendingJump.flight) vertical=Math.max(vertical,1);
          else if (grounded) {
            vertical=0;
            launch(pendingJump.direction,pendingJump.heightMultiplier);
          }
          pendingJump=null;
        } else {
          vertical=0;
          if(returning) {
            state.velocity.set(0,0,0);
            state.destination=null;
            body.wings(false,true,0,0,false,mobility);
            body.moved(groundAt(state.position.x,state.position.z),true,false);
            return;
          }
        }
      }
      if(returning) {
        const anchor=vessel.position;
        returnRoute ??= planReturn(state.position,anchor,lotuses,groundAt,island);
        const remaining=Math.hypot(returnRoute.approach.x-state.position.x,returnRoute.approach.z-state.position.z);
        if(remaining<=.4 && Math.abs(state.position.y-anchor.y)<.15) returnRoute.final=true;
        const target=returnRoute.final ? anchor : returnRoute.approach;
        const targetY=returnRoute.final || remaining<=.4 ? anchor.y : returnRoute.altitude;
        if (body) vertical=THREE.MathUtils.clamp((targetY-state.position.y)*1.6,-1.6,1.6);
        else state.position.y+=THREE.MathUtils.clamp(targetY-state.position.y,-8*dt,8*dt);
        const destination=state.destination ?? new THREE.Vector3();
        state.destination=destination.set(target.x,state.position.y,target.z);
        speed=RETURN_SPEED;
      }
      const wasGrounded=grounded;
      if (roll) {
        input=roll.direction;
        speed=Math.max(SPRINT_SPEED,speed);
        vertical=0;
        roll.progress=Math.min(1,roll.progress+dt/roll.duration);
      }
      if (body) {
        if (grounded && vertical<0) vertical=0;
        if (vertical) {
          if (grounded) verticalSpeed=2.4;
          flying=true;grounded=false;boostBase=null;
        }
        const floor=groundAt(state.position.x,state.position.z);
        const height=Math.max(0,state.position.y-(floor??seaFloor));
        body.wings(flying,grounded,vertical,height,boostBase!==null,mobility);
        if(flying && boostBase===null) {
          verticalSpeed=body.climb(verticalSpeed,vertical,returning?Infinity:height);
          state.position.y+=verticalSpeed*dt;
          if(state.position.y>=CHARACTER_MAX_HEIGHT && verticalSpeed>0)verticalSpeed=0;
        }
      }
      if (vertical && !body) { flying=true;verticalSpeed=0;boostBase=null;state.position.y+=vertical*5*dt; }
      else if ((!flying && !grounded) || boostBase!==null) {
        state.position.y+=verticalSpeed*dt-.5*GRAVITY*dt*dt;
        verticalSpeed-=GRAVITY*dt;
        if(boostBase!==null && state.position.y<=boostBase){state.position.y=boostBase;verticalSpeed=0;boostBase=null;}
      }
      state.position.y=Math.min(CHARACTER_MAX_HEIGHT,state.position.y);
      const beforeContact=state.position.y,margin=dt*Math.max(speed,state.velocity.length())+.3+recoil.travel(dt);
      const tree=island?sakuraObstacles(state.position,previousY,state.radius,2.15,margin):[];
      const boxes=island?bellFrameObstacles(state.position,previousY,state.radius,2.15,margin):[];
      if(island&&!returning)nearbyForestSolids(state.position,margin+state.radius,boxes);
      if(beforeContact!==state.position.y){
        if(beforeContact>state.position.y && returning)cancelReturn();
        verticalSpeed=0;
      }
      if (state.destination) state.destination.y=state.position.y;
      const obstacles=lotuses.filter(l=>state.position.y>=l.y-1 && state.position.y<l.y+Math.max(.6,l.diameter*.5))
        .map(l=>({...l,y:state.position.y}));
      const contact=mobility.contactObstacle;
      if(contact&&!returning){
        // También al avanzar con W. Conservar el movimiento tangencial y la retirada.
        const {x,z,radius}=contact;
        // Un cambio de guardia puede llevar el pecho encima del atacante.
        // Recuperar la separación a velocidad limitada en cada paso de física.
        const distance=Math.hypot(state.position.x-x,state.position.z-z);
        const limit=contact.dynamic?Math.min(radius,distance+dt*3):radius;
        obstacles.push({x,z,y:state.position.y,diameter:2*(limit-state.radius)});
      }
      const solids=obstacles.concat(tree);
      stepBoat(state,input,dt,speed,solids,{
        velocityResponse:flying ? 6 : 18, turnResponse:facing!==null || !flying ? 16 : 5, facing, drive:body?.drive, boxes,
      });
      recoil.step(state.position,dt,state.radius,solids,boxes);
      if(returning){
        if(state.position.distanceTo(vessel.position)<BOARDING_DISTANCE){
          relocateBoat(state,vessel.position); state.heading=vessel.heading; state.distance=vessel.distance;
          travel.reset();
        } else if(body)body.moved(groundAt(state.position.x,state.position.z),false,true);
        return;
      }
      const ground=groundAt(state.position.x,state.position.z);
      // Convertir el margen sobre las olas en una caída corta al llegar a la playa.
      if (body && flying && ground!==null && vertical<=0 && state.position.y<=ground &&
          state.position.y+body.offset>ground+.06) {
        state.position.y+=body.offset;
        flying=false;boostBase=null;verticalSpeed=Math.min(0,verticalSpeed);
      }
      const ledge=body && wasGrounded && ground!==null && state.position.y-ground>.28;
      grounded=ground!==null && vertical<=0 && ((wasGrounded && !ledge) || state.position.y<=ground);
      if (grounded) {
        state.position.y=ground;
        if (!wasGrounded) body?.land(verticalSpeed);
        flying=false; boostBase=null; verticalSpeed=0;
      } else if (body && ground===null && !flying && verticalSpeed<=0 &&
          state.position.y<=seaFloor+SHAMAN.hover) {
        body.skim(state.position.y-seaFloor);
        state.position.y=seaFloor; flying=true; boostBase=null; verticalSpeed=0;
      } else if (ground===null && state.position.y<=seaFloor) {
        state.position.y=seaFloor; flying=true; boostBase=null; verticalSpeed=0;
      } else if (!body && wasGrounded && ground===null) flying=true;
      else if (body && flying && ground!==null && vertical>0) state.position.y=Math.max(ground,state.position.y);
      // Ajustar únicamente la pose si una pendiente adelanta el contacto.
      // El desplazamiento y el intervalo de control del mortal no cambian.
      const drop=state.position.y-(ground??seaFloor);
      arrival=!grounded&&verticalSpeed<0
        ? 2*drop/(Math.sqrt(verticalSpeed**2+2*GRAVITY*drop)-verticalSpeed) : Infinity;
      if (grounded || roll?.progress===1) roll=null;
      else if(roll){
        const fraction=dt/(dt+Math.max(.001,arrival-.055));
        roll.visualProgress=Math.max(roll.progress,roll.visualProgress+(1-roll.visualProgress)*fraction);
      }
      body?.moved(ground,grounded,flying,verticalSpeed);
  }
}
