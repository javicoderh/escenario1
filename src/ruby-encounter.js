import * as THREE from 'three';
import { terrainHeight } from './island.js';
import { createRubyModels } from './ruby-slime-model.js';
import { createRubySlimes, defeatSlime, corpseDistance, lootCorpse, updateSlime } from './ruby-hunt.js';

import { createHealthBar } from './combat-visuals.js';

export function createRubyEncounter(combat, register, damagePlayer, onCollect) {
  const texture=new THREE.TextureLoader().load(new URL('../Slime rubí alado_ hoja técnica.png',import.meta.url).href);
  texture.colorSpace=THREE.SRGBColorSpace;
  const models=createRubyModels(texture);
  const group=new THREE.Group();
  group.visible=false;
  let time=0;
  const flock=createRubySlimes(combat.hunt).map(slime=>{
    const view=models.create(slime);
    const bar=createHealthBar();
    bar.sprite.position.y=1.93;
    view.group.add(bar.sprite);
    const member={slime,view,bar,unregister:null};
    group.add(view.group);
    slime.onHit=()=>{
      slime.alert=true;
      slime.flash=.22;
      if(slime.hp>0)return;
      defeatSlime(slime,combat.hunt,Date.now()/1000);
      member.unregister?.();
      member.unregister=null;
      view.group.visible=false;
    };
    return member;
  });
  const remains=new Map(), pickables=new Map();
  let nearest=null;
  function updateRemains(player,now){
    nearest=null;
    let distance=2.6;
    for(let i=combat.hunt.drops.length-1;i>=0;i--){
      const drop=combat.hunt.drops[i];
      if(now>=drop.expires){combat.hunt.drops.splice(i,1);continue;}
      if(!remains.has(drop)){
        const view=models.createCorpse(drop,terrainHeight(drop.x,drop.z));
        remains.set(drop,{view,goneAt:null});pickables.set(view.group,drop);group.add(view.group);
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
    if(!drop)return false;
    const now=Date.now()/1000;
    const contents=lootCorpse(combat.hunt,combat.inventory,drop,player,now);
    if(!contents)return false;
    const body=remains.get(drop);
    if(body){body.goneAt=now;pickables.delete(body.view.group);}
    if(nearest===drop)nearest=null;
    onCollect(contents);
    return true;
  }
  function update(visible,active,dt,player,chooseTarget){
    group.visible=visible;
    if(active)time+=dt;
    const now=Date.now()/1000;
    for(const member of flock){
      const {slime,view}=member;
      if(visible&&active){
        const victim=chooseTarget?chooseTarget(slime,player):player;
        updateSlime(slime,combat.hunt,now,time,dt,victim,(amount,type,source)=>damagePlayer(amount,type,source,victim));
      }
      const alive=visible&&slime.hp>0;
      if(alive&&!member.unregister)member.unregister=register(view.group,slime);
      if(!alive&&member.unregister){member.unregister();member.unregister=null;}
      view.group.visible=alive;
      if(alive&&active){view.pose(time);member.bar.update(slime.hp,slime.maxHp);}
    }
    if(!visible||!active)return;
    updateRemains(player,now);
  }
  return {group,update,pickables,loot,get nearest(){return nearest;},dispose(){
    flock.forEach(member=>{member.unregister?.();member.bar.dispose();});
    for(const body of remains.values())body.view.dispose();
    models.dispose();
    group.removeFromParent();
  }};
}
