import {Box3,Vector3} from 'three';

export function indexarPiezas(grupo){
  const nombres=new Map();
  grupo.traverse(o=>{if(o.name)nombres.set(o.name,nombres.has(o.name)?null:o);});
  return nombres;
}

// Usa los mismos grupos de material y límites de dibujo para costes y contactos.
export function porRango(malla,visitar){
  const g=malla.geometry,p=g.getAttribute('position');
  if(!p||malla.isInstancedMesh&&!malla.count)return;
  const total=g.index?.count??p.count;
  const inicio=g.drawRange.start,fin=Math.min(total,inicio+g.drawRange.count);
  function incluir(material,desde,hasta){
    const a=Math.max(inicio,desde),b=Math.min(fin,hasta);
    if(material?.visible&&b-a>=3)visitar(a,b,material);
  }
  if(Array.isArray(malla.material)){
    for(const r of g.groups)incluir(malla.material[r.materialIndex],r.start,r.start+r.count);
  }else incluir(malla.material,0,total);
}

// Los recursos compartidos cuentan una vez. Cada envío de malla aporta sus triángulos.
export function costeVisible(grupo,visitar,capas){
  const materiales=new Set(),geometrias=new Set();
  let triangulos=0,mallas=0,pasadas=0;
  grupo.traverseVisible(obj=>{
    if(!obj.isMesh||capas&&!capas.test(obj.layers))return;
    const antes=pasadas;
    porRango(obj,(inicio,fin,material)=>{
      materiales.add(material);
      pasadas++;
      triangulos+=Math.floor((fin-inicio)/3)*(obj.isInstancedMesh?obj.count:1);
    });
    if(pasadas===antes)return;
    geometrias.add(obj.geometry);mallas++;
    visitar?.(obj);
  });
  return {triangulos,mallas,pasadas,geometrias:geometrias.size,materiales:materiales.size};
}

// Geometría fuente, antes de aplicar piel, morfos o desplazamientos del shader.
export function triangulosSinArea(malla){
  const g=malla.geometry,p=g.getAttribute('position');
  const a=new Vector3(),b=new Vector3(),c=new Vector3();
  const leer=(v,i)=>v.fromBufferAttribute(p,g.index?g.index.getX(i):i);
  let cantidad=0;
  porRango(malla,(inicio,fin)=>{
    for(let i=inicio;i+2<fin;i+=3){
      leer(a,i);leer(b,i+1);leer(c,i+2);
      if(b.sub(a).cross(c.sub(a)).lengthSq()===0)cantidad++;
    }
  });
  return cantidad;
}

export function medir(grupo){
  grupo.updateMatrixWorld(true);
  const caja=new Box3(),punto=new Vector3();
  const coste=costeVisible(grupo,obj=>{
    if(obj.isInstancedMesh){
      obj.computeBoundingBox();caja.union(obj.boundingBox.clone().applyMatrix4(obj.matrixWorld));
    }else{
      // Los efectos reutilizan el búfer. Solo cuentan los vértices de los
      // triángulos que se dibujan en esta pose, una vez por índice.
      const {index,attributes}=obj.geometry;
      const vistos=index?new Uint8Array(attributes.position.count):null;
      porRango(obj,(inicio,fin)=>{
        for(let i=inicio;i<fin;i++){
          const j=index?index.getX(i):i;
          if(vistos){
            if(vistos[j])continue;
            vistos[j]=1;
          }
          caja.expandByPoint(obj.getVertexPosition(j,punto).applyMatrix4(obj.matrixWorld));
        }
      });
    }
  });
  const size=caja.getSize(new Vector3());
  return {ancho:size.x,alto:size.y,fondo:size.z,...coste};
}
