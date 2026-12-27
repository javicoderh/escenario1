import {MathUtils,Vector3} from 'three';
import {FIN_BARRIDO_GARRAS,secuencia} from '../Fabrica de modelos/modelos/iguana-dragon/combo.mjs';
import {IMPACTO_STOMP,CONTACTO_LENGUA} from '../Fabrica de modelos/modelos/iguana-dragon/combate.mjs';
import {supportHeight} from './physics/shaman-feet.js';
import {groundPath,waveContact} from './physics/ground-wave.js';
import {aimAt,hasTorso,isTargetVisible,torsoCrossing} from './torso-contact.js';
import {DRAGON_SLOTS,CLAW_STUN,DRAGON_TIME_EPSILON,SLOW_DURATION,STORM_DURATION,
  BREATH_RANGE,BREATH_PULSES,BREATH_TARGETS,BREATH_DURATION,BREATH_STAGGER,
  STOMP_RADIUS,STOMP_SPEED,STOMP_SLOW_DURATION,stompDamage,stompSlow,
  stunChance,tongueSlow,tongueDamage,clawDamage,breathDamage} from './dragon.js';
import {rollAttack} from './combat.js';
import {clawSurface,createClawSweep,mouthContact} from './dragon-contact.js';

const center=(object,enemy)=>aimAt(object,enemy.centerY??.8,new Vector3());
const durations={languetazo:.72,aliento:BREATH_DURATION,tormenta:.95,stomp:1.08};

function clawDirection(action,origin,contact){
  const {surface,travel,claw}=action;
  const front=surface?surface.normal.clone().negate():contact.clone().sub(origin).setY(0).normalize();
  if(!claw.cruce)return front;
  // Medir la componente transversal de la uña que realmente tocó.
  // Si el blanco gira hacia ella, reducir el arco sin invertir la mano.
  const right=new Vector3(-front.z,0,front.x);
  const across=travel.dot(right)/Math.max(1e-6,Math.hypot(travel.x,travel.z));
  const angle=claw.cruce*(.55+.45*Math.max(0,Math.sign(claw.cruce)*across));
  return front.multiplyScalar(Math.cos(angle)).addScaledVector(right,Math.sin(angle));
}

function breathHeading(action,heading){
  const aim=Math.atan2(-action.dir.x,-action.dir.z);
  const release=action.release??.8;
  if(action.phase<=release||action.pulse<BREATH_PULSES.length||action.pending.length||heading==null)return aim;
  // El rayo conserva su dirección. Cuando se apaga, recuperar el rumbo de
  // movimiento sin invertir el giro si el rival cruza de +π a −π.
  const turn=action.turn??0;
  const delta=heading-aim-turn;
  action.turn=turn+Math.atan2(Math.sin(delta),Math.cos(delta));
  return aim+action.turn*MathUtils.smoothstep(action.phase,release,1);
}

function advancePose(action,dt){
  action.previousPhase=action.phase;
  action.elapsed=(action.elapsed??0)+dt;
  if(Math.abs(action.duration-action.elapsed)<DRAGON_TIME_EPSILON)action.elapsed=action.duration;
  const phase=Math.min(1,action.elapsed/action.duration);
  if(action.stop){
    // Detener la pose, nunca el reloj de combate. El recobro devuelve el
    // tiempo de la pausa sin alargar el intervalo ni saltar a la guardia.
    const {at,pose,hold}=action.stop;
    const u=MathUtils.clamp((action.elapsed-at-hold)/(action.duration-at-hold),0,1);
    // El barrido se resuelve después de posar el rig. Conservar el último
    // cuadro visible si ya pasó la fracción de contacto, sin rebobinar.
    action.phase=Math.max(action.previousPhase,MathUtils.lerp(pose,1,u));
    return;
  }
  const contact=action.claw ? .5 : action.id==='stomp' ? IMPACTO_STOMP :
    action.id==='languetazo' ? CONTACTO_LENGUA : action.id==='aliento' ? BREATH_PULSES[action.pulse] : null;
  action.phase=contact!=null && action.phase<contact && phase>contact ? contact : phase;
}

