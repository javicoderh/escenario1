import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeMeshes} from '../../../src/world-guides.js';
import {montarControles} from '../../lib/montaje.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {delinear} from '../../lib/taller.mjs';
import {construir,prepararPose} from './cuerpo.mjs';
import ficha from './ficha.json' with {type:'json'};

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const materiales=materialesGLSL(import.meta.url,fuentes);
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
  let rig,dinamica,detalle,retirado=false;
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
    ({rig,dinamica,detalle}=montarControles(grupo,ficha,prepararPose,{original,materiales,
      cabello:new Map(), // Nombre de malla → {inicio,fin} según la caída del mechón.
    }));
  }
  const carga=original?null:leerGLB();
  if(!carga)montar(null);
  return {grupo,listo:carga?carga.then(montar):Promise.resolve(),
    // Por acción, asocia cada nombre de variante con el estado que leerá prepararPose.
    combinaciones:{},
    get rig(){return rig;},
    get dinamica(){return dinamica;},
    get detalle(){return detalle;},
    posar(...args){dinamica?.posar(...args);},
    liberar(){retirado=true;detalle?.restaurar();disposeMeshes(grupo);}};
}
