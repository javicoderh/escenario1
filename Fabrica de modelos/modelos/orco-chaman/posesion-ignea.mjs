import * as THREE from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {auraIgnea} from '../guardian-espectral/materiales.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const shader=materialesGLSL(import.meta.url,fuentes);

// Agrupar todas las lenguas de fuego de una articulación en una sola malla.
// El shader abre cada franja hacia la cámara sin separar sus extremos del ala.
function llamaradas(llamas){
  const posiciones=[],uv=[],ejes=[],datos=[],indices=[];
  for(const {origen,eje,ancho,fase} of llamas){
    const k=posiciones.length/3;
    for(const [x,y] of [[-1,-.68],[1,-.68],[1,1.22],[-1,1.22]]){
      posiciones.push(origen.x,origen.y,origen.z);
      uv.push(x,y);
      ejes.push(eje.x,eje.y,eje.z);
      datos.push(ancho,fase);
    }
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('eje',new THREE.Float32BufferAttribute(ejes,3));
  g.setAttribute('datos',new THREE.Float32BufferAttribute(datos,2));
  g.setIndex(indices);
  return g;
}

export function crearPosesionIgnea(grupo,rig,wingEdges){
  const alas=[],pies=[];
  const capa=(padre,g,material,nombre,destino,orden)=>{
    const m=new THREE.Mesh(g,material);
    m.name=nombre;
    m.userData.noContact=true;
    m.visible=false;
    m.renderOrder=orden;
    padre.add(m);
    destino.push(m);
    return m;
  };

  // El barrido parte del engaste izquierdo y alcanza la última pluma derecha.
  // Para los pies nace simultáneamente debajo de cada empeine.
  const tiempo={value:0},expansion={value:0},origen={value:new THREE.Vector3()},radio={value:0};
  const brasas=shader('ascuas',{transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{tiempo,expansion,origen,radio,raquis:{value:0}}});
  const superficies=[];
  grupo.traverse(o=>{
    if(!o.isMesh)return;
    if(/^Sandalia [LR]$/.test(o.name))superficies.push([o,pies]);
    if(/^Wing(Arm|Wrist|Fingers)[LR] · (ornamentos|luz)$/.test(o.name))superficies.push([o,alas]);
  });
  for(const [m,destino] of superficies){
    const superficie=capa(m,m.geometry,brasas,'Fuego · '+m.name,destino,2);
    // El raquis y las gemas conservan una línea de luz sobre el rojo de la pluma.
    const luz=Number(m.name.endsWith(' · luz'));
    superficie.onBeforeRender=()=>{
      brasas.uniforms.raquis.value=luz;
      brasas.uniformsNeedUpdate=true;
    };
  }

  // La envoltura usa el mismo pulso, crestas y destellos que la fusión de jade.
  const aura=auraIgnea();
  const perfil=[[.47,-1],[.91,-.89],[1,-.65],[.97,-.39],[.84,-.12],
    [.76,.17],[.69,.53],[.60,.84],[.48,1.15],[.22,1.44]];
  const llama=new THREE.LatheGeometry(perfil.map(([r,y])=>new THREE.Vector2(r,y)),48);
  const fuego=shader('llamarada',{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{tiempo,expansion,origen,radio}});
  function encender(nodo,lenguas,destino){
    const m=capa(nodo,llamaradas(lenguas),fuego,'Llamaradas · '+nodo.name,destino,4);
    m.frustumCulled=false;
  }
  for(const {plumas} of wingEdges){
    const tramos=new Map();
    for(const [i,{nodo,base,punta}] of plumas.entries()){
      if(!tramos.has(nodo))tramos.set(nodo,[]);
      const eje=punta.clone().sub(base);
      // El halo nace a mitad de la pluma y la lengua rebasa la punta.
      const lengua=eje.clone().normalize().multiplyScalar(.23+.042*(i%3));
      lengua.y+=.084;
      tramos.get(nodo).push(
        {origen:base,eje,ancho:.185,fase:i*2.17},
        {origen:punta,eje:lengua,ancho:.14,fase:i*2.17+.83});
    }
    for(const [nodo,llamas] of tramos)encender(nodo,llamas,alas);
  }
  for(const s of ['L','R']){
    const pie=rig['Foot'+s];
    const sandalia=pie.getObjectByName('Sandalia '+s).geometry;
    if(!sandalia.boundingBox)sandalia.computeBoundingBox();
    const talon=capa(pie,llama,aura,'Llama de la sandalia '+s,pies,3);
    talon.scale.set(.153,.209,.273);
    // El perfil de la llama se expande desde Y = -1. Anclar esa base a la suela.
    talon.position.set(0,sandalia.boundingBox.min.y+talon.scale.y,-.067);
    // La corona sigue la suela durante la zancada y el mortal.
    const lenguas=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5,x=Math.cos(a),z=Math.sin(a);
      return {origen:new THREE.Vector3(.093*x,-.122,.153*z-.067),
        eje:new THREE.Vector3(.05*x,.23+.07*(i%3),.08+.095*z),
        ancho:.096,fase:i*2.4+(s==='L'?0:1.7)};
    });
    encender(pie,lenguas,pies);
    const gema=capa(rig['WingFingers'+s],llama,aura,'Llama del ala '+s,alas,3);
    gema.scale.set(.184,.214,.124);
    gema.position.set(0,.044,.088);
  }
  const engaste=rig.WingFingersL.getObjectByName('Engaste del zorro');
  const escala=new THREE.Vector3();
  return (t,fase)=>{
    const e=THREE.MathUtils.smoothstep(Math.abs(fase),.69,1);
    for(const m of pies)m.visible=e>0&&fase>0;
    for(const m of alas)m.visible=e>0&&fase<0;
    if(!e)return;
    tiempo.value=aura.uniforms.tiempo.value=t;
    expansion.value=aura.uniforms.expansion.value=e;
    if(fase<0){
      engaste.getWorldPosition(origen.value);
      radio.value=2.32*rig.Chest.getWorldScale(escala).x;
    }else radio.value=0;
  };
}
