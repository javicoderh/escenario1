import {MathUtils,Vector3} from 'three';
import {crearTransicion,cierreMortal} from '../Fabrica de modelos/lib/acrobacia.mjs';
import {crearTransicionReaccion} from '../Fabrica de modelos/lib/reaccion.mjs';
import {climbSakura} from './sakura-climb.js';
import {constrainClaws} from './dragon-contact.js';
import {crearModelo} from '../Fabrica de modelos/modelos/iguana-dragon/modelo.mjs';
import {createShamanFeet,dragonFoot,supportHeight} from './physics/shaman-feet.js';
import {crearEnlaceCombate,pisadas} from '../Fabrica de modelos/modelos/iguana-dragon/combate.mjs';
import {RUN_SPEED,SPRINT_SPEED,JUMP_SPEED} from './character-motion.js';

const {clamp,damp,smoothstep}=MathUtils;

export function createDragonCharacter(){
  const actor=crearModelo(),group=actor.grupo;
  group.userData={entityId:'player',entityType:'character'};
  let last=null,phase=0,flight=0,gait=0,lotus=0,stance=0,beat=0;
  const landingPlane={position:new Vector3(),quaternion:group.quaternion};
  let feet,shoulders,links,bank=0,lastHeading=null,generation=-1,jump=0;
  const axis=new Vector3(),transicion=crearTransicion();
  const mezclarImpacto=crearTransicionReaccion();
  const tailProbe=new Vector3(),up=new Vector3();
  function tailFloor(x,z,y){
    tailProbe.set(x,y,z).applyQuaternion(group.quaternion).add(group.position);
    const ground=supportHeight(tailProbe.x,tailProbe.z);
    return ground===null ? -Infinity : y+(ground-tailProbe.y)/up.y;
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
      swing,dragonVisual,motion,velocity,verticalSpeed=0,arrival=Infinity,groundSpeedMultiplier=1,parkourRoll,heading=0,camera,journey,impactAtHeading}={}){
      if(!actor.rig)return;
      feet??=createShamanFeet(actor.rig,dragonFoot);
      links??=crearEnlaceCombate(actor.rig);
      const first=last===null,dt=first?0:clamp(t-last,0,.1);
      if(!first&&!dt)return;
      last=t;
      // La reacción al contacto sólo desplaza el hombro durante esa pose.
      shoulders??=[actor.rig.UpperArmL,actor.rig.UpperArmR].map(arm=>[arm,arm.position.clone()]);
      for(const [arm,rest] of shoulders)arm.position.copy(rest);
      if(generation!==motion?.generation){
        generation=motion?.generation;
        feet.clear();
        // El contacto cambia la generación física, pero no inicia otro golpe.
        links.reiniciar(grounded&&swing?.airborne?swing:null);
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
      // Mantener el reloj de los pies mientras el torso recibe el peso.
      // El braceo recupera su amplitud después de la planta.
      const recobro=grounded?smoothstep(motion?.landingAge??1,.04,.18):1;
      const marcha={fase:phase,peso:gait*recobro*(1-lotus)*(swing?.claw ? .12 : 1)*(1-jump)*(1-flight),
        frente,lateral,sprint,largo:clamp(speed*.55/(.84*(motion?.cadence??1.8)),.25,1)};
      if(parkourRoll){
        const {x,z}=parkourRoll.direction;
        axis.set(cos*z+sin*x,0,sin*z-cos*x).normalize();
      }
      const acrobacia=transicion({dt,delta:turn,grounded,jumping,speed,verticalSpeed,arrival,motion,
        activo:!seated&&!journey&&!lotus&&!swing,mortal:parkourRoll,eje:parkourRoll?axis:null});
      const canPlant=!seated&&!parkourRoll&&!lotus&&!journey;
      const plant=grounded&&canPlant;
      up.set(0,1,0).applyQuaternion(group.quaternion);
      if(!plant)feet.clear();
      // Conservar el origen del golpe hasta que acabe. Al aterrizar, el
      // terreno decide el primer apoyo, incluso en plena tijera.
      if(swing?.claw&&!grounded)swing.airborne=true;
      const garraAerea=!!swing?.airborne;
      const plantedStrike=!!swing&&(speed<.18||action==='stomp'||action==='tijera');
      let guard=stance;
      if(action==='stomp'){
        // Mantener la base hasta que el pie derecho inicie su paso de vuelta.
        swing.guard??=stance;
        guard=MathUtils.lerp(swing.guard,stance,smoothstep(swing.phase,.8,.98));
      }
      let steps=!garraAerea&&(plantedStrike||!motion)
        ?pisadas(action,swing?.phase??phase,guard,swing?.visual?.falloTijera):null;
      if(first||seated||journey||parkourRoll||mindfocus)links.reiniciar();
      else steps=links.preparar(swing??null,dt,steps);
      // Al terminar con ambos pies en tierra, la guardia parte de las
      // huellas del gesto, incluso si el rival ha cambiado de rumbo.
      if(steps&&swing?.phase===1&&speed<.04&&(action==='stomp'||action==='aliento')){
        steps.pinOnExit=true;
      }
      // Anticipar la huella en el plano de llegada. Durante el descenso
      // las plantas acompañan a la raíz sin anclarse antes del contacto.
      const descending=canPlant&&!grounded&&verticalSpeed<0&&motion?.reach>0&&(flight>.01||garraAerea);
      const floor=descending?supportHeight(group.position.x,group.position.z):null;
      const approach=floor===null?0:Math.min(1,motion.reach/.8);
      const apoyar=()=>{
        links.aplicar(flight);
        if(plant)feet.plant(group,motion??{generation:0,phase,support:.55,cadence:1,push:0},
          speed,frente,lateral,stance,sprint,null,dt,steps);
        else if(approach){
          landingPlane.position.copy(group.position).setY(floor);
          // Usar el mismo redondeo de zancada que la física al aterrizar.
          const landing={...motion,phase:Math.round(motion.phase*2)/2,landingAge:0};
          feet.plant(landingPlane,landing,speed,frente,lateral,stance,sprint,null,dt,null,approach);
        }
        if(swing?.claw)constrainClaws(actor.rig,swing);
      };
      const mortal=parkourRoll?.visualProgress??parkourRoll?.progress;
      const cercaDelSuelo=!journey&&!seated&&(grounded||arrival<.21||motion?.reach>.01);
      const golpe=seated||journey||lotus>0 ? null : impactAtHeading?.(group.rotation.y);
      actor.posar(action,swing?.phase??phase,{tiempo:t,delta:dt,marcha,vuelo:flight,batido:beat,
        reaccion:mezclarImpacto(golpe,dt,grounded,cierreMortal(mortal??0)),
        apoyoImpacto:1-gait*.48,prepararApoyo:approach,
        fisica:motion,enJuego:true,enTierra:grounded,garraAerea,apoyar,suelo:()=>null,sueloCola:cercaDelSuelo?tailFloor:null,
        banco:bank,rapidez:clamp(speed/14,0,1),salto:jump,
        recogida:jumping?1-smoothstep(Math.abs(verticalSpeed),0,JUMP_SPEED):0,
        acrobacia,mortal,eje:parkourRoll?axis:null,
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
