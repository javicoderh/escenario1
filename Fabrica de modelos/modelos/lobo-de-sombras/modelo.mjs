import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {articulacion, volumen} from '../../lib/construccion.mjs';
import {disposeMeshes} from '../../../src/world-guides.js';

export function crearModelo({juvenil=false}={}) {
  const grupo=new THREE.Group();
  grupo.name=juvenil?'Lobo juvenil feroz':'Cachorro de lobo de sombras';
  const body=articulacion(grupo,'cuerpo',0,0,0);
  const head=articulacion(body,'cabeza',0,1.04,-.61);
  const tail=articulacion(body,'cola',0,.82,.65);
  const material=(color,emissive=0)=>new THREE.MeshStandardMaterial({color,emissive,roughness:.79});
  const coal=material(0x20192e), fur=material(0x322546), lilac=material(0x503872);
  const ink=material(0x100d19), iris=material(0xb37cff,0x642ab8), glint=material(0xf4deff,0x9977cc);
  const sphere=new THREE.SphereGeometry(1,18,12);
  const tuft=volumen([[0,.32,.23],[.26,.48,.30],[.54,.36,.23,.03],[.80,.17,.11,.15],[1,.012,.009,.31]],{segmentos:8});
  function oval(parent,paint,x,y,z,sx,sy,sz){
    const mesh=new THREE.Mesh(sphere,paint);
    mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
  }
  function lock(parent,paint,start,end,width,depth){
    const mesh=new THREE.Mesh(tuft,paint);
    mesh.position.fromArray(start);
    const axis=new THREE.Vector3().fromArray(end).sub(mesh.position);
    mesh.scale.set(width,axis.length(),depth);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
    parent.add(mesh);return mesh;
  }
  oval(body,coal,0,.69,.17,.40,.36,.69);
  oval(body,fur,0,.72,-.40,.43,.43,.37);
  oval(head,fur,0,.04,-.08,.49,.42,.36);
  oval(head,coal,0,-.16,-.36,.30,.18,.25);
  oval(head,ink,0,-.107,-.588,.108,.064,.056);
  const muzzle=articulacion(head,'hocico',0,-.13,-.65);
  const legs=[];
  for(const side of [-1,1]){
    const ear=lock(head,coal,[side*.27,.24,-.05],[side*.41,.75,-.06],.37,.31);
    const inner=lock(head,lilac,[side*.29,.30,-.135],[side*.40,.66,-.14],.22,.10);
    if(side<0){ear.rotateY(Math.PI);inner.rotateY(Math.PI);}
    const eye=articulacion(head,side<0?'ojo-izquierdo':'ojo-derecho',side*.224,.016,-.389);
    eye.rotation.y=-side*.40;eye.rotation.z=side*(juvenil?.32:.16);
    oval(eye,ink,0,0,0,.128,.152,.067);
    oval(eye,iris,0,0,-.050,.090,juvenil?.078:.116,.039);
    oval(eye,ink,.008,0,-.085,.031,.082,.014);
    oval(eye,glint,-.026,.049,-.085,.028,.029,.013);
    for(let i=0;i<5;i++){
      lock(head,i%2?fur:lilac,[side*.27,.25-i*.10,-.08],[side*(.59-i*.019),.25-i*.13,.08],.30,.28);
      lock(body,i%2?coal:fur,[side*(.15+i*.039),.91,-.59+i*.06],
        [side*(.07+i*.072),.31+i*.053,-.65+i*.10],.35,.32);
    }
    for(const front of [true,false]){
      const leg=articulacion(grupo,(front?'pata-delantera-':'pata-trasera-')+side,side*.28,.56,front?-.42:.48);
      oval(leg,coal,0,-.14,.02,front?.133:.188,.29,.19);
      oval(leg,fur,0,-.45,-.055,.145,.11,.196);
      for(let toe=-1;toe<=1;toe++)oval(leg,fur,toe*.069,-.459,-.174,.055,.084,.070);
      legs.push({leg,sign:front?side:-side});
    }
  }
  lock(tail,coal,[0,0,0],[.03,-.13,.86],.52,.61);
  for(let i=0;i<5;i++){
    lock(tail,i%2?fur:lilac,[.045*(i-2),-.08,.10+i*.108],
      [.13*(i-2),.06+i*.025,.72+i*.091],.37,.28);
  }
  if(juvenil){
    const ivory=material(0xe9d7df,0x36243b);
    const mark=(parent,points,width)=>{
      const curve=new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)));
      parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,width,5,false),ivory));
    };
    mark(head,[[0,.32,-.361],[.065,.23,-.401],[0,.138,-.440],[-.065,.23,-.401],[0,.32,-.361]],.012);
    for(const side of [-1,1]){
      mark(head,[[side*.28,.102,-.426],[side*.39,.155,-.349],[side*.49,.231,-.245]],.021);
      mark(body,[[side*.27,.54,-.672],[side*.373,.72,-.619],[side*.402,.87,-.511]],.022);
      mark(tail,[[side*.17,-.09,.43],[side*.236,-.018,.64],[side*.156,.098,.85]],.018);
      oval(head,ivory,side*.22,-.234,-.493,.029,.055,.028);
    }
    body.scale.set(1.12,1,1.11);
    head.scale.set(1.03,1,1.04);
  }
  // Batch the rigid pieces around each pivot while keeping the pose hierarchy.
  const pivots=[];
  grupo.traverse(node=>{if(node.isGroup)pivots.push(node);});
  for(const pivot of pivots){
    const batches=new Map();
    for(const mesh of pivot.children.filter(child=>child.isMesh)){
      mesh.updateMatrix();
      const pieces=batches.get(mesh.material)??[];
      pieces.push(mesh.geometry.clone().applyMatrix4(mesh.matrix));
      if(mesh.geometry!==sphere && mesh.geometry!==tuft)mesh.geometry.dispose();
      batches.set(mesh.material,pieces);
      pivot.remove(mesh);
    }
    for(const [paint,pieces] of batches){
      pivot.add(new THREE.Mesh(mergeGeometries(pieces),paint));
      for(const piece of pieces)piece.dispose();
    }
  }
  sphere.dispose();tuft.dispose();
  function posar(action,phase){
    const cycle=phase*2*Math.PI;
    const charge=action==='disparo'?Math.sin(Math.PI*phase):0;
    const stride=action==='trote'?1:0;
    body.position.y=.018*Math.sin(cycle)+.025*stride*Math.cos(cycle*2)-.07*charge;
    head.rotation.x=-.035*Math.sin(cycle)-.24*charge;
    head.rotation.z=.034*Math.sin(cycle-.8);
    tail.rotation.y=.29*Math.sin(cycle-.5);
    tail.rotation.x=-.12+.13*Math.sin(cycle)+.20*charge;
    for(const {leg,sign} of legs)leg.rotation.x=sign*(.40*stride*Math.sin(cycle)+.12*charge);
  }
  posar('reposo',0);
  return {grupo,posar,hocico:muzzle,liberar(){disposeMeshes(grupo);}};
}
