import {Group,Vector3} from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/bronce/modelo.mjs';
import {crearEfectos,crearPlaca} from '../Fabrica de modelos/modelos/bronce/efectos.mjs';
import {liberacion} from '../Fabrica de modelos/modelos/bronce/acciones.mjs';
import {ALBA_ENEMIES} from './alba.js';
import {HUNTING_ZONES,terrainHeight} from './island.js';
import {createBronceCombat} from './bronce-combat.js';
import {createHealthBar} from './combat-visuals.js';
import {deathOf,huntNow} from './hunt-time.js';
import {revive} from './respawn.js';
import {nearestCorpse,corpseDistance,LOOT_RANGE} from './ruby-hunt.js';
import {disposeMeshes} from './world-guides.js';

const home=HUNTING_ZONES[7],spec=ALBA_ENEMIES.bronce;
export function createMirador(combat,register,damagePlayer,save,renderer=null,now=huntNow){
  const model=crearModelo({partida:true}),body=model.grupo,group=new Group(),bar=createHealthBar();
  const fx=crearEfectos(terrainHeight),pickables=new Map(),plates=new Map();
  const hunt=combat.miradorHunt;
  const choosing=()=>combat.story.chapter===7 && combat.story.kills>=spec.quota;
  const enemy={index:0,species:spec.id,x:home.x,z:home.z,y:terrainHeight(home.x,home.z),
    hp:combat.miradorRespawnAt?0:spec.hp,maxHp:spec.hp,armor:spec.armor,resistance:spec.resistance,
    mass:spec.mass,radius:1.2,centerY:.96,xp:spec.xp,attackDamage:spec.damage,attackInterval:spec.interval,
    passive:choosing()};
  let unregister=null,freed=null,wound=0,nearest=null;
  body.name=spec.name;
  body.position.copy(enemy);
  bar.sprite.name='Vida de Bronce';
  bar.sprite.position.y=2.84;
  bar.sprite.scale.set(2.24,.18,1);
  body.add(bar.sprite);
  group.add(body,fx.grupo);
  group.visible=false;
  function suelo(x,z){
    const c=Math.cos(body.rotation.y),s=Math.sin(body.rotation.y);
    return terrainHeight(body.position.x+c*x+s*z,body.position.z+c*z-s*x)-body.position.y+(enemy.motion?.offset.y??0);
  }
  function pose(action,phase,dt,state={}){
    body.position.copy(enemy);
    body.rotation.y=enemy.heading;
    model.posar(action,phase,{delta:dt,suelo,estado:{lado:state.lado,elevacion:state.elevacion,herida:wound}});
  }
  const fight=createBronceCombat(enemy,damagePlayer,pose,model.boquilla);
  function removePlate(drop){
    const plate=plates.get(drop);
    if(plate){
      plate.removeFromParent();disposeMeshes(plate);
      pickables.delete(plate);plates.delete(drop);
    }
    const index=hunt.drops.indexOf(drop);
    if(index>=0)hunt.drops.splice(index,1);
    if(nearest===drop)nearest=null;
  }
  function updatePlates(player,clock){
    for(const drop of hunt.drops.slice()){
      if(drop.expires<=clock){removePlate(drop);continue;}
      if(freed && drop.id===freed.id && freed.age<.79)continue;
      if(!plates.has(drop)){
        const plate=crearPlaca();
        plate.position.set(drop.x,terrainHeight(drop.x,drop.z)+.115,drop.z);
        plate.rotation.y=drop.heading;
        plates.set(drop,plate);pickables.set(plate,drop);group.add(plate);
      }
    }
    nearest=player?nearestCorpse(plates.keys(),player,clock):null;
  }
  function loot(drop,player){
    if(!plates.has(drop)||drop.expires<=now()||corpseDistance(drop,player)>LOOT_RANGE)return false;
    combat.story.plateTaken=true;
    removePlate(drop);
    save(combat);
    return true;
  }
  enemy.onHit=(_amount,_hp,impact,secondary)=>{
    if(enemy.hp>0){
      if(!secondary)wound=Math.min(1,impact?.power??1);
      fight.alert();
      return;
    }
    if(combat.miradorRespawnAt)return;
    const death=deathOf(enemy,now());
    combat.miradorRespawnAt=death.respawnAt;
    combat.story.plate=true;
    hunt.drops.push({id:death.id,number:++hunt.serial,x:death.x,z:death.z,heading:enemy.heading,
      diedAt:death.diedAt,expires:death.expires});
    freed={age:0,id:death.id,point:new Vector3(enemy.x,terrainHeight(enemy.x,enemy.z)+2.43,enemy.z)};
    unregister?.();unregister=null;
    bar.sprite.visible=false;
    enemy.motion=null;enemy.y=terrainHeight(enemy.x,enemy.z);
    const heading=enemy.heading;
    fight.reset();enemy.heading=heading;
    fx.actualizar(fight.effects);
    save(combat);
  };
  function release(dt,camera){
    freed.age+=dt;
    const phase=Math.min(1,freed.age/liberacion);
    pose('liberacion',phase,dt);
    const distance=Math.max(0,freed.age-liberacion*.48)*spec.walk;
    body.position.x+=Math.cos(enemy.heading)*distance;
    body.position.z-=Math.sin(enemy.heading)*distance;
    body.position.y=terrainHeight(body.position.x,body.position.z);
    const broken={point:freed.point,age:freed.age-.76};
    fx.actualizar(fight.effects,camera,broken);
    if(phase>=1){
      freed=null;
      body.visible=false;
      fx.actualizar(fight.effects);
    }
  }
  function respawn(actors){
    if(!revive(enemy,home,actors))return;
    combat.miradorRespawnAt=0;
    enemy.passive=choosing();
    freed=null;wound=0;fight.reset();
    model.dinamica?.reiniciar();
    pose('reposo',0,0);
    bar.sprite.visible=true;
    save(combat);
  }
  return {group,ready:model.listo,pickables,loot,
    get nearest(){return nearest;},
    nearby(){
      if(!nearest)return null;
      const seconds=Math.ceil(nearest.expires-now());
      return seconds>0?{plate:true,label:'Placa de la guadaña',id:nearest.id,seconds}:null;
    },
    update(visible,active,dt,hero,chooseTarget,pet=null,allies=[],camera=null,occupants){
      group.visible=visible;
      if(!visible){nearest=null;return;}
      const clock=now();
      if(active && enemy.hp<=0 && clock>=combat.miradorRespawnAt)
        respawn(occupants?.()??[hero,pet,...allies]);
      updatePlates(hero,clock);
      body.visible=enemy.hp>0||!!freed;
      if(!body.visible)return;
      if(enemy.hp>0){
        if(enemy.passive && !choosing() && (!hero || Math.hypot(hero.x-home.x,hero.z-home.z)>spec.alert))
          enemy.passive=false;
        unregister??=register(body,enemy);
        bar.update(enemy.hp,enemy.maxHp);
      }
      if(!model.rig||!active||dt<=0)return;
      if(camera)model.detalle.actualizar(camera);
      if(freed){release(dt,camera);return;}
      wound=Math.max(0,wound-dt*5.4);
      const victims=[hero,pet,...allies].filter(Boolean);
      const target=hero?(chooseTarget?chooseTarget(enemy,hero):hero):null;
      fight.step(dt,target,victims,pet);
      body.position.copy(enemy);
      fx.actualizar(fight.effects,camera);
    },
    dispose(){
      unregister?.();unregister=null;
      for(const plate of plates.values())disposeMeshes(plate);
      plates.clear();pickables.clear();
      bar.dispose();fx.liberar();model.liberar();group.removeFromParent();
    }};
}
