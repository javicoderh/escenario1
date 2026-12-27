import {MathUtils,Vector3} from 'three';
import {terrainHeight} from './island.js';

const {clamp,damp,smoothstep}=MathUtils;

// El lobo conserva su puesto. Al pivotar o retroceder, una diagonal
// sostiene el cuerpo mientras la otra busca su siguiente huella.
export function wolfSteps(model,enemy){
  const feet=new Map(),last=new Vector3();
  const state={fasePaso:0,paso:0,giro:0,reaccion:{x:0,z:0},apoyar};
  let yaw=0,c=1,s=0,floor=0,hold=0;
  function apoyar(foot,lift){
    const p=foot.position;
    const x=enemy.x+c*p.x+s*p.z,z=enemy.z-s*p.x+c*p.z;
    let print=feet.get(foot);
    if(!print){print=new Vector3(x,0,z);feet.set(foot,print);}
    // Limitar la extensión cuando un golpe desplaza la raíz más de un paso.
    const dx=print.x-x,dz=print.z-z;
    const keep=Math.min(1,.19/Math.max(.001,Math.hypot(dx,dz)))*(1-smoothstep(lift,0,.85))*hold;
    print.set(x+dx*keep,0,z+dz*keep);
    p.x+=(c*dx-s*dz)*keep;
    p.z+=(s*dx+c*dz)*keep;
    p.y+=(terrainHeight(print.x,print.z)??floor)-floor;
  }
  function reset(){
    feet.clear();
    last.copy(enemy);
    yaw=model.grupo.rotation.y;
    state.fasePaso=state.paso=state.giro=0;
    state.elevacion=0;
  }
  function update(dt){
    const angle=model.grupo.rotation.y;
    const turn=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw));
    const distance=Math.hypot(enemy.x-last.x,enemy.z-last.z);
    yaw=angle;last.copy(enemy);
    c=Math.cos(angle);s=Math.sin(angle);
    floor=terrainHeight(enemy.x,enemy.z)??enemy.y;
    const rate=dt>0?(distance+.48*Math.abs(turn))/dt:0;
    state.paso=damp(state.paso,smoothstep(rate,.035,1.2),15,dt);
    hold=Math.exp(-24*dt*(1-state.paso));
    state.giro=damp(state.giro,dt>0?clamp(turn/(dt*4),-1,1):0,11,dt);
    if(state.paso>.005)state.fasePaso=(state.fasePaso+dt*clamp(1.35+rate*.38,1.35,3))%1;
    const push=enemy.motion?.offset;
    state.reaccion.x=push?(c*push.x-s*push.z)/.39:0;
    state.reaccion.z=push?(s*push.x+c*push.z)/.39:0;
    return state;
  }
  function aim(height,horizontal){
    state.elevacion=clamp(Math.atan2(height-.89,Math.max(.6,horizontal-1.5)),-.32,.38);
  }
  return {reset,update,aim};
}
