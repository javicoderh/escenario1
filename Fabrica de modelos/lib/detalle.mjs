import {Layers,Vector3} from 'three';
import {costeVisible,indexarPiezas} from './medidas.mjs';

export const niveles=['cerca','media','lejana'];

// Usar las capas de dibujo conserva la visibilidad animada de cada objeto,
// sus materiales, sus pivotes y los contactos, con independencia de la cámara.
export function prepararDetalle(grupo,detalle){
  if(!detalle)return;
  const {media,lejana,omitir}=detalle;
  const indice=indexarPiezas(grupo),limites=new Map(),mascaras=new Map();
  grupo.traverse(o=>{
    if(!o.isMesh||!o.name.startsWith('Tinta · '))return;
    const g=o.geometry;
    if(!g.boundingSphere)g.computeBoundingSphere();
    limites.set(o,g.boundingSphere.radius<.16?1:2);
  });
  for(const nombre of omitir){
    const nodo=indice.get(nombre);
    if(!nodo||nodo===grupo)throw Error('Detalle · nodo ausente o repetido · '+nombre);
    nodo.traverse(o=>{if(o.isMesh&&!limites.has(o))limites.set(o,2);});
  }
  const origen=new Vector3(),ojo=new Vector3();
  let nivel=0;
  function fijar(indice){
    if(indice===nivel)return niveles[nivel];
    for(const [o,desde] of limites){
      if(indice>=desde){
        if(!mascaras.has(o))mascaras.set(o,o.layers.mask);
        o.layers.mask=0;
      }else if(mascaras.has(o)){
        o.layers.mask=mascaras.get(o);mascaras.delete(o);
      }
    }
    nivel=indice;
    return niveles[nivel];
  }
  function actualizar(camara,modo='auto'){
    if(modo!=='auto'){
      if(!niveles.includes(modo))throw Error('Nivel de detalle desconocido · '+modo);
      return fijar(niveles.indexOf(modo));
    }
    grupo.getWorldPosition(origen);camara.getWorldPosition(ojo);
    const distancia=origen.distanceTo(ojo)/Math.max(.001,camara.zoom*grupo.matrixWorld.getMaxScaleOnAxis());
    // Banda del 5 % para evitar oscilaciones al acercarse al umbral.
    const umbral=(d,i)=>d*(nivel>=i ? .95 : 1.05);
    return fijar(distancia>=umbral(lejana,2)?2:distancia>=umbral(media,1)?1:0);
  }
  return {actualizar,restaurar:()=>fijar(0),get nivel(){return niveles[nivel];}};
}

export function medirNiveles(modelo){
  const {grupo,detalle}=modelo;
  if(!detalle)return;
  const anterior=detalle.nivel,capas=new Layers(),tabla={};
  try{
    for(const nivel of niveles){
      detalle.actualizar(null,nivel);
      tabla[nivel]=costeVisible(grupo,null,capas);
    }
    return tabla;
  }finally{detalle.actualizar(null,anterior);}
}
