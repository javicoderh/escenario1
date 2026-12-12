import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {volumen, placa} from '../../lib/construccion.mjs';

export const P = 240; // píxeles de la lámina por metro
export const oro = 0xf2b54e, marfil = 0xfff1cc, jade = 0x27c4aa, tinta = 0x132838;
export const v = (x,y,z) => new THREE.Vector3(x,y,z);

export function taller(textura) {
  const atlas=new THREE.MeshStandardMaterial({map:textura,roughness:.83,
    color:textura?0xffffff:0xbeb485,emissiveMap:textura,emissive:0xffffff,emissiveIntensity:textura ? .12 : 0});
  const esmalte=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.16});
  const luz=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const lotes=new Map();
  // Agrupar adornos fijos por pivote y material conserva el movimiento sin
  // enviar cada trazo de un tatuaje o cada pluma por separado a la GPU.
  function pieza(padre,g,color,brilla=false) {
    if(g.index) g=g.toNonIndexed();
    const n=g.attributes.position.count, c=new THREE.Color(color), data=new Float32Array(n*3);
    for(let i=0;i<n;i++) c.toArray(data,3*i);
    g.setAttribute('color',new THREE.BufferAttribute(data,3));
    if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
    if(!lotes.has(padre)) lotes.set(padre,[[],[]]);
    lotes.get(padre)[Number(brilla)].push(g);
  }
  function unir() {
    for(const [padre,capas] of lotes) capas.forEach((lista,i)=>{
      if(!lista.length) return;
      const g=mergeGeometries(lista);
      const m=new THREE.Mesh(g,i?luz:esmalte);
      m.name=padre.name+(i?' · luz':' · ornamentos');
      padre.add(m);
      lista.forEach(parte=>parte.dispose());
    });
    lotes.clear();
  }
  function ovalo(p,color,x,y,z,rx,ry,rz,brilla=false) {
    pieza(p,new THREE.SphereGeometry(1,12,8).scale(rx,ry,rz).translate(x,y,z),color,brilla);
  }
  function hilo(p,color,radio,puntos,brilla=false) {
    const curva=new THREE.CatmullRomCurve3(puntos.map(a=>v(...a)));
    pieza(p,new THREE.TubeGeometry(curva,Math.max(4,puntos.length*2),radio,6,false),color,brilla);
  }
  function hoja(p,color,puntos,z,espesor=.01,brilla=false,curva=()=>0) {
    pieza(p,placa(puntos,{espesor,curvar:(x,y)=>z+curva(x,y)}),color,brilla);
  }
  // Cada fila sitúa una elipse en coordenadas locales y dos bandas de
  // textura independientes. El ancho pintado se ajusta al escorzo del dibujo.
  function perfil(p,nombre,filas) {
    const filasUV=new Map(filas.map(f=>[-f[0]/P,f]));
    const g=volumen(filas.map(([y,w,d,,,,,x=0,z=0])=>[-y/P,w/P,d/P,x/P,z/P]).reverse(),{
      segmentos:14,
      uv(x,y,z,cara) {
        const [,w,,fx,fy,bx,by,cx=0,,r=w*.9]=filasUV.get(y);
        const dx=(x*P-cx)*r/w;
        const front=cara==='frente';
        return [((front?fx-dx:bx+dx)+.5)/1536,1-((front?fy:by)+.5)/1024];
      },
    });
    const m=new THREE.Mesh(g,atlas);m.name=nombre;p.add(m);
    return m;
  }
  return {pieza,unir,ovalo,hilo,hoja,perfil};
}
