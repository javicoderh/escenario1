import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeMeshes} from '../../../src/world-guides.js';
import {montarControles} from '../../lib/montaje.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {prepararPose} from './cuerpo.mjs';
import {crearEfectos,mostrarEnMesa} from './efectos.mjs';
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
    return cargar().then(url=>new GLTFLoader().loadAsync(url));
  }
  const modulo=import.meta.url;
  const ruta=new URL('./modelo.glb',modulo);
  const fs=process.getBuiltinModule('node:fs');
  const datos=fs.readFileSync(ruta);
  return new GLTFLoader().parseAsync(datos.buffer.slice(datos.byteOffset,datos.byteOffset+datos.byteLength),'');
}

// El proyecto de Blender aporta las mallas, colores y pivotes. Los shaders,
// animaciones y la pátina permanecen en Three.js.
export function crearModelo({original=false,partida=false}={}){
  const grupo=new THREE.Group();
  grupo.name='Modelo';
  let rig,dinamica,detalle,mesa,boca,retirado=false;
  function boquilla(){
    const inferior=rig.FiloI.getWorldPosition(new THREE.Vector3());
    const superior=rig.MunecaI.localToWorld(new THREE.Vector3(.37,-.05,-.82));
    return inferior.lerp(superior,.5);
  }
  const herida={value:0},resonancia={value:0};
  function montar(gltf){
    if(retirado){disposeMeshes(gltf.scene);return;}
    const anteriores=new Set(),paleta=new Map();
    gltf.scene.traverse(o=>{
      o.name=o.userData.pieza??o.name;
      if(!o.isMesh)return;
      anteriores.add(o.material);
      const campana=Number(o.name==='Bronce');
      if(!paleta.has(campana))paleta.set(campana,materiales('coraza',{
        vertexColors:true,uniforms:{campana:{value:campana},herida,resonancia},
      }));
      o.material=paleta.get(campana);
    });
    for(const m of anteriores)m.dispose();
    for(const hijo of gltf.scene.children.slice())grupo.add(hijo);
    ({rig,dinamica,detalle}=montarControles(grupo,ficha,prepararPose,{original,materiales}));
  }
  return {grupo,listo:leerGLB().then(montar),
    boquilla,combinaciones:{},
    get rig(){return rig;},
    get dinamica(){return dinamica;},
    get detalle(){return detalle;},
    posar(accion,fase,opciones={}){
      herida.value=opciones.estado?.herida??0;
      resonancia.value=accion==='campanada'?Math.sin(Math.PI*fase)**2:
        accion==='liberacion'?THREE.MathUtils.smoothstep(fase,0,.34):0;
      if(!dinamica)return;
      const vista=!original&&!partida&&['pinza','carrera','chorro','campanada','liberacion'].includes(accion);
      if(vista && accion==='chorro' && !boca){
        dinamica.posar('chorro',.5);
        boca=grupo.worldToLocal(boquilla());
      }
      dinamica.posar(accion,fase,opciones);
      if(vista){
        mesa??=crearEfectos(()=>0);
        if(!mesa.grupo.parent)grupo.add(mesa.grupo);
        mostrarEnMesa(mesa,accion,fase,boca);
      }else mesa?.grupo.removeFromParent();
    },
    liberar(){retirado=true;mesa?.liberar();detalle?.restaurar();disposeMeshes(grupo);}};
}
