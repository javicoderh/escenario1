import { stepBoat, relocateBoat } from './boat-motion.js';
import { orbLanding } from './illusory-orb.js';
import * as THREE from 'three';

export const CHARACTER_MAX_HEIGHT = 60;
export const BOARDING_DISTANCE = 6;
export function createCharacterTravel(state) {
  let vessel = null, verticalSpeed = 0, flying = false, floor = 0, boostBase = null, grounded=false,onLand=false;
  return {
    get active() { return !!vessel; },
    get flying() { return flying; },
    get grounded(){return grounded;},
    get onLand(){return onLand|| (!!vessel&&!flying);},
    get vessel() { return vessel || state; },
    get distanceToBoat() { return vessel ? state.position.distanceTo(vessel.position) : 0; },
    arrive(y) { if(vessel){floor=Math.min(0,y);verticalSpeed=0;boostBase=null;flying=true;} },
    toggle(lotuses = []) {
      if (state.transit) return { allowed:false, reason:'Espera a que termine el traslado.' };
      if (vessel) {
        if (state.position.distanceTo(vessel.position) > BOARDING_DISTANCE) return {allowed:false,reason:'Acércate a menos de 6 m del velero para embarcar.'};
        relocateBoat(state,vessel.position); state.heading=vessel.heading; state.distance=vessel.distance;
        vessel=null; flying=false; grounded=onLand=false;verticalSpeed=0; boostBase=null; delete state.actor; delete state.radius;
        return {allowed:true,reason:'A bordo · I para anclar y desembarcar'};
      }
      const side = new THREE.Vector3(Math.cos(state.heading)*3.5,0,-Math.sin(state.heading)*3.5);
      const landing=orbLanding(state.position.clone().add(side),lotuses,state.position.y);
      if (!landing) return {allowed:false,reason:'No hay espacio libre para desembarcar.'};
      vessel={position:state.position.clone(),heading:state.heading,velocity:new THREE.Vector3(),destination:null,distance:state.distance,transit:null};
      floor=Math.min(0,state.position.y); flying=true; boostBase=null;
      relocateBoat(state,landing); state.distance=0; state.actor='character'; state.radius=.55;
      return {allowed:true,reason:'Vuelo rasante · Espacio da impulso · F sube · C baja · I embarca cerca del barco'};
    },
    jump() {
      if (!vessel || boostBase!==null) return false;
      boostBase=state.position.y;verticalSpeed=6; return true;
    },
    step(input, dt, speed, lotuses, vertical=0, groundAt=()=>null, running=false) {
      if (!vessel || !(dt>0)) return;
      const wasGrounded=grounded,under=groundAt(state.position.x,state.position.z);
      floor=under??Math.min(0,floor);
      if (vertical) { verticalSpeed=0;boostBase=null;state.position.y+=vertical*5*dt; }
      else if (boostBase!==null) {
        state.position.y+=verticalSpeed*dt-9*dt*dt;verticalSpeed-=18*dt;
        if(state.position.y<=boostBase){state.position.y=boostBase;verticalSpeed=0;boostBase=null;}
      }
      if (state.position.y<=floor) {state.position.y=floor;verticalSpeed=0;boostBase=null;}
      state.position.y=Math.min(CHARACTER_MAX_HEIGHT,state.position.y);
      if (state.destination) state.destination.y=state.position.y;
      const obstacles=lotuses.filter(l=>state.position.y>=l.y-1 && state.position.y<l.y+Math.max(.6,l.diameter*.5))
        .map(l=>({...l,y:state.position.y}));
      stepBoat(state,input,dt,speed,obstacles);
      const ground=groundAt(state.position.x,state.position.z);
      if(wasGrounded&&boostBase===null&&vertical<=0&&ground!==null)state.position.y=ground;
      onLand=ground!==null && state.position.y<=ground+.04 && vertical<=0;
      if(ground!==null && state.position.y<=ground && vertical<=0){state.position.y=ground;grounded=true;flying=false;floor=ground;boostBase=null;verticalSpeed=0;}
      else {grounded=false;if(ground===null){floor=Math.min(0,floor);flying=true;}else if(vertical>0)flying=true;}
    },
    reset() { vessel=null; verticalSpeed=0; flying=false;grounded=onLand=false;boostBase=null; delete state.actor; delete state.radius; },
  };
}
