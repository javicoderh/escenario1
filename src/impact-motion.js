import {MathUtils, Vector3} from 'three';
import {terrainHeight} from './island.js';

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

export function applyImpulse(body,impact){
  body.motion ??= {offset:new Vector3(),velocity:new Vector3()};
  body.motion.velocity.add(impact.velocity).clampLength(0,6);
}

// Integrate a critically damped return to the creature's own moving base.
// Coordinates change in the simulation, so targeting, range and subsequent
// hits see the same displacement as the mesh. Never accumulate drift.
export function stepImpact(body,dt){
  const motion=body.motion;
  if(!motion || dt<=0) return;
  const {offset,velocity}=motion;
  const baseX=body.x-offset.x, baseZ=body.z-offset.z;
  const rate=7, decay=Math.exp(-rate*dt);
  for(const axis of ['x','y','z']){
    const slope=velocity[axis]+rate*offset[axis];
    offset[axis]=(offset[axis]+slope*dt)*decay;
    velocity[axis]=(velocity[axis]-slope*rate*dt)*decay;
  }
  if(offset.y<0){offset.y=0;velocity.y=0;}
  if(offset.lengthSq()<1e-7 && velocity.lengthSq()<1e-5){
    offset.set(0,0,0);body.motion=null;
  }
  body.x=baseX+offset.x;body.z=baseZ+offset.z;
  body.y=(terrainHeight(body.x,body.z)??0)+offset.y;
}
