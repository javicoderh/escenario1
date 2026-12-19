import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {disposeMeshes} from '../../../src/world-guides.js';
import {prepararDinamica} from '../../lib/dinamica.mjs';
import {montarControles} from '../../lib/montaje.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {construir,prepararPose} from './cuerpo.mjs';
import {bordeGuadana} from './filo.mjs';
import {cortesDeMesa,ventanas} from './cortes.mjs';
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
const tejidos=['piel','cuerno','cobre','tela','madera','filo','brasa','fuego','liso'];
export const duraciones=Object.fromEntries(Object.entries(ficha.poses).map(([k,p])=>[k,p.duracion]));
export const soltarLuna=ficha.estandar.estudios['media luna'].hitos[3][0];

export function cargaAtaque(accion,t){
  if(!ventanas[accion])return 0;
  const luna=accion==='media luna';
  const fin=luna?soltarLuna:accion==='verdugo'?.59:.51;
  return (luna?1:.56)*THREE.MathUtils.smoothstep(t,.04,fin-.1)*(1-THREE.MathUtils.smoothstep(t,fin,fin+.17));
}

export {bordeGuadana};

export function crearModelo({textura=null,original=false,partida=false}={}){
  const grupo=new THREE.Group();
  grupo.name='Modelo';
  let rig,dinamica,detalle,verCorte,retirado=false;
  const apoyo={peso:0,giro:new THREE.Quaternion()};
  const preparar=r=>prepararPose(r,apoyo);
  const reloj={value:0},carga={value:0},herida={value:0},apertura={value:1};
  function montar(gltf){
    if(retirado){if(gltf)disposeMeshes(gltf.scene);return;}
    if(!gltf){
      if(!original)throw Error('Falta exportar modelo.glb de Baphomet desde Blender.');
      construir(grupo);
    }
    else{
      const anteriores=new Set(),paleta=new Map();
      gltf.scene.traverse(o=>{
        o.name=o.userData.pieza??o.userData.name??o.name;
        if(!o.isMesh)return;
        anteriores.add(o.material);
        const tejido=o.name==='Ascuas'?9:tejidos.indexOf(o.userData.tejido);
        if(!paleta.has(tejido)){
          paleta.set(tejido,materiales('ascua',{vertexColors:true,uniforms:{
            reloj,carga,herida,tejido:{value:tejido},lamina:{value:textura},usarLamina:{value:textura?1:0},
          }}));
        }
        o.material=paleta.get(tejido);
        if(o.userData.luz)o.userData.noContact=true;
        const uv=o.geometry.attributes.uv;
        if(uv)for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
      });
      for(const m of anteriores)m.dispose();
      for(const hijo of gltf.scene.children.slice())grupo.add(hijo);
    }
    ({rig,dinamica,detalle}=montarControles(grupo,ficha,preparar,{original,materiales}));
    if(original)dinamica=prepararDinamica(grupo,ficha,preparar(rig));
    if(!original){
      const halo=materiales('mirada',{transparent:true,depthWrite:false,
        blending:THREE.AdditiveBlending,uniforms:{reloj,carga,apertura}});
      const plano=new THREE.PlaneGeometry(.405,.226);
      for(const s of [-1,1]){
        const ojo=new THREE.Mesh(plano,halo);
        ojo.name=s<0?'Halo del ojo L':'Halo del ojo R';
        ojo.position.set(s*.135,.008,-.352);
        ojo.rotation.set(0,Math.PI-s*.38,-s*.37,'YXZ');
        ojo.userData.noContact=true;
        ojo.raycast=()=>{};
        ojo.renderOrder=3;
        rig.Cabeza.add(ojo);
      }
    }
    if(!original&&!partida)verCorte=cortesDeMesa(grupo,bordeGuadana,soltarLuna);
    rig.Punta.userData.contactos=bordeGuadana.map(p=>({offset:p.clone().sub(bordeGuadana.at(-1)),radius:.21}));
    if(!original)rig.Asta.traverse(o=>{if(o.isMesh)o.userData.noContact=true;});
  }
  const archivo=original?null:leerGLB();
  if(!archivo)montar(null);
  return {grupo,listo:archivo?archivo.then(montar):Promise.resolve(),
    combinaciones:{'media luna':{'Sello encendido':{carga:1}}},
    get rig(){return rig;},
    get dinamica(){return dinamica;},
    get detalle(){return detalle;},
    posar(accion,fase,opciones={}){
      reloj.value=opciones.tiempo??fase*(duraciones[accion]??1);
      if(accion==='combo de guadaña'){
        let segundos=fase*duraciones[accion];
        accion='siega';
        while(segundos>duraciones[accion]&&ventanas[accion].next){
          segundos-=duraciones[accion];accion=ventanas[accion].next;
        }
        fase=Math.min(1,segundos/duraciones[accion]);
      }
      herida.value=opciones.estado?.impacto??0;
      carga.value=opciones.estado?.carga??cargaAtaque(accion,fase);
      // En el lote de Blender avanzar con el mismo paso de física que en partida.
      if(original&&fase===0)dinamica.reiniciar();
      dinamica?.posar(accion,fase,{delta:original?1/30:undefined,...opciones,
        estado:{...opciones.estado,carga:carga.value}});
      // El suelo detiene el hachazo también después del resorte del tronco.
      if(rig&&apoyo.peso){
        rig.Espina.quaternion.slerp(apoyo.giro,apoyo.peso);
        rig.Espina.updateWorldMatrix(false,true);
      }
      if(rig)apertura.value=THREE.MathUtils.clamp((rig.ParpadoL.position.y+.019)/.041,0,1);
      verCorte?.(accion,fase,reloj.value,duraciones[accion]);
    },
    liberar(){retirado=true;detalle?.restaurar();disposeMeshes(grupo);}};
}
