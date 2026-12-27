import {cadenaAla,lineaAla} from '../../lib/alas.mjs';
import * as THREE from 'three';
import {articulacion as pivot} from '../../lib/construccion.mjs';
import {crearModelo as crearEspiritu,duracionAparicion} from '../guardian-espectral/modelo.mjs';
import {crearArrastre,crearEncaje,orbita} from '../guardian-espectral/vuelo.mjs';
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
  const perfil=[[.01,-2.13],[.112,-2.04],[.093,-1.94],[.083,-1.54],[.087,-1.17],
    [.079,-.84],[.092,-.53],[.096,-.30],[.142,-.18],[.226,-.09],[.264,.02],
    [.278,.14],[.239,.235],[.19,.33],[.118,.425],[.025,.49]];
  const aura=new THREE.Mesh(new THREE.LatheGeometry(perfil.map(([r,y])=>new THREE.Vector2(r,y)),40),auraJade(true));
  aura.name='Aura del bastón';
  foco.add(aura);
  const llamas=crearLlamas(foco);
  const {tiempo,expansion}=aura.material.uniforms;
  return (time,progreso)=>{
    tiempo.value=time;
    expansion.value=smoothstep(progreso,entradaAro,1);
    aura.visible=expansion.value>0;
    llamas(time,expansion.value);
  };
}

