import {MathUtils,Vector3,Quaternion} from 'three';
import {lados} from './formas.mjs';

export const secuencia=[
  {id:'zarpazo',nombre:'Zarpazo derecho',mano:'R',fuerza:.94,ritmo:.80},
  {id:'reves',nombre:'Revés izquierdo',mano:'L',fuerza:.97,ritmo:.75},
  {id:'ascendente',nombre:'Garra ascendente',mano:'R',fuerza:1.08,ritmo:1},
  {id:'estocada',nombre:'Estocada',mano:'L',fuerza:1.04,ritmo:1.05},
  {id:'tijera',nombre:'Tijera del trueno',mano:'ambas',fuerza:1.42,ritmo:1.40},
];
export function movimiento(accion,f){
  if(accion!=='combo de garras')return [accion,f];
  // Los cinco tiempos siguen sumando cinco intervalos de ataque.
  let paso=f*5;
  for(const g of secuencia){
    if(paso<=g.ritmo||g===secuencia.at(-1))return [g.id,Math.min(1,paso/g.ritmo)];
    paso-=g.ritmo;
  }
}
const {smoothstep,lerp}=MathUtils;
const pulso=(f,a,b,c,d)=>smoothstep(f,a,b)*(1-smoothstep(f,c,d));

// Corregir el arco en el momento de contacto desde el hombro. El punto usado
// por el juego es la punta de la uña central de la mano que conduce el golpe.
export function orientar(r,id,blanco,peso){
  if(!peso)return;
  const brazo=r['UpperArm'+id],padre=brazo.parent,codo=r['Forearm'+id];
  const objetivo=padre.worldToLocal(blanco.clone()).sub(brazo.position);
  if(objetivo.lengthSq()<.01)return;
  // Acortar el radio de la zarpada al llegar a un blanco cercano, conservando
  // la longitud de los dos segmentos y el plano de flexión del codo.
  const punta=r['Uña1'+id];
  const tramo=brazo.worldToLocal(punta.getWorldPosition(new Vector3())).sub(codo.position);
  const a=codo.position.length(),b=tramo.length();
  const eje=codo.position.clone().normalize(),normal=new Vector3().crossVectors(eje,tramo);
  const angulo=Math.acos(MathUtils.clamp((objetivo.lengthSq()-a*a-b*b)/(2*a*b),-.91,.998));
  if(normal.lengthSq()>.00001){
    const ajuste=new Quaternion().setFromAxisAngle(normal.normalize(),peso*(angulo-eje.angleTo(tramo)));
    codo.quaternion.premultiply(ajuste);
  }
  const actual=padre.worldToLocal(punta.getWorldPosition(new Vector3())).sub(brazo.position);
  const q=new Quaternion().setFromUnitVectors(actual.normalize(),objetivo.normalize());
  brazo.quaternion.slerp(q.multiply(brazo.quaternion),peso);
}
export function coreografia(r,g,f,blanco,vuelo){
  const carga=pulso(f,0,.22,.27,.48),golpe=pulso(f,.26,.5,.56,.88);
  const salida=pulso(f,.49,.68,.72,1),base=pulso(f,0,.17,.79,1);
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  const alto=g.id==='ascendente',fondo=g.id==='estocada',doble=g.mano==='ambas';
  const salto=doble?pulso(f,.18,.36,.38,.56)*(1-vuelo):0;
  const hundir=alto?.18*carga:doble?.12*carga+.16*salida:fondo?.08*golpe:0;
  h.position.y+=.36*salto+.046*salida*Number(alto)-hundir;
  h.position.z-=fondo?.19*golpe:doble?.16*salto:.065*golpe;
  h.position.x+=(alto?.13*carga:fondo?-.09*golpe:0);
  p.rotation.x+=alto?-.26*carga+.23*salida:fondo?-.19*golpe:doble?.22*salto-.34*salida:0;
  if(doble){
    for(const n of [h,p,c,cabeza]){
      n.rotation.y*=1-base;
      n.rotation.z*=1-base;
    }
  }
  for(const [id,s] of lados){
    const pie=r['Foot'+id],muslo=r['Thigh'+id],tibia=r['Shin'+id];
    const armado=r['UpperArm'+id],codo=r['Forearm'+id],mano=r['Hand'+id];
    const activo=doble||id===g.mano;
    const rodilla=activo&&fondo?pulso(f,.03,.22,.25,.43):0;
    const paso=(activo?1:-1)*(fondo?.41:.19)*golpe*(1-vuelo);
    const flex=hundir*2.3+.57*rodilla+.35*salto;
    muslo.rotation.x+=flex+paso+.4*rodilla;
    tibia.rotation.x-=2*flex;
    pie.rotation.x+=flex-paso-.4*rodilla-.4*salto;
    r['Skirt'+id].rotation.x+=.6*flex+.32*paso;
    if(!activo)continue;
    if(alto){
      armado.rotation.x+=-.88*carga+1.97*salida;
      codo.rotation.x+=.35*salida-.38*carga;
      mano.rotation.y-=s*1.6*base;
    }
    if(fondo){
      armado.rotation.z*=1-.85*base;
      armado.rotation.x+=.62*salida;
      codo.rotation.x+=.57*carga;
      mano.rotation.y-=s*1.12*base;
    }
    if(doble){
      const arriba=pulso(f,.07,.3,.36,.52);
      armado.rotation.set(lerp(armado.rotation.x,1.3,base)+1.32*arriba-.88*salida,
        s*(.45*golpe+.68*salida),lerp(armado.rotation.z,s*.32,base)+s*(.83*arriba-.47*golpe-.58*salida),'YXZ');
      codo.rotation.set(lerp(codo.rotation.x,.37,base)+.29*arriba-.31*golpe,0,lerp(codo.rotation.z,-s*.1,base));
      mano.rotation.set(mano.rotation.x*(1-base),lerp(mano.rotation.y,s*1.31,base),0);
      r['Abanico'+id].rotation.y*=(1-salto);
      r['Abanico'+id].rotation.z+=s*.83*salto;
    }
    if(blanco)orientar(r,id,blanco,pulso(f,.32,.49,.51,.67));
  }
}
