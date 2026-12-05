import { stepBoat, relocateBoat } from './boat-motion.js';
import { orbLanding } from './illusory-orb.js';
import * as THREE from 'three';

export const CHARACTER_MAX_HEIGHT = 60;
export const BOARDING_DISTANCE = 6;
export const RUN_SPEED = 4.6;
export const SPRINT_SPEED = 6.2;
const GRAVITY = 18;
export const JUMP_SPEED = 8.2;
const WING_BOOST_SPEED = 7.4;
export function createCharacterTravel(state) {
  let vessel = null, verticalSpeed = 0, flying = false, seaFloor = 0, boostBase = null, grounded=false;
  return {
    get active() { return !!vessel; },
    get flying() { return flying; },
    get grounded(){return grounded;},
    get onLand(){return !!vessel&&!flying;},
    get verticalSpeed(){return verticalSpeed;},
    get vessel() { return vessel || state; },
    get distanceToBoat() { return vessel ? state.position.distanceTo(vessel.position) : 0; },
    arrive(y) { if(vessel){seaFloor=Math.min(0,y);verticalSpeed=0;boostBase=null;grounded=false;flying=true;} },
    toggle(lotuses = []) {
      if (state.transit) return { allowed:false, reason:'Espera a que termine el traslado.' };
      if (vessel) {
        if (state.position.distanceTo(vessel.position) > BOARDING_DISTANCE) return {allowed:false,reason:'Acércate a menos de 6 m del velero para embarcar.'};
        relocateBoat(state,vessel.position); state.heading=vessel.heading; state.distance=vessel.distance;
        vessel=null; flying=false; grounded=false;verticalSpeed=0; boostBase=null; delete state.actor; delete state.radius;
        return {allowed:true,reason:'A bordo · I para anclar y desembarcar'};
      }
      const side = new THREE.Vector3(Math.cos(state.heading)*3.5,0,-Math.sin(state.heading)*3.5);
      const landing=orbLanding(state.position.clone().add(side),lotuses,state.position.y);
      if (!landing) return {allowed:false,reason:'No hay espacio libre para desembarcar.'};
      vessel={position:state.position.clone(),heading:state.heading,velocity:new THREE.Vector3(),destination:null,distance:state.distance,transit:null};
      seaFloor=Math.min(0,state.position.y); flying=true; boostBase=null;
      relocateBoat(state,landing); state.distance=0; state.actor='character'; state.radius=.55;
      return {allowed:true,reason:'Vuelo rasante · Espacio da impulso · F sube · C baja · I embarca cerca del barco'};
    },
    jump() {
      if (!vessel || boostBase!==null || (!grounded && !flying)) return false;
      if (flying) boostBase=state.position.y;
      verticalSpeed=flying ? WING_BOOST_SPEED : JUMP_SPEED;
      grounded=false;
      return true;
    },
    step(input, dt, speed, lotuses, vertical=0, groundAt=()=>null, facing=null) {
      if (!vessel || !(dt>0)) return;
      const wasGrounded=grounded;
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
      const ground=groundAt(state.position.x,state.position.z);
      grounded=ground!==null && vertical<=0 && (wasGrounded || state.position.y<=ground);
      if (grounded) {
        state.position.y=ground; flying=false; boostBase=null; verticalSpeed=0;
      } else if (ground===null && state.position.y<=seaFloor) {
        state.position.y=seaFloor; flying=true; boostBase=null; verticalSpeed=0;
      } else if (wasGrounded && ground===null) flying=true;
    },
    reset() { vessel=null; verticalSpeed=0; flying=false;grounded=false;boostBase=null; delete state.actor; delete state.radius; },
  };
}
