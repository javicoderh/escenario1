import {Group} from 'three';
import {crearModelo as candil} from '../Fabrica de modelos/modelos/escarabajo-candil/modelo.mjs';
import {crearModelo as mantis} from '../Fabrica de modelos/modelos/mantis-bambu/modelo.mjs';
import {crearModelo as sapo} from '../Fabrica de modelos/modelos/sapo-odre/modelo.mjs';
import {crearModelo as polilla} from '../Fabrica de modelos/modelos/polilla-vitral/modelo.mjs';
import {crearModelo as pantera} from '../Fabrica de modelos/modelos/pantera-liquenes/modelo.mjs';
import {crearModelo as ciervo} from '../Fabrica de modelos/modelos/ciervo-vaho/modelo.mjs';
import {crearModelo as custodio} from '../Fabrica de modelos/modelos/custodio-laterita/modelo.mjs';
import {crearModelo as ninfa} from '../Fabrica de modelos/modelos/ninfa-muda/modelo.mjs';
import {crearModelo as koru} from '../Fabrica de modelos/modelos/koru/modelo.mjs';
import {restoreDam} from './forest-dam.js';
import {crearModelo as eira} from '../Fabrica de modelos/modelos/eira/modelo.mjs';
import {riverMirage} from './forest-channels.js';
import {createForestPopulation} from './forest-population.js';
import {createForestCombat} from './forest-combat.js';
import {forestAttacks,repertoire,distance} from './forest-attacks.js';
import {FOREST_ENEMIES} from './hunt-catalog.js';
import {huntNow} from './hunt-time.js';
import {groundHeight} from './island.js';
import {shelters} from './forest-cover.js';
import {groundMark} from './forest-effects.js';
import {createHealthBar} from './combat-visuals.js';
import {createContactTracker} from './melee-contact.js';
import {bindMovingBody} from './torso-contact.js';
import {disposeMeshes} from './world-guides.js';

const species={
  // El punto de mira se expresa en coordenadas locales de la pieza.
  M1:[candil,.42,.21,.99,'Coraza',.035,0],
  M2:[mantis,.46,.24,2.12,'Caña',.22,-.075],
  M3:[sapo,.67,.33,1.43,'Lomo',.055,0],
  M4:[polilla,.72,.72,1.94,'Gorguera',.039,0],
  M5:[pantera,.72,.36,1.68,'Pecho',.02,-.44],
  M6:[ciervo,.74,.38,2.47,'Pecho',0,-.34],
  M7:[custodio,.96,.54,3.22,'Pectoral',.51,0],
  M8:[ninfa,.51,.29,1.7,'Torax',.06,-.21],
  J1:[koru,1.1,.5,3.28,'Pecho',.08,-.61],
  J2:[eira,.72,.44,3.98,'Pecho',0,-.47],
};

