import * as THREE from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const shader=materialesGLSL(import.meta.url,fuentes);

// Grosor en unidades locales de la pieza. La cabeza del guardián usa radios,
// mientras que los pivotes del orco están en metros.
function ancho(nombre){
  if(nombre==='Rostro')return .038;
  if(nombre==='Torso')return .014;
  if(nombre==='Head · ornamentos')return .0042;
  if(nombre==='Coleta · ornamentos'||nombre==='Barba blanca')return .007;
  if(/^(UpperArm|Forearm)[LR] · ornamentos$/.test(nombre))return .010;
  if(/^Hand[LR] · ornamentos$/.test(nombre))return .005;
  if(/^(Nudillos|Falanges|Yemas|Pulgar|YemaPulgar)[LR] · ornamentos$/.test(nombre))return .0026;
  if(/^(Bombacho|Pliegues de pantorrilla|Faja y pantalón)/.test(nombre))return .013;
  if(/^(Greba|Sandalia|Frente de seda|Dorso de seda)/.test(nombre))return .007;
  if(/^Wing.*ornamentos$/.test(nombre))return .009;
  return 0;
}

export function delinearSilueta(grupo){
  const tinta=shader('tinta',{uniforms:{grosor:{value:0}},side:THREE.BackSide,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const piezas=[];
  grupo.traverseVisible(o=>{if(o.isMesh && ancho(o.name)) piezas.push(o);});
  for(const malla of piezas){
    const grosor=ancho(malla.name);
    malla.userData.grosor=grosor;
    // Compartir los buffers con el cuerpo. La expansión ocurre en el vértice,
    // una vez que se conoce la orientación real de la cámara.
    const borde=new THREE.Mesh(malla.geometry,tinta);
    borde.name='Tinta · silueta de '+malla.name;
    borde.userData.noContact=true;
    borde.renderOrder=1;
    borde.onBeforeRender=()=>{
      tinta.uniforms.grosor.value=grosor;
      tinta.uniformsNeedUpdate=true;
    };
    malla.add(borde);
  }
}
