import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeMeshes} from '../../../src/world-guides.js';
import {montarControles} from '../../lib/montaje.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {delinear} from '../../lib/taller.mjs';
import {construir,prepararPose} from './cuerpo.mjs';
import {electricidad} from './electricidad.mjs';
import {lengua} from './movimiento.mjs';
import {prepararCola} from './cola.mjs';
import {secuencia} from './combo.mjs';
import {muestraReaccion,variantesReaccion} from '../../lib/reaccion.mjs';
import {muestraAcrobacia} from '../../lib/acrobacia.mjs';
import ficha from './perfil.mjs';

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
for(const accion of ['stomp','languetazo','aliento']){
  combinaciones[accion]={...variantes,'Salida a guardia':{guardia:1,electrica:false,carga:0}};
}
for(const accion of ['tijera','combo de garras']){
  combinaciones[accion]={...variantes,'Tijera fallida':{falloTijera:true,electrica:false,carga:0}};
}
combinaciones.tormenta={
  'Salida a guardia':{guardia:1,electrica:true},
  'Renovar en combate':{guardia:1,electrica:true,cargaInicial:1},
};
combinaciones['reacción al golpe']=variantesReaccion;
combinaciones['combo de garras']['En vuelo']={garraAerea:true,electrica:false};
for(const accion of ['zarpazo','tijera']){
  combinaciones[accion]={...combinaciones[accion],'Aterrizaje en el corte':{garraAerea:true,aterrizar:true,electrica:false}};
}

// En la mesa fijamos el apoyo en la mitad del corte para comparar las dos
// garras. En partida lo determina el terreno, sea cual sea la fase del golpe.
function muestraGarraAerea(accion,f,pose){
  const segundos=f*ficha.poses[accion].duracion;
  const batido=segundos/ficha.poses.vuelo.duracion;
  if(!pose.aterrizar)return {...pose,vuelo:1,batido};
  const edad=(f-.5)*ficha.poses[accion].duracion;
  const u=THREE.MathUtils.clamp(.2+edad/ficha.poses.aterrizaje.duracion,0,1);
  const caida=muestraAcrobacia('aterrizaje',u);
  return {...pose,enTierra:edad>=0,vuelo:Math.exp(-8*Math.max(0,edad)),batido,
    alturaVuelo:caida.altura,sueloCola:()=>0,
    fisica:{landing:caida.recepcion,compression:caida.compresion,
      reach:edad<0?THREE.MathUtils.smoothstep(edad,-.21,-.025):0}};
}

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
      let pose=opciones.estado?{...opciones,...opciones.estado}:opciones;
      if(!pose.enJuego&&pose.garraAerea)pose=muestraGarraAerea(accion,fase,pose);
      if(accion==='tormenta'){
        const encender=THREE.MathUtils.smoothstep(fase,.12,.48);
        pose={...pose,carga:THREE.MathUtils.lerp(pose.cargaInicial??0,1,encender)};
      }
      if(!pose.enJuego&&accion==='reacción al golpe'){
        pose={...pose,reaccion:muestraReaccion(accion,fase,'dragon',pose),guardia:1};
      }
      dinamica?.posar(accion,fase,pose);
      // El apoyo en el terreno se calcula una sola vez tras los subpasos del taller.
      if(rig)pose.apoyar?.(rig);
      cola?.(accion,fase,pose);
      // Resolver boca, uñas y pisada tras el último apoyo y antes del efecto.
      if(rig && pose.enJuego){
        pose.emitir?.(pose);
        if(accion==='languetazo')lengua(rig,fase,pose.objetivo,!!pose.aciertoLengua);
      }
      rayos?.(accion,fase,pose);
    },
    liberar(){retirado=true;detalle?.restaurar();disposeMeshes(grupo);}};
}
