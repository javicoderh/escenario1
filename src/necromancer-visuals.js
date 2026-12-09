import * as THREE from 'three';
import { NECROMANCER_EFFECTS } from './necromancer-effects.js';

export function createNecromancerVisuals() {
  const group=new THREE.Group();
  const seal=new THREE.RingGeometry(.78,.88,6).rotateX(-Math.PI/2);
  const arc=new THREE.RingGeometry(.96,1,24,1,0,Math.PI*1.45).rotateX(-Math.PI/2);
  const rune=new THREE.OctahedronGeometry(.18);
  const position=new THREE.Vector3();
  const layers=Object.fromEntries(Object.entries(NECROMANCER_EFFECTS).map(([id,{color}])=>[
    id,{count:0,pool:[],material:new THREE.MeshBasicMaterial({
      color,transparent:true,opacity:.82,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    })},
  ]));
  function show(id,at,time,scale,marked,height=0) {
    const layer=layers[id], index=layer.count++;
    let sigil=layer.pool[index];
    if(!sigil) {
      sigil=new THREE.Group();
      const pivot=new THREE.Group();
      pivot.add(new THREE.Mesh(seal,layer.material),new THREE.Mesh(arc,layer.material));
      sigil.add(pivot,new THREE.Mesh(rune,layer.material));
      if(id!=='graveCurse') {
        for(let i=0;i<3;i++) sigil.add(new THREE.Mesh(rune,layer.material));
      }
      layer.pool.push(sigil);
      group.add(sigil);
    }
    const [pivot,marker,...sparks]=sigil.children;
    sigil.visible=true;
    sigil.position.copy(at);
    pivot.position.y=marked ? .10 : id==='soulEdge' ? .49 : .10;
    pivot.scale.setScalar(scale*(1+.08*Math.sin(time*5+index)));
    pivot.rotation.y=(id==='soulEdge'?-1:1)*time*1.6;
    marker.visible=marked;
    marker.position.set(id==='soulEdge' ? .28 : 0,height+.24+.08*Math.sin(time*5),0);
    marker.rotation.y=time*2.3;
    sparks.forEach((spark,i)=>{
      spark.visible=!marked;
      const phase=(time*.65+i/3+index*.13)%1;
      const angle=time*2+i*Math.PI*2/3;
      spark.position.set(.52*Math.cos(angle),.25+1.4*phase,.52*Math.sin(angle));
      spark.scale.setScalar(.44*Math.sin(Math.PI*phase));
      spark.rotation.y=angle;
    });
  }
  return {group,
    update(time,positions,buffs,targets,effects){
      for(const layer of Object.values(layers)) layer.count=0;
      for(const point of positions) for(const {id} of buffs) show(id,point,time,.69,false);
      for(const [model,enemy] of targets) {
        if(!model.visible||!(enemy.hp>0)) continue;
        for(const {id} of effects.targetBadges(enemy)) {
          model.getWorldPosition(position);
          show(id,position,time,Math.max(.7,enemy.radius??.8),true,(enemy.centerY??.9)+1.3);
        }
      }
      for(const {count,pool} of Object.values(layers)) {
        for(let i=count;i<pool.length;i++) pool[i].visible=false;
      }
    },
    dispose(){
      group.removeFromParent();
      seal.dispose();arc.dispose();rune.dispose();
      for(const {material} of Object.values(layers)) material.dispose();
    },
  };
}
