import * as T from 'three';
import {albaPaint} from './alba-ink.js';

export function seeded(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}
const up=new T.Vector3(0,1,0);
// Formas pequeñas agrupadas en pasadas por material. Dimensiones en metros.
export function craft(parent,name){
  const group=new T.Group(),batches=new Map(),dummy=new T.Object3D();
  group.name=name;parent.add(group);
  function add(kind,color,x,y,z,w,h,d,rot,style='STONE'){
    const key=kind+'-'+style;
    if(!batches.has(key))batches.set(key,{kind,style,parts:[]});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    if(rot?.isQuaternion)dummy.quaternion.copy(rot);
    else dummy.rotation.set(...(rot??[0,0,0]));
    dummy.updateMatrix();
    batches.get(key).parts.push({matrix:dummy.matrix.clone(),color:new T.Color(color)});
  }
  function limb(color,a,b,r,tip=false,style){
    const start=new T.Vector3(...a),dir=new T.Vector3(...b).sub(start);
    const center=start.addScaledVector(dir,.5),length=dir.length();
    add(tip?'tip':'rod',color,center.x,center.y,center.z,2*r,length,2*r,
      new T.Quaternion().setFromUnitVectors(up,dir.normalize()),style);
  }
  return {group,limb,
    box:(...args)=>add('box',...args),rock:(...args)=>add('rock',...args),
    oval:(...args)=>add('oval',...args),cone:(...args)=>add('tip',...args),
    finish(){
      for(const {kind,style,parts} of batches.values()){
        const geo=kind==='box'?new T.BoxGeometry():kind==='rock'?new T.IcosahedronGeometry(.5,0):
          kind==='oval'?new T.SphereGeometry(.5,10,7):new T.CylinderGeometry(kind==='tip'?.045:.5,.5,1,9);
        const mat=style==='LIGHT'?new T.MeshBasicMaterial({color:new T.Color(1.95,1.46,1.25)}):albaPaint(style);
        const mesh=new T.InstancedMesh(geo,mat,parts.length);
        for(let i=0;i<parts.length;i++){
          mesh.setMatrixAt(i,parts[i].matrix);mesh.setColorAt(i,parts[i].color);
        }
        mesh.name=name+' · '+style;
        group.add(mesh);
      }
      batches.clear();return group;
    },
  };
}
