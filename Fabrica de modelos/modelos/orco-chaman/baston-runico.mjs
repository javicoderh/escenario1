import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {esmalteRunico} from '../guardian-espectral/materiales.mjs';
import {v} from './piezas.mjs';

export const centroAro=1.12;
export const entradaAro=.78;
// La vista frontal mide 450 píxeles por metro. El centro del aro está en la fila 96.
const y=fila=>centroAro+(96-fila)/450;
const colores=[0xefba48,0x073638,0x8d2946,0x4edbff,0x239f89];
function pintar(geometria,tipo) {
  const g=geometria.index?geometria.toNonIndexed():geometria;
  g.deleteAttribute('uv');
  const n=g.attributes.position.count, color=new THREE.Color(colores[tipo]);
  const coloresBase=new Float32Array(n*3);
  for(let i=0;i<n;i++) color.toArray(coloresBase,3*i);
  g.setAttribute('color',new THREE.BufferAttribute(coloresBase,3));
  g.setAttribute('acabado',new THREE.BufferAttribute(new Float32Array(n).fill(tipo),1));
  return g;
}

export function crearBastonRunico(baston) {
  const partes=[];
  const pieza=(g,tipo=0)=>partes.push(pintar(g,tipo));
  const tramo=(inicio,fin,r,tipo)=>pieza(new THREE.CylinderGeometry(r,r,y(inicio)-y(fin),14,1,true)
    .translate(0,(y(inicio)+y(fin))*.5,0),tipo);
  tramo(170,390,.018,1);
  tramo(390,573,.019,2);
  tramo(573,981,.018,1);
  for(const fila of [171,390,573,979]){
    const perfil=[[.016,-.009],[.022,-.006],[.022,.006],[.016,.009]];
    pieza(new THREE.LatheGeometry(perfil.map(([r,h])=>new THREE.Vector2(r,y(fila)+h)),12));
  }
  pieza(new THREE.SphereGeometry(.029,12,8).translate(0,y(993),0));
  pieza(new THREE.TorusGeometry(.119,.008,8,44).translate(0,centroAro,0));
  // Dos volutas unen el aro a la virola. Los tres cristales tienen un engaste propio.
  for(const s of [-1,1]){
    const curva=[[.011,170],[.02,155],[.039,148],[.051,150],[.052,154]];
    pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva.map(([x,fila])=>v(s*x,y(fila),0))),10,.005,6));
  }
  function cristal(ancho,alto) {
    const g=new THREE.OctahedronGeometry(1);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) if(p.getY(i)<0) p.setY(i,-.52);
    g.scale(ancho,alto,ancho*.8);
    g.computeVertexNormals();
    return g;
  }
  for(const s of [-1,0,1]){
    const a=s*.84, r=s ? .144 : .133;
    const colocar=(g,radio)=>g.translate(0,radio,0).rotateZ(a).translate(0,centroAro,0);
    pieza(colocar(new THREE.CylinderGeometry(.020,.012,.024,8),.12));
    pieza(colocar(cristal(.021,s ? .050 : .058),r),3);
  }
  pieza(cristal(.012,.034).translate(0,y(160),0),3);
  const material=esmalteRunico();
  const cuerpo=new THREE.Mesh(mergeGeometries(partes),material);
  cuerpo.name='Bastón de jade · ornamentos';
  partes.forEach(g=>g.dispose());
  const disco=pintar(new THREE.SphereGeometry(.113,18,8).scale(1,1,.34),4);
  const relleno=new THREE.Mesh(disco,material);
  relleno.name='Corazón de jade';
  relleno.position.y=centroAro;
  baston.add(cuerpo,relleno);
  return relleno;
}
