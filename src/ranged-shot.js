import {MathUtils,Vector3} from 'three';
import {createContactTracker} from './melee-contact.js';
import {bindMovingBody} from './torso-contact.js';
import {firstCrossing} from './physics/projectile.js';

const {clamp,smoothstep}=MathUtils;
const targetHeight=.85;

// Los relojes de carga, recuperación e intervalo usan tiempo de ataque.
// El proyectil en vuelo conserva su velocidad aunque aturdan al emisor.
export function createChargedShot(m,damagePlayer,steps,profile){
  const {windup,recovery,interval,attackRate,damageType,power,lock,centerY,centerZ=0}=profile;
  const speed=19*attackRate;
  const {model,enemy,mark,bolt,direction,glow}=m;
  const tracker=createContactTracker(model.pecho);
  bindMovingBody(model.grupo,model.nucleo,centerY,tracker,centerZ);
  const lastAim=new Vector3(),aim=new Vector3(),origin=new Vector3();
  const relative=new Vector3(),travel=new Vector3(),victimStart=new Vector3(),victimEnd=new Vector3();
  let resetFrame=true,heroTarget=false;
  function reset(){
    steps.reset();
    resetFrame=true;heroTarget=false;
    m.victim=null;m.charge=m.recover=m.remaining=0;
    glow.visible=bolt.visible=false;
  }
  reset();
  function flight(dt,from,reach){
    const distance=Math.min(m.remaining,speed*dt*(1-from));
    const to=dt>0?from+distance/(speed*dt):from;
    if(m.victim){
      victimStart.lerpVectors(lastAim,aim,from);
      victimEnd.lerpVectors(lastAim,aim,to);
      relative.subVectors(bolt.position,victimStart);
      travel.subVectors(victimStart,victimEnd).addScaledVector(direction,distance);
      const t=firstCrossing(relative,travel,.72);
      if(t<=1){
        const at=victimStart.lerp(victimEnd,t);
        at.y-=targetHeight;
        if(at.distanceToSquared(origin)<=reach**2){
          bolt.position.addScaledVector(direction,distance*t);
          bolt.visible=false;
          damagePlayer(enemy.attackDamage,damageType,enemy,m.victim,bolt.position.clone(),
            {direction:direction.clone(),power});
          return;
        }
      }
    }
    bolt.position.addScaledVector(direction,distance);
    m.remaining-=distance;
    if(m.remaining<=1e-8)bolt.visible=false;
  }
  function update(dt,time,attackDt,player,hero,inRange,shotRange,occupants){
    const wait=m.timer;
    m.timer=Math.max(0,wait-attackDt);
    m.recover=Math.max(0,m.recover-attackDt);
    let elapsed=attackDt;
    if(!m.charge && !m.recover && !bolt.visible && inRange && attackDt>0 && wait<=attackDt+1e-9){
      elapsed=Math.max(0,attackDt-wait);
      m.timer=interval-elapsed;
      m.charge=windup;
      m.victim=player;heroTarget=player===hero;
      mark.copy(player).y+=targetHeight;
      lastAim.copy(mark);
    }
    if(m.victim){
      if(heroTarget)m.victim=hero;
      else if(!hero || (player!==m.victim && occupants && !occupants().includes(m.victim)))m.victim=null;
      if(m.victim)aim.copy(m.victim).y+=targetHeight;
    }
    if(bolt.visible)flight(dt,0,shotRange);
    const before=m.charge;
    const left=before-elapsed;
    m.charge=left>1e-9?left:0;
    const release=before>0 && !m.charge;
    const freeze=windup*(1-lock);
    if(attackDt>0 && before>freeze && m.victim){
      const fraction=clamp(1-(freeze-left)/attackDt,0,1);
      mark.lerpVectors(lastAim,aim,fraction);
    }
    if(attackDt>0 && (before>freeze || (!before && !m.recover && inRange))){
      const point=before?mark:player;
      const dx=enemy.x-point.x,dz=enemy.z-point.z;
      if(Math.hypot(dx,dz)>.01){
        const yaw=model.grupo.rotation.y,delta=Math.atan2(dx,dz)-yaw;
        const align=before?smoothstep(1-m.charge/windup,.08,.63):0;
        model.grupo.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.max(align,1-Math.exp(-11*dt));
      }
    }
    const pose=steps.update(dt);
    pose.respiro=time*.46+enemy.index*.19;
    if(before){
      const horizontal=Math.hypot(mark.x-enemy.x,mark.z-enemy.z);
      steps.aim?.(mark.y-enemy.y,horizontal);
      model.posar('disparo',.5*(1-m.charge/windup),pose);
    }else if(m.recover)model.posar('disparo',1-.5*m.recover/recovery,pose);
    else model.posar(pose.paso>.005?'trote':'reposo',pose.fasePaso??pose.respiro%1,pose);
    tracker.frame(resetFrame);
    resetFrame=false;
    if(release){
      // La marca ya es fija. El punto de salida todavía acompaña al cuerpo.
      model.hocico.getWorldPosition(bolt.position);
      origin.copy(enemy);
      direction.subVectors(mark,bolt.position);
      m.remaining=Math.min(shotRange,direction.length());
      direction.normalize();
      bolt.visible=true;
      const overrun=Math.max(0,-left);
      m.recover=Math.max(0,recovery-overrun);
      flight(dt,clamp(1-overrun/attackDt,0,1),shotRange);
    }
    glow.visible=m.charge>0;
    const progress=1-m.charge/windup;
    const pulse=smoothstep(progress,lock-.13,lock)*(1-smoothstep(progress,lock,lock+.18));
    glow.scale.setScalar(.45+1.25*progress+.32*pulse);
    if(!m.charge && !bolt.visible)m.victim=null;
    else if(m.victim)lastAim.copy(aim);
  }
  return {reset,update};
}
