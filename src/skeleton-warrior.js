import * as THREE from 'three';
import {crearModelo} from '../Fabrica de modelos/modelos/guerrero-esqueletico/modelo.mjs';
import {animador} from '../Fabrica de modelos/modelos/guerrero-esqueletico/cuerpo.mjs';
import {sello} from '../Fabrica de modelos/lib/ritos.mjs';
import {disposeMeshes} from './world-guides.js';

// Una geometría y dos materiales para la compañía. Cada guerrero conserva
// sus huesos, su momento de aparición y su fase de ataque.
export function createWarriorModels(){
  const master=crearModelo();
  const skin=master.mesh,outline=master.grupo.children.find(o=>o.userData.noContact&&o.isSkinnedMesh);
  const units=new Set();
  master.listo.then(()=>{
    for(const {body,ink} of units)body.geometry=ink.geometry=skin.geometry;
  }).catch(error=>console.warn('Se conserva la geometría de origen del guerrero.',error));

  function spawn(){
    const mesh=new THREE.Group();
    mesh.name='Guerrero esquelético';
    const body=skin.clone(),ink=outline.clone(false);
    const rig=Object.create(null);
    body.traverse(o=>{if(o.isBone)rig[o.name]=o;});
    const bones=skin.skeleton.bones.map(o=>rig[o.name]);
    const skeleton=new THREE.Skeleton(bones,skin.skeleton.boneInverses.map(m=>m.clone()));
    body.bind(skeleton,skin.bindMatrix);
    ink.bind(skeleton,skin.bindMatrix);
    mesh.add(body,ink);
    const unit={body,ink};units.add(unit);
    const animate=animador(rig),contact=new THREE.Vector3();
    const gate=sello(mesh,'Umbral de la cripta');
    gate.grupo.rotation.x=-Math.PI/2;gate.grupo.position.y=.032;
    let openedAt=null;
    function pose(time,stride,swing,rising,guard=0,style=0,leaping=false,reaction=null){
      if(rising>0 && (openedAt===null||time-openedAt>1.2))openedAt=time;
      const f=openedAt===null?1:THREE.MathUtils.clamp((time-openedAt)/1.2,0,1);
      const strength=THREE.MathUtils.smoothstep(f,0,.1)*(1-THREE.MathUtils.smoothstep(f,.28,1));
      gate.actualizar('alzar',time,strength,.48+.34*strength,1.52);
      animate(time,stride*(1-rising),swing,rising,guard,style,undefined,leaping,reaction);
    }
    return {mesh,pose,anchor:rig.Acento,impactPoint:()=>rig.Acento.getWorldPosition(contact),
      edge(segment){
        rig.Espada.localToWorld(segment.start.set(0,-.11,0));
        rig.Acento.getWorldPosition(segment.end);
      },
      dispose(){
        mesh.removeFromParent();units.delete(unit);skeleton.dispose();disposeMeshes(gate.grupo);
      }};
  }
  return {spawn,dispose(){master.liberar();}};
}
