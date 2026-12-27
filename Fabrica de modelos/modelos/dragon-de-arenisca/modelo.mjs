import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {disposeMeshes} from '../../../src/world-guides.js';
import {reaccionCriatura,variantesCriatura} from '../../lib/reaccion.mjs';

// Coordenadas de la vista de perfil: s va del cuerno a la maza, v baja al suelo.
const unidad=.01, suelo=410;
const punto=(x,s,v)=>new THREE.Vector3(x*unidad,(suelo-v)*unidad,(s-600)*unidad);
const {smoothstep,clamp}=THREE.MathUtils;

export function crearModelo({textura=null,lunar=false}={}){
  const grupo=new THREE.Group();
  grupo.name=lunar?'Dragón de tierra lunar':'Dragón de tierra de arenisca';
  const origen=new Map([[grupo,new THREE.Vector3()]]);
  const lotes=new Map();
  function pivote(padre,nombre,x,s,v){
    const nodo=new THREE.Group(), centro=punto(x,s,v);
    nodo.name=nombre;nodo.position.copy(centro).sub(origen.get(padre));
    padre.add(nodo);origen.set(nodo,centro);return nodo;
  }
  const torso=pivote(grupo,'Coraza',0,595,279);
  const cuello=pivote(torso,'Cuello',0,435,237);
  const cabeza=pivote(cuello,'Cráneo',0,437,95);
  const quijada=pivote(cabeza,'Mandíbula',0,407,87);
  const hocico=pivote(quijada,'Boca',0,315,84);
  const cola=pivote(torso,'Cola',0,769,290);
  const maza=pivote(cola,'Maza',0,1003,344);
  const material=new THREE.MeshStandardMaterial({map:textura,vertexColors:true,roughness:.96});
  let variante=lunar;
  if(textura)material.customProgramCacheKey=()=>variante?'dragon-lunar':'dragon-arenisca';
  if(textura)material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 otraVista; varying vec3 vista;')
      .replace('#include <uv_vertex>','#include <uv_vertex>\nvista=otraVista;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vista;')
      .replace('#include <map_fragment>',`
        vec3 perfil=texture2D(map,vMapUv).rgb, lomo=texture2D(map,vista.xy).rgb;
        // Reemplazar el papel crema que rodea las garras y la coraza por arenisca.
        vec3 piedra=texture2D(map,vec2(.339,.773)+.007*sin(vMapUv*56.)).rgb;
        perfil=mix(perfil,piedra,smoothstep(.42,.63,perfil.b));
        lomo=mix(lomo,perfil,smoothstep(.42,.63,lomo.b));
        vec3 mineral=mix(perfil,lomo,vista.z);
        diffuseColor.rgb*=${variante?'mineral.bgr * vec3(.76, 1.20, 1.24)':'mineral'};`);
  };
  function agregar(nodo,g,color){
    const c=new THREE.Color(textura?0xffffff:color), tonos=[], atlas=[];
    if(lunar && !textura) c.setRGB(c.b*.76,c.g*1.2,c.r*1.24);
    const {position,normal}=g.attributes;
    for(let i=0;i<position.count;i++){
      tonos.push(c.r,c.g,c.b);
      const x=position.getX(i)/unidad,s=600+position.getZ(i)/unidad;
      const dorsal=smoothstep(normal.getY(i),.45,.9);
      atlas.push((9+(s-270)*.672)/1536,1-(704+x*.64)/1024,dorsal);
    }
    g.setAttribute('otraVista',new THREE.Float32BufferAttribute(atlas,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(tonos,3));
    const centro=origen.get(nodo);
    g.translate(-centro.x,-centro.y,-centro.z);
    if(!lotes.has(nodo))lotes.set(nodo,[]);
    lotes.get(nodo).push(g);
  }

  // Óvalos de anchura variable. Cada anillo recoge tinta de la misma
  // estación del perfil. Los extremos se cierran bajo las piezas contiguas.
  function volumen(nodo,vertical,filas,color,segmentos=20){
    const pos=[],uv=[],indices=[];
    for(const [estacion,a,b,radio,x0=0] of filas){
      for(let j=0;j<segmentos;j++){
        const t=j*2*Math.PI/segmentos, seno=Math.sin(t);
        const medio=(a+b)/2, borde=medio+(b-a)*seno/2;
        const s=vertical?borde:estacion,v=vertical?estacion:medio-(b-a)*seno/2;
        pos.push(...punto(x0+radio*Math.cos(t),s,v).toArray());
        uv.push((vertical?medio+.93*(s-medio):s)/1536,1-(vertical?v:medio+.93*(v-medio))/1024);
      }
    }
    for(let i=0;i<filas.length-1;i++)for(let j=0;j<segmentos;j++){
      const a=i*segmentos+j,b=i*segmentos+(j+1)%segmentos;
      indices.push(a,b,a+segmentos,b,b+segmentos,a+segmentos);
    }
    const fin=(filas.length-1)*segmentos;
    for(let j=1;j<segmentos-1;j++)indices.push(0,j+1,j,fin,fin+j,fin+j+1);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();agregar(nodo,g,color);
  }
  // Placas imbricadas con una arista central y una punta que sobresale del lomo.
  function placa(nodo,x,s,v,ancho,largo,alto,inclinacion=0){
    const contorno=[[-.7,-.49],[.62,-.48],[1,-.08],[.69,.30],[.05,.68],[-.75,.29],[-1,-.09]];
    const pos=[],uv=[],idx=[];
    const put=(u,w,h)=>{
      pos.push(...punto(x+u*ancho,s+w*largo,v-h+u*inclinacion).toArray());
      uv.push((528+w*49)/1536,1-(226+u*10-h*.22)/1024);
    };
    put(0,-.08,alto);
    contorno.forEach(([u,w])=>put(u,w,2));
    put(0,0,-8);
    for(let i=0;i<7;i++){const a=1+i,b=1+(i+1)%7;idx.push(0,b,a,8,a,b);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    agregar(nodo,g,0xc58a4e);
  }
  volumen(torso,false,[[383,227,307,24],[416,207,342,65],[477,200,360,97],[541,199,376,106],
    [604,191,378,99],[666,195,368,88],[728,205,348,82],[773,229,330,66],[803,254,322,39]],0xb58051);
  volumen(cuello,true,[[78,410,456,26],[99,404,478,36],[129,411,485,38],[156,394,483,40],
    [182,379,464,47],[213,363,450,52],[246,364,459,58],[276,376,462,54],[315,395,463,42],
    [337,421,458,16]],0xaf7244);
  volumen(cabeza,false,[[310,73,85,12],[327,66,91,22],[353,56,88,28],[376,46,90,33],[399,41,97,38],
    [426,45,111,39],[455,56,110,31],[479,69,103,17]],0xa76434);
  volumen(quijada,false,[[314,81,89,12],[331,81,95,20],[367,78,95,25],[395,80,101,31],[417,85,105,26]],0xc8955c);
  volumen(cabeza,false,[[270,34,36,1],[282,39,51,6],[299,46,66,11],[315,51,80,15],[334,56,78,17]],0xcb8a4e);
  for(const lado of [-1,1]){
    volumen(cabeza,false,[[372,49,61,5,29*lado],[391,42,56,10,29*lado],[414,29,34,2,34*lado]],0x986538);
    volumen(cabeza,false,[[405,50,70,10,25*lado],[433,38,57,12,37*lado],[457,25,28,2,43*lado]],0xb87f44);
    for(let i=0;i<4;i++)placa(cuello,lado*(30+i*3),462-i*5,90+i*28,15,51,9,lado*9);
  }
  const ojos=[];
  for(const lado of [-1,1]){
    for(const [x,alto,largo,color] of [[32.2,4.8,7.8,0x42251b],[33.7,3.4,5.9,0xffb431],[35.2,2.9,1.1,0x321a13]]){
      const g=new THREE.SphereGeometry(1,12,8);
      g.scale(.019,alto*unidad,largo*unidad).rotateX(.18);
      const p=punto(lado*x,375,59).sub(origen.get(cabeza));
      g.translate(p.x,p.y,p.z);
      const tinta=new THREE.Color(color), colores=[];
      for(let i=0;i<g.attributes.position.count;i++)colores.push(tinta.r,tinta.g,tinta.b);
      g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));ojos.push(g);
    }
  }
  cabeza.add(new THREE.Mesh(mergeGeometries(ojos),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5})));
  ojos.forEach(g=>g.dispose());
  volumen(cola,false,[[750,247,331,59],[801,241,334,52],[858,266,347,43],[911,296,363,34],
    [963,321,373,24],[1013,329,369,18],[1064,321,356,20]],0xac7145);
  volumen(maza,false,[[1029,318,358,15],[1048,297,376,32],[1070,285,390,47],[1102,280,394,52],
    [1131,289,386,44],[1152,307,367,30],[1160,330,351,12]],0x927448,14);
  for(const lado of [-1,1])for(let i=0;i<3;i++){
    placa(maza,lado*26,1062+i*28,302+Math.abs(i-1)*9,21,31,11,lado*13);
  }
  const cresta=[[466,206,65],[521,198,77],[577,194,77],[638,186,74],[697,197,72],[751,210,64],
    [798,238,54],[846,262,43],[889,284,34],[929,307,26],[968,323,20],[1001,329,14]];
  for(const [s,v,r] of cresta){
    const padre=s<780?torso:cola;
    placa(padre,0,s,v,r*.47,r*.99,r*.22);
    for(const lado of [-1,1])placa(padre,lado*r*.74,s+12,v+15,r*.42,r*1.02,r*.17,lado*r*.17);
  }
  const patas=[];
  for(const trasera of [false,true])for(const lado of [-1,1]){
    const s=trasera?741:469,x=lado*(trasera?70:77);
    const pata=pivote(torso,(trasera?'Muslo ':'Hombro ')+(lado>0?'D':'I'),x,s,268);
    const pieS=trasera?774:426;
    const pie=pivote(pata,'Tobillo '+patas.length,x*1.26,pieS,370);
    const secciones=trasera?
      [[252,697,762,25,x],[277,684,780,33,x],[307,692,785,34,x*1.08],[334,718,789,28,x*1.16],[359,736,804,23,x*1.24],[382,747,804,20,x*1.26]]:
      [[239,447,502,25,x],[264,435,509,35,x],[294,429,500,36,x*1.07],[321,418,481,30,x*1.15],[352,407,464,23,x*1.24],[381,399,450,21,x*1.26]];
    volumen(pata,true,secciones,0xb26f49);
    volumen(pie,true,[[364,pieS-21,pieS+23,20,x*1.26],[380,pieS-30,pieS+30,28,x*1.30],
      [396,pieS-40,pieS+30,34,x*1.34],[406,pieS-43,pieS+25,31,x*1.34]],0x985e39);
    for(let i=-1;i<=2;i++){
      const dedoX=x*1.34+(i-.5)*15, base=pieS+Math.abs(i-.5)*4;
      volumen(pie,false,[[base-53,405,408,1,dedoX],[base-44,390,407,7,dedoX],[base-30,382,404,9,dedoX],[base-19,386,399,6,dedoX]],0xd8b787,12);
    }
    placa(pata,x,s,trasera?254:239,40,65,13,lado*18);
    patas.push({pata,pie,trasera,lado,base:origen.get(pata)});
  }
  const impacto=pivote(patas[0].pie,'Huella del pisotón',-101,408,408);
  for(const [nodo,partes] of lotes){
    nodo.add(new THREE.Mesh(mergeGeometries(partes),material));
    partes.forEach(g=>g.dispose());
  }
  const nucleo=torso.children.find(n=>n.isMesh);
  patas.forEach(({pie},i)=>{pie.children.find(n=>n.isMesh).name='Suela '+i;});
  maza.children[0].name='Piedra de la maza';
  const inversa=new THREE.Quaternion(),apoyo=new THREE.Vector3();
  const sondas=[[0,963,373],[0,1070,390],[0,1102,394],[-28,1102,390],[28,1102,390],[0,1131,386]]
    .map(([x,s,v])=>({enCola:s<1003,p:punto(x,s,v).sub(origen.get(s<1003?cola:maza))}));
  function despejarCola(sueloLocal){
    // Elevar desde el arranque de la cola según el brazo de palanca de
    // cada punto bajo. Así la maza permanece unida incluso en la ladera.
    let ajuste=0;
    for(const {p,enCola} of sondas){
      apoyo.copy(p);
      if(!enCola)apoyo.applyQuaternion(maza.quaternion).add(maza.position);
      apoyo.applyQuaternion(cola.quaternion);
      const brazo=apoyo.z;
      apoyo.add(cola.position).applyQuaternion(torso.quaternion).add(torso.position);
      const altura=sueloLocal?.(apoyo.x,apoyo.z)??0;
      ajuste=Math.max(ajuste,(altura+.045-apoyo.y)/brazo);
    }
    cola.rotation.x-=Math.min(.35,ajuste);
  }
  function posar(accion,fase,opciones={}){
    const otra=opciones.estado?.variante??lunar;
    if(variante!==otra){
      variante=otra;
      if(textura)material.needsUpdate=true;
    }
    const pulso=(a,b,c)=>smoothstep(fase,a,b)*(1-smoothstep(fase,b,c));
    const ataque=accion==='disparo'||accion==='pisoton';
    const fijo=ataque?smoothstep(fase,0,.26)*(1-smoothstep(fase,.75,1)):0;
    const respira=Math.sin((opciones.respiro??(accion==='reposo'?fase:0))*Math.PI*2)*(1-fijo);
    const empuje=reaccionCriatura(accion,fase,opciones,variante?7.1:6.5);
    const x=clamp(empuje?.x??0,-1.4,1.4),z=clamp(empuje?.z??0,-1.4,1.4);
    const peso=Math.min(1.4,Math.hypot(x,z))*(variante?.8:1);
    const giro=(opciones.giro??0)*(1-fijo);
    const carga=accion==='disparo'?pulso(0,.33,.50):0;
    const lanza=accion==='disparo'?pulso(.33,.50,.95):0;
    const levanta=accion==='pisoton'?pulso(.02,.38,.50):0;
    const golpe=accion==='pisoton'?pulso(.39,.50,.88):0;
    const freno=accion==='disparo'?pulso(.5,.66,.94):0;
    const ceder=accion==='pisoton'?pulso(.5,.62,.94):0;
    const arrastre=ataque?pulso(.39,variante?.7:.61,.98):0;
    const recoge=1-lanza;
    const baseTorso=origen.get(torso);
    torso.position.set(.12*levanta+.075*x*recoge,baseTorso.y-.13*ceder-.06*freno-.09*peso*recoge,
      baseTorso.z+.06*z*recoge);
    torso.rotation.set(.055*z*recoge,-.045*x*recoge,-.075*levanta-.095*x*recoge);
    cuello.rotation.x=.018*respira+.22*carga-.25*lanza-.17*golpe+.17*freno-.11*ceder-.08*peso*recoge;
    cuello.rotation.y=.08*x*recoge+.08*giro;
    cabeza.rotation.x=-.09*carga-.14*lanza+.12*ceder+.05*freno-.04*z*recoge;
    cabeza.rotation.z=-.66*torso.rotation.z;
    quijada.rotation.x=-.38*carga-.24*lanza;
    cola.rotation.y=.04*respira-.23*levanta+.14*carga-.12*arrastre-.14*x-.17*giro;
    cola.rotation.x=.035*lanza-.12*ceder-.042*peso;
    maza.rotation.y=.06*respira+.10*golpe+(variante?.39:.28)*arrastre+.10*x+.09*giro;
    despejarCola(opciones.suelo);
    // Resolver el apoyo en el espacio de la raíz. La inclinación de la
    // coraza no puede despegar los otros tres pies ni mover la huella.
    inversa.copy(torso.quaternion).invert();
    for(const {pata,pie,trasera,lado,base} of patas){
      const alza=!trasera && lado<0?levanta:0;
      const desnivel=opciones.suelo?.(lado*(trasera?.94:1.01),trasera?1.56:-1.92)??0;
      const flexion=clamp((torso.position.y-baseTorso.y+base.x*torso.rotation.z-desnivel)*.64,-.19,.16)*(1-alza);
      pata.position.copy(base);
      pata.position.y+=desnivel-.02+.36*alza+flexion;
      pata.position.sub(torso.position).applyQuaternion(inversa);
      pata.quaternion.copy(inversa);pata.rotateX(.93*alza);
      pata.scale.y=1+flexion/1.02;
      pie.scale.y=1/pata.scale.y;
      pie.rotation.x=-.56*alza;
    }
  }
  posar('reposo',0);
  return {grupo,hocico,impacto,posar,pecho:torso,nucleo,
    combinaciones:variantesCriatura('Lunar',1.12,['disparo','pisoton']),
    liberar(){disposeMeshes(grupo);}};
}
