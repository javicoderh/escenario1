import * as THREE from 'three';
import {articulacion as pivot} from '../../lib/construccion.mjs';
import {crearModelo as crearEspiritu} from '../guardian-espectral/modelo.mjs';
import {auraJade} from '../guardian-espectral/materiales.mjs';
import {entradaAro} from './baston-runico.mjs';
import {oro, jade, tinta, marfil, v} from './piezas.mjs';

const {smoothstep}=THREE.MathUtils;
const tau=2*Math.PI;
const hielo=0xbaffed;
const entrada=.7;

function crearAura(rig) {
  // Perfil desde los pies hasta la coleta, en el espacio de la cadera.
  const perfil=[[.14,-1],[.37,-.87],[.45,-.62],[.52,-.35],[.55,-.08],
    [.56,.17],[.59,.38],[.62,.54],[.57,.72],[.47,.88],[.40,1.06],[.34,1.23],[.18,1.42]];
  const aura=new THREE.Mesh(new THREE.LatheGeometry(perfil.map(([r,y])=>new THREE.Vector2(r,y)),48),auraJade());
  aura.name='Aura de jade';
  rig.Hips.add(aura);
  const {tiempo,expansion,pecho}=aura.material.uniforms;
  return (time,fusion)=>{
    expansion.value=smoothstep(fusion,entrada,1);
    aura.visible=expansion.value>0;
    if(!aura.visible) return;
    tiempo.value=time;
    rig.Hips.worldToLocal(rig.Chest.getWorldPosition(pecho.value));
  };
}

function crearAuraArma(foco) {
  // El origen es el aro. La misma llama de jade se ensancha alrededor de la corona.
  const perfil=[[.01,-2.09],[.056,-2.02],[.046,-1.94],[.048,-1.54],[.044,-1.17],
    [.046,-.84],[.05,-.53],[.05,-.23],[.066,-.16],[.15,-.09],[.175,.02],[.18,.11],[.107,.185],[.04,.24]];
  const aura=new THREE.Mesh(new THREE.LatheGeometry(perfil.map(([r,y])=>new THREE.Vector2(r,y)),24),auraJade(true));
  aura.name='Aura del bastón';
  foco.add(aura);
  const {tiempo,expansion}=aura.material.uniforms;
  return (time,progreso)=>{
    tiempo.value=time;
    expansion.value=smoothstep(progreso,entradaAro,1);
    aura.visible=expansion.value>0;
  };
}

export function crearAlas(rig,{hoja,hilo,ovalo}) {
  const wingEdges=[];
  for(const [side,s] of [['L',-1],['R',1]]) {
    const base=rig['WingArm'+side]=pivot(rig.Chest,'WingArm'+side,.135*s,.008,.118);
    const codo=rig['WingWrist'+side]=pivot(base,'WingWrist'+side,s*.25,.17,.056);
    const punta=rig['WingFingers'+side]=pivot(codo,'WingFingers'+side,s*.26,.084,.024);
    const borde=puntos=>puntos.map(([x,y])=>[s*x,y]);
    for(const [nodo,y,z] of [[base,.17,.056],[codo,.084,.024]]){
      hilo(nodo,tinta,.039,[[0,0,0],[s*.127,y*.65,z*.65],[s*.26,y,z]]);
      hilo(nodo,oro,.011,[[0,.03,.01],[s*.127,y*.65+.031,z*.65+.012],[s*.26,y+.027,z+.01]]);
      ovalo(nodo,oro,0,0,0,.059,.063,.052);
      ovalo(nodo,jade,0,0,.044,.037,.041,.021,true);
    }
    for(let i=0;i<10;i++){
      const nodo=i<5?punta:i<8?codo:base;
      const a=.58-i*.236, l=.68-i*.025, w=.077-i*.002;
      const x=i<5 ? .03 : i<8 ? .18 : .15, y=i<5 ? .01 : i<8 ? .056 : .093;
      const z=.026*(i%5)-.042;
      const trazo=(u,b)=>[x+u*l*Math.cos(a)-b*w*Math.sin(a),y+u*l*Math.sin(a)+b*w*Math.cos(a)-.09*Math.sin(Math.PI*u)];
      const curva=x=>.08*x*x;
      const pluma=(color,ancho,inicio,fin,prof,emitir=false)=>hoja(nodo,color,borde([
        trazo(inicio,0),trazo(.28,-ancho),trazo(.66,-ancho*.77),trazo(fin,0),
        trazo(.59,ancho*.63),trazo(.24,ancho*.8),
      ]),prof,.014,emitir,curva);
      pluma(tinta,1.18,0,1,z);
      for(const lado of [-1,1]){
        pluma(i%3===0?0x7dddc6:i%2?0x177e7d:0x2ab6a1,.94,.025,.98,z+.008*lado);
        pluma(i%3===0?marfil:0x54f3ce,.23,.07,.9,z+.016*lado,true);
      }
    }
    hoja(punta,oro,borde([[-.09,.02],[.06,.10],[.26,.14],[.11,.074],[.04,-.08]]),.078,.024);
    ovalo(punta,0x084a4a,0,0,.092,.063,.073,.026);
    ovalo(punta,hielo,0,0,.114,.03,.043,.013,true);
    wingEdges.push({joint:punta,outer:v(s*.60,.38,-.01),inner:v(s*.49,.25,0)});
  }
  return wingEdges;
}

