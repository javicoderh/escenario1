import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {articulacion,placa} from '../../lib/construccion.mjs';
import {dibujarCara} from '../guardian-espectral/mirada.mjs';
import {v} from './piezas.mjs';
import {crearAuraZorro} from './aura-zorro.mjs';

const {lerp,smoothstep}=THREE.MathUtils;
const borde=0x48101c, negro=0x250c1c, rojo=0xe31b25, escarlata=0xff3430;
const seda=0xffd295, luz=0xfff3cb;
const superficie=(x,y)=>-Math.sqrt(Math.max(.025,1-x*x-y*y));

// Unidades de radio de la cabeza. Las franjas siguen la esfera hasta las sienes.
function pintarMirada(zorro){
  const p=dibujarCara(superficie);
  for(const s of [-1,1]){
    for(const [color,altura,ancho,alto] of [[negro,.024,.475,.36],[0xffb520,.035,.362,.254]]){
      p.franja(color,altura,18,t=>{
        const x=.415+ancho*(t-.5)*1.26;
        const y=-.13+.66*(x-.415)+.045*t*t;
        return [s*x,y+.077*Math.sin(Math.PI*t),s*x,y-alto*Math.sin(Math.PI*t)**.68];
      });
    }
    p.disco(0xffec82,.044,.39*s,-.246,.103,.065);
    p.disco(negro,.055,.39*s,-.193,.046,.101);
    p.disco(luz,.063,.373*s,-.145,.019,.022);
    p.franja(negro,.065,15,t=>{
      const x=.13+.62*t,y=-.125+.66*(x-.415)+.07*t*t;
      return [s*x,y-.018,s*x,y+.114*Math.sin(t*Math.PI)**.69+.012];
    });
  }
  p.franja(seda,.026,32,t=>{
    const x=1.76*(t-.5),u=Math.abs(x)/.88;
    return [x,-.36-.095*Math.sin(Math.PI*u)+.09*u**4,x,-.805+.525*u**2];
  });
  for(const s of [-1,1]){
    p.franja(borde,.055,13,t=>{
      const x=.01+.305*t,y=-.54-.084*Math.sin(t*Math.PI);
      return [s*x,y-.011,s*x,y+.011];
    });
  }
  p.disco(negro,.076,0,-.425,.089,.051);
  p.trazo(borde,.065,.011,[0,-.433],[0,-.551]);
  p.trazo(0xffbd37,.046,.072,[0,.04],[0,.715]);
  p.trazo(0xffdc67,.052,.047,[-.31,.39],[.31,.39]);
  p.trazo(luz,.058,.028,[0,.18],[0,.63]);
  p.disco(0xff8060,.032,.49,.57,.088,.066);
  p.malla(zorro,'Ojos de ámbar · estrella de fuego');
  zorro.children.at(-1).userData.noContact=true;
}

