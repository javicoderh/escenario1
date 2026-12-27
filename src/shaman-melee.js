import * as THREE from 'three';
import {crearEstela,registrarEstela,registrarPaso} from '../Fabrica de modelos/modelos/orco-chaman/estela.mjs';
import {ataques,ataquesBase,indiceRemate,reaccionAlContacto,superficiesDeGolpe} from '../Fabrica de modelos/modelos/orco-chaman/baston.mjs';
import {createContactTracker} from './melee-contact.js';
import {hasTorso,torsoSurface} from './torso-contact.js';
import {resolveImpact} from './impact-motion.js';
import {crearImpacto} from '../Fabrica de modelos/modelos/orco-chaman/impacto.mjs';

// Both effects live in world space so that moving the shaman after contact
// doesn't drag the flash or the path of the staff away from the victim.
export function createStrikeEffects() {
  const group=new THREE.Group();
  const flash=crearImpacto();
  const trail=crearEstela();
  group.add(trail.malla,trail.banda,flash.grupo);
  let age=1;
  return {group,
    update(dt,swing,imbued,camera,hit) {
      if(hit){
        flash.iniciar(hit,imbued);
        age=0;
      } else age+=dt;
      flash.mostrar(age,camera);
      if(!swing?.weapon){trail.ocultar();return;}
      trail.mostrar(swing.trail,swing.elapsed,swing.duration,imbued);
    },
  };
}

// La duración del ataque incluye la pausa. Un fallo no consume tiempo de contacto.
const staffAccents={
  barrido:   {power:.94, lift:.12, hold:.038,recoil:.034,radial:.10},
  martillo:  {power:1.22,lift:0,   hold:.058,recoil:.047,radial:.83},
  ascendente:{power:1.08,lift:.62, hold:.04, recoil:.029,radial:.25},
  estocada:  {power:1.12,lift:.06, hold:.032,recoil:.022,radial:.7},
  remate:    {power:1.55,lift:.26, hold:.075,recoil:.055,radial:.31},
};

