import * as T from 'three';
import {materialesGLSL} from './glsl.mjs';
const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const shader=materialesGLSL(import.meta.url,fuentes);
export const colores={heal:0x61ffc9,orb:0x77caff,disparo:0xffbe58,doble:0xff813d,tripleShot:0xff503e,evasion:0x80ffe2,
  ánima:0xc551ff,alzar:0x47ffb5,boneWard:0xb5ffcf,graveCurse:0xff508f,soulEdge:0x8d78ff};
export function sello(padre,nombre){
  const grupo=new T.Group(),color=new T.Color(),u={color:{value:color},tiempo:{value:0},fuerza:{value:0},puntas:{value:6}};
  grupo.name=nombre;grupo.visible=false;grupo.scale.setScalar(.00001);grupo.userData.noContact=true;padre.add(grupo);
  const ajustes={depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false};
  const aro=new T.Mesh(new T.PlaneGeometry(2,2),shader('sello',{...ajustes,side:T.DoubleSide,uniforms:u}));
  const polvo=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(ajustes),18);
  polvo.frustumCulled=false;grupo.add(aro,polvo);
  for(const o of [aro,polvo]){o.userData.noContact=true;o.raycast=()=>{};}
  const m=new T.Object3D();
  return {grupo,actualizar(tipo,tiempo,fuerza,radio,alto=1){
    grupo.visible=fuerza>.001;
    grupo.scale.setScalar(grupo.visible?1:.00001);
    aro.scale.setScalar(radio);
    if(!grupo.visible)return;
    color.setHex(colores[tipo]??0xffb460);
    u.tiempo.value=tiempo;u.fuerza.value=fuerza;
    u.puntas.value=tipo==='tripleShot'?3:tipo==='graveCurse'?5:tipo==='soulEdge'?4:8;
    polvo.material.color.copy(color);polvo.material.opacity=fuerza;
    for(let i=0;i<18;i++){
      const fase=(i*.618+tiempo*(.77+.05*(i%3)))%1;
      const a=i*2.4+tiempo*2.8+fase,dist=radio*(.57+.31*Math.sin(3.14*fase));
      m.position.set(Math.cos(a)*dist,Math.sin(a)*dist,alto*fase);
      const s=(.01+.029*radio)*Math.sin(Math.PI*fase);
      m.scale.set(s,s,s*3);m.rotation.set(.1,.14*Math.cos(a),a);m.updateMatrix();
      polvo.setMatrixAt(i,m.matrix);
    }
    polvo.instanceMatrix.needsUpdate=true;
  }};
}