// Las lenguas exteriores y las hélices son mallas. Se ven de perfil y
// en el taller aunque el entorno no pueda reproducir el material GLSL.
function crearLlamas(foco){
  const datos=[],colores=[],indices=[],tiras=[];
  function tira(n,color){
    const base=datos.length/3;
    tiras.push({base,n});
    for(let j=0;j<=n;j++){
      for(const tono of [color,0xbaffef]){
        datos.push(0,0,0);
        colores.push(...new THREE.Color(tono).toArray());
      }
      const k=base+2*j;
      if(j)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  for(let i=0;i<16;i++) tira(9,i%2?0x00d893:0x25fbd1);
  for(let i=0;i<3;i++) tira(48,i===0?0xd5ff96:0x00dcb6);
  const g=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(datos,3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',p);g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));g.setIndex(indices);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    side:THREE.DoubleSide,toneMapped:false,blending:THREE.AdditiveBlending}));
  m.name='Llamas de posesión';
  m.userData.noContact=true;m.frustumCulled=false;m.renderOrder=3;
  foco.add(m);
  return (t,e)=>{
    m.visible=e>0;
    if(!m.visible)return;
    m.material.opacity=.78*smoothstep(e,0,.16);
    for(const [i,{base,n}] of tiras.entries()){
      const a=tau*i/16, latido=Math.sin(5.2*t+i*2.4);
      for(let j=0;j<=n;j++){
        const u=j/n;
        if(i<16){
          const alto=(.118+.063*(i%3)+.046*latido)*u*e;
          const r=.164+alto;
          const giro=a+.125*u*Math.sin(u*6-t*6+i)+.14*u;
          const w=.118*(1-u**1.65)*e;
          for(let k=0;k<2;k++){
            const b=giro+(k?1:-1)*w;
            p.setXYZ(base+2*j+k,Math.cos(b)*r,Math.sin(b)*r+.59*alto,-.044*Math.sin(2*a+u*3+t));
          }
        }else{
          const b=tau*i/3+u*13-t*4+.3*Math.sin(u*12+t*5);
          const r=.072+.021*Math.sin(u*18+t*3+i)+.08*(1-smoothstep(u,0,.18));
          const w=.028*Math.sin(Math.PI*u)*e;
          for(let k=0;k<2;k++)p.setXYZ(base+2*j+k,r*Math.cos(b),-.134-u*1.928*e+(k?1:-1)*w,r*Math.sin(b));
        }
      }
    }
    p.needsUpdate=true;
  };
}

export function crearAlas(rig,{hoja,hilo,ovalo}) {
  // Alargar la línea central sin engrosar el raquis, los engastes o la pluma.
  const wingEdges=[];
  for(const [side,s] of [['L',-1],['R',1]]) {
    const {base,codo,punta}=cadenaAla(rig,pivot,side,s);
    const borde=puntos=>puntos.map(([x,y])=>[s*x,y]);
    for(const [nodo,hijo] of [[base,codo],[codo,punta]]){
      const {x,y,z}=hijo.position;
      hilo(nodo,tinta,.039,[[0,0,0],[x*.5,y*.65,z*.65],[x,y,z]]);
      hilo(nodo,oro,.011,[[0,.03,.01],[x*.5,y*.65+.031,z*.65+.012],[x,y+.027,z+.01]]);
      ovalo(nodo,oro,0,0,0,.059,.063,.052);
      ovalo(nodo,jade,0,0,.044,.037,.041,.021,true);
    }
    const extremos=[],plumas=[];
    for(let i=0;i<10;i++){
      const nodo=i<5?punta:i<8?codo:base;
      const {z,trazo,curva,centro}=lineaAla(i,s);
      plumas.push({nodo,base:centro(.44),punta:centro(1)});
      if(i<2){
        extremos.push(centro(i===0?1:.88));
      }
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
    wingEdges.push({joint:punta,outer:extremos[0],inner:extremos[1],plumas});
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
  const arrastre=crearArrastre(grupo),encajar=crearEncaje();
  let inicio=null,armaAnterior=null,progresoAnterior=0,soltando=false;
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
  return function actualizar({time,dt,possession:progress=0,fusion=0,weapon='staff',flight=0,swing,reaccion}) {
    // Al desequipar, salir de la última posición de la pieza anterior.
    // El foco ya apunta a la pieza nueva cuando se resuelve esta pose.
    if(!dt || !progress || progress>progresoAnterior)soltando=false;
    else if(weapon!==armaAnterior && progress<progresoAnterior)soltando=true;
    if(!soltando)armaAnterior=weapon;
    progresoAnterior=progress;
    const haciaPecho=fusion>0;
    const haciaAro=armaAnterior==='staff' && progress>0;
    if(dt!=null && inicio==null)inicio=time-(progress||fusion?duracionAparicion:0);
    const aparicion=dt==null?1:THREE.MathUtils.clamp((time-inicio)/duracionAparicion,0,1);
    const a=time*1.56+.25;
    const b=haciaPecho?smoothstep(fusion,.04,entrada):smoothstep(progress,.04,haciaAro ? entradaAro : .91);
    const vuelo=Math.sin(Math.PI*b);
    const abrir=Math.max(flight*.65,Math.sin(Math.PI*(swing?.phase??0))**2);
    orbita(origen,a,rig.Hips.position,abrir);
    const retardo=arrastre(origen,rig.Hips.position.y,time,dt);
    const ladeo=THREE.MathUtils.clamp(-(retardo.x*Math.cos(a)+retardo.z*Math.sin(a))/.16
      +.45*(reaccion?.x??0),-1,1)*(1-b);
    origen.add(retardo);
    if(!soltando)grupo.worldToLocal((haciaPecho?rig.Chest:foco).getWorldPosition(destino));
    alma.position.lerpVectors(origen,destino,b);
    if(haciaPecho) {
      // Recoge la órbita en espiral y conserva el volumen hasta alcanzar el torso.
      alma.position.y+=vuelo*(.24-.19*smoothstep(b,.35,.84));
      alma.position.x-=vuelo*.22*Math.sin(a);
      alma.position.z+=vuelo*.22*Math.cos(a);
    } else {
      alma.position.y+=vuelo*(.59+.12*Math.cos(2*tau*b));
      alma.position.x+=vuelo*.23*Math.sin(2*tau*b);
      alma.position.z-=vuelo*.46;
    }
    // Mira en el sentido de la órbita. La coleta queda detrás al avanzar.
    alma.rotation.set(-.09+.06*Math.sin(a),Math.PI-a-(haciaAro?0:tau*b),.08*Math.sin(a)+.39*vuelo+.17*ladeo);
    const ajuste=haciaAro?smoothstep(progress,.3,entradaAro):0;
    if(haciaAro && !soltando){
      grupo.getWorldQuaternion(inversa).invert();
      foco.getWorldQuaternion(rotacionAro).premultiply(inversa);
    }
    encajar(alma.quaternion,rotacionAro,ajuste,time);
    if(haciaAro) {
      // El guardián sigue siendo el mismo objeto. Su frente queda en el plano del aro.
      alma.scale.setScalar(1-.5*ajuste);
      espiritu.grupo.position.y=-.09+.035*ajuste;
    } else {
      espiritu.grupo.position.y=-.09;
      alma.scale.setScalar(Math.max(.0001,1-smoothstep(b,haciaPecho ? .69 : .23,1)));
    }
    alma.visible=haciaAro || b<1;
    if(alma.visible) espiritu.animar(time,ladeo,vuelo,aparicion);
    aura(time,fusion);
    auraArma(time,haciaAro&&!soltando?progress:0);
    anillo.visible=!haciaAro && !soltando && progress>.62;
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
      orbita(n.position,angle,rig.Hips.position,abrir).addScaledVector(retardo,1+.38*u);
      n.position.y+=-.16-.43*u+.05*Math.sin(6*time+i);
      n.position.lerp(alma.position,smoothstep(haciaPecho?fusion:progress,0,.3));
      const radius=.22*vuelo+(haciaPecho?0:.072*b);
      n.position.x+=radius*Math.cos(i+8*time);
      n.position.z+=radius*Math.sin(i+8*time);
      n.position.y+=b*(u-.5)*((haciaPecho?0:.36)+vuelo);
      const escala=haciaAro?1-smoothstep(progress,.58,entradaAro):haciaPecho?alma.scale.x:1;
      const despliegue=smoothstep(aparicion,u*.42,.58+u*.42);
      n.scale.setScalar(Math.max(.0001,(1.08-u*.79)*(.84+.14*Math.sin(i+time*7))*escala*despliegue));
    }
  };
}
