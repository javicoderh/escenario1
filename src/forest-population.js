import {forestPoint} from './forest.js';
import {FOREST_ENEMIES} from './hunt-catalog.js';
import {deathOf,readRespawns} from './hunt-time.js';
import {revive} from './respawn.js';

// Centros locales de los encuentros y sus elementos de cobertura.
const centers={
  M1:[-109,66],M2:[-82,31],M3:[-97,-24],M4:[57,-17],
  M5:[92,46],M6:[50,-84],M7:[-36,-87],M8:[-24,-36],
  J1:[-77,-34],J2:[27,-75],J3:[0,-14],
};
const guardians=['J1','J2'];
export const CALDERA_PATROL=10;

// La población, los claros y la cobertura usan el mismo origen.
export function forestCenter(species){
  return forestPoint(...centers[species]);
}
export function forestHome(species,index=0){
  const {count}=FOREST_ENEMIES[species];
  const angle=index*Math.PI*2/count,r=count>1?8:0;
  const center=forestCenter(species);
  return {x:center.x+r*Math.cos(angle),z:center.z+r*Math.sin(angle)};
}

export function readForestHunt(saved,now){
  const respawns={};
  for(const [key,entry] of Object.entries(FOREST_ENEMIES)){
    if(key!=='J3')respawns[key]=readRespawns(saved?.respawns?.[key],now,entry.count);
  }
  return {respawns,released:guardians.filter(id=>Array.isArray(saved?.released)&&saved.released.includes(id))};
}

export function createForestPopulation(combat,speciesInScene=null){
  const {respawns,released}=combat.forestHunt;
  const members=[];
  for(const [species,{count,hp,name}] of Object.entries(FOREST_ENEMIES)){
    if(speciesInScene&&!speciesInScene.has(species))continue;
    for(let index=0;index<count;index++){
      const home=forestHome(species,index);
      // La casilla J3 conserva su identidad aunque el combate use el alias histórico echo.
      members.push({slot:species,species,index,home,name,hp:0,maxHp:hp,radius:count>1?.9:2});
    }
  }
  function deadline({slot,index}){
    return slot==='J3'?combat.baphometRespawnAt:respawns[slot][index];
  }
  function setDeadline({slot,index},end){
    if(slot==='J3')combat.baphometRespawnAt=end;
    else respawns[slot][index]=end;
  }
  function resolve(member,now){
    // El registro de restos del nigromante puede haber creado ya la muerte
    // de este mismo impacto. Reutilizar su id y guardar el plazo una sola vez.
    if(!members.includes(member)||deadline(member))return null;
    const death=deathOf(member,now);
    member.hp=0;
    setDeadline(member,death.respawnAt);
    if(guardians.includes(member.species)&&!released.includes(member.species))released.push(member.species);
    return death;
  }
  function update(now,actors=[]){
    const occupied=[...members,...actors];
    for(const member of members){
      const limit=member.slot==='J3'?CALDERA_PATROL:Infinity;
      if(member.hp>0||deadline(member)>now||!revive(member,member.home,occupied,limit))continue;
      setDeadline(member,0);
      member.echo=released.includes(member.slot);
      member.name=(member.echo?'Eco de ':'')+FOREST_ENEMIES[member.slot].name;
    }
  }
  return {members,resolve,update};
}