function malla(padre,nombre,g,material){
  const pieza=new THREE.Mesh(g,material);
  pieza.name=nombre;
  pieza.userData.noContact=true;
  padre.add(pieza);
  return pieza;
}
function rostro(zorro,material){
  const partes=[];
  function sumar(g,pintar){
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    const p=g.attributes.position, c=new THREE.Color(),colores=[];
    for(let i=0;i<p.count;i++){
      if(typeof pintar==='number') c.setHex(pintar);
      else pintar(c,p.getX(i),p.getY(i),p.getZ(i));
      colores.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));
    partes.push(g);
  }
  const sombra=new THREE.Color(0x9c0d26),destello=new THREE.Color(0xff4829);
  sumar(new THREE.SphereGeometry(1,26,18),(c,x,y,z)=>{
    const brillo=.5*y+.32*x-.26*z;
    c.setHex(rojo).lerp(sombra,1-smoothstep(brillo,-.49,-.22)).lerp(destello,smoothstep(brillo,.16,.59));
    if(Math.abs(z)<.13)c.multiplyScalar(.58);
  });
  for(const s of [-1,1]){
    const recorte=(pts,color,z,espesor,curva=()=>0)=>sumar(placa(pts.map(([x,y])=>[s*x,y]),{
      espesor,curvar:(x,y)=>z+curva(x,y)}),color);
    const oreja=[[.17,.71],[.36,1.13],[.92,1.71],[1.05,1.12],[1.01,.48],[.78,.24]];
    recorte(oreja,borde,.064,.32,x=>.17*(Math.abs(x)-.6));
    recorte([[.24,.72],[.40,1.10],[.89,1.59],[.99,1.09],[.97,.54],[.77,.34]],0xb71022,-.09,.068);
    recorte([[.33,.76],[.85,1.415],[.92,.98],[.87,.49]],0xff691c,-.137,.045);
    recorte([[.40,.79],[.75,1.10],[.70,.95],[.848,1.015],[.799,.52]],0xffcd54,-.174,.04);
    const mejilla=[[.44,-.55],[.75,-.39],[1.17,-.22],[1.065,-.45],[.91,-.56],
      [1.12,-.55],[.94,-.715],[.63,-.765],[.32,-.71]];
    const curva=x=>.62*(Math.abs(x)-.8);
    recorte(mejilla,borde,-.52,.105,curva);
    recorte(mejilla.map(([x,y])=>[.76+(x-.76)*.94,-.56+(y+.56)*.91]),seda,-.59,.074,curva);
    recorte([[.63,-.53],[.99,-.379],[.82,-.53],[.69,-.57]],luz,-.642,.021,curva);
  }
  malla(zorro,'Máscara de fuego',mergeGeometries(partes),material);
  partes.forEach(g=>g.dispose());
  pintarMirada(zorro);
}

