import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {articulacion, volumen} from '../../lib/construccion.mjs';
import {variantesReaccion} from '../../lib/reaccion.mjs';
import {disposeMeshes} from '../../../src/world-guides.js';

const {smoothstep,clamp}=THREE.MathUtils;
const tau=2*Math.PI;
const down=new THREE.Vector3(0,-1,0);

// En la mesa se recorre el retorno amortiguado de un impacto aislado.
// En partida manda el desplazamiento que queda al resolver las colisiones.
function reaccionDeMesa(phase,estado){
  const [x,z]=estado?.empujeLocal??[.8,.6];
  const u=phase*.8*8.2;
  const weight=u*Math.exp(1-u)*(1-smoothstep(phase,.65,1));
  return {x:x*weight,z:z*weight};
}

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
      const suffix=(front?'delantera-':'trasera-')+side,x=side*.28,z=front?-.42:.48;
      const leg=articulacion(grupo,'pata-'+suffix,x,.56,z);
      const apoyo=(front?'delantera-':'trasera-')+(side<0?'izquierda':'derecha');
      const foot=articulacion(grupo,'zarpa-'+apoyo,x,.11,z-.055);
      oval(leg,coal,0,-.14,.02,front?.133:.188,.29,.19);
      oval(foot,fur,0,0,0,.145,.11,.196);
      for(let toe=-1;toe<=1;toe++)oval(foot,fur,toe*.069,-.009,-.119,.055,.084,.070);
      legs.push({leg,foot,x,z,front,sign:front?side:-side});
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
      const mesh=new THREE.Mesh(mergeGeometries(pieces),paint);
      if(pivot.name.startsWith('zarpa-'))mesh.name=pivot.name.replace('zarpa-','almohadilla-');
      pivot.add(mesh);
      for(const piece of pieces)piece.dispose();
    }
  }
  sphere.dispose();tuft.dispose();
  const axis=new THREE.Vector3();
  function posar(action,phase,options={}){
    const cycle=(options.respiro??phase)*tau;
    const beat=(a,b,c)=>action==='disparo'?smoothstep(phase,a,b)*(1-smoothstep(phase,b,c)):0;
    const coil=beat(0,.32,.5),snap=beat(.32,.5,.71),brake=beat(.5,.66,1);
    const planted=action==='disparo'?smoothstep(phase,0,.24)*(1-smoothstep(phase,.73,1)):0;
    const stride=(options.paso??Number(action==='trote'))*(1-planted);
    const step=options.fasePaso??phase;
    const breath=Math.sin(cycle)*(1-planted);
    const reaction=action==='reacción al golpe'?reaccionDeMesa(phase,options.estado):options.reaccion;
    const side=clamp(reaction?.x??0,-1,1),back=clamp(reaction?.z??0,-1,1);
    const load=Math.min(1,Math.hypot(side,back))*(1-snap);
    const turn=(options.giro??0)*(1-planted);
    const sway=.023*stride*Math.sin(tau*step);
    body.position.set(sway+.042*side*(1-snap),
      .018*breath+.025*stride*Math.cos(tau*step*2)-.155*coil-.07*snap+.055*brake-.068*load,
      .105*coil-.14*snap+.06*brake+.035*back*(1-snap));
    body.rotation.set((.095*back-.045*load)*(1-snap),-.065*side*(1-snap),-.17*side*(1-snap)+.09*turn);
    head.rotation.x=-.035*breath-.27*coil+.08*snap+.13*brake-.075*back*(1-snap)
      +(options.elevacion??0)*snap;
    head.position.z=-.61+.06*coil-.10*snap;
    head.rotation.z=.034*Math.sin(cycle-.8)*(1-planted)-.65*body.rotation.z;
    tail.rotation.y=.29*Math.sin(cycle-.5)*(1-planted)+.29*coil-.24*beat(.41,.61,.96)-.48*side-.32*turn;
    tail.rotation.x=-.12+.13*breath+.32*coil-.19*brake+.18*load;
    for(const {leg,foot,x,z,front,sign} of legs){
      const u=(step+(sign>0?0:.5))%1;
      const lift=u<.5?Math.sin(tau*u)**2:0;
      // La almohadilla se mantiene horizontal mientras el hombro y la
      // grupa ceden. En partida los pasos siguen el giro sobre el terreno.
      foot.position.set(x,.11+(front?.108:.091)*lift*stride,
        z-.055+(options.apoyar?0:.16*stride*Math.cos(tau*u)));
      options.apoyar?.(foot,lift*stride);
      leg.position.set(x+body.position.x*.72,.56+body.position.y*(front?.72:.49)+x*body.rotation.z,
        z+body.position.z*(front?.68:.44));
      axis.subVectors(foot.position,leg.position);
      leg.scale.y=axis.length()/.45;
      leg.quaternion.setFromUnitVectors(down,axis.normalize());
    }
  }
  posar('reposo',0);
  const nucleo=body.children.find(child=>child.isMesh && child.material===fur);
  return {grupo,posar,hocico:muzzle,pecho:body,nucleo,combinaciones:{'reacción al golpe':variantesReaccion},
    liberar(){disposeMeshes(grupo);}};
}
