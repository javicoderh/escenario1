import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Vector3} from 'three';

export async function leerEdicion(bytes){
  const data=ArrayBuffer.isView(bytes)?bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength):bytes;
  const {scene}=await new GLTFLoader().parseAsync(data,'');
  const piezas=new Map(),zonas=[];
  let slash;
  scene.traverse(obj=>{
    const {pieza,contacto,radio}=obj.userData;
    if(obj.isMesh && obj.userData.slash_agua) slash=obj;
    if(pieza && obj.isMesh){
      if(piezas.has(pieza)) throw Error('Pieza duplicada en Blender · '+pieza);
      piezas.set(pieza,obj);
    }
    if(Number.isInteger(contacto)){
      const radius=radio*Math.max(...obj.scale.toArray().map(Math.abs));
      if(!(radius>0 && radius<=.25) || obj.position.length()>1.4) throw Error('Revisa '+obj.name);
      zonas.push({offset:obj.position.clone(),radius});
    }
  });
  if(!zonas.length) throw Error('El bastón necesita puntos de contacto.');
  return {piezas,zonas,slash};
}

// Blender entrega superficies locales. Los grupos, la cinemática, los efectos
// y los materiales del juego siguen perteneciendo a cada instancia del modelo.
export function vinculos(grupo){
  const lista=[];
  grupo.traverseVisible(mesh=>{
    if(!mesh.isMesh || mesh.name.startsWith('Tinta · ') || mesh.name==='Fuego turquesa' || mesh.parent.name.startsWith('Ascua ')) return;
    mesh.updateMatrix();
    lista.push({mesh,inversa:mesh.matrix.clone().invert()});
  });
  return lista;
}

export function aplicarEdicion(lista,foco,{piezas,zonas}){
  const cambios=[];
  for(const {mesh,inversa} of lista){
    const pieza=piezas.get(mesh.name);
    if(!pieza) throw Error('Falta una pieza del chamán · '+mesh.name);
    const g=pieza.geometry.clone();
    // El GLB tiene el origen UV arriba. El atlas del juego se carga con
    // TextureLoader y espera el origen abajo, igual que la malla inicial.
    const uv=g.attributes.uv;
    if(uv) for(let i=0;i<uv.count;i++) uv.setY(i,1-uv.getY(i));
    if(g.attributes._acabado) g.setAttribute('acabado',g.attributes._acabado);
    for(const attr of ['position','normal','color','acabado','uv']){
      if(attr==='uv' && !mesh.material.map) continue;
      if(mesh.geometry.attributes[attr] && !g.attributes[attr]) throw Error(mesh.name+' · falta '+attr);
    }
    g.applyMatrix4(inversa.clone().multiply(pieza.matrix));
    cambios.push([mesh,g]);
    const tinta=mesh.parent.getObjectByName('Tinta · '+mesh.name);
    if(tinta){
      const borde=g.clone(), {position,normal}=borde.attributes;
      const v=new Vector3(),n=new Vector3();
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).addScaledVector(n.fromBufferAttribute(normal,i),.013);
        position.setXYZ(i,v.x,v.y,v.z);
      }
      cambios.push([tinta,borde]);
    }
  }
  for(const [mesh,g] of cambios){
    for(const hijo of mesh.children)if(hijo.geometry===mesh.geometry) hijo.geometry=g;
    mesh.geometry.dispose();mesh.geometry=g;
  }
  foco.userData.contactos=zonas;
}

let carga;
export function cargarEdicion(){
  carga??=cargar();
  return carga;
}

async function cargar(){
  const ruta=new URL('../modelos/orco-chaman/modelo.glb',import.meta.url);
  if(ruta.protocol==='file:') return leerEdicion(process.getBuiltinModule('node:fs').readFileSync(ruta));
  const respuesta=await fetch(ruta);
  if(!respuesta.ok) throw Error('No se pudo cargar el chamán · '+respuesta.status);
  return leerEdicion(await respuesta.arrayBuffer());
}