export function crearGuardian(grupo,rig,foco,t) {
  const aura=crearAura(rig);
  const auraArma=crearAuraArma(foco);
  const rotacionAro=new THREE.Quaternion(), inversa=new THREE.Quaternion();
  const alma=pivot(grupo,'Guardián',0,0,0);
  const espiritu=crearEspiritu();
  espiritu.grupo.scale.setScalar(.65);
  espiritu.grupo.position.y=-.09;
  alma.add(espiritu.grupo);
  const anillo=pivot(foco,'Sello de posesión',0,0,0);
  const runas=pivot(grupo,'Sellos de tránsito',0,0,0);
  const destino=v(0,0,0), origen=v(0,0,0);
  const chispas=[];
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const nodo=pivot(grupo,'Ascua '+i,0,0,0);
    t.pieza(nodo,new THREE.OctahedronGeometry(.022).scale(1,1.8,1),i%3?hielo:oro,true);
    chispas.push(nodo);
    t.pieza(anillo,new THREE.OctahedronGeometry(.015).scale(1,2,.8).translate(0,.142,0).rotateZ(a),i%2?hielo:oro,true);
  }
  t.pieza(anillo,new THREE.TorusGeometry(.102,.005,5,32),hielo,true);
  for(let i=0;i<2;i++) t.pieza(runas,new THREE.TorusGeometry(.24+i*.073,.005,5,40),i?oro:hielo,true);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(.13,16,10),
    new THREE.MeshBasicMaterial({color:0x49ffde,transparent:true,opacity:.24,depthWrite:false,blending:THREE.AdditiveBlending}));
  anillo.add(halo);
  return function actualizar(time,progress,fusion,weapon) {
    const haciaPecho=fusion>0;
    const haciaAro=weapon==='staff' && progress>0;
    const a=time*1.56+.25;
    const b=haciaPecho?smoothstep(fusion,.04,entrada):smoothstep(progress,.04,haciaAro ? entradaAro : .91);
    const vuelo=Math.sin(Math.PI*b);
    const y=rig.Hips.position.y+.76+.11*Math.sin(2*a);
    origen.set(.94*Math.cos(a),y-.49*Math.max(0,-Math.sin(a))**5,.73*Math.sin(a));
    grupo.worldToLocal((haciaPecho?rig.Chest:foco).getWorldPosition(destino));
    alma.position.lerpVectors(origen,destino,b);
    if(haciaPecho) {
      // Recoge la órbita en espiral y conserva el volumen hasta alcanzar el torso.
      alma.position.y+=vuelo*.24;
      alma.position.x-=vuelo*.22*Math.sin(a);
      alma.position.z+=vuelo*.22*Math.cos(a);
    } else {
      alma.position.y+=vuelo*(.59+.12*Math.cos(2*tau*b));
      alma.position.x+=vuelo*.23*Math.sin(2*tau*b);
      alma.position.z-=vuelo*.46;
    }
    // Mira en el sentido de la órbita. La coleta queda detrás al avanzar.
    alma.rotation.set(-.09+.06*Math.sin(a),Math.PI-a-(haciaAro?0:tau*b),.08*Math.sin(a)+.39*vuelo);
    if(haciaAro) {
      // El guardián sigue siendo el mismo objeto. Su frente queda en el plano del aro.
      const ajuste=smoothstep(progress,.3,entradaAro);
      grupo.getWorldQuaternion(inversa).invert();
      foco.getWorldQuaternion(rotacionAro).premultiply(inversa);
      alma.quaternion.slerp(rotacionAro,ajuste);
      alma.scale.setScalar(1-.5*ajuste);
      espiritu.grupo.position.y=-.09+.035*ajuste;
    } else {
      espiritu.grupo.position.y=-.09;
      alma.scale.setScalar(Math.max(.0001,1-smoothstep(b,haciaPecho ? .69 : .23,1)));
    }
    alma.visible=haciaAro || b<1;
    if(alma.visible) espiritu.animar(time);
    aura(time,fusion);
    auraArma(time,haciaAro?progress:0);
    anillo.visible=!haciaAro && progress>.62;
    anillo.rotation.z=time*1.53;
    anillo.scale.setScalar(Math.max(.001,smoothstep(progress,.62,.94))*(1+.06*Math.sin(6*time)+.88*vuelo));
    runas.visible=!haciaPecho && vuelo>.02;
    runas.position.copy(alma.position);
    runas.rotation.set(b*Math.PI,1.7*b,time);
    runas.scale.setScalar(Math.max(.001,vuelo));
    for(const [i,n] of chispas.entries()){
      n.visible=haciaAro ? progress<entradaAro : alma.visible || !haciaPecho;
      if(!n.visible) continue;
      const u=(i+1)/12, angle=a-u*.69;
      n.position.set(.94*Math.cos(angle),y-.16-.43*u+.05*Math.sin(6*time+i),.73*Math.sin(angle));
      n.position.lerp(alma.position,smoothstep(haciaPecho?fusion:progress,0,.3));
      const radius=.22*vuelo+(haciaPecho?0:.072*b);
      n.position.x+=radius*Math.cos(i+8*time);
      n.position.z+=radius*Math.sin(i+8*time);
      n.position.y+=b*(u-.5)*((haciaPecho?0:.36)+vuelo);
      const escala=haciaAro?1-smoothstep(progress,.58,entradaAro):haciaPecho?alma.scale.x:1;
      n.scale.setScalar((1.08-u*.79)*(.84+.14*Math.sin(i+time*7))*escala);
    }
  };
}
