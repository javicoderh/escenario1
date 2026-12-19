import {Vector3} from 'three';
import {secuencia} from '../Fabrica de modelos/modelos/iguana-dragon/combo.mjs';
import {IMPACTO_STOMP} from '../Fabrica de modelos/modelos/iguana-dragon/combate.mjs';
import {supportHeight} from './physics/shaman-feet.js';
import {DRAGON_SLOTS,CLAW_STUN,SLOW_DURATION,STORM_DURATION,BREATH_RANGE,BREATH_PULSES,BREATH_TARGETS,
  STOMP_RADIUS,STOMP_SPEED,STOMP_SLOW_DURATION,stompDamage,stompSlow,
  stunChance,tongueSlow,tongueDamage,clawDamage,breathDamage} from './dragon.js';
import {rollAttack} from './combat.js';
import {applyImpulse} from './impact-motion.js';
import {clawSurface,createClawSweep} from './dragon-contact.js';

const up=new Vector3(0,1,0);
const center=(object,enemy)=>object.getWorldPosition(new Vector3()).addScaledVector(up,enemy.centerY??.8);
const durations={languetazo:.72,aliento:1.6,tormenta:.95,stomp:1.08};

export function createDragonCombat(state,targets,{hit,practice,message}){
  const affected=new Map(),bursts=[];
  let current=null,comboTarget=null,index=0,timeout=0,wave=null;
  const mouth=new Vector3(),at=new Vector3();
  function valid(o){
    if(!(targets.get(o)?.hp>0))return false;
    for(let node=o;node;node=node.parent)if(node.visible===false)return false;
    return true;
  }
  const reset=()=>{index=0;comboTarget=null;timeout=0;};
  function forget(enemy){
    affected.delete(enemy);
    delete enemy.dragonStun;delete enemy.dragonSlow;delete enemy.dragonSlows;
  }
  function slow(enemy,object,id,amount,seconds){
    const effects=enemy.dragonSlows??={};
    effects[id]={amount:amount/100,seconds};
    enemy.dragonSlow=Math.max(...Object.values(effects).map(effect=>effect.amount));
    affected.set(enemy,object);
  }
  function advanceWave(dt){
    if(!wave)return;
    const before=wave.radius;
    wave.radius=Math.min(STOMP_RADIUS,before+dt*STOMP_SPEED);
    const {origin,rank,struck,damage}=wave;
    for(const [object,enemy] of targets){
      if(!valid(object)||struck.has(object))continue;
      const foot=object.getWorldPosition(at);
      const distance=Math.hypot(foot.x-origin.x,foot.z-origin.z),size=enemy.radius??.3;
      const ground=supportHeight(foot.x,foot.z)??origin.y;
      if(distance-size>wave.radius||distance+size<before||Math.abs(foot.y-ground)>1.25)continue;
      struck.add(object);
      const point=center(object,enemy),direction=point.clone().sub(origin).setY(.12).normalize();
      if(!hit(object,damage,'physical',null,point,{gesture:'Stomp',direction,strength:.93}))continue;
      if(enemy.hp>0)slow(enemy,object,'stomp',stompSlow(rank),STOMP_SLOW_DURATION);
      burst(point,.67);
    }
    if(wave.radius>=STOMP_RADIUS)wave=null;
  }
  function advance(dt){
    timeout-=dt;
    if(timeout<=0)reset();
    for(const [enemy,obj] of affected){
      if(!valid(obj)){forget(enemy);continue;}
      enemy.dragonStun=Math.max(0,(enemy.dragonStun??0)-dt);
      let strongest=0;
      for(const [id,effect] of Object.entries(enemy.dragonSlows??{})){
        if((effect.seconds-=dt)<=0)delete enemy.dragonSlows[id];
        else strongest=Math.max(strongest,effect.amount);
      }
      enemy.dragonSlow=strongest;
      if(!enemy.dragonStun&&!strongest)forget(enemy);
    }
    for(let i=bursts.length-1;i>=0;i--)if((bursts[i].time-=dt)<=0)bursts.splice(i,1);
    advanceWave(dt);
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
      if(target.getWorldPosition(at).distanceTo(position)>skill.range){
        state.aimingTongue=true;
        message('Fuera de alcance · elige un enemigo a 8 m');
        return false;
      }
    }
    state.aimingTongue=false;
    state.mana-=skill.cost;
    state.dragonCooldowns[id]=skill.cooldown;
    if(id==='tormenta')state.stormTime=STORM_DURATION;
    if(!targets.get(target)?.training)practice('magic',skill.cost);
    current={id,phase:0,duration:durations[id],target,rank:state.ranks[id],pulse:0,arcs:[]};
    return true;
  }
  function burst(point,scale=1){
    bursts.push({point:point.clone(),scale,time:.23});
  }
  function pulse(action,stats,position){
    const total=(breathDamage(action.rank,stats.int)+stats.magicDamage)*stats.skillDamageMultiplier*stats.auraMultiplier;
    const candidates=[];
    for(const [object,enemy] of targets){
      if(!valid(object))continue;
      const pt=center(object,enemy);
      if(pt.distanceTo(position)<=BREATH_RANGE+(enemy.radius??0))candidates.push({object,pt});
    }
    // Sorteo sin reemplazo dentro del pulso. El siguiente vuelve a consultar
    // las posiciones y la vida, incluso si murió el blanco seleccionado.
    action.arcs=[];
    while(candidates.length&&action.arcs.length<BREATH_TARGETS){
      const pick=Math.floor(Math.random()*candidates.length);
      const {object,pt}=candidates.splice(pick,1)[0];
      const dir=pt.clone().sub(position).normalize();
      action.arcs.push({object,pt});
      hit(object,total/BREATH_PULSES.length,'magic',null,pt,{gesture:'Aliento de tormenta',direction:dir,strength:.42});
      burst(pt,1.1);
    }
  }
  function strike(action,character,stats,enemy,contact){
    const {target,claw:g}=action;
    const normal=contact.clone().sub(character.group.position).setY(.07).normalize();
    const impact={point:contact,direction:normal,velocity:normal.clone().multiplyScalar(28*g.fuerza/(enemy.mass??30)),
      strength:.58*g.fuerza,gesture:(index+1)+'/5 · '+g.nombre};
    const {damage,critical}=rollAttack(stats.damage,stats);
    if(!hit(target,damage*g.fuerza,'physical',critical,contact,impact))return;
    if(!enemy.training){
      if(enemy.hp>0)applyImpulse(enemy,impact);
      practice(stats.attackSkill);
    }
    const rank=state.ranks.garras;
    burst(contact,(rank?1:.63)*g.fuerza);
    if(rank&&enemy.hp>0){
      const magic=clawDamage(rank,stats.int)*stats.auraMultiplier;
      hit(target,magic,'magic',null,contact,null,true);
      if(enemy.hp>0 && Math.random()*100<stunChance(rank)){
        enemy.dragonStun=CLAW_STUN;
        affected.set(enemy,target);
        burst(contact,1.85);
      }
    }
    comboTarget=target;timeout=stats.interval+1.4;
    index=(index+1)%secuencia.length;
  }
  function update(dt,t,character,pose,target,enemy,stats,start){
    let started=false;
    if(current?.claw && !current.done && current.target!==target){current=null;reset();}
    if(!current&&start&&character.loaded&&valid(target)){
      if(comboTarget!==target)reset();
      const g=secuencia[index];
      current={id:g.id,phase:0,elapsed:0,target,claw:g,duration:stats.interval*g.ritmo,sweep:createClawSweep(target,g.mano)};
      started=true;
    }
    const action=current,origin=character.group.position;
    const descargas=[];
    for(const [victim,obj] of affected){
      descargas.push({centro:center(obj,victim),radio:Math.max(.34,victim.radius??.5),stun:victim.dragonStun>0});
    }
    const visual={carga:Math.min(1,state.stormTime*3),electrica:state.ranks.garras>0,descargas,bursts,onda:wave};
    if(action){
      if(action.claw){
        // Mostrar la extensión máxima aunque un fotograma salte por encima.
        // El reloj continúa para conservar la duración de cada ataque.
        action.elapsed+=dt;
        const phase=Math.min(1,action.elapsed/action.duration);
        action.phase=action.phase<.5 && phase>.5 ? .5 : phase;
      }else action.phase=Math.min(1,action.phase+dt/action.duration);
      const selected=action.target,foe=targets.get(selected);
      const pt=valid(selected)?center(selected,foe):null;
      if(action.claw){
        action.surface=pt?clawSurface(selected,foe,origin):null;
        visual.objetivo=action.surface?.point;
        if(action.contact&&action.phase<.66)visual.impacto=action.contact;
      }else if(pt&&action.id==='languetazo'){
        const toHero=origin.clone().sub(pt).setY(0).normalize();
        visual.objetivo=pt.clone().addScaledVector(toHero,Math.min(.55,foe.radius??.2));
        visual.objetivo.sub(origin).clampLength(0,DRAGON_SLOTS.languetazo.range).add(origin);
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
        while(action.pulse<BREATH_PULSES.length && action.phase>=BREATH_PULSES[action.pulse]){
          pulse(action,stats,character.getMouthPosition(mouth));
          action.pulse++;
        }
        visual.rayos=action.arcs.map(({object,pt})=>valid(object)?center(object,targets.get(object)):pt);
      }
      if((action.id==='languetazo'||action.id==='aliento')&&pt){
        const dir=action.dir??pt.clone().sub(origin);
        character.group.rotation.y=Math.atan2(-dir.x,-dir.z);
      }
    }
    if(action)action.visual=visual;
    character.update(t,{...pose,swing:action,dragonVisual:visual});
    if(!action)return;
    const {id,phase,rank}=action,obj=action.target,foe=targets.get(obj);
    if(id==='stomp'){
      if(!action.done&&phase>=IMPACTO_STOMP&&pose.grounded){
        action.done=true;
        const origin=character.getStompPosition(new Vector3());
        origin.y=supportHeight(origin.x,origin.z)??origin.y;
        wave={origin,rank,struck:new Set(),radius:0,max:STOMP_RADIUS,
          damage:stompDamage(rank,stats.int)*stats.skillDamageMultiplier*stats.auraMultiplier};
        burst(origin,1.65);
        advanceWave((phase-IMPACTO_STOMP)*action.duration);
      }
    }else if(action.claw&&!action.done){
      if(valid(obj)){
        const contact=action.sweep(character,dt,phase>=.3&&phase<=.72);
        if(contact){
          action.done=true;
          action.contact=contact;
          strike(action,character,stats,foe,contact);
        }
      }
      if(!action.done&&phase>=.72){action.done=true;reset();}
    }else if(id==='languetazo'&&!action.done&&phase>=.43){
      action.done=true;
      if(valid(obj)){
        const distance=obj.getWorldPosition(at).distanceTo(origin);
        if(distance<=DRAGON_SLOTS.languetazo.range){
          const point=visual.objetivo;
          hit(obj,tongueDamage(rank,stats.int)*stats.auraMultiplier,'physical',null,point,
            {gesture:'Languetazo',direction:point.clone().sub(origin).normalize(),strength:.4});
          if(foe.hp>0){
            slow(foe,obj,'languetazo',tongueSlow(rank),SLOW_DURATION);
          }
          burst(point,.68);
        }
      }
    }
    if(phase>=1)current=null;
    return {started,interval:action.duration};
  }
  return {cast,advance,update,forget,targetBadges,
    get swing(){return current;},
    get framing(){
      if(!current)return comboTarget?.visible ? .55 : 0;
      const accent=Math.sin(current.phase*Math.PI)**2;
      return .55+(current.id==='tijera'||current.id==='aliento'||current.id==='stomp' ? .45 : .15)*accent;
    },
    get casting(){return current&&!current.claw;},
    cancel(){current=null;reset();state.aimingTongue=false;},
  };
}
