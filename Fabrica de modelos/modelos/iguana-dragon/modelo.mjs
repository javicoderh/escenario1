import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeMeshes} from '../../../src/world-guides.js';
import {montarControles} from '../../lib/montaje.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {delinear} from '../../lib/taller.mjs';
import {construir,prepararPose} from './cuerpo.mjs';
import {electricidad} from './electricidad.mjs';
import {prepararCola} from './cola.mjs';
import {secuencia} from './combo.mjs';
import ficha from './ficha.json' with {type:'json'};

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const materiales=materialesGLSL(import.meta.url,fuentes);
const variantes={
  'Garras naturales · nivel 1':{electrica:false,carga:0},
  'Garras eléctricas · nivel 6':{electrica:true,carga:0},
  'Cuerpo de tormenta · nivel 10':{electrica:true,carga:1},
};
const combinaciones=Object.fromEntries(['reposo','caminata','sprint','vuelo','Mind Focus','salto','aterrizaje','mortal direccional','giro','combo de garras',
  ...secuencia.map(g=>g.id),'languetazo','aliento','stomp'].map(nombre=>[nombre,variantes]));
const archivos=import.meta.env
  ? import.meta.glob('./modelo.glb',{query:'?url',import:'default'})
  : null;

function leerGLB(){
  if(archivos){
    const cargar=archivos['./modelo.glb'];
    return cargar?.().then(url=>new GLTFLoader().loadAsync(url));
  }
  const modulo=import.meta.url;
  const ruta=new URL('./modelo.glb',modulo);
  const fs=process.getBuiltinModule('node:fs');
  if(!fs.existsSync(ruta))return;
  const datos=fs.readFileSync(ruta);
  return new GLTFLoader().parseAsync(datos.buffer.slice(datos.byteOffset,datos.byteOffset+datos.byteLength),'');
}

// El proyecto de Blender aporta las mallas, colores y pivotes. Los shaders,
// animaciones y la textura prestada por el visor permanecen en Three.js.
export function crearModelo({textura=null,original=false}={}){
  const grupo=new THREE.Group();
  grupo.name='Modelo';
  let rig,dinamica,detalle,cola,rayos,retirado=false;
  function montar(gltf){
    if(retirado){if(gltf)disposeMeshes(gltf.scene);return;}
    if(!gltf)construir(grupo,textura);
    else{
      const anteriores=new Set(),paleta=new Map();
      gltf.scene.traverse(o=>{
        o.name=o.userData.pieza??o.userData.name??o.name;
        if(!o.isMesh)return;
        anteriores.add(o.material);
        const {tono,atlas,luz}=o.userData;
        const vertexColors=!!o.geometry.attributes.color;
        const clave=JSON.stringify([tono,atlas,luz,vertexColors]);
        if(!paleta.has(clave)){
          const color=tono?new THREE.Color().fromArray(tono):new THREE.Color(0xffffff);
          const base={color,vertexColors,map:atlas?textura:null};
          paleta.set(clave,luz?new THREE.MeshBasicMaterial({...base,toneMapped:false})
            :delinear(new THREE.MeshStandardMaterial({...base,roughness:.63,metalness:.06})));
        }
        o.material=paleta.get(clave);
        const uv=o.geometry.attributes.uv;
        if(uv)for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
      });
      for(const m of anteriores)m.dispose();
      for(const hijo of gltf.scene.children.slice())grupo.add(hijo);
    }
    ({rig,dinamica,detalle}=montarControles(grupo,ficha,prepararPose,{original,materiales}));
    cola=prepararCola(rig,ficha.poses);
    if(!original)rayos=electricidad(grupo,rig,materiales);
  }
  const carga=original?null:leerGLB();
  if(!carga)montar(null);
  return {grupo,listo:carga?carga.then(montar,error=>{
      console.warn('Se usa el esculpido local del guerrero iguana.',error);
      montar(null);
    }):Promise.resolve(),
    combinaciones,
    get rig(){return rig;},
    get dinamica(){return dinamica;},
    get detalle(){return detalle;},
    posar(accion,fase,opciones={}){
      const pose=opciones.estado?{...opciones,...opciones.estado}:opciones;
      dinamica?.posar(accion,fase,pose);
      // El apoyo en el terreno se calcula una sola vez tras los subpasos del taller.
      if(rig)pose.apoyar?.(rig);
      cola?.(accion,fase,pose);
      rayos?.(accion,fase,pose);
    },
    liberar(){retirado=true;detalle?.restaurar();disposeMeshes(grupo);}};
}
