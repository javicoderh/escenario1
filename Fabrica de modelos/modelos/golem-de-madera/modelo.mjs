import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {articulacion, placa, volumen} from '../../lib/construccion.mjs';
import {reaccionCriatura,variantesCriatura} from '../../lib/reaccion.mjs';
import {disposeMeshes} from '../../../src/world-guides.js';

const {smoothstep,clamp}=THREE.MathUtils;
const down=new THREE.Vector3(0,-1,0);
const madera=[0x492d20,0x68432d,0x805536,0xb97d4a,0x606622,0x875432,0xffca60,0xff8b24];
const piedra=[0x14141a,0x22222b,0x303039,0x42424b,0x292732,0x393542,0xd7a8ff,0x9e52ed];

export function crearModelo({obsidiana=false}={}){
  const grupo=new THREE.Group();
  grupo.name=obsidiana?'Gólem de obsidiana':'Gólem de madera';
  const torso=articulacion(grupo,'torso',0,2.10,0);
  const cabeza=articulacion(torso,'cabeza',0,.86,-.13);
  const hocico=articulacion(torso,'núcleo',0,.32,-.60);
  const materiales=[.95,.95,.95,.89,1,.9,1].map(roughness=>new THREE.MeshStandardMaterial({roughness}));
  const bark=materiales.slice(0,3),[sap,moss,grain,amber]=materiales.slice(3);
  let oscuro;
  function acabado(variante){
    if(variante===oscuro)return;
    oscuro=variante;
    const tonos=oscuro?piedra:madera;
    materiales.forEach((m,i)=>m.color.setHex(tonos[i]));
    amber.emissive.setHex(tonos[7]);
    for(const m of bark)m.roughness=oscuro?.38:.95;
  }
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
  const arms=[],legs=[];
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
    const foot=articulacion(grupo,side<0?'Pie izquierdo':'Pie derecho',side*.47,.15,-.14);
    log(leg,0,-.31,.039,.35,.25,.62,side*.08);
    log(leg,side*.037,-1.05,.06,.27,.37,.85,-side*.06);
    log(foot,0,0,0,.31,.38,.30);
    for(let i=0;i<3;i++)armor(leg,side*.04,-.54-i*.25,-.224,.56,.46,side*.09,i%2+1);
    arms.push({arm,elbow,side});
    legs.push({leg,foot,side});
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
  for(const {foot,side} of legs)foot.children[0].name=side<0?'Base izquierda':'Base derecha';
  const axis=new THREE.Vector3();
  const nucleo=torso.children.find(n=>n.isMesh&&n.material===bark[0]);
  function posar(action,phase,options={}){
    acabado(options.estado?.variante??obsidiana);
    const shot=action==='disparo';
    const beat=(a,b,c)=>shot?smoothstep(phase,a,b)*(1-smoothstep(phase,b,c)):0;
    const planted=shot?smoothstep(phase,0,.26)*(1-smoothstep(phase,.81,1)):0;
    const breath=Math.sin((options.respiro??(action==='reposo'?phase:0))*2*Math.PI)*(1-planted);
    const bend=beat(0,.32,.5),fire=beat(.32,.5,.74);
    const second=oscuro?beat(.72,.81,1):0;
    const absorb=oscuro?beat(.5,.61,.77)+.42*second:beat(.5,.67,1);
    const lag=oscuro?beat(.38,.54,.78):beat(.36,.59,.94);
    const push=reaccionCriatura(action,phase,options,oscuro?7.6:6.8);
    const x=clamp(push?.x??0,-1.4,1.4)*(1-fire);
    const z=clamp(push?.z??0,-1.4,1.4)*(1-fire);
    const load=Math.min(1.4,Math.hypot(x,z))*(oscuro?.74:1);
    const turn=(options.giro??0)*(1-planted);
    torso.position.set(.075*x,.027*breath+2.1-(oscuro?.16:.20)*bend-.06*fire-.12*absorb-.105*load,
      .09*bend-.175*fire+.085*absorb+.05*z);
    torso.rotation.set(.18*bend-.16*fire+.15*absorb+.10*z-.07*load,
      -.096*x+.14*turn,-(oscuro?.11:.15)*x);
    cabeza.rotation.set(-.21*bend+.11*fire-.21*absorb-.07*z,-.095*turn,-.52*torso.rotation.z);
    core.scale.set(.62+.19*bend+.10*fire,1.25+.25*bend,.38+.14*fire);
    amber.emissiveIntensity=1.7+1.4*bend+3.2*fire+.6*second;
    for(const {arm,elbow,side} of arms){
      const brace=Math.max(0,side*x),free=Math.max(0,-side*x);
      arm.rotation.set(.48*bend-.46*fire+.028*breath+.16*free-.1*z,
        side*.12*bend-.12*turn,side*(.08+.18*bend+(oscuro?.37:.52)*fire+.16*free+.09*second));
      elbow.rotation.x=.7*beat(.07,.35,.52)-.43*lag+.18*absorb+.21*brace+.08*load;
    }
    for(const {leg,foot,side} of legs){
      const step=Math.max(0,side*turn);
      const height=options.suelo?.(side*.47,-.14)??0;
      foot.position.y=.15+height+.075*step;
      foot.rotation.y=-.24*turn;
      // La planta queda libre de la inclinación del torso. El extremo de
      // cada pierna llega a su propio apoyo aun cuando el otro esté más alto.
      leg.position.set(side*.43+.45*torso.position.x,
        1.53+.66*(torso.position.y-2.1)+side*.28*torso.rotation.z,.4*torso.position.z);
      axis.set(side*.43,foot.position.y,0).sub(leg.position);
      leg.scale.y=axis.length()/1.38;
      leg.quaternion.setFromUnitVectors(down,axis.normalize());
    }
  }
  posar('reposo',0);
  return {grupo,hocico,posar,pecho:torso,nucleo,
    combinaciones:variantesCriatura('Obsidiana',1.2,['disparo']),
    liberar(){disposeMeshes(grupo);}};
}
