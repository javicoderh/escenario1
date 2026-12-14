import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {taller} from './taller.mjs';
import {volumen} from './construccion.mjs';
import {fuentesGLSL,materialesGLSL} from './glsl.mjs';
import {disposeMeshes} from '../../src/world-guides.js';

export const v=(...p)=>new T.Vector3(...p),lados=[['L',-1],['R',1]],tau=Math.PI*2;
export const {lerp,smoothstep:ss,clamp}=T.MathUtils;
export const pulso=(u,a,b,c)=>ss(u,a,b)*(1-ss(u,b,c));
const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const leer=fuentesGLSL(import.meta.url,fuentes);
const modelos=import.meta.env?import.meta.glob('../modelos/*/modelo.glb',{query:'?url',import:'default'}):null;
const cache=new Map();
export function cargarSuperficies(id){
  if(!cache.has(id))cache.set(id,leerSuperficies(id));
  return cache.get(id);
}

async function leerSuperficies(id){
  const clave='../modelos/'+id+'/modelo.glb',loader=new GLTFLoader();
  let gltf;
  if(modelos){
    if(!modelos[clave])return;
    gltf=await loader.loadAsync(await modelos[clave]());
  }else{
    const fs=process.getBuiltinModule('node:fs'),archivo=new URL(clave,import.meta.url);
    if(!fs.existsSync(archivo))return;
    const b=fs.readFileSync(archivo);
    gltf=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  }
  const piezas=new Map();
  gltf.scene.traverse(o=>{
    if(o.isMesh&&o.userData.pieza)piezas.set(o.userData.pieza,o);
  });
  return piezas;
}

