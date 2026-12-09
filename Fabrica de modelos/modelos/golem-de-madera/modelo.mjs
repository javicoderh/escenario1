import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {articulacion, placa, volumen} from '../../lib/construccion.mjs';
import {disposeMeshes} from '../../../src/world-guides.js';

export function crearModelo({obsidiana=false}={}){
  const grupo=new THREE.Group();
  grupo.name=obsidiana?'Gólem de obsidiana':'Gólem de madera';
  const torso=articulacion(grupo,'torso',0,2.10,0);
  const cabeza=articulacion(torso,'cabeza',0,.86,-.13);
  const hocico=articulacion(torso,'núcleo',0,.32,-.60);
  const bark=(obsidiana?[0x14141a,0x22222b,0x303039]:[0x492d20,0x68432d,0x805536])
    .map(color=>new THREE.MeshStandardMaterial({color,roughness:.95}));
  const sap=new THREE.MeshStandardMaterial({color:obsidiana?0x42424b:0xb97d4a,roughness:.89});
  const moss=new THREE.MeshStandardMaterial({color:obsidiana?0x292732:0x606622,roughness:1});
  const amber=new THREE.MeshStandardMaterial({color:obsidiana?0xd7a8ff:0xffca60,
    emissive:obsidiana?0x9e52ed:0xff8b24,emissiveIntensity:1.7});
  const grain=new THREE.MeshStandardMaterial({color:obsidiana?0x393542:0x875432,roughness:.9});
  function mesh(parent,geometry,material,x=0,y=0,z=0){
    const part=new THREE.Mesh(geometry,material);
    part.position.set(x,y,z);parent.add(part);return part;
  }
  function log(parent,x,y,z,top,bottom,length,tilt=0){
    const geometry=new THREE.CylinderGeometry(top,bottom,length,10).rotateZ(tilt);
    return mesh(parent,geometry,bark[0],x,y,z);
  }
  function armor(parent,x,y,z,width,height,tilt,color){
    const outline=[[-.46,.31],[.03,.52],[.47,.31],[.48,-.06],[.11,-.42],[-.09,-.53],[-.41,-.15]]
      .map(([a,b])=>[a*width,b*height]);
    const part=mesh(parent,placa(outline,{espesor:.085,curvar:(a,b)=>.20*Math.abs(a)+.10*b}),bark[color],x,y,z);
    part.rotation.z=tilt;
    return part;
  }
  mesh(torso,volumen([[-.82,.30,.28],[-.56,.47,.38],[-.22,.75,.45],[.22,.93,.5],[.56,.83,.445],[.72,.50,.31]]),bark[0]);
  const core=mesh(hocico,new THREE.OctahedronGeometry(.20),amber);
  core.scale.set(.62,1.25,.38);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const y=.38-i*.33, x=side*(.43-i*.086);
      armor(torso,x,y,-.43+i*.022,.84-i*.10,.59,side*-.46,2-i);
      const rear=armor(torso,x,y,.43-i*.022,.84-i*.10,.64,side*-.48,1);
      rear.rotation.y=Math.PI;
    }
  }
  log(cabeza,0,.15,0,.31,.23,.51);
  for(const side of [-1,1]){
    armor(cabeza,side*.14,.135,-.244,.34,.53,side*-.29,1);
    const eye=mesh(cabeza,new THREE.OctahedronGeometry(.102),amber,side*.142,.127,-.304);
    eye.scale.set(1,.39,.5);eye.rotation.z=side*.40;
  }
  const arms=[];
  for(const side of [-1,1]){
    const arm=articulacion(torso,'hombro-'+side,side*.86,.47,0);
    const elbow=articulacion(arm,'codo-'+side,side*.21,-.69,-.025);
    log(arm,side*.09,-.34,0,.37,.24,.77,side*.24);
    const cap=log(arm,side*.045,.105,-.025,.43,.37,.36,side*.34);
    const cut=articulacion(arm,'corte-'+side,cap.position.x,cap.position.y,cap.position.z);
    cut.rotation.z=side*.34;
    const disc=mesh(cut,new THREE.CircleGeometry(.414,30),sap,0,.181,0);
    disc.rotation.x=-Math.PI/2;
    for(const r of [.13,.24,.34]){
      const ring=mesh(cut,new THREE.TorusGeometry(r,.009,5,22),grain,0,.184,0);
      ring.rotation.x=-Math.PI/2;
    }
    for(let i=0;i<5;i++){
      const tuft=mesh(arm,new THREE.IcosahedronGeometry(.13,0),moss,-side*(.20-.038*i),.24-i*.034,-.04-.069*i);
      tuft.scale.set(1.1,.56,1.15);
    }
    log(elbow,side*.10,-.34,-.015,.33,.29,.66,side*.13);
    for(let i=0;i<3;i++)armor(elbow,side*(.028+i*.086),-.21-i*.15,-.27,.48,.49,side*.19,i%2+1);
    for(let i=0;i<3;i++){
      const x=side*(.02+i*.16),y=-.79+i*.041;
      log(elbow,x,y,-.10,.088,.076,.26,side*.12);
      const tip=log(elbow,x,y-.13,-.154,.081,.064,.18,side*.12);
      tip.rotation.x=.65;
    }
    log(elbow,-side*.189,-.626,-.108,.107,.083,.25,-side*.57);
    const leg=articulacion(grupo,'pierna-'+side,side*.43,1.53,0);
    log(leg,0,-.31,.039,.35,.25,.62,side*.08);
    log(leg,side*.037,-1.05,.06,.27,.37,.85,-side*.06);
    log(leg,side*.04,-1.37,-.14,.31,.38,.30);
    for(let i=0;i<3;i++)armor(leg,side*.04,-.54-i*.25,-.224,.56,.46,side*.09,i%2+1);
    arms.push({arm,elbow,side});
  }
  const pivots=[];
  grupo.traverse(node=>{if(node.isGroup)pivots.push(node);});
  for(const pivot of pivots){
    const batches=new Map();
    for(const part of pivot.children.filter(node=>node.isMesh && node!==core)){
      part.updateMatrix();
      const geometry=part.geometry.index?part.geometry.toNonIndexed():part.geometry;
      geometry.applyMatrix4(part.matrix);
      if(geometry!==part.geometry)part.geometry.dispose();
      if(!batches.has(part.material))batches.set(part.material,[]);
      batches.get(part.material).push(geometry);
      pivot.remove(part);
    }
    for(const [material,parts] of batches){
      pivot.add(new THREE.Mesh(mergeGeometries(parts),material));
      for(const part of parts)part.dispose();
    }
  }
  function posar(action,phase){
    const breath=Math.sin(phase*2*Math.PI);
    const charge=action==='disparo'?Math.sin(Math.PI*phase):0;
    torso.position.y=2.10+.027*breath-.12*charge;
    torso.rotation.x=.11*charge;
    cabeza.rotation.x=-.17*charge;
    core.scale.set(.62+charge*.17,1.25+charge*.24,.38);
    for(const {arm,elbow,side} of arms){
      arm.rotation.set(-.62*charge+.028*breath,0,side*(.08+.17*charge));
      elbow.rotation.x=-.53*charge;
    }
  }
  posar('reposo',0);
  return {grupo,hocico,posar,liberar(){disposeMeshes(grupo);}};
}
