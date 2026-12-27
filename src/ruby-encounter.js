import * as THREE from 'three';
import { HUNTING_ZONES, terrainHeight } from './island.js';
import { createRubyModels } from './ruby-slime-model.js';
import { createRubySlimes, defeatSlime, nearestCorpse, readInventory, lootCorpse, updateSlime, JADE_SLIME_COUNT } from './ruby-hunt.js';
import {ALBA_ENEMIES} from './alba.js';

import { createHealthBar } from './combat-visuals.js';
import {huntNow} from './hunt-time.js';
import {stepImpact} from './impact-motion.js';

const {jade}=ALBA_ENEMIES;
export const JADE_SLIMES={zone:HUNTING_ZONES[4],size:JADE_SLIME_COUNT,species:jade,maxHp:jade.hp,attackDamage:jade.damage,xp:jade.xp};

export function createRubyEncounter(combat, register, damagePlayer, onCollect,nowSeconds=huntNow) {
  const texture=typeof document==='undefined'?new THREE.Texture():new THREE.TextureLoader().load(new URL('../Fabrica de modelos/referencias/Referencias ya usadas/Slime rubí alado_ hoja técnica.png',import.meta.url).href);
  texture.colorSpace=THREE.SRGBColorSpace;
  const models=createRubyModels(texture);
  const group=new THREE.Group();
  group.visible=false;
  let time=0;
  // Las poses pertenecen al encuentro actual. El guardado conserva sólo
  // la ubicación, los plazos y el contenido del botín.
  const lastPoses=new WeakMap();
  const hunts=[{hunt:combat.hunt},{hunt:combat.jadeHunt,options:JADE_SLIMES,variant:'jade'}];
  const flock=hunts.flatMap(({hunt,options,variant})=>createRubySlimes(hunt,options).map(slime=>{
    slime.variant=variant;
    const view=models.create(slime);
    const bar=createHealthBar();
    bar.sprite.position.y=1.93;
    view.group.add(bar.sprite);
    const member={slime,view,bar,hunt,unregister:null};
    group.add(view.group);
    slime.onHit=()=>{
      slime.alert=true;
      slime.flash=.22;
      if(slime.hp>0)return;
      const drop=defeatSlime(slime,hunt,nowSeconds());
      if(drop)lastPoses.set(drop,view.snapshot());
      member.unregister?.();
      member.unregister=null;
      view.group.visible=false;
    };
    return member;
  }));
  const remains=new Map(), pickables=new Map();
  const marker=new THREE.Mesh(new THREE.RingGeometry(1.04,1.12,48),
    new THREE.MeshBasicMaterial({color:0xffd685,side:THREE.DoubleSide,depthWrite:false}));
  marker.rotation.x=-Math.PI/2;marker.visible=false;group.add(marker);
  let nearest=null;
  function removeBody(drop){
    const body=remains.get(drop);
    if(!body)return;
    pickables.delete(body.view.group);
    body.view.group.removeFromParent();
    body.view.dispose();
    remains.delete(drop);
    if(nearest===drop){nearest=null;marker.visible=false;}
  }
  function updateRemains(player,now,dt){
    for(const {hunt,variant} of hunts)for(let i=hunt.drops.length-1;i>=0;i--){
      const drop=hunt.drops[i];
      if(now>=drop.expires){hunt.drops.splice(i,1);removeBody(drop);continue;}
      stepImpact(drop,dt);
      if(!remains.has(drop)){
        const view=models.createCorpse(drop,terrainHeight(drop.x,drop.z),variant,lastPoses.get(drop));
        lastPoses.delete(drop);
        remains.set(drop,{view,hunt,variant});pickables.set(view.group,drop);group.add(view.group);
      }
      const fade=THREE.MathUtils.smoothstep(now-drop.expires,-.8,0);
      remains.get(drop).view.pose(now-drop.diedAt,fade);
    }
    nearest=nearestCorpse(remains.keys(),player,now);
    marker.visible=!!nearest;
    if(nearest)marker.position.set(nearest.x,terrainHeight(nearest.x,nearest.z)+.09,nearest.z);
  }
  function loot(drop,player,requested){
    const body=remains.get(drop);
    if(!body)return false;
    const contents=lootCorpse(body.hunt,combat.inventory,drop,player,nowSeconds(),requested);
    if(!contents)return false;
    if(!body.hunt.drops.includes(drop))removeBody(drop);
    onCollect(contents);
    return true;
  }
  function nearby(){
    if(!nearest)return null;
    const seconds=Math.ceil(nearest.expires-nowSeconds());
    if(seconds<=0)return null;
    const kind=remains.get(nearest).variant==='jade'?'Jade':'Rubí';
    return {id:nearest.id,label:kind+' #'+nearest.number,seconds,...readInventory(nearest)};
  }
  function update(visible,active,dt,player,chooseTarget,occupants){
    group.visible=visible;
    if(active)time+=dt;
    const now=nowSeconds();
    for(const member of flock){
      const {slime,view,hunt}=member;
      let posed=false;
      if(visible&&active){
        const victim=chooseTarget?chooseTarget(slime,player):player;
        updateSlime(slime,hunt,now,time,dt,victim,(amount,type,source)=>{
          // La misma pose fija la boca, el punto del golpe y la malla que
          // pueden alcanzar los proyectiles en este cuadro.
          view.pose(time);
          posed=true;
          const direction=new THREE.Vector3(Math.sin(source.heading),0,Math.cos(source.heading));
          const point=view.mouth(new THREE.Vector3());
          return damagePlayer(amount,type,source,victim,point,{direction,power:source.variant==='jade'?.82:.58});
        },occupants??(()=>[player,...flock.map(m=>m.slime)]));
      }
      const alive=visible&&slime.hp>0;
      const entering=alive&&!member.unregister;
      if(entering)member.unregister=register(view.group,slime);
      if(!alive&&member.unregister){member.unregister();member.unregister=null;}
      view.group.visible=alive;
      if(alive&&active){
        if(!posed)view.pose(time,entering);
        member.bar.sprite.position.y=view.barHeight;
        member.bar.update(slime.hp,slime.maxHp);
      }
    }
    if(!visible||!active)return;
    updateRemains(player,now,dt);
  }
  return {group,update,pickables,loot,nearby,get nearest(){return nearest;},dispose(){
    flock.forEach(member=>{member.unregister?.();member.bar.dispose();});
    for(const body of remains.values())body.view.dispose();
    marker.geometry.dispose();marker.material.dispose();
    models.dispose();
    group.removeFromParent();
  }};
}
