import {Group,DoubleSide,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {montarControles} from './montaje.mjs';
import {materialesGLSL} from './glsl.mjs';
import {disposeMeshes} from '../../src/world-guides.js';

const shaders=import.meta.env?import.meta.glob(['./shaders/selva.*.glsl','./shaders/aviso.*.glsl'],{eager:true,query:'?raw',import:'default'}):null;
const pintar=materialesGLSL(import.meta.url,shaders);
export const materialAviso=opciones=>pintar('aviso',opciones);

async function abrir(url,archivos){
  const loader=new GLTFLoader();
  if(archivos)return loader.loadAsync(await archivos['./modelo.glb']());
  const bytes=process.getBuiltinModule('node:fs').readFileSync(new URL('./modelo.glb',url));
  return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
}

// Una carga por especie. La geometría se comparte y las articulaciones y
// uniformes pertenecen a cada ejemplar, incluso cuando dos arrancan a la vez.
export function especie(url,archivos,fuentes,ficha,prepararPose){
  const materiales=materialesGLSL(url,fuentes);
  let carga;
  return function crearModelo({original=false}={}){
    const grupo=new Group(),paleta=new Map();
    grupo.name=ficha.nombre;
    let controles,retirado=false;
    const luz={value:0},herida={value:0},agua={value:0},centro=new Vector3();
    function montar({scene}){
      if(retirado)return;
      const replica=scene.clone(true);
      replica.traverse(o=>{
        o.name=o.userData.pieza??o.name;
        if(!o.isMesh)return;
        const k=o.userData.acabado??'laca',fino=k==='saco'||k==='vitral';
        if(!paleta.has(k))paleta.set(k,pintar('selva',{vertexColors:true,defines:{[k.toUpperCase()]:1},
          uniforms:{carga:luz,herida,nivel:agua},transparent:fino,depthWrite:!fino,
          ...(fino?{side:DoubleSide,forceSinglePass:true}:{})}));
        o.material=paleta.get(k);
      });
      grupo.add(...replica.children.slice());
      controles=montarControles(grupo,ficha,prepararPose,{original,materiales});
      posar('reposo',0);
    }
    function posar(accion,fase,opciones={}){
      if(!controles)return;
      controles.dinamica.posar(accion,fase,opciones);
      const rig=controles.rig;
      herida.value=opciones.estado?.herida??0;
      luz.value=rig.Centro.userData.luz??0;
      if(rig.SacoI)agua.value=rig.SacoI.getWorldPosition(centro).y+.09*luz.value-.05;
    }
    carga??=abrir(url,archivos).catch(error=>{carga=null;throw error;});
    return {grupo,posar,listo:carga.then(montar),
      get rig(){return controles?.rig;},get detalle(){return controles?.detalle;},
      get dinamica(){return controles?.dinamica;},
      liberar(){
        retirado=true;
        controles?.detalle?.restaurar();
        disposeMeshes(grupo);
      }};
  };
}