export function createForestEncounter(combat,register,damage,save,awardHunt){
  const group=new Group(),population=createForestPopulation(combat,new Set(Object.keys(species)));
  const fight=createForestCombat(group,damage),actors=[];
  let closed=false;
  group.name='Encuentros del bosque';
  function create(e){
    const id=e.species,[build,walk,run,barY,chest,y,z]=species[id],model=build(),body=model.grupo;
    const bar=createHealthBar(),lamp=id==='M1'?groundMark(group,.92):null;
    const nearest=shelters.filter(p=>p.species===id).sort((a,b)=>distance(a,e.home)-distance(b,e.home))[0];
    const spec=FOREST_ENEMIES[id];
    Object.assign(e,{mass:spec.mass,armor:spec.armor,resistance:spec.resistance,centerY:spec.centerY,
      radius:spec.radius,walk:spec.walk,run:spec.run,alert:spec.alert,leash:spec.leash,interval:spec.interval,stunRecovery:2,
      attackInterval:spec.interval,attackDamage:forestAttacks[repertoire[id][0]].damage[0],xp:spec.xp});
    const a={enemy:e,model,bar,lamp,cover:nearest??e.home,walkStride:walk*e.walk,runStride:run*e.run,
      ready:false,live:false,warning:groundMark(group,id==='J1'?15:id==='M1'||id==='M4'?6.1:4.6)};
    e.guardian=id==='J1'||id==='J2';
    if(id==='J2')a.mirage=riverMirage(group);
    a.release=()=>{
      if(!a.live||e.hp<=0)return;
      e.hp=0;
      e.onHit(0,0);
      awardHunt?.(e);
      save(combat);
    };
    body.visible=false;group.add(body);
    model.listo.then(()=>{
      if(closed)return;
      const skin=model.rig[chest];
      const shield=id==='M7'?model.rig.Radios:null;
      a.tracker=createContactTracker(skin,shield);
      bindMovingBody(body,skin,y,a.tracker,z,shield);
      bar.sprite.position.y=barY;bar.sprite.name='Vida · '+spec.name;
      body.add(bar.sprite);a.ready=true;
    }).catch(error=>console.error('Carga de '+spec.name,error));

    let cos,sin,base;
    function slope(x,z){
      return (groundHeight(e.x+cos*x+sin*z,e.z+cos*z-sin*x)??base)-base;
    }
    a.pose=(action,phase,delta)=>{
      body.position.copy(e);body.rotation.y=e.heading;
      cos=Math.cos(e.heading);sin=Math.sin(e.heading);base=groundHeight(e.x,e.z)??e.y;
      if(!a.move&&a.wound>0&&action!=='derrota'){
        action='reaccion';phase=1-a.wound;
      }
      model.posar(action,phase,{delta,tiempo:a.time,suelo:id==='M4'?null:slope,
        estado:{herida:a.wound,mirada:a.look,freno:a.move?.stop,perdidas:e.lostBells}});
    };
    a.reset=()=>{
      Object.assign(a,{live:true,time:e.index*.29,walk:0,wait:.3+e.index*.09,special:0,
        high:0,look:0,move:null,angry:false,wound:0,deathTime:0,brake:0,alertTime:0});
      e.heading=e.index*2.4;e.action=null;
      a.sequence=0;a.cooldowns={};a.returning=false;a.sleeping=false;
      e.exposed=false;e.lostBells=0;
      if(id==='J1')restoreDam();
      if(id==='M4')e.y+=2.8-e.centerY;
      model.dinamica.reiniciar();body.scale.setScalar(1);
      model.rig.Raiz.rotation.set(0,0,0);
      a.pose(id==='M4'?'vuelo':'reposo',0,0);
      bar.sprite.visible=true;bar.update(e.hp,e.maxHp);
    };
    a.hide=()=>{
      body.visible=false;
      if(!a.live||!a.remove)return;
      a.remove();a.remove=null;
      a.warning.hide();lamp?.hide();a.angry=false;
      fight.cancel(a);
      a.move=null;a.target=null;e.motion=null;e.action=null;e.exposed=false;
      e.x=e.home.x;e.z=e.home.z;e.y=groundHeight(e.x,e.z)+(id==='M4'?2.8-e.centerY:0);
      a.pose(id==='M4'?'vuelo':'reposo',0,0);
    };
    e.onHit=(_dealt,hp,impact,secondary)=>{
      if(hp>0){
        if(!secondary)a.wound=Math.min(1,impact?.power??1);
        a.angry=true;return;
      }
      if(!population.resolve(e,huntNow()))return;
      fight.cancel(a);
      a.remove?.();a.remove=null;a.live=false;a.angry=false;a.move=null;
      a.warning.hide();lamp?.hide();bar.sprite.visible=false;
      a.deathTime=.64;e.motion=null;e.action=null;
      save(combat);
    };
    return a;
  }
  for(const e of population.members)actors.push(create(e));

  function update(active,dt,hero,choose,pet,allies,camera,occupants,waitingGuardian=null){
    if(!hero&&!group.visible)return;
    group.visible=!!hero;
    if(!hero){
      for(const a of actors)a.hide();
      fight.clear();
      return;
    }
    if(!active||!dt)return;
    fight.step(dt,[hero,pet,...allies].filter(Boolean),pet);
    if(actors.some(a=>a.enemy.hp<=0))population.update(huntNow(),occupants());
    const candidates=[];
    for(const a of actors){
      if(!a.ready)continue;
      const e=a.enemy,body=a.model.grupo;
      if(e.hp<=0){
        a.deathTime=Math.max(0,(a.deathTime??0)-dt);
        body.visible=a.deathTime>0||!!(e.guardian&&a.sleeping&&distance(hero,e)<45);
        if(body.visible){
          e.y+=(groundHeight(e.x,e.z)-e.y)*Math.min(1,dt*10);
          a.pose('derrota',1-a.deathTime/.64,dt);
          if(e.guardian)a.sleeping=true;
          else body.scale.setScalar(Math.min(1,a.deathTime*4));
        }
        continue;
      }
      const near=distance(hero,e.home)<=e.leash+28;
      if(!near){a.hide();continue;}
      body.visible=true;
      if(!a.live)a.reset();
      if(!a.remove){
        a.tracker.frame(true);
        a.remove=register(body,e);
        body.name=e.name;
      }
      a.model.detalle.actualizar(camera);
      a.bar.update(e.hp,e.maxHp);
      a.target=choose(e,hero);
      a.range=distance(e,a.target);
      if(distance(a.target,e.home)>e.leash)a.angry=false;
      candidates.push(a);
    }
    // Los rivales ya provocados conservan su turno. Incorporar primero a
    // los más cercanos, hasta dos por familia al entrar en la zona.
    candidates.sort((a,b)=>Number(b.angry)-Number(a.angry)||a.range-b.range);
    const counts=new Map();
    for(const a of candidates){
      const e=a.enemy,n=counts.get(e.species)??0;
      // Un guardián junto a las puertas espera al mecanismo. Si recibe un golpe, responde.
      e.passive=e.species===waitingGuardian&&!a.angry;
      if(!e.passive&&n<2&&a.range<=e.alert&&distance(a.target,e.home)<=e.leash)a.angry=true;
      if(a.angry)counts.set(e.species,n+1);
      if(!a.angry&&!a.move&&!e.motion&&a.range>26&&distance(e,e.home)<.3)continue;
      fight.update(a,dt,a.angry?a.target:null);
      a.tracker.frame();
      if(a.lamp)a.lamp.set(e,0,.92,6,a.model.rig.Centro.userData.luz);
    }
  }
  return {group,update,speedAt:fight.speedAt,dispose(){
    closed=true;
    for(const a of actors){
      a.mirage?.dispose();a.remove?.();a.bar.dispose();a.model.grupo.removeFromParent();a.model.liberar();
    }
    group.removeFromParent();disposeMeshes(group);
  }};
}