// El mismo conjunto de mallas locales se edita por separado en Blender y
// se dibuja en una sola piel en el juego. El UV conserva la dirección de fibra.
function unirPiel(partes,editadas){
  const geos=partes.map(({nombre,indice,matriz,perfil,base})=>{
    const cambio=editadas?.get(nombre);
    const geo=cambio?.geometry??base;
    if(!geo)throw Error('Falta la superficie '+nombre);
    const g=geo.index?geo.toNonIndexed():geo.clone();
    if(cambio)g.applyMatrix4(cambio.matrix);
    g.applyMatrix4(matriz);
    for(const attr of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(attr))g.deleteAttribute(attr);
    const n=g.attributes.position.count,c=g.attributes.color,uv=g.attributes.uv;
    const ids=new Uint16Array(n*4),pesos=new Float32Array(n*4),tipo=new Float32Array(n*3),rgb=new Float32Array(n*3);
    for(let i=0;i<n;i++){
      ids[4*i]=indice;pesos[4*i]=1;tipo.set(perfil,3*i);
      if(c)rgb.set([c.getX(i),c.getY(i),c.getZ(i)],3*i);else rgb.fill(1,3*i,3*i+3);
      if(uv&&cambio)uv.setY(i,1-uv.getY(i));
    }
    if(!uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
    g.setAttribute('skinWeight',new T.BufferAttribute(pesos,4));
    g.setAttribute('detalle',new T.BufferAttribute(tipo,3));
    return g;
  });
  const g=mergeGeometries(geos);
  geos.forEach(x=>x.dispose());
  return g;
}

export function figura(nombre){
  const grupo=new T.Group(),rig=Object.create(null),t=taller(null),huesos=[];
  grupo.name=nombre;
  function eje(p,n,x=0,y=0,z=0){
    const b=new T.Bone();b.name=n;b.position.set(x,y,z);p.add(b);huesos.push(b);rig[n]=b;return b;
  }
  function masa(p,color,filas,n=10){t.pieza(p,volumen(filas,{segmentos:n}),color);}
  function gema(p,color,x,y,z,w,h,d,brilla=false){
    t.pieza(p,new T.OctahedronGeometry(1).scale(w,h,d).translate(x,y,z),color,brilla);
  }
  // Secciones perpendiculares con radio variable. U rodea el mechón y V sigue su caída.
  function curva(p,c,puntos,radios,luz=false,lados=7){
    const linea=new T.CatmullRomCurve3(puntos.map(a=>v(...a)));
    const pasos=(puntos.length-1)*3;
    const g=new T.TubeGeometry(linea,pasos,1,lados,false),a=g.attributes.position,uv=g.attributes.uv;
    const centro=v(),q=v();
    for(let i=0;i<=pasos;i++){
      const u=i/pasos,fr=u*(radios.length-1),k=Math.min(radios.length-2,Math.floor(fr));
      const r=lerp(radios[k],radios[k+1],fr-k);
      linea.getPointAt(u,centro);
      for(let j=0;j<=lados;j++){
        const ix=i*(lados+1)+j;
        q.fromBufferAttribute(a,ix).sub(centro).multiplyScalar(r).add(centro);
        a.setXYZ(ix,q.x,q.y,q.z);uv.setXY(ix,j/lados,u);
      }
    }
    g.computeVertexNormals();t.pieza(p,g,c,luz);
  }
  const barra=(p,c,a,b,ra,rb=ra,n=8)=>{
    const dir=v(...b).sub(v(...a)),medio=v(...a).lerp(v(...b),.5);
    const g=new T.CylinderGeometry(rb,ra,dir.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize())).translate(...medio.toArray());
    t.pieza(p,g,c);
  };
  function terminar({id,original,url,glsl,posar,extras={},perfil=()=>[.004,0]}){
    t.unir();
    let vivo=true,piel,contorno,esqueleto;
    const api={grupo,rig,posar,...extras,liberar(){
      vivo=false;esqueleto?.dispose();disposeMeshes(grupo);
    },cancelarCarga(){vivo=false;}};
    if(original){api.listo=Promise.resolve();return api;}
    grupo.updateMatrixWorld(true);
    const partes=[],materiales=new Set();
    huesos.forEach((b,indice)=>{
      for(const o of [...b.children]){
        if(!o.isMesh||o.userData.noContact)continue;
        const [ancho,pelo]=perfil(b.name);
        partes.push({nombre:o.name,base:o.geometry,matriz:o.matrixWorld.clone(),indice,
          perfil:o.material.isMeshBasicMaterial?[0,0,1]:[ancho,pelo,0]});
        b.remove(o);materiales.add(o.material);
      }
    });
    materiales.forEach(m=>m.dispose());
    const geometria=unirPiel(partes);
    const base=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.045,side:T.DoubleSide});
    base.onBeforeCompile=s=>{
      s.vertexShader='attribute vec3 detalle; varying vec4 trazo;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n trazo=vec4(uv,detalle.yz);');
      s.fragmentShader='varying vec4 trazo;\n'+s.fragmentShader.replace('#include <opaque_fragment>',leer('figura.frag'));
    };
    const tinta=materialesGLSL(url,glsl)('tinta',{side:T.BackSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:1});
    piel=new T.SkinnedMesh(geometria,base);piel.name='Piel de '+nombre;
    contorno=new T.SkinnedMesh(geometria,tinta);contorno.name='Tinta · '+nombre;contorno.userData.noContact=true;
    for(const b of [...grupo.children])if(b.isBone)piel.add(b);
    grupo.add(piel,contorno);
    esqueleto=new T.Skeleton(huesos);piel.bind(esqueleto);contorno.bind(esqueleto,piel.bindMatrix);
    for(const m of [piel,contorno])m.boundingSphere=new T.Sphere(v(0,1,0),2.65);
    api.mesh=piel;
    api.listo=cargarSuperficies(id).then(editadas=>{
      if(vivo&&editadas){
        const nueva=unirPiel(partes,editadas);
        piel.geometry=contorno.geometry=nueva;geometria.dispose();
      }
    }).finally(()=>{for(const p of partes)p.base.dispose();partes.length=0;});
    posar('reposo',0);
    return api;
  }
  return {grupo,rig,t,eje,masa,gema,curva,barra,terminar,...t};
}