// La sección oval se afina en la raíz y la punta. La curva de cada cola
// permanece dentro de su sector del abanico incluso al ondular las puntas.
function mechon(guia,radio,colorBase,cola=false){
  const curva=new THREE.CatmullRomCurve3(guia),n=18,lados=8;
  const {normals,binormals}=curva.computeFrenetFrames(n,false);
  const posiciones=[],colores=[],indices=[],pos=v();
  const base=new THREE.Color(colorBase),punta=new THREE.Color(0xffe4ac),brasa=new THREE.Color(0xff4b22);
  for(let i=0;i<=n;i++){
    const u=i/n,centro=curva.getPointAt(u);
    const ancho=radio*(.016+(.28+.72*smoothstep(u,0,.54))*(1-smoothstep(u,.59,1))**.72);
    const r=cola?Math.min(ancho,.117*Math.hypot(centro.x,centro.y)):ancho;
    for(let j=0;j<lados;j++){
      const a=2*Math.PI*j/lados;
      pos.copy(centro).addScaledVector(normals[i],r*Math.cos(a)).addScaledVector(binormals[i],r*.86*Math.sin(a));
      posiciones.push(...pos.toArray());
      const l=(pos.y-centro.y-.68*(pos.z-centro.z))/r;
      const c=base.clone().lerp(brasa,smoothstep(l,-.05,1)*.78)
        .lerp(punta,smoothstep(u+.048*l,.75,.87));
      if(l<-.23)c.multiplyScalar(.57);
      colores.push(c.r,c.g,c.b);
      if(i<n){
        const b=i*lados+j,d=i*lados+(j+1)%lados;
        indices.push(b,d,b+lados,d,d+lados,b+lados);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

function abanico(zorro,material){
  const largos=[2.41,2.97,3.55,2.94,3.52,3.01,3.67,2.92,3.26];
  return largos.map((l,i)=>{
    const cola=articulacion(zorro,'Cola ígnea '+(i+1),0,0,0);
    const a=1.02+i*.319, fondo=i%2?.18:0;
    const puntos=[[.41,0,.62],[.94,-.03,.92],[1.43,.012,1.16+fondo],
      [l*.70,.044,1.36+fondo],[l*.88,-.016,1.59+fondo],
      [l,-.061,1.52+fondo],[l*.987,.023,1.23+fondo]]
      .map(([r,d,z])=>v(r*Math.cos(a+d),r*Math.sin(a+d),z));
    malla(cola,'Seda carmesí '+(i+1),mechon(puntos,.235+.026*(i%3),i%2?0xe91726:0xcd0e22,true),material);
    return {cola,puntos};
  });
}

export function crearZorro(rig){
  const pecho=rig.Chest, zorro=articulacion(pecho,'Zorro ígneo',0,0,0);
  const material=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  rostro(zorro,material);
  const colas=abanico(zorro,material);
  const iluminar=crearAuraZorro(zorro,colas,material);
  malla(zorro,'Llama del mentón',mechon([v(.24,-.79,.07),v(.14,-.98,-.015),v(-.12,-1.12,-.09),
    v(-.19,-1.28,-.08),v(.021,-1.54,.01)],.101,escarlata),material);
  const ala=articulacion(rig.WingFingersL,'Engaste del zorro',0,0,.189);
  const pie=articulacion(rig.FootL,'Entrada de la sandalia',0,-.067,-.087);
  const rotacion=new THREE.Quaternion(),giro=new THREE.Quaternion(),destino=v(),mano=v(),codo=v(),desvio=v();
  const atras=new THREE.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI);
  const local=(n,p)=>pecho.worldToLocal(n.getWorldPosition(p));
  return (tiempo,fase,guardar)=>{
    const alas=fase<0, f=Math.abs(fase),u=smoothstep(f,.12,.81),arco=Math.sin(Math.PI*u);
    // La parte superior del brazo es el origen del tatuaje. Se conserva una
    // franja de aire sobre el deltoides aun al levantar el codo.
    local(rig.ForearmL,codo);local(rig.HandL,mano);
    const hombro=rig.UpperArmL.position;
    const evitar=p=>Math.max(0,p.y-hombro.y+.11)*(1-smoothstep(Math.hypot(p.x+.32,p.z+.115),.1,.31));
    const alto=Math.max(evitar(codo),evitar(mano));
    const paso=Math.sin(Math.PI*guardar);
    zorro.position.set(hombro.x-.112-.015*Math.cos(tiempo*1.87),hombro.y+.203+.012*Math.sin(tiempo*2.67)+alto+.075*paso,
      -.128-.039*paso);
    zorro.rotation.set(.045*Math.sin(tiempo*2.09),.14+.095*Math.sin(tiempo*1.71),.048*Math.sin(tiempo*2.51));
    if(f>0){
      local(alas?ala:pie,destino);
      zorro.position.lerp(destino,u);
      if(alas){
        pecho.getWorldQuaternion(giro).invert();
        ala.getWorldQuaternion(rotacion).premultiply(giro);
        // Pasar por encima del borde en el espacio del ala, incluso en pleno aleteo.
        desvio.set(-.065,.374,.041).applyQuaternion(rotacion);
        zorro.position.addScaledVector(desvio,arco);
        zorro.quaternion.slerp(rotacion.multiply(atras),smoothstep(f,.21,.79));
      }else{
        zorro.position.addScaledVector(desvio.set(-.38,.09,-.33),arco);
        zorro.rotation.x-=arco*.72;
      }
    }
    const radio=alas?lerp(.068,.04*rig.WingArmL.scale.x,u)-.017*arco:.068*(1-smoothstep(f,.19,.81));
    zorro.visible=alas||f<.81;
    zorro.scale.setScalar(Math.max(.0001,radio));
    const recoger=1-.74*smoothstep(f,0,.23)+(alas?.55*smoothstep(f,.72,1):0);
    for(const [i,{cola}] of colas.entries()){
      const onda=tiempo*2.89-i*.49;
      cola.rotation.set(.044*Math.sin(onda),.047*Math.cos(onda*.87),.039*Math.sin(onda+.64));
      cola.scale.set(recoger,recoger,.67+.33*recoger-(alas?.16*u:0));
    }
    iluminar(tiempo,recoger);
  };
}
