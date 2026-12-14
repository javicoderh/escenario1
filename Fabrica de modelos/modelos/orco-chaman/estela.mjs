import * as THREE from 'three';
import {cargarEdicion} from '../../blender/geometria.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {ataques} from './baston.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const shader=materialesGLSL(import.meta.url,fuentes);
const {smoothstep}=THREE.MathUtils;
const inicio=8, fin=23, cuadros=30;

// El combate deja de muestrear al contacto. Conservar ese último marco mundial
// permite que la espuma se disipe allí aunque el personaje ya esté retrocediendo.
export function registrarEstela(rastro,frame,tiempo,variante,baston){
  rastro.marco??=new THREE.Matrix4();
  rastro.marco.copy(frame);
  rastro.tiempo=tiempo;
  rastro.accion=ataques[variante];
  rastro.baston=baston;
}

// La mesa de poses admite saltos de tiempo y reproducción en reversa.
export function recorridoGesto(modelo,accion){
  const muestras=[];
  for(let f=inicio;f<=fin;f++){
    modelo.posar(accion,f/cuadros);
    modelo.foco.updateWorldMatrix(true,false);
    const posicion=new THREE.Vector3(),giro=new THREE.Quaternion(),escala=new THREE.Vector3();
    modelo.foco.matrixWorld.decompose(posicion,giro,escala);
    muestras.push({posicion,giro,escala});
  }
  return {accion,muestras,baston:true};
}

export function crearEstela(){
  const g=new THREE.BufferGeometry();
  const material=shader('slash-agua',{
    transparent:true,depthWrite:false,vertexColors:true,
    uniforms:{tono:{value:new THREE.Color()},fase:{value:0},retirada:{value:0}},
  });
  const malla=new THREE.Mesh(g,material);
  malla.name='Slash de agua';
  malla.matrixAutoUpdate=false;
  malla.userData.noContact=true;
  malla.visible=false;
  let pistas;
  cargarEdicion().then(({slash})=>{
    if(!slash)return;
    g.copy(slash.geometry);
    pistas=slash.userData;
  }).catch(error=>console.warn('No se pudo cargar el arco de agua.',error));

  const ancla=new THREE.Matrix4();
  const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
  const otro=new THREE.Vector3(),giro=new THREE.Quaternion();
  function mostrar(rastro,ahora,duracion,jade){
    const fase=ahora/duracion, f=fase*cuadros-inicio;
    const pista=pistas?.[rastro.accion];
    malla.visible=false;
    if(!pista || f<=0 || f>=fin-inicio)return;
    const i=Math.floor(f), t=f-i;
    const edad=rastro.muestras ? 0 : (ahora-rastro.tiempo)/duracion;
    const retirada=Math.max(smoothstep(fase,.58,.7667),smoothstep(edad,0,.20));
    if(retirada>=1)return;
    if(rastro.muestras){
      const a=rastro.muestras[i], b=rastro.muestras[i+1];
      ancla.compose(p.lerpVectors(a.posicion,b.posicion,t),q.slerpQuaternions(a.giro,b.giro,t),
        s.lerpVectors(a.escala,b.escala,t));
    }else ancla.copy(rastro.marco);

    // Diez valores por clave de Blender: posición, cuaternión y escala local.
    // Tras un impacto sólo sigue avanzando la envolvente de la ola.
    const k=10*i;
    const rot=Math.max(0,f-edad*cuadros), j=10*Math.floor(rot);
    p.fromArray(pista,j).lerp(otro.fromArray(pista,j+10),rot%1);
    q.fromArray(pista,j+3).slerp(giro.fromArray(pista,j+13),rot%1);
    s.fromArray(pista,k+7).lerp(otro.fromArray(pista,k+17),t);
    s.multiplyScalar((rastro.baston?1:.72)*(1-.32*retirada));
    malla.matrix.compose(p,q,s).premultiply(ancla);
    malla.matrixWorldNeedsUpdate=true;
    material.uniforms.fase.value=fase;
    material.uniforms.retirada.value=retirada;
    material.uniforms.tono.value.set(jade?0x16ed9c:0x00f6ff);
    malla.visible=true;
  }
  return {malla,mostrar};
}
