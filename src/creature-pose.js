import {MathUtils} from 'three';
import {supportHeight} from './physics/shaman-feet.js';

// El mundo desplaza la raíz. La pose compensa sobre los apoyos y conserva
// la componente vertical del impulso, incluso al rebotar en un obstáculo.
export function groundedPose(model,enemy,braking){
  const state={reaccion:{x:0,z:0},giro:0,suelo};
  const normal=6.6*Math.cbrt(85/enemy.mass)/(Math.E*braking);
  let c=1,s=0,yaw=0,base=0;
  function suelo(x,z){
    const y=supportHeight(enemy.x+c*x+s*z,enemy.z-s*x+c*z);
    return y==null?0:y-base;
  }
  function reset(){
    yaw=model.grupo.rotation.y;
    state.giro=state.reaccion.x=state.reaccion.z=0;
  }
  function update(dt){
    const angle=model.grupo.rotation.y;
    const turn=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw));
    yaw=angle;c=Math.cos(angle);s=Math.sin(angle);
    const push=enemy.motion?.offset;
    base=enemy.y-(push?.y??0);
    state.giro=MathUtils.damp(state.giro,dt>0?MathUtils.clamp(turn/(5*dt),-1,1):0,12,dt);
    state.reaccion.x=push?(c*push.x-s*push.z)/normal:0;
    state.reaccion.z=push?(s*push.x+c*push.z)/normal:0;
    return state;
  }
  return {reset,update};
}
