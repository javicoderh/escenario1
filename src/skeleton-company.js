import * as THREE from 'three';
import { groundHeight } from './island.js';
import { sakuraBlocks } from './sakura-lobo.js';
import { bellFrameBlocks } from './bell-frame.js';
import { createWarriorModels } from './skeleton-warrior.js';
import { createHealthBar } from './combat-visuals.js';
import { skeletonStats } from './necromancy.js';
import {hasTorso,isTargetVisible,torsoSurface,planLeap,leapWeight,chestContact} from './torso-contact.js';
import {createKnockback} from './impact-motion.js';
import {golpes} from '../Fabrica de modelos/modelos/guerrero-esqueletico/cuerpo.mjs';

const accents=[
  {power:.57,lift:.02,turn:-.34},
  {power:.84,lift:0,turn:0},
  {power:.69,lift:.29,turn:.13},
];

export function createSkeletonCompany(state, renderer, strike) {
  const group=new THREE.Group(), units=new Map(), byPosition=new WeakMap(), markers=new Map();
  const circle=new THREE.RingGeometry(.40,.48,24);
  circle.rotateX(-Math.PI/2);
  const light=new THREE.MeshBasicMaterial({color:0x94e3bc,transparent:true,opacity:.68,depthWrite:false});
  const destination=new THREE.Vector3(), enemyPosition=new THREE.Vector3();
  const blade=new THREE.Line3(),skin=new THREE.Vector3();
  let models, clock=0;

  const spacing=1.15;
  function place(unit,location) {
    for(let i=0;;i++) {
      const angle=i*2.399963, radius=spacing*Math.sqrt(i);
      const x=location.x+Math.cos(angle)*radius,z=location.z+Math.sin(angle)*radius;
      const height=groundHeight(x,z);
      if(height!==null&&!bellFrameBlocks({x,y:height,z},.42,1.9)){unit.position.set(x,height,z);return;}
    }
  }
  function deploy(record, location) {
    models ??= createWarriorModels(renderer);
    const view=models.spawn(), bar=createHealthBar(true);
    bar.sprite.position.y=1.87;
    view.mesh.add(bar.sprite);
    group.add(view.mesh);
    const unit={record,view,bar,position:view.mesh.position,recoil:createKnockback(45,'skeleton'),cycle:0,swung:false,
      target:null,leap:null,offset:new THREE.Vector3(),rise:1,movePhase:units.size*.71,guard:0,style:0,
      nextStyle:units.size%golpes.length,delay:0};
    place(unit,location);
    units.set(record,unit); byPosition.set(unit.position,unit);
    return unit;
  }
  function remove(unit) {
    unit.bar.dispose();unit.view.dispose();units.delete(unit.record);
    // Keep the weak identity of a dead unit until any incoming projectiles expire.
  }

  function chooseEnemy(unit,targets,selected,leader) {
    let closest=null, best=14**2;
    for(const [object,enemy] of targets) {
      if(enemy.hp<=0 || !isTargetVisible(object) || ((enemy.training || enemy.passive) && object!==selected)) continue;
      object.getWorldPosition(enemyPosition);
      if(Math.hypot(enemyPosition.x-leader.x,enemyPosition.z-leader.z)>24) continue;
      const distance=enemyPosition.distanceToSquared(unit.position);
      if(object===selected && distance<=24**2) return object;
      if(distance<best){closest=object;best=distance;}
    }
    return closest;
  }
  function follow(unit,goal,dt,stopAt) {
    const dx=goal.x-unit.position.x,dz=goal.z-unit.position.z, distance=Math.hypot(dx,dz);
    // Los pies, el escudo y el filo avanzan por −Z en el rig.
    if(distance>.03) unit.view.mesh.rotation.y=Math.atan2(-dx,-dz);
    if(distance<=stopAt) return false;
    const fraction=Math.min((distance-stopAt)/distance,5.6*dt/distance);
    for(const angle of [0,.65,-.65,1.25,-1.25]) {
      const cos=Math.cos(angle),sin=Math.sin(angle);
      const x=unit.position.x+(dx*cos-dz*sin)*fraction;
      const z=unit.position.z+(dz*cos+dx*sin)*fraction;
      const height=groundHeight(x,z);
      if(height===null || sakuraBlocks(x,height,z) || bellFrameBlocks({x,y:height,z},.42,1.9)) continue;
      unit.position.set(x,height,z);
      return true;
    }
    return false;
  }
  function bladeContact(unit,target,enemy){
    const {view}=unit;
    if(unit.leap)return chestContact(target,view.impactPoint());
    // Desde la guarda hasta el extremo del filo. Limitar el contacto al
    // volumen del cuerpo en esta pose, incluso cuando el rival se eleva.
    view.edge(blade);
    target.getWorldPosition(enemyPosition);
    const y=enemyPosition.y, height=enemy.centerY??.8;
    const radius=enemy.radius??.55;
    enemyPosition.y+=height;
    blade.closestPointToPoint(enemyPosition,true,skin);
    if(skin.y<y-.06||skin.y>y+height*1.85+.06)return null;
    const distance=Math.hypot(skin.x-enemyPosition.x,skin.z-enemyPosition.z);
    return distance<=radius+.1?skin.clone():null;
  }
  function updateUnit(unit,index,leader,rank,targets,selected,dt,attributes) {
    const {record,view,bar}=unit;
    const stats=skeletonStats(record,rank,attributes);
    // Deshacer solo el vuelo del cuadro anterior. La posición que consultan
    // los enemigos durante el salto sigue siendo la raíz real del guerrero.
    unit.position.sub(unit.offset);
    unit.offset.set(0,0,0);
    // El impulso del propio corte puede sacar al rival de alcance. Conservar
    // la recuperación y el aterrizaje antes de perseguir o cambiar de blanco.
    const committed=unit.swung || !!unit.leap;
    const target=committed?unit.target:chooseEnemy(unit,targets,selected,leader);
    const high=!committed && hasTorso(target);
    const chest=high?torsoSurface(target,unit.position,1.18,true):null;
    const range=chest?chest.depth+1.22:(targets.get(target)?.radius ?? 0)+.72;
    if(committed)destination.copy(unit.position);
    else if(chest)destination.copy(chest.anchor).setY(unit.position.y);
    else if(target)target.getWorldPosition(destination);
    else {
      const angle=index*2.4+.7, radius=1.6+.46*Math.sqrt(index);
      destination.set(leader.x+Math.cos(angle)*radius,0,leader.z+Math.sin(angle)*radius);
      if(groundHeight(destination.x,destination.z)===null) destination.copy(leader);
    }
    unit.recoil.stepCompanion(unit.position,dt,.42,1.9,[],groundHeight);
    const moved=!committed && unit.rise===0&&follow(unit,destination,dt*(unit.recoil.active ? .2 : 1),target?range:.25);
    const reaction=unit.recoil.reaction(view.mesh.rotation.y);
    const close=unit.position.distanceTo(destination)<=range+.3;
    const inRange=committed || (target && close && (high?!!chest:!moved));
    const walking=moved && !inRange;
    if(target!==unit.target || !inRange) {
      unit.cycle=0;unit.swung=false;
      unit.delay=(index%5)*.047;
    }
    unit.target=target;
    unit.guard=THREE.MathUtils.damp(unit.guard,target?1:0,12,dt);
    unit.rise=Math.max(0,unit.rise-dt*2.5);
    if(inRange && unit.rise===0 && unit.delay>0){
      unit.delay=Math.max(0,unit.delay-dt);
    }else if(inRange && unit.rise===0) {
      if(!unit.swung) unit.style=unit.nextStyle;
      if(chest){
        view.pose(clock+unit.movePhase,0,.56,0,unit.guard,unit.style,false,reaction);
        unit.leap=planLeap(chest,view.impactPoint());
      }
      unit.cycle+=dt/stats.interval;
      if(!unit.swung && unit.cycle>=.56) {
        unit.swung=true;
        view.pose(clock+unit.movePhase,0,.56,0,unit.guard,unit.style,!!unit.leap,reaction);
        if(unit.leap)unit.position.add(unit.leap);
        const enemy=targets.get(target);
        const point=enemy?.hp>0 && isTargetVisible(target) && bladeContact(unit,target,enemy);
        if(point){
          const {power,lift,turn}=accents[unit.style];
          const direction=point.clone().sub(unit.position).setY(0).normalize()
            .applyAxisAngle(THREE.Object3D.DEFAULT_UP,turn);
          strike(target,stats.damage,'physical',null,point,unit.position,
            {gesture:golpes[unit.style],direction,power,lift});
        }
        if(unit.leap)unit.position.sub(unit.leap);
        unit.nextStyle=(unit.style+1)%golpes.length;
      }
      if(unit.cycle>=1){unit.cycle%=1;unit.swung=false;unit.leap=null;}
      else if(unit.leap){
        unit.offset.copy(unit.leap).multiplyScalar(leapWeight(unit.cycle,.56));
        unit.position.add(unit.offset);
      }
    }
    view.pose(clock+unit.movePhase,walking?1:0,unit.cycle,unit.rise,unit.guard,unit.style,!!unit.leap,reaction);
    bar.update(record.hp,stats.maxHp);
  }
  return {
    group,
    get hoverTargets() {
      return group.visible ? Array.from(units.values(), ({view,record}) => [
        view.mesh, {hp:record.hp, maxHp:skeletonStats(record,1).maxHp}
      ]) : [];
    },
    // Only deployed, living units can intercept attacks or be chosen as victims.
    get positions(){return group.visible ? Array.from(units.values(),u=>u.position) : [];},
    anchor(position){return byPosition.get(position)?.view.anchor;},
    chooseVictim(enemy,other) {
      if(!group.visible) return other;
      const distance=p=>(p.x-enemy.x)**2+(p.y-enemy.y)**2+(p.z-enemy.z)**2;
      let best=other?distance(other):Infinity, victim=other;
      for(const unit of units.values()) {
        const d=distance(unit.position);
        if(d<=best){best=d;victim=unit.position;}
      }
      return victim;
    },
    knows(position){return byPosition.has(position);},
    receive(position,amount,notify,source,impact) {
      const unit=byPosition.get(position);
      if(!group.visible || !unit || !units.has(unit.record) || !(amount>0)) return 0;
      const dealt=Math.min(amount,unit.record.hp);
      unit.record.hp-=dealt;
      if(dealt && source && unit.record.hp>0)unit.recoil.hit(position,source,impact);
      notify(unit.view.mesh,dealt);
      if(unit.record.hp===0) {
        state.warriors.splice(state.warriors.indexOf(unit.record),1);
        remove(unit);
      }
      return dealt;
    },
    raised(body) {
      for(const unit of units.values()) if(!state.warriors.includes(unit.record)) remove(unit);
      return deploy(state.warriors.at(-1),body).position;
    },
    update(leader,rank,targets,selected,dt,now,attributes) {
      const wasVisible=group.visible;
      group.visible=!!leader && groundHeight(leader.x,leader.z)!==null;
      if(!group.visible) return;
      clock+=dt;
      for(let i=state.remains.length-1;i>=0;i--) {
        if(state.remains[i].expires<=now) state.remains.splice(i,1);
      }
      for(const [body,mesh] of markers) if(!state.remains.includes(body)){mesh.removeFromParent();markers.delete(body);}
      for(const body of state.remains) if(!markers.has(body)){
        const mark=new THREE.Mesh(circle,light);
        mark.position.set(body.x,groundHeight(body.x,body.z)+.06,body.z);
        group.add(mark);markers.set(body,mark);
      }
      state.warriors.forEach((record,index)=>{
        const unit=units.get(record) ?? deploy(record,leader);
        if(!wasVisible) {
          unit.leap=null;unit.offset.set(0,0,0);
          place(unit,leader);
          unit.recoil.reset();
          unit.cycle=0;unit.rise=1;unit.swung=false;
        }
        if(dt>0) updateUnit(unit,index,leader,rank,targets,selected,dt,attributes);
      });
    },
    dispose(){for(const unit of units.values())remove(unit);group.removeFromParent();circle.dispose();light.dispose();models?.dispose();},
  };
}
