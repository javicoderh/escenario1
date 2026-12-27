import {MathUtils,Raycaster,Vector3} from 'three';
import {orientar} from '../Fabrica de modelos/modelos/iguana-dragon/combo.mjs';
import {createContactTracker,isContactMesh} from './melee-contact.js';
import {aimAt,hasTorso,torsoSurface} from './torso-contact.js';

const ray=new Raycaster(),hits=[],meshes=[];
const center=new Vector3(),side=new Vector3();
const tip=new Vector3(),goal=new Vector3();
const probeLength=.65;

function collect(mesh){
  if(isContactMesh(mesh))meshes.push(mesh);
}

function cast(origin,normal,span){
  ray.ray.origin.copy(origin).addScaledVector(normal,span);
  ray.ray.direction.copy(normal).negate();
  ray.far=span;
  ray.intersectObjects(meshes,false,hits);
  const first=hits[0];
  hits.length=0;
  return first;
}

// La lengua y los rayos se detienen en la primera superficie visible
// entre la boca y el centro del blanco. El radio de selección suele incluir alas.
export function mouthContact(target,mouth,centerPoint){
  const distance=side.subVectors(mouth,centerPoint).length();
  if(distance<1e-6)return null;
  target.updateWorldMatrix(true,true);
  target.traverseVisible(collect);
  const contact=cast(centerPoint,side.divideScalar(distance),distance);
  meshes.length=0;
  return contact;
}

// Medir desde fuera, incluso si el giro del monstruo ya dejó al jugador
// dentro. El radio de selección no representa el pecho, el flanco o la cola.
export function clawSurface(target,enemy,origin){
  if(!target || !(enemy?.hp>0) || !target.visible)return null;
  if(hasTorso(target))return torsoSurface(target,origin,1.18);
  const forest=enemy.species==='M1'||enemy.species==='M2'||enemy.species==='M3'||enemy.species==='M4';
  if(forest)aimAt(target,enemy.centerY,center);
  else target.getWorldPosition(center);
  const normal=new Vector3().subVectors(origin,center).setY(0);
  const distance=normal.length(),span=6+(enemy.radius??0);
  if(distance>span)return null;
  if(distance<1e-6)normal.set(0,0,-1);
  else normal.divideScalar(distance);
  target.updateWorldMatrix(false,true);
  // La tenaza de Bronce puede cruzar por delante del jugador al girar.
  // Apoyar la aproximación en el caparazón. El barrido de las uñas sigue
  // comprobando todas las piezas, incluidas las dos tenazas.
  const shell=enemy.species==='bronce' && target.getObjectByName('Escudo');
  if(shell)collect(shell);
  else target.traverseVisible(collect);
  side.set(normal.z,0,-normal.x);
  const height=forest?MathUtils.clamp(center.y-origin.y,.26,1.52):
    MathUtils.clamp(center.y+(enemy.centerY??1)-origin.y,.94,1.52);
  let hit;
  // Si la línea central cae entre las piernas, buscar apoyo lateral.
  for(const [offset,y] of [[0,height],[0,1.22],[0,.84],[.32,height],[-.32,height],[.62,1],[-.62,1],[.94,1.1],[-.94,1.1]]){
    goal.copy(center).addScaledVector(side,offset).setY(origin.y+y);
    hit=cast(goal,normal,span);
    if(hit)break;
  }
  meshes.length=0;
  if(!hit)return null;
  const point=hit.point,depth=span-hit.distance;
  const gap=MathUtils.clamp(.72+(point.y-origin.y-.94)*.26,.69,.87);
  const stopDistance=depth+gap;
  return {point,normal,depth,stopDistance,anchor:goal.clone(),
    obstacle:{x:goal.x,z:goal.z,radius:stopDistance-.09,dynamic:!!shell}};
}

// La inercia del pecho y el apoyo de los pies desplazan el hombro después
// de la pose. Flexionar el codo según la uña que más entra en la superficie.
export function constrainClaws(rig,swing){
  const {phase,surface,target,claw}=swing;
  if(!surface||phase<.26||phase>.8)return;
  const {normal,point}=surface;
  target.traverseVisible(collect);
  for(const id of claw.mano==='ambas'?['L','R']:[claw.mano]){
    const weight=MathUtils.smoothstep(phase,.42,.49)*(1-MathUtils.smoothstep(phase,.51,.6));
    if(weight)orientar(rig,id,swing.stop?.point??point,weight);
    // El giro de la muñeca puede dejar otra punta por delante de la primera.
    for(let pass=0;pass<2;pass++){
      let depth=0;
      for(let i=0;i<4;i++){
        rig['Uña'+i+id].getWorldPosition(tip);
        const hit=cast(tip,normal,probeLength);
        if(hit)depth=Math.max(depth,probeLength-hit.distance);
      }
      if(depth<=.002)break;
      if(pass===0){
        rig['Uña1'+id].getWorldPosition(goal).addScaledVector(normal,depth+.006);
        orientar(rig,id,goal,1);
      }else{
        // Al agotar la flexión del codo, el hombro absorbe el resto del golpe.
        const arm=rig['UpperArm'+id];
        arm.getWorldPosition(goal).addScaledVector(normal,Math.min(.065,depth+.002));
        arm.position.copy(arm.parent.worldToLocal(goal));
      }
    }
  }
  meshes.length=0;
}

export function createClawSweep(target,hand,trace){
  const tracker=createContactTracker(target);
  const samples=[];
  for(const side of hand==='ambas'?['L','R']:[hand]){
    for(let i=0;i<4;i++)samples.push({side,i,radius:.035,previous:new Vector3(),current:new Vector3()});
  }
  let ready=false;
  return (character,dt,active,travel,from=0,to=1)=>{
    tracker.frame();
    for(const p of samples){
      p.previous.copy(p.current);
      character.getClawPosition(p.side,p.current,p.i);
    }
    const touch=ready&&active?tracker.sweepWindow(samples,dt,from,to):null;
    ready=true;
    if(!touch)return;
    if(trace){
      const {side,i}=samples[touch.sampleIndex];
      trace.fraction=touch.fraction;
      trace.tip='Uña'+i+side;
      trace.normal=touch.normal.clone();
    }
    travel?.copy(touch.travel);
    const point=touch.point.clone();
    return touch.blocked?{blocked:true,point}:point;
  };
}
