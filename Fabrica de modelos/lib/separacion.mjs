import {MathUtils,Quaternion,Vector3} from 'three';

const saturar=x=>MathUtils.clamp(x,0,1);
const epsilon=1e-12;

function capsula(datos,nodo){
  const inicio=new Vector3().fromArray(datos.desde),fin=new Vector3().fromArray(datos.hasta);
  const a=new Vector3(),b=new Vector3(),eje=new Vector3();
  return {nodo,datos,a,eje,base:new Quaternion(),origen:new Vector3(),
    situar(){
      a.copy(inicio).applyMatrix4(nodo.matrixWorld);
      b.copy(fin).applyMatrix4(nodo.matrixWorld);
      eje.subVectors(b,a);
      this.radio=datos.radio*nodo.matrixWorld.getMaxScaleOnAxis();
    }};
}

// Puntos más próximos de dos segmentos finitos. Un segmento nulo representa una esfera.
function cercanos(a,b,p,q){
  const u=a.eje,v=b.eje,w=p.subVectors(a.a,b.a);
  const uu=u.lengthSq(),vv=v.lengthSq(),uv=u.dot(v),uw=u.dot(w),vw=v.dot(w);
  const det=uu*vv-uv*uv;
  let s=0,t=0;
  if(vv<=epsilon)s=uu>epsilon?saturar(-uw/uu):0;
  else{
    if(det>epsilon)s=saturar((uv*vw-vv*uw)/det);
    t=(uv*s+vw)/vv;
    if(t<0||t>1){
      t=saturar(t);
      if(uu>epsilon)s=saturar((uv*t-uw)/uu);
    }
  }
  p.copy(a.a).addScaledVector(u,s);
  q.copy(b.a).addScaledVector(v,t);
}

function visible(nodo){
  for(let n=nodo;n;n=n.parent)if(!n.visible)return false;
  return true;
}

export function crearSeparacion(volumenes,buscar){
  const cuerpos=new Map(volumenes.map(v=>[v.nodo,capsula(v,buscar(v.nodo))]));
  const pares=[];
  for(const a of cuerpos.values())for(const nombre of a.datos.contra??[]){
    const b=cuerpos.get(nombre);
    if(!a.nodo.parent||a.nodo.getObjectById(b.nodo.id))
      throw Error('El obstáculo no puede moverse con '+a.nodo.name+' · '+nombre);
    pares.push([a,b]);
  }
  const p=new Vector3(),q=new Vector3(),normal=new Vector3(),giro=new Quaternion();
  function resolver(a,b,aplicar){
    if(!visible(a.nodo)||!visible(b.nodo))return 0;
    a.situar();b.situar();cercanos(a,b,p,q);
    const distancia=normal.subVectors(p,q).length(),hueco=a.radio+b.radio-distancia;
    if(!aplicar||hueco<1e-5)return hueco;
    if(distancia<1e-7){
      normal.crossVectors(a.eje,b.eje);
      if(normal.lengthSq()<epsilon){
        const eje=a.eje.lengthSq()>epsilon?a.eje:b.eje;
        normal.set(1,0,0);
        if(eje.lengthSq()>epsilon){
          if(Math.abs(eje.x)>.9*eje.length())normal.set(0,0,1);
          normal.cross(eje);
        }
      }
    }
    // El desplazamiento se obtiene en el espacio del padre, sin escalar la malla.
    q.copy(p).addScaledVector(normal.normalize(),hueco);
    const {nodo,datos}=a;
    nodo.parent.worldToLocal(p);nodo.parent.worldToLocal(q);
    if(datos.modo==='traslacion'){
      nodo.position.add(q.sub(p)).sub(a.origen).clampLength(0,datos.limite).add(a.origen);
    }else{
      p.sub(nodo.position);q.sub(nodo.position);
      if(p.lengthSq()<epsilon||q.lengthSq()<epsilon)return hueco;
      giro.setFromUnitVectors(p.normalize(),q.normalize());
      nodo.quaternion.premultiply(giro);
      const angulo=a.base.angleTo(nodo.quaternion);
      if(angulo>datos.limite)nodo.quaternion.slerp(a.base,1-datos.limite/angulo);
    }
    nodo.updateWorldMatrix(false,true);
    return hueco;
  }
  return function separar(){
    for(const a of cuerpos.values()){
      a.base.copy(a.nodo.quaternion);a.origen.copy(a.nodo.position);
    }
    for(let i=0;i<6;i++){
      let cambio=false;
      for(const [a,b] of pares)if(resolver(a,b,true)>1e-5)cambio=true;
      if(!cambio)break;
    }
    const pendientes=[];
    for(const [a,b] of pares){
      const metros=resolver(a,b,false);
      if(metros>.0001)pendientes.push({nodo:a.nodo.name,contra:b.nodo.name,metros});
    }
    return pendientes;
  };
}