// The only authority for a hit is the part of the animated rig that crossed
// the target. Aim can change during preparation, then the swing is committed.
export function createShamanMelee(random = Math.random) {
  let last=-1, swing=null, chain=null;
  const end=new THREE.Vector3(), center=new THREE.Vector3();
  const rotation=new THREE.Quaternion(),inverse=new THREE.Quaternion();
  const previousAim=new THREE.Vector3();
  const {clamp,smoothstep}=THREE.MathUtils;

  // Una salida alta puede continuar con una caída, una baja con una subida.
  // Conservar la mano de salida durante el intervalo entre golpes.
  const continuations=[[2,1],[2,3],[0,3],[1,0]];
  function nextVariant(link) {
    if(link){
      if(chain.hits===3)return indiceRemate;
      const choices=continuations[link.variante].filter(i=>i!==chain.previous);
      return choices[Math.floor(random()*choices.length)];
    }
    const skip=last>=0 && last<ataquesBase.length;
    const pick=Math.floor(random()*(ataquesBase.length-Number(skip)));
    return skip && pick>=last?pick+1:pick;
  }

  function prepareAim(root,enemy,range){
    if(hasTorso(swing.target)){
      const surface=torsoSurface(swing.target,root.position,range);
      if(!surface)return;
      swing.offset.subVectors(surface.point,root.position);
      swing.espacio=.28+.72*smoothstep(Math.hypot(swing.offset.x,swing.offset.z),.48,1.38);
    }else{
      swing.target.getWorldPosition(center).sub(root.position);
      const distance=Math.hypot(center.x,center.z);
      const reach=clamp(distance-(enemy.radius??0)*.38,range*.69,range-.045);
      const room=distance-(enemy.radius??0)*.65;
      swing.espacio=swing.weapon==='staff' ? .28+.72*smoothstep(room,.48,1.38) : 1;
      swing.offset.copy(center).multiplyScalar(reach/Math.max(.001,distance));
      swing.offset.y=clamp(center.y+(enemy.centerY??1),.63,1.6);
    }
    // Al terminar la carga, el arco gira junto con los hombros del portador.
    swing.localAim.copy(swing.offset).applyQuaternion(inverse.copy(root.quaternion).invert());
  }

  function sample(actor){
    const frame=actor.getStrikeFrame();
    if(swing.weapon) registrarEstela(swing.trail,frame,swing.elapsed,swing.variant,swing.weapon==='staff');
    if(swing.weapon==='staff')registrarPaso(swing.trail,frame,swing.phase);
    for(const p of swing.samples){
      p.previous.copy(p.current);
      p.current.copy(p.offset).applyMatrix4(frame);
    }
  }

  return {
    get swing(){ return swing; },
    get framing(){
      if(!swing)return chain ? .6 : 0;
      if(swing.weapon!=='staff')return 0;
      const phase=swing.bodyPhase??swing.phase;
      const sweep=smoothstep(phase,0,.39)*(1-smoothstep(phase,.51,.82));
      return .6+(swing.variant===indiceRemate ? .4 : .1)*sweep;
    },
    cancel(){ swing=null;chain=null; },
    update(dt,time,actor,pose,target,enemy,stats,ready){
      const root=actor.group;
      if(chain && (chain.target!==target || pose.weapon!=='staff' || pose.staffStowed ||
        !(enemy?.hp>0) || time>=chain.until))chain=null;
      if(swing && (swing.weapon!==pose.weapon || (!swing.struck && swing.target!==target))) swing=null;
      if(!swing){
        const entrada=chain && {variante:chain.variant,peso:1-smoothstep(time,chain.until-.24,chain.until)};
        if(!ready || !target || !(enemy?.hp>0) || !(dt>0) || (pose.weapon==='staff' && !actor.staffInHand)){
          actor.update(time,entrada?{...pose,enlace:entrada}:pose);
          return null;
        }
        last=nextVariant(entrada);
        const zones=pose.weapon==='staff' && actor.staffContacts;
        const samples=zones?zones.map(p=>({...p,previous:new THREE.Vector3(),current:new THREE.Vector3()})):superficiesDeGolpe(pose.weapon);
        swing={target,variant:last,weapon:pose.weapon,entrada,priorHits:chain?.hits??0,
          elapsed:0,duration:Math.min(last===indiceRemate?1.14:.94,stats.interval*.93),
          phase:0,release:0,struck:false,offset:new THREE.Vector3(),aim:new THREE.Vector3(),localAim:new THREE.Vector3(),
          origin:root.position.clone(),rotation:root.quaternion.clone(),
          samples,trail:{},tracker:createContactTracker(target)};
        chain=null;
        prepareAim(root,enemy,stats.range);
        swing.aim.copy(root.position).add(swing.offset);
        actor.update(time,{...pose,swing});
        sample(actor);
        swing.tracker.frame();
        return {started:true};
      }
      if(!(dt>0))return null;
      previousAim.copy(swing.localAim);
      if(!swing.struck){
        if(!(enemy?.hp>0) || !target.visible){swing=null;actor.update(time,pose);return null;}
        if(swing.phase<.28)prepareAim(root,enemy,stats.range);
        swing.tracker.frame();
      }
      // Subdivide the curved motion as well as sweeping each straight segment.
      // This bounds chord error on slow frames and at high attack speeds.
      const steps=Math.ceil(dt/Math.min(1/100,swing.duration/40));
      const step=dt/steps;
      const open=swing.variant===indiceRemate ? .43 : .30,close=.72;
      end.copy(root.position);rotation.copy(root.quaternion);
      let impact=null;
      const animated={...pose,swing};
      for(let i=1;i<=steps;i++){
        const u=i/steps, before=swing.phase;
        root.position.lerpVectors(swing.origin,end,u);
        root.quaternion.slerpQuaternions(swing.rotation,rotation,u);
        swing.offset.lerpVectors(previousAim,swing.localAim,u).applyQuaternion(root.quaternion);
        swing.aim.copy(root.position).add(swing.offset);
        swing.elapsed+=step;
        const phase=Math.min(1,swing.elapsed/swing.duration);
        swing.bodyPhase=phase;
        if(swing.struck) reaccionAlContacto(swing,phase);
        else swing.phase=phase;
        actor.update(time-dt+u*dt,animated);
        if(swing.struck || before>=close) continue;
        sample(actor);
        if(phase<=open)continue;
        const begin=clamp((open-before)/(phase-before),0,1);
        const finish=clamp((close-before)/(phase-before),0,1);
        const contact=swing.tracker.sweepWindow(swing.samples,step,begin,finish,(i-1)/steps,u);
        if(!contact || contact.speed<.15) continue;
        swing.struck=true;
        swing.contactPhase=THREE.MathUtils.lerp(before,phase,contact.fraction);
        swing.blocked=contact.blocked;
        impact=resolveImpact(contact,enemy,swing.weapon);
        impact.blocked=contact.blocked;
        if(contact.blocked)impact.normal=contact.normal.clone();
        impact.direction=contact.travel.clone().normalize();
        const accent=swing.weapon==='staff'?staffAccents[ataques[swing.variant]]:null;
        impact.power=(.42+.68*impact.strength)*(accent?.power??1);
        impact.lift=Math.max(0,impact.direction.y)*(accent?.lift??.55);
        if(accent){
          const outward=swing.offset.clone().setY(0).normalize();
          impact.direction.lerp(outward,accent.radial).normalize();
        }
        impact.variant=swing.variant;
        if(swing.weapon==='staff')impact.gesture=ataques[swing.variant];
        swing.freezeStart=swing.contactPhase;
        swing.hold=accent?Math.min(.085,accent.hold*(.46+.54*impact.strength)/swing.duration):0;
        swing.recoil=.009+(accent?.recoil??.034)*impact.strength;
      }
      swing.origin.copy(end);swing.rotation.copy(rotation);
      if(swing.elapsed>=swing.duration) {
        if(swing.struck && !swing.blocked && swing.weapon==='staff' && swing.variant!==indiceRemate &&
          swing.target===target && enemy?.hp>0 && !pose.staffStowed){
          chain={target,variant:swing.variant,previous:swing.entrada?.variante,
            hits:swing.priorHits+1,until:time+Math.max(0,stats.interval-swing.duration)+.52};
        }
        swing=null;
      }
      return impact;
    },
  };
}
