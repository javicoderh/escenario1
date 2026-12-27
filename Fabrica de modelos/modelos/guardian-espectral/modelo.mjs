import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { disposeMeshes } from '../../../src/world-guides.js';
import { articulacion } from '../../lib/construccion.mjs';
import { esmalte, rostro, fuego } from './materiales.mjs';
import {miradaEspiritu} from './mirada.mjs';

const radio = .168;
const vuelta = 2*Math.PI;
const {smoothstep}=THREE.MathUtils;
export const duracionAparicion=.36;

// Cada sección se expresa en radios de la cabeza, con X hacia la derecha
// de la vista frontal. La cuarta coordenada afina el mechón hasta su punta.
function mechon(filas, pasos=11, lados=9) {
  const guia=new THREE.CatmullRomCurve3(filas.map(([x,y,z])=>new THREE.Vector3(-x,y,z)));
  const ancho=new THREE.SplineCurve(filas.map((fila,i)=>new THREE.Vector2(i,fila[3])));
  const {normals,binormals}=guia.computeFrenetFrames(pasos,false);
  const vertices=[],indices=[];
  const punto=new THREE.Vector3();
  for(let i=0;i<=pasos;i++){
    const t=i/pasos, centro=guia.getPointAt(t);
    const r=Math.max(.002,ancho.getPoint(guia.getUtoTmapping(t)).y);
    for(let j=0;j<lados;j++){
      const a=vuelta*j/lados;
      punto.copy(centro).addScaledVector(normals[i],r*Math.cos(a)).addScaledVector(binormals[i],r*Math.sin(a));
      vertices.push(punto.x,punto.y,punto.z);
      if(i===pasos) continue;
      const k=i*lados+j, l=i*lados+(j+1)%lados;
      indices.push(k,l,k+lados,l,l+lados,k+lados);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function malla(padre,nombre,geometria,material) {
  const m=new THREE.Mesh(geometria,material);
  m.name=nombre;
  padre.add(m);
  return m;
}

function peinado(cabeza,coleta) {
  const pintura=esmalte();
  const tinta=new THREE.MeshBasicMaterial({color:0x101a2e,side:THREE.BackSide,toneMapped:false});
  // Agrupar por articulación. La segunda superficie dibuja el contorno
  // de tinta también en el dorso y al pasar del perfil a tres cuartos.
  function unir(padre,nombre,piezas){
    const partes=piezas.map(([g,tipo=0])=>{
      g.deleteAttribute('uv');
      g.setAttribute('acabado',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(tipo),1));
      return g;
    });
    const g=mergeGeometries(partes);
    partes.forEach(parte=>parte.dispose());
    malla(padre,nombre,g,pintura);
    const borde=g.clone(), p=borde.attributes.position, n=borde.attributes.normal;
    for(let i=0;i<p.count;i++){
      p.setXYZ(i,p.getX(i)+n.getX(i)*.013,p.getY(i)+n.getY(i)*.013,p.getZ(i)+n.getZ(i)*.013);
    }
    malla(padre,'Tinta · '+nombre,borde,tinta);
  }
  const fijos=[
    [new THREE.TorusGeometry(.254,.078,8,24).rotateX(Math.PI/2+.21).translate(0,1.117,.136),2],
    [mechon([[0,1.028,.09,.094],[0,.944,-.24,.135],[0,.818,-.555,.181],[0,.52,-.894,0]],8,8)],
  ];
  for(const s of [-1,1]){
    fijos.push(
      [mechon([[.12*s,1.032,.115,.074],[.209*s,.917,-.229,.117],[.31*s,.804,-.49,.135],[.191*s,.592,-.793,0]],8,8)],
      [mechon([[.56*s,.536,-.56,.006],[.79*s,.393,-.525,.121],[1.01*s,.098,-.42,.143],
        [1.35*s,-.047,-.336,.11],[1.462*s,-.182,-.371,.072],[1.485*s,-.367,-.424,0]],12,9)],
      [mechon([[.375*s,-.624,-.641,.015],[.408*s,-.581,-.752,.071],
        [.435*s,-.509,-.788,.048],[.422*s,-.437,-.796,0]],6,8),1],
    );
  }
  unir(cabeza,'Flequillo, aro y colmillos',fijos);
  // Los mechones superiores se abren en abanico hacia la derecha y atrás.
  // El origen de las guías es el centro del aro.
  const abanico=[
    [[-.07,0,0,.075],[-.44,.11,.184,.115],[-.703,.358,.37,.069],[-.721,.732,.53,0]],
    [[-.105,0,0,.093],[-.404,.49,.147,.177],[-.396,.91,.342,.105],[-.22,1.17,.456,0]],
    [[-.045,0,0,.123],[.016,.602,.369,.245],[.347,.981,.841,.204],[.882,1.138,1.255,0]],
    [[.044,.02,-.053,.126],[.501,.608,.31,.181],[1.052,.728,1.19,.167],[1.283,.613,1.65,.098],[1.416,.41,1.864,0]],
    [[.099,0,.006,.12],[.578,.307,.651,.227],[1.089,.247,1.39,.253],
      [1.329,.036,1.797,.191],[1.438,-.237,1.927,.112],[1.446,-.541,1.8,0]],
    [[.044,.017,.099,.109],[.37,.097,.562,.148],[.807,-.046,.929,.132],[.979,-.339,.978,0]],
  ];
  const [x,y,z]=abanico[2].at(-1);
  articulacion(coleta,'Punta de la coleta',-x,y,z);
  unir(coleta,'Penacho blanco',abanico.map(filas=>[mechon(filas,filas.length*3-1,8)]));
}

export function crearModelo() {
  const grupo=new THREE.Group(), cabeza=new THREE.Group(), coleta=new THREE.Group();
  grupo.name='Guardián espectral';
  cabeza.name='Espíritu celeste';
  cabeza.scale.setScalar(radio);
  grupo.add(cabeza);
  malla(cabeza,'Rostro',new THREE.SphereGeometry(1,36,22),rostro());
  miradaEspiritu(cabeza);
  coleta.name='Coleta espectral';
  coleta.position.set(0,1.117,.136);
  cabeza.add(coleta);
  peinado(cabeza,coleta);
  const llama=fuego();
  malla(cabeza,'Fuego turquesa',new THREE.SphereGeometry(1.91,16,12),llama);
  cabeza.traverse(o=>{if(o.isMesh)o.userData.noContact=true;});
  function animar(tiempo,giro=0,vuelo=0,entrada=1) {
    const abrir=smoothstep(entrada,0,.68);
    const acento=abrir*(1-smoothstep(entrada,.68,1));
    cabeza.scale.setScalar(radio*(.14+.86*abrir+.055*acento));
    cabeza.position.y=-.115*(1-abrir)+.023*acento;
    coleta.rotation.set(.066*Math.sin(3.12*tiempo)+.18*vuelo+.19*acento,
      .085*Math.sin(1.56*tiempo)-.23*giro,.054*Math.sin(4.68*tiempo)+.17*giro);
    llama.uniforms.tiempo.value=tiempo;
    llama.uniforms.deriva.value=giro;
    llama.uniforms.impulso.value=Math.min(1,acento+vuelo);
  }
  function posar(accion,fase,{tiempo,estado}={}) {
    const lado=estado?.lado??1;
    const pulso=(a,b,c)=>smoothstep(fase,a,b)*(1-smoothstep(fase,b,c));
    const giro=accion==='viraje'?lado*pulso(0,.3,.8):0;
    const retraso=accion==='viraje'?lado*(pulso(.07,.55,.86)-.22*pulso(.6,.82,1)):0;
    cabeza.position.x=-.14*giro;
    cabeza.rotation.set(0,-1.15*giro,.19*giro);
    animar(tiempo??fase*vuelta/1.56,retraso,0,accion==='aparición'?fase:1);
  }
  return {grupo,animar,posar,combinaciones:{viraje:{'Giro inverso':{lado:-1}}},liberar(){disposeMeshes(grupo);}};
}
