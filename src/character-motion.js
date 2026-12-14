import { stepBoat, relocateBoat } from './boat-motion.js';
import { orbLanding } from './illusory-orb.js';
import * as THREE from 'three';

export const CHARACTER_MAX_HEIGHT = 60;
export const BOARDING_DISTANCE = .65;
export const RUN_SPEED = 4.6;
export const SPRINT_SPEED = 6.2;
const GRAVITY = 18;
export const JUMP_SPEED = 8.2;
const WING_BOOST_SPEED = 7.4;
const RETURN_SPEED = 12;

function planReturn(start, anchor, lotuses, groundAt) {
  // A vessel below a flower needs a clear column for the descent. Finish the
  // last few metres at the hull's level after passing beneath the canopy.
  const overhead=lotuses.filter(l=>l.visible!==false && l.y-1>anchor.y && l.y-1<=start.y+2);
  const end=orbLanding(anchor,overhead.map(l=>({...l,y:anchor.y})),anchor.y) ?? anchor;
  const dx=end.x-start.x, dz=end.z-start.z, length=Math.hypot(dx,dz);
  let altitude=Math.max(start.y,end.y)+Math.min(1.5,length*.15);
  const samples=Math.max(1,Math.ceil(length/4));
  for(let i=0;i<=samples;i++){
    const ground=groundAt(start.x+dx*i/samples,start.z+dz*i/samples);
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

export function createCharacterTravel(state) {
  let vessel = null, verticalSpeed = 0, flying = false, seaFloor = 0, boostBase = null, grounded=false;
  let roll = null, returning = false, returnRoute = null;
  function cancelReturn() {
    if(returning) state.destination=null;
    returning=false; returnRoute=null;
  }
  return {
    get active() { return !!vessel; },
    get flying() { return flying; },
    get grounded(){return grounded;},
    get onLand(){return !!vessel&&!flying;},
    get verticalSpeed(){return verticalSpeed;},
    get roll(){return roll;},
    get returning(){return returning;},
    cancelReturn,
    saveLocation() {
      const snapshot = actor => ({
        position: (actor.transit?.from ?? actor.position).toArray(),
        heading: actor.heading,
        distance: actor.distance,
      });
      return { player: snapshot(state), vessel: vessel ? snapshot(vessel) : null,
        flying, grounded, seaFloor };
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
      seaFloor = Number.isFinite(saved.seaFloor) ? Math.min(0, saved.seaFloor) : Math.min(0, vessel.position.y);
    },
    get vessel() { return vessel || state; },
    get distanceToBoat() { return vessel ? state.position.distanceTo(vessel.position) : 0; },
    arrive(y) { if(vessel){cancelReturn();seaFloor=Math.min(0,y);verticalSpeed=0;boostBase=null;roll=null;grounded=false;flying=true;} },
    toggle(lotuses = []) {
      if (state.transit) return { allowed:false, reason:'Espera a que termine el traslado.' };
      if (vessel) {
        if(returning){cancelReturn();return {allowed:true,reason:'Regreso cancelado · vuelo libre'};}
        this.arrive(Math.min(state.position.y,vessel.position.y));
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
      return {allowed:true,reason:'Vuelo rasante · Espacio da impulso · F sube · C baja · I vuelve al velero'};
    },
    jump(direction = null, heightMultiplier=1) {
      if (!vessel || state.transit || roll || boostBase!==null || (!grounded && !flying)) return false;
      cancelReturn();
      if (flying) boostBase=state.position.y;
      // La altura del arco varía con el cuadrado de la velocidad inicial.
      verticalSpeed=flying ? WING_BOOST_SPEED : JUMP_SPEED*Math.sqrt(heightMultiplier);
      if (direction && Math.hypot(direction.x,direction.z)>0) {
        const travelDirection=new THREE.Vector3(direction.x,0,direction.z).normalize();
        // Finish the turn before the descending feet reach the ground.
        roll={direction:travelDirection, progress:0, duration:1.65*verticalSpeed/GRAVITY};
      }
      grounded=false;
      return true;
    },
    step(input, dt, speed, lotuses, vertical=0, groundAt=()=>null, facing=null) {
      if (!vessel || !(dt>0)) return;
      if(returning && (input.x || input.z || vertical || facing!==null)) cancelReturn();
      if(returning) {
        const anchor=vessel.position;
        returnRoute ??= planReturn(state.position,anchor,lotuses,groundAt);
        const remaining=Math.hypot(returnRoute.approach.x-state.position.x,returnRoute.approach.z-state.position.z);
        if(remaining<=.4 && Math.abs(state.position.y-anchor.y)<.15) returnRoute.final=true;
        const target=returnRoute.final ? anchor : returnRoute.approach;
        const targetY=returnRoute.final || remaining<=.4 ? anchor.y : returnRoute.altitude;
        const climb=THREE.MathUtils.clamp(targetY-state.position.y,-8*dt,8*dt);
        state.position.y+=climb;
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
      if (vertical) { flying=true;verticalSpeed=0;boostBase=null;state.position.y+=vertical*5*dt; }
      else if ((!flying && !grounded) || boostBase!==null) {
        state.position.y+=verticalSpeed*dt-.5*GRAVITY*dt*dt;
        verticalSpeed-=GRAVITY*dt;
        if(boostBase!==null && state.position.y<=boostBase){state.position.y=boostBase;verticalSpeed=0;boostBase=null;}
      }
      state.position.y=Math.min(CHARACTER_MAX_HEIGHT,state.position.y);
      if (state.destination) state.destination.y=state.position.y;
      const obstacles=lotuses.filter(l=>state.position.y>=l.y-1 && state.position.y<l.y+Math.max(.6,l.diameter*.5))
        .map(l=>({...l,y:state.position.y}));
      stepBoat(state,input,dt,speed,obstacles,{
        velocityResponse:flying ? 6 : 18, turnResponse:facing!==null || !flying ? 16 : 5, facing,
      });
      if(returning){
        if(state.position.distanceTo(vessel.position)<BOARDING_DISTANCE){
          relocateBoat(state,vessel.position); state.heading=vessel.heading; state.distance=vessel.distance;
          this.reset();
        }
        return;
      }
      const ground=groundAt(state.position.x,state.position.z);
      grounded=ground!==null && vertical<=0 && (wasGrounded || state.position.y<=ground);
      if (grounded) {
        state.position.y=ground; flying=false; boostBase=null; verticalSpeed=0;
      } else if (ground===null && state.position.y<=seaFloor) {
        state.position.y=seaFloor; flying=true; boostBase=null; verticalSpeed=0;
      } else if (wasGrounded && ground===null) flying=true;
      if (grounded || roll?.progress===1) roll=null;
    },
    reset() { cancelReturn();vessel=null; verticalSpeed=0; flying=false;grounded=false;boostBase=null;roll=null; delete state.actor; delete state.radius; },
  };
}