export function createDragonCombat(state,targets,{hit,practice,message}){
  const affected=new Map(),bursts=[];
  let current=null,comboTarget=null,index=0,timeout=0,wave=null;
  const mouth=new Vector3(),at=new Vector3();
  const waveStart=new Vector3(),waveEnd=new Vector3(),previousFeet=new Map();
  function valid(o){
    return targets.get(o)?.hp>0 && isTargetVisible(o);
  }
  const reset=()=>{index=0;comboTarget=null;timeout=0;};
  function forget(enemy){
    affected.delete(enemy);
    delete enemy.dragonStun;delete enemy.dragonSlow;delete enemy.dragonSlows;delete enemy.stunLock;
  }
  function slow(enemy,object,id,amount,seconds){
    const effects=enemy.dragonSlows??={};
    effects[id]={amount:amount/100,seconds};
    enemy.dragonSlow=Math.max(...Object.values(effects).map(effect=>effect.amount));
    affected.set(enemy,object);
  }
  function advanceWave(dt,active=dt){
    if(!wave)return;
    const before=wave.radius;
    wave.radius=Math.min(STOMP_RADIUS,before+active*STOMP_SPEED);
    // El primer cuadro empieza al plantar el pie. El último acaba justo
    // al alcanzar los 7 m, aunque quede tiempo de simulación en el cuadro.
    const from=dt>0?MathUtils.clamp(1-active/dt,0,1):1;
    const to=dt>0?Math.min(1,from+(wave.radius-before)/(dt*STOMP_SPEED)):1;
    const {origin,rank,struck,damage}=wave;
    for(const [object,enemy] of targets){
      if(!valid(object)||struck.has(object))continue;
      const now=object.getWorldPosition(at),last=previousFeet.get(object)??now;
      waveStart.lerpVectors(last,now,from);
      waveEnd.lerpVectors(last,now,to);
      const size=enemy.radius??.3;
      const fraction=waveContact(origin,waveStart,waveEnd,size,before,wave.radius);
      if(fraction===null)continue;
      const foot=at.lerpVectors(waveStart,waveEnd,fraction);
      const distance=Math.hypot(foot.x-origin.x,foot.z-origin.z);
      const ground=supportHeight(foot.x,foot.z);
      if(ground==null||Math.abs(foot.y-ground)>.65)continue;
      const direction=foot.clone().sub(origin).setY(0).normalize();
      if(distance<1e-6)direction.copy(wave.forward);
      const edge=MathUtils.lerp(before,wave.radius,fraction);
      const height=groundPath(origin,direction.x,direction.z,edge);
      if(height==null)continue;
      struck.add(object);
      const point=origin.clone().addScaledVector(direction,edge).setY(height+.07);
      if(!hit(object,damage,'physical',null,point,{gesture:'Stomp',direction,strength:.93,power:2.35,lift:.52,braking:.94}))continue;
      if(enemy.hp>0)slow(enemy,object,'stomp',stompSlow(rank),STOMP_SLOW_DURATION);
      burst(point,.67);
    }
    if(wave.radius>=STOMP_RADIUS){wave=null;previousFeet.clear();}
  }
  function advance(dt){
    // Solo se conserva el turno ganado al acertar. El reloj del ataque,
    // la duración del poder y las demás habilidades siguen avanzando.
    if(current?.id!=='tormenta'||current.target!==comboTarget)timeout-=dt;
    if(timeout<=0)reset();
    for(const [enemy,obj] of affected){
      if(!valid(obj)){forget(enemy);continue;}
      enemy.dragonStun=Math.max(0,(enemy.dragonStun??0)-dt);
      if(enemy.stunLock)enemy.stunLock=Math.max(0,enemy.stunLock-dt);
      let strongest=0;
      for(const [id,effect] of Object.entries(enemy.dragonSlows??{})){
        if((effect.seconds-=dt)<=0)delete enemy.dragonSlows[id];
        else strongest=Math.max(strongest,effect.amount);
      }
      enemy.dragonSlow=strongest;
      if(!enemy.dragonStun&&!enemy.stunLock&&!strongest)forget(enemy);
    }
    for(let i=bursts.length-1;i>=0;i--)if((bursts[i].time-=dt)<=0)bursts.splice(i,1);
    // Los encuentros mueven a los blancos entre advance y update.
    const planting=current?.id==='stomp'&&!current.done&&
      (current.elapsed??0)+dt>=IMPACTO_STOMP*current.duration;
    if(wave||planting){
      for(const [object] of targets){
        if(!valid(object)||wave?.struck.has(object)){previousFeet.delete(object);continue;}
        const foot=previousFeet.get(object)??new Vector3();
        previousFeet.set(object,object.getWorldPosition(foot));
      }
    }else if(previousFeet.size)previousFeet.clear();
  }
  function targetBadges(enemy){
    const badges=[];
    if(enemy?.dragonStun>0)badges.push({id:'garras',rank:state.ranks.garras,seconds:Math.ceil(enemy.dragonStun)});
    for(const [id,effect] of Object.entries(enemy?.dragonSlows??{})){
      if(effect.amount===enemy.dragonSlow)badges.push({id,rank:Math.round(effect.amount*100),seconds:Math.ceil(effect.seconds)});
    }
    return badges;
  }
  function cast(id,target,position,grounded=false){
    const skill=DRAGON_SLOTS[id];
    if(!skill || !state.ranks[id] || state.dragonCooldowns[id]>0)return false;
    if(id==='stomp'&&!grounded)return false;
    if(current && !current.claw){message('Termina la habilidad en curso');return false;}
    if(state.mana<skill.cost){message('Necesitas '+skill.cost+' de maná');return false;}
    if(id==='languetazo'){
      if(!valid(target)){
        state.aimingTongue=!state.aimingTongue;
        message(state.aimingTongue?'Languetazo · haz clic en un enemigo a 8 m':'Languetazo cancelado');
        return true;
      }
      if(aimAt(target,0,at).distanceTo(position)>skill.range){
        state.aimingTongue=true;
        message('Fuera de alcance · elige un enemigo a 8 m');
        return false;
      }
    }
    state.aimingTongue=false;
    state.mana-=skill.cost;
    state.dragonCooldowns[id]=skill.cooldown;
    if(!targets.get(target)?.training)practice('magic',skill.cost);
    current={id,phase:0,duration:durations[id],target,rank:state.ranks[id]};
    if(id==='aliento')Object.assign(current,{pulse:0,pending:[],arcs:[],seen:new Set()});
    if(id==='tormenta'){
      // La bonificación es inmediata. Al renovar, la descarga ya encendida
      // sirve de punto de partida para el nuevo despliegue.
      current.cargaInicial=Math.min(1,state.stormTime*3);
      state.stormTime=STORM_DURATION;
    }
    return true;
  }
  function burst(point,scale=1){
    bursts.push({point:point.clone(),scale,time:.23});
  }
  function surface(object,enemy,from){
    const point=center(object,enemy);
    if(hasTorso(object))return torsoCrossing(object,from,point);
    const contact=mouthContact(object,from,point);
    if(contact)return contact;
    const toward=from.clone().sub(point);
    const inset=Math.min(enemy.radius??.2,Math.max(0,toward.length()-.04));
    return {point:point.addScaledVector(toward.normalize(),inset)};
  }
  function breathPoint(object,position){
    if(!valid(object))return;
    const enemy=targets.get(object);
    if(aimAt(object,enemy.centerY??.8,at).distanceTo(position)>BREATH_RANGE+(enemy.radius??0))return;
    const touch=surface(object,enemy,position);
    if(touch&&!touch.blocked&&touch.point.distanceTo(position)<=BREATH_RANGE)return touch.point;
  }
  function queuePulse(action,position,start){
    const candidates=[];
    for(const object of targets.keys())if(breathPoint(object,position))candidates.push(object);
    // No repetir dentro de un pulso. Entre pulsos agotar la ronda antes
    // de volver a sortear y evitar dos rayos seguidos al mismo enemigo.
    action.arcs=[];
    while(candidates.length&&action.pending.length<BREATH_TARGETS){
      let pool=candidates.filter(o=>!action.seen.has(o));
      if(!pool.length){
        action.seen.clear();
        pool=candidates;
      }
      if(!action.pending.length&&pool.length>1)pool=pool.filter(o=>o!==action.lastBolt);
      const object=pool[Math.floor(Math.random()*pool.length)];
      candidates.splice(candidates.indexOf(object),1);
      action.pending.push({object,time:start+action.pending.length*BREATH_STAGGER});
      action.seen.add(object);
    }
  }
  function breathe(action,stats,position){
    // Fechas absolutas para que el redondeo de un cuadro no retrase el siguiente.
    const now=action.elapsed+DRAGON_TIME_EPSILON;
    while(action.pending.length||action.pulse<BREATH_PULSES.length){
      if(!action.pending.length){
        const start=BREATH_PULSES[action.pulse]*action.duration;
        if(start>now)break;
        action.pulse++;
        queuePulse(action,position,start);
        continue;
      }
      if(action.pending[0].time>now)break;
      const {object}=action.pending.shift();
      action.release=Math.max(.8,action.phase);
      // El blanco pudo moverse, morir o salir de alcance después del sorteo.
      const pt=breathPoint(object,position);
      if(!pt){action.seen.delete(object);continue;}
      action.lastBolt=object;
      action.arcs.push({point:pt,phase:action.phase});
      const total=(breathDamage(action.rank,stats.int)+stats.magicDamage)*stats.skillDamageMultiplier*stats.auraMultiplier;
      const direction=pt.clone().sub(position).normalize();
      if(hit(object,total/BREATH_PULSES.length,'magic',null,pt,{gesture:'Aliento de tormenta',direction,strength:.42,power:.42}))burst(pt,.82);
    }
  }
  function emit(action,visual,character,stats){
    const start=character.getMouthPosition(mouth);
    if(action.id==='aliento'){
      breathe(action,stats,start);
      visual.rayos=action.arcs;
      return;
    }
    const {target,rank}=action,origin=character.group.position;
    if(!action.done){
      const alive=valid(target),foe=targets.get(target);
      const touch=alive?surface(target,foe,start):null;
      const range=DRAGON_SLOTS.languetazo.range;
      if(touch)action.tip=touch.point.clone().sub(origin).clampLength(0,range).add(origin);
      if(action.phase>=CONTACTO_LENGUA){
        action.done=true;
        if(touch && !touch.blocked && aimAt(target,0,at).distanceTo(origin)<=range){
          const point=action.tip;
          const impact={gesture:'Languetazo',direction:point.clone().sub(start).normalize(),strength:.4,power:.8};
          if(hit(target,tongueDamage(rank,stats.int)*stats.auraMultiplier,'physical',null,point,impact)){
            action.tongueHit=true;
            if(foe.hp>0)slow(foe,target,'languetazo',tongueSlow(rank),SLOW_DURATION);
            burst(point,.8);
          }
        }
      }
    }
    // La retracción conserva el lugar de contacto incluso si el enemigo muere.
    visual.aciertoLengua=!!action.tongueHit;
    visual.objetivo=action.tip;
  }
  function strike(action,character,stats,enemy,contact){
    const {target,claw:g}=action;
    const direction=clawDirection(action,character.group.position,contact);
    const impact={point:contact,direction,power:g.empuje,lift:g.elevacion,braking:g.frenado,
      strength:.58*g.fuerza,gesture:(index+1)+'/5 · '+g.nombre};
    const {damage,critical}=rollAttack(stats.damage,stats);
    if(!hit(target,damage*g.fuerza,'physical',critical,contact,impact))return false;
    if(!enemy.training)practice(stats.attackSkill);
    const rank=state.ranks.garras;
    burst(contact,(rank?1:.63)*g.fuerza);
    if(rank&&enemy.hp>0){
      const magic=clawDamage(rank,stats.int)*stats.auraMultiplier;
      hit(target,magic,'magic',null,contact,null,true);
      if(enemy.hp>0 && !enemy.stunLock && Math.random()*100<stunChance(rank)){
        if(enemy.guardian){
          if(!enemy.action){enemy.dragonStun=.4;enemy.stunLock=6;}
        }else{
          enemy.dragonStun=CLAW_STUN;
          if(enemy.stunRecovery)enemy.stunLock=CLAW_STUN+enemy.stunRecovery;
        }
        affected.set(enemy,target);
        burst(contact,1.85);
      }
    }
    comboTarget=target;timeout=stats.interval+1.4;
    index=(index+1)%secuencia.length;
    return true;
  }
  function resolveClaw(action,character,stats,dt,visual){
    const {phase,target,claw}=action;
    if(action.done)return;
    const before=action.previousPhase,span=phase-before;
    const from=span>0 ? MathUtils.clamp((.3-before)/span,0,1) : 1;
    const to=span>0 ? MathUtils.clamp((FIN_BARRIDO_GARRAS-before)/span,0,1) : 1;
    const contact=valid(target)&&action.sweep(character,dt,from<to,action.travel,from,to);
    if(!contact){
      if(phase>=FIN_BARRIDO_GARRAS){action.done=true;reset();}
      return;
    }
    action.done=true;
    if(contact.blocked)reset();
    else if(!strike(action,character,stats,targets.get(target),contact)){
      reset();
      return;
    }
    const hold=Math.min(.085*action.duration,contact.blocked ? .03 : claw.pausa);
    // sweepWindow ya devuelve la fracción dentro del cuadro completo.
    // La pose puede haberse detenido en 0,5 aunque el reloj siga avanzando.
    const {fraction,tip,normal}=action.trace;
    const at=action.elapsed-dt*(1-fraction);
    const pose=MathUtils.lerp(before,phase,fraction);
    action.stop={at,pose,hold,tip,normal,blocked:!!contact.blocked,point:contact.point??contact};
    visual.impacto=action.stop;
    visual.edadImpacto=action.elapsed-at;
  }
  function stomp(action,character,stats,pose,visual,dt){
    if(action.done || action.phase<IMPACTO_STOMP)return;
    action.done=true;
    if(!pose.grounded||character.loaded===false)return;
    const origin=character.getStompPosition(new Vector3());
    const floor=supportHeight(origin.x,origin.z);
    if(floor==null || Math.abs(origin.y-floor)>.65)return;
    origin.y=floor;
    const yaw=character.group.rotation.y;
    wave={origin,rank:action.rank,struck:new Set(),radius:0,max:STOMP_RADIUS,terrain:true,
      forward:new Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),
      damage:stompDamage(action.rank,stats.int)*stats.skillDamageMultiplier*stats.auraMultiplier};
    burst(origin,1.65);
    advanceWave(dt,Math.max(0,action.elapsed-IMPACTO_STOMP*action.duration));
    visual.onda=wave;
  }
  function update(dt,t,character,pose,target,enemy,stats,start){
    advanceWave(dt);
    let started=false;
    if(current?.id==='tormenta'&&comboTarget&&(target!==comboTarget||!valid(comboTarget)))reset();
    if(current?.claw && !current.done && current.target!==target){
      // Si el blanco desaparece en pleno salto, terminar la caída sin
      // redirigir las garras. Una orden de cancelar sigue cortando el gesto.
      if(current.id==='tijera'&&current.phase>=.18&&!valid(current.target))current.done=true;
      else current=null;
      reset();
    }
    if(!current&&start&&character.loaded&&valid(target)){
      if(comboTarget!==target)reset();
      const g=secuencia[index],trace={};
      current={id:g.id,phase:0,elapsed:0,target,claw:g,duration:stats.interval*g.ritmo,
        travel:new Vector3(),trace,sweep:createClawSweep(target,g.mano,trace)};
      started=true;
    }
    const action=current,origin=character.group.position;
    const descargas=[];
    for(const [victim,obj] of affected){
      descargas.push({centro:center(obj,victim),radio:Math.max(.34,victim.radius??.5),stun:victim.dragonStun>0});
    }
    const visual={carga:Math.min(1,state.stormTime*3),electrica:state.ranks.garras>0,descargas,bursts,onda:wave};
    if(action){
      advancePose(action,dt);
      if(action.id==='tormenta')visual.cargaInicial=action.cargaInicial;
      const selected=action.target,foe=targets.get(selected);
      const pt=valid(selected)?center(selected,foe):null;
      if(action.claw){
        // Tanto el bloqueo como el acierto registran una parada en la uña.
        visual.falloTijera=action.id==='tijera'&&action.done&&!action.stop;
        action.surface=pt&&!visual.falloTijera?clawSurface(selected,foe,origin):null;
        visual.objetivo=action.surface?.point;
        // Fijar la altura al llegar. El retroceso del rival no debe tirar
        // del brazo ni estirar al atacante durante la salida.
        if(!action.done && visual.objetivo){
          const low=1-MathUtils.smoothstep(visual.objetivo.y-origin.y,.94,1.36);
          action.low=MathUtils.damp(action.low??low,low,16,dt);
        }
        visual.blancoBajo=action.low??0;
        if(action.stop){
          const age=action.elapsed-action.stop.at;
          if(age<.1){
            visual.impacto=action.stop;
            visual.edadImpacto=age;
          }
          visual.objetivo=action.stop.point;
          visual.rechazoGarra=MathUtils.smoothstep(age,0,.055)*(1-MathUtils.smoothstep(action.phase,.57,.86))
            *(action.stop.blocked ? 1.35 : action.claw.fuerza);
        }
      }
      if(action.id==='aliento'){
        if(!action.dir){
          const start=character.getMouthPosition(mouth);
          action.dir=pt?pt.clone().sub(start).normalize():new Vector3(-Math.sin(pose.heading),-.08,-Math.cos(pose.heading)).normalize();
          if(pose.grounded && action.dir.y<-.17){
            action.dir.setY(0).normalize().setY(-.17);
            action.dir.normalize();
          }
        }
        visual.direccion=action.dir;
        character.group.rotation.y=breathHeading(action,pose.heading);
      }else if(action.id==='languetazo'){
        const dir=(action.done?action.tip:pt)?.clone().sub(origin);
        if(dir)character.group.rotation.y=Math.atan2(-dir.x,-dir.z);
      }
      // El modelo invoca este paso entre el apoyo final del rig y las
      // partículas. El controlador sin modelo usa la misma llamada una vez.
      visual.emitir=frame=>{
        visual.emitir=null;
        if(action.claw)resolveClaw(action,character,stats,dt,frame);
        else if(action.id==='stomp')stomp(action,character,stats,pose,frame,dt);
        else if(action.id==='languetazo'||action.id==='aliento')emit(action,frame,character,stats);
      };
      action.visual=visual;
    }
    character.update(t,{...pose,swing:action,dragonVisual:visual});
    visual.emitir?.(visual);
    if(!action)return;
    if(action.phase>=1)current=null;
    return {started,interval:action.duration};
  }
  return {cast,advance,advanceWave,update,forget,targetBadges,
    get swing(){return current;},
    get framing(){
      if(!current)return comboTarget?.visible ? .55 : 0;
      const accent=Math.sin(current.phase*Math.PI)**2;
      return .55+(current.id==='tijera'||current.id==='aliento'||current.id==='stomp' ? .45 : .15)*accent;
    },
    get casting(){return current&&!current.claw;},
    cancel(){
      current=null;reset();state.aimingTongue=false;
      // Una orden nueva deja viajar la onda ya lanzada. La muerte la corta.
      if(state.hp<=0){wave=null;previousFeet.clear();bursts.length=0;}
    },
  };
}
