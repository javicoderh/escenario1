import {MathUtils,Vector3} from 'three';
import {climbSakura} from './sakura-climb.js';
import {constrainClaws} from './dragon-contact.js';
import {crearModelo} from '../Fabrica de modelos/modelos/iguana-dragon/modelo.mjs';
import {createShamanFeet,dragonFoot,supportHeight} from './physics/shaman-feet.js';
import {pisadas} from '../Fabrica de modelos/modelos/iguana-dragon/combate.mjs';
import {RUN_SPEED,SPRINT_SPEED,JUMP_SPEED} from './character-motion.js';

const {clamp,damp,smoothstep}=MathUtils;
export function createDragonCharacter(){
  const actor=crearModelo(),group=actor.grupo;
  group.userData={entityId:'player',entityType:'character'};
  let last=null,phase=0,flight=0,gait=0,lotus=0,stance=0,beat=0;
  let feet,shoulders,bank=0,lastHeading=null,generation=-1,jump=0;
  const axis=new Vector3();
  function tailFloor(x,z){
    const yaw=group.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
    const y=supportHeight(group.position.x+c*x+s*z,group.position.z-s*x+c*z);
    return y===null?0:y-group.position.y;
  }
  function point(id,target,height){
    return actor.rig?.[id]?.getWorldPosition(target) ?? group.localToWorld(target.set(0,height,0));
  }
  return {
    group,ready:actor.listo,
    get loaded(){return !!actor.rig;},
    get inLotusPose(){return lotus>.01;},
    playSkill(){}, // Las acciones del dragón siguen el reloj de su propio ataque.
    update(t,{speed=0,grounded=false,seated=false,jumping=false,mindfocus=false,attacking=false,fastFlight=false,
      swing,dragonVisual,motion,velocity,verticalSpeed=0,groundSpeedMultiplier=1,parkourRoll,heading=0,camera,journey}={}){
      if(!actor.rig)return;
      feet??=createShamanFeet(actor.rig,dragonFoot);
      const first=last===null,dt=first?0:clamp(t-last,0,.1);
      if(!first&&!dt)return;
      last=t;
      // La reacción al contacto sólo desplaza el hombro durante esa pose.
      shoulders??=[actor.rig.UpperArmL,actor.rig.UpperArmR].map(arm=>[arm,arm.position.clone()]);
      for(const [arm,rest] of shoulders)arm.position.copy(rest);
      if(generation!==motion?.generation){
        generation=motion?.generation;
        feet.clear();
        actor.dinamica.reiniciar();
        lastHeading=null;
      }
      const airborne=Number(!grounded&&!seated&&!jumping&&journey?.mode!=='climb');
      flight=first?airborne:damp(flight,airborne,8,dt);
      jump=damp(jump,Number(jumping),12,dt);
      gait=damp(gait,grounded&&!seated?smoothstep(speed,.04,1):0,10,dt);
      stance=damp(stance,attacking&&!mindfocus?1:0,11,dt);
      lotus=journey?.lotus??clamp(lotus+dt*(mindfocus?1/1.55:-1/1.25),0,1);
      const sprint=smoothstep(speed/groundSpeedMultiplier,RUN_SPEED,SPRINT_SPEED);
      phase=motion?.phase??(phase+dt*speed/(2.48+.44*sprint))%1;
      beat=motion?motion.beat/(2*Math.PI):(beat+dt*(fastFlight?1.75:1.25))%1;
      const turn=lastHeading===null?0:heading-lastHeading;
      bank=damp(bank,dt?clamp(Math.atan2(Math.sin(turn),Math.cos(turn))*.1/dt,-.29,.29):0,6,dt);
      lastHeading=heading;
      const sin=Math.sin(heading),cos=Math.cos(heading),moving=velocity&&speed>.015;
      const frente=moving?-(sin*velocity.x+cos*velocity.z)/speed:1;
      const lateral=moving?(cos*velocity.x-sin*velocity.z)/speed:0;
      const action=swing?.id??(flight>.6?'vuelo':gait>.1?sprint>.5?'sprint':'caminata':'reposo');
      const marcha={fase:phase,peso:gait*(1-lotus)*(swing?.claw ? .12 : 1)*(1-jump)*(1-flight),
        frente,lateral,sprint,largo:clamp(speed*.55/(.84*(motion?.cadence??1.8)),.25,1)};
      if(parkourRoll){
        const {x,z}=parkourRoll.direction;
        axis.set(cos*z+sin*x,0,sin*z-cos*x).normalize();
      }
      const plant=grounded&&!seated&&!parkourRoll&&!lotus&&!journey;
      if(!plant)feet.clear();
      const plantedStrike=!!swing&&(speed<.18||action==='stomp'||action==='tijera');
      const steps=plantedStrike||!motion?pisadas(action,swing?.phase??phase,stance):null;
      const apoyar=()=>{
        if(plant)feet.plant(group,motion??{generation:0,phase,support:.55,cadence:1,push:0},
          speed,frente,lateral,stance,sprint,null,dt,steps);
        if(swing?.claw)constrainClaws(actor.rig,swing);
      };
      actor.posar(action,swing?.phase??phase,{tiempo:t,delta:dt,marcha,vuelo:flight,batido:beat,
        fisica:motion,enJuego:true,apoyar,suelo:()=>null,sueloCola:grounded&&!journey?tailFloor:null,
        banco:bank,rapidez:clamp(speed/14,0,1),salto:jump,
        recogida:jumping?1-smoothstep(Math.abs(verticalSpeed),0,JUMP_SPEED):0,
        mortal:parkourRoll?.progress,eje:parkourRoll?axis:null,
        sentado:seated?1:lotus,guardia:stance,...(swing?.visual??dragonVisual)});
      climbSakura(actor.rig,journey);
      if(camera)actor.detalle.actualizar(camera);
    },
    getHeadPosition(target){return point('Head',target,1.78);},
    getLinkPosition(target){return point('HandL',target,.98);},
    getStompPosition(target){
      if(!actor.rig)return target.copy(group.position);
      return actor.rig.FootR.localToWorld(target.set(0,-dragonFoot.ankle,-.104));
    },
    getMouthPosition(target){return point('Boca',target,1.71);},
    getClawPosition(side,target,index=1){return point('Uña'+index+side,target,1.2);},
    sampleWingEdges(points){
      for(const [i,id] of ['L','R'].entries()){
        point('PuntaAla'+id,points[2*i],1.6);
        point('Abanico'+id,points[2*i+1],1.7);
      }
    },
    dispose(){actor.liberar();},
  };
}
