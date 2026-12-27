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

// Banda entre la corona y el mango. Guardar los extremos en el mundo hace
// que el rastro conserve la curva del giro aunque el portador se desplace.
export function registrarPaso(rastro,marco,fase){
  if(fase<(rastro.accion==='remate' ? .12 : .28) || fase>.69)return;
  const huella=rastro.huella ??= [];
  if(huella.length>1 && fase-huella.at(-2).fase<1/120)huella.pop();
  huella.push({fase,punta:new THREE.Vector3(0,.085,0).applyMatrix4(marco),
    base:new THREE.Vector3(0,rastro.accion==='remate'?-.46:-.29,0).applyMatrix4(marco)});
}

// La mesa de poses admite saltos de tiempo y reproducción en reversa.
export function recorridoGesto(modelo,accion,secuencia,estado){
  const muestras=[];
  const ruta={accion,muestras,baston:true};
  const contacto=!!(secuencia||estado?.contacto);
  for(let f=3;f<=fin;f++){
    const fase=f/cuadros;
    if(secuencia)modelo.posar(secuencia.nombre,(secuencia.indice+fase)/secuencia.total);
    else modelo.posar(accion,fase,{estado});
    modelo.foco.updateWorldMatrix(true,false);
    if(!contacto || fase<=.5)registrarPaso(ruta,modelo.foco.matrixWorld,fase);
    if(f<inicio)continue;
    const posicion=new THREE.Vector3(),giro=new THREE.Quaternion(),escala=new THREE.Vector3();
    modelo.foco.matrixWorld.decompose(posicion,giro,escala);
    muestras.push({posicion,giro,escala});
  }
  if(contacto){
    const centro=muestras[15-inicio].posicion;
    ruta.impacto={point:centro,direction:centro.clone().sub(muestras[14-inicio].posicion).normalize(),
      variant:ataques.indexOf(accion),strength:1,blocked:estado?.contacto==='bloqueo'};
  }
  return ruta;
}

function crearBanda(tono){
  const geometria=new THREE.BufferGeometry(),indices=[];
  const vertices=new THREE.BufferAttribute(new Float32Array(64*3),3).setUsage(THREE.DynamicDrawUsage);
  const uv=new THREE.BufferAttribute(new Float32Array(64*2),2).setUsage(THREE.DynamicDrawUsage);
  for(let k=0;k<62;k+=2)indices.push(k,k+1,k+2,k+1,k+3,k+2);
  geometria.setIndex(indices);
  geometria.setAttribute('position',vertices);
  geometria.setAttribute('uv',uv);
  const material=shader('surco',{transparent:true,depthWrite:false,side:THREE.DoubleSide,
    forceSinglePass:true,uniforms:{tono,fase:{value:0}}});
  const banda=new THREE.Mesh(geometria,material);
  banda.name='Recorrido del aro';
  banda.frustumCulled=false;
  banda.userData.noContact=true;
  banda.visible=false;
  function trazar(rastro,fase){
    banda.visible=false;
    if(!rastro.huella)return;
    const ancho=rastro.accion==='remate' ? .225 : .145;
    let n=0;
    for(const {punta,base,fase:f} of rastro.huella){
      if(f>fase || f<fase-ancho || n>=64)continue;
      const u=1-(fase-f)/ancho;
      vertices.setXYZ(n,punta.x,punta.y,punta.z);
      vertices.setXYZ(n+1,base.x,base.y,base.z);
      uv.setXY(n,u,0);uv.setXY(n+1,u,1);
      n+=2;
    }
    if(n<4)return;
    banda.visible=true;
    material.uniforms.fase.value=fase;
    geometria.setDrawRange(0,(n-2)*3);
    vertices.needsUpdate=uv.needsUpdate=true;
  }
  return {banda,trazar};
}

export function crearEstela(){
  const g=new THREE.BufferGeometry();
  const material=shader('slash-agua',{
    transparent:true,depthWrite:false,vertexColors:true,
    uniforms:{tono:{value:new THREE.Color()},fase:{value:0},retirada:{value:0}},
  });
  const malla=new THREE.Mesh(g,material);
  const {banda,trazar}=crearBanda(material.uniforms.tono);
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
    material.uniforms.tono.value.set(jade?0x16ed9c:0x00f6ff);
    trazar(rastro,fase);
    // Las escenas anteriores al giro solo traen cuatro pistas.
    const remate=rastro.accion==='remate';
    const pista=pistas?.[rastro.accion] ?? (remate && pistas?.barrido);
    malla.visible=false;
    if(!pista || f<=0 || f>=fin-inicio)return;
    const i=Math.floor(f), t=f-i;
    const edad=rastro.impacto ? Math.max(0,fase-.5) : rastro.muestras ? 0 : (ahora-rastro.tiempo)/duracion;
    const retirada=Math.max(smoothstep(fase,.58,.7667),smoothstep(edad,0,.20));
    if(retirada>=1)return;
    if(rastro.muestras){
      const j=rastro.impacto ? Math.min(i,15-inicio) : i;
      const a=rastro.muestras[j], b=rastro.muestras[rastro.impacto && i>=15-inicio ? j : j+1];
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
    if(remate && !pistas.remate)s.x*=1.18;
    malla.matrix.compose(p,q,s).premultiply(ancla);
    malla.matrixWorldNeedsUpdate=true;
    material.uniforms.fase.value=fase;
    material.uniforms.retirada.value=retirada;
    malla.visible=true;
  }
  function ocultar(){malla.visible=banda.visible=false;}
  return {malla,banda,mostrar,ocultar};
}
