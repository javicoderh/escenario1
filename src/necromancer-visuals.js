import * as THREE from 'three';
import {NECROMANCER_EFFECTS} from './necromancer-effects.js';
import {sello} from '../Fabrica de modelos/lib/ritos.mjs';
import {disposeMeshes} from './world-guides.js';
import {createWake} from './spell-wake.js';

const {smoothstep,clamp}=THREE.MathUtils;
const tau=2*Math.PI;

// Los efectos siguen la articulación del aliado o el volumen del objetivo.
// El estado de juego conserva toda la autoridad sobre duración y potencia.
export function createNecromancerVisuals(){
  const group=new THREE.Group(),at=new THREE.Vector3(),start=new THREE.Vector3(),end=new THREE.Vector3();
  const layers=new Map(),links=[];
  function make(id,marked){
    const root=new THREE.Group();
    root.name=NECROMANCER_EFFECTS[id].name;
    group.add(root);
    const color=NECROMANCER_EFFECTS[id].color;
    const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.64,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
    const motif=sello(root,'Sello de '+root.name);
    motif.grupo.rotation.x=-Math.PI/2;
    const thorns=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),material,8);
    thorns.frustumCulled=false;
    const symbol=new THREE.Mesh(new THREE.OctahedronGeometry(.133),material);
    root.add(thorns,symbol);
    symbol.visible=marked;
    const trail=id==='soulEdge'&&!marked?createWake(group,color,.041):null;
    return {root,motif,thorns,symbol,material,trail,owner:null,born:0};
  }
  const m=new THREE.Object3D();
  function show(id,owner,position,time,radius,marked,height,bone){
    const key=id+(marked?' · objetivo':' · aliado');
    if(!layers.has(key))layers.set(key,{pool:[],count:0});
    const layer=layers.get(key),i=layer.count++;
    const entry=layer.pool[i]??(layer.pool[i]=make(id,marked));
    const {root,motif,thorns,symbol,material,trail}=entry;
    if(owner!==entry.owner){entry.owner=owner;entry.born=time;trail?.reset();}
    const age=time-entry.born,charge=smoothstep(age,0,.29),burst=1-smoothstep(age,.29,.91);
    const ward=id==='boneWard',curse=id==='graveCurse';
    root.visible=true;root.position.copy(position);
    const scale=radius*charge*(1+.22*burst);
    const size=marked?scale:ward?.58*scale:.39*scale;
    material.opacity=charge*(.41+.36*burst+.07*Math.sin(5*time));
    motif.grupo.position.y=marked?.085:ward?.18:.53;
    motif.actualizar(id,time,charge*(.45+.48*burst),marked?size:size*1.48,marked?height:1.07);
    symbol.position.set(curse?0:.21,height+.19+.055*Math.sin(4*time),0);
    symbol.scale.set(.66,1.28,.66).multiplyScalar(charge);
    symbol.rotation.y=time*2;
    for(let j=0;j<8;j++){
      const a=j*tau/8+(curse?-1:1)*time*(ward?.77:1.68);
      const ry=ward?.66+.17*Math.sin(a*2):curse?.29+.34*burst+.1*Math.sin(a*3):.84+.32*Math.sin(a);
      m.position.set(Math.cos(a)*size,ry,Math.sin(a)*size);
      m.rotation.set(0,-a,ward?.22:curse?.46:-.92,'YXZ');
      m.scale.set(ward?.054:.026,ward?.23:.153+.087*burst,.043).multiplyScalar(charge);
      m.updateMatrix();thorns.setMatrixAt(j,m.matrix);
    }
    thorns.instanceMatrix.needsUpdate=true;
    if(trail&&bone)trail.push(bone.getWorldPosition(at),time,1);
  }
  return {group,
    conjure(character,position){
      let link=links.find(l=>!l.active);
      if(!link){
        link={wake:createWake(group,0x6dffd0,.063)};
        links.push(link);
      }
      character.getProjectileOrigin(start);
      link.from=start.clone();link.to=position;link.elapsed=0;link.active=true;link.wake.reset();
    },
    update(time,positions,buffs,targets,effects,company){
      for(const link of links)if(link.active){
        link.begin??=time;
        const u=clamp((time-link.begin)/.73,0,1),f=smoothstep(u,0,.72);
        end.copy(link.to);end.y+=.18;
        at.lerpVectors(link.from,end,f);
        at.y+=Math.sin(Math.PI*f)*1.18;
        link.wake.push(at,time,1-smoothstep(u,.74,1));
        if(u===1){link.active=false;link.begin=null;link.wake.reset();}
      }
      for(const layer of layers.values())layer.count=0;
      for(const position of positions)for(const {id} of buffs)
        show(id,position,position,time,1,false,1.34,company?.anchor(position));
      for(const [model,enemy] of targets){
        if(!model.visible||!(enemy.hp>0))continue;
        for(const {id} of effects.targetBadges(enemy)){
          model.getWorldPosition(start);
          show(id,model,start,time,Math.max(.72,enemy.radius??.8),true,(enemy.centerY??.9)+1.15);
        }
      }
      for(const {count,pool} of layers.values())for(let i=count;i<pool.length;i++){
        pool[i].root.visible=false;pool[i].owner=null;pool[i].trail?.reset();
      }
    },
    dispose(){group.removeFromParent();disposeMeshes(group);},
  };
}
