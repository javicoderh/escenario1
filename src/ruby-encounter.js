import * as THREE from 'three';
import { HUNTING_ZONES, terrainHeight } from './island.js';
import { createRubyModels } from './ruby-slime-model.js';
import { createRubySlimes, defeatSlime, corpseDistance, lootCorpse, updateSlime, JADE_SLIME_COUNT } from './ruby-hunt.js';
import { EARTH_DRAGON_HP, EARTH_DRAGON_DAMAGE, EARTH_DRAGON_XP } from './shadow-wolves.js';

import { createHealthBar } from './combat-visuals.js';
import {stepImpact} from './impact-motion.js';

export const JADE_SLIMES={zone:HUNTING_ZONES[4],size:JADE_SLIME_COUNT,maxHp:EARTH_DRAGON_HP,attackDamage:EARTH_DRAGON_DAMAGE,xp:EARTH_DRAGON_XP};

export function createRubyEncounter(combat, register, damagePlayer, onCollect) {
  const texture=new THREE.TextureLoader().load(new URL('../Slime rubí alado_ hoja técnica.png',import.meta.url).href);
  texture.colorSpace=THREE.SRGBColorSpace;
  const models=createRubyModels(texture);
  const group=new THREE.Group();
  group.visible=false;
  let time=0;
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
      defeatSlime(slime,hunt,Date.now()/1000);
      member.unregister?.();
      member.unregister=null;
      view.group.visible=false;
    };
    return member;
  }));
  const remains=new Map(), pickables=new Map();
  let nearest=null;
  function updateRemains(player,now,dt){
    nearest=null;
    let distance=2.6;
    for(const {hunt,variant} of hunts) for(let i=hunt.drops.length-1;i>=0;i--){
      const drop=hunt.drops[i];
      if(now>=drop.expires){hunt.drops.splice(i,1);continue;}
      stepImpact(drop,dt);
      if(!remains.has(drop)){
        const view=models.createCorpse(drop,terrainHeight(drop.x,drop.z),variant);
        remains.set(drop,{view,hunt,goneAt:null});pickables.set(view.group,drop);group.add(view.group);
      }
      const d=corpseDistance(drop,player);
      if(d<=distance){nearest=drop;distance=d;}
    }
    for(const [drop,body] of remains){
      if(now>=drop.expires && body.goneAt===null)body.goneAt=drop.expires;
      const vanish=body.goneAt===null?0:THREE.MathUtils.smoothstep(now-body.goneAt,0,.8);
      if(body.goneAt!==null)pickables.delete(body.view.group);
      if(vanish>=1){
        body.view.group.removeFromParent();body.view.dispose();remains.delete(drop);
      }else body.view.pose(now-drop.diedAt,vanish);
    }
  }
  function loot(drop,player){
    const body=remains.get(drop);
    if(!body)return false;
    const now=Date.now()/1000;
    const contents=lootCorpse(body.hunt,combat.inventory,drop,player,now);
    if(!contents)return false;
    body.goneAt=now;pickables.delete(body.view.group);
    if(nearest===drop)nearest=null;
    onCollect(contents);
    return true;
  }
  function update(visible,active,dt,player,chooseTarget){
    group.visible=visible;
    if(active)time+=dt;
    const now=Date.now()/1000;
    for(const member of flock){
      const {slime,view,hunt}=member;
      if(visible&&active){
        const victim=chooseTarget?chooseTarget(slime,player):player;
        updateSlime(slime,hunt,now,time,dt,victim,(amount,type,source)=>damagePlayer(amount,type,source,victim));
      }
      const alive=visible&&slime.hp>0;
      if(alive&&!member.unregister)member.unregister=register(view.group,slime);
      if(!alive&&member.unregister){member.unregister();member.unregister=null;}
      view.group.visible=alive;
      if(alive&&active){view.pose(time);member.bar.update(slime.hp,slime.maxHp);}
    }
    if(!visible||!active)return;
    updateRemains(player,now,dt);
  }
  return {group,update,pickables,loot,get nearest(){return nearest;},dispose(){
    flock.forEach(member=>{member.unregister?.();member.bar.dispose();});
    for(const body of remains.values())body.view.dispose();
    models.dispose();
    group.removeFromParent();
  }};
}
