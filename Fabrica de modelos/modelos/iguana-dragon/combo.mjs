import {MathUtils,Vector3,Quaternion} from 'three';
import {lados} from './formas.mjs';

export const FIN_BARRIDO_GARRAS=.72;

// Cruce en radianes desde el frente hacia la derecha local. La pausa
// (segundos) y el frenado del receptor solo se aplican al tocar.
export const secuencia=[
  {id:'zarpazo',nombre:'Zarpazo derecho',mano:'R',fuerza:.94,ritmo:.80,empuje:.62,elevacion:.025,
    cruce:-.42,pausa:.032,frenado:1.16},
  {id:'reves',nombre:'Revés izquierdo',mano:'L',fuerza:.97,ritmo:.75,empuje:.7,elevacion:.055,
    cruce:.49,pausa:.036,frenado:1.12},
  {id:'ascendente',nombre:'Garra ascendente',mano:'R',fuerza:1.08,ritmo:1,empuje:.87,elevacion:.58,
    cruce:-.14,pausa:.046,frenado:1.08},
  {id:'estocada',nombre:'Estocada',mano:'L',fuerza:1.04,ritmo:1.05,empuje:1.05,elevacion:.04,
    cruce:0,pausa:.034,frenado:1.04},
  {id:'tijera',nombre:'Tijera del trueno',mano:'ambas',fuerza:1.42,ritmo:1.40,empuje:1.5,elevacion:.12,
    cruce:0,pausa:.068,frenado:.92},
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

// Peso hacia la izquierda para retirar el pie derecho. Repartir la carga
// entre las dos plantas al cruzar el 90 % y soltar el pie izquierdo.
export function balanceTijera(f){
  return -pulso(f,FIN_BARRIDO_GARRAS,.8,.845,.925)+.8*pulso(f,.87,.935,.95,1);
}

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
export function coreografia(r,g,f,blanco,vuelo,{blancoBajo=0,rechazo=0,falloTijera=false,garraAerea=false,compresion=0}={}){
  const carga=pulso(f,0,.22,.27,.48),golpe=pulso(f,.26,.5,.56,.88);
  const salida=pulso(f,.49,.68,.72,1),base=pulso(f,0,.17,.79,1);
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  const alto=g.id==='ascendente',fondo=g.id==='estocada',doble=g.mano==='ambas';
  // Un corte en vacío sigue bajando cuando ya pasó la última oportunidad
  // de contacto. Las piernas reciben el peso mientras la mirada sigue al frente.
  const pasar=doble&&falloTijera?pulso(f,FIN_BARRIDO_GARRAS,.79,.8,.925):0;
  const pasoEnTierra=garraAerea?0:1-vuelo;
  const balance=doble&&falloTijera?balanceTijera(f)*pasoEnTierra:0;
  const salto=doble?pulso(f,.18,.36,.38,.56)*pasoEnTierra:0;
  const hundir=alto?.18*carga:doble?.12*carga+.16*salida:fondo?.08*golpe:0;
  const apoyo=garraAerea?1-vuelo:1;
  h.position.y+=.36*salto+.046*salida*Number(alto)*apoyo;
  h.position.z-=fondo?.19*golpe:doble?.16*salto:.065*golpe;
  h.position.z-=.043*pasar*(1-vuelo);
  p.rotation.x-=.105*pasar;
  cabeza.rotation.x+=.09*pasar;
  h.position.x+=alto?.13*carga:fondo?-.09*golpe:.064*balance;
  p.rotation.x+=alto?-.26*carga+.23*salida:fondo?-.19*golpe:doble?.22*salto-.34*salida:0;
  if(doble){
    for(const n of [h,p,c,cabeza]){
      n.rotation.y*=1-base;
      n.rotation.z*=1-base;
    }
    h.rotation.z-=.06*balance;
    c.rotation.z+=.06*balance;
  }
  // Seguir un blanco bajo desde la cadera. La tijera espera al descenso
  // para conservar su altura de vuelo. Las suelas las resuelve el terreno.
  const agache=blancoBajo*(1-vuelo)*pulso(f,doble ? .37 : .06,doble ? .51 : .34,.57,.91);
  // Las piernas ya cedieron al recibir el vuelo. Añadir solo lo que falta
  // para alcanzar la postura de ataque y mantener la altura durante el batido.
  const flexion=hundir*apoyo+agache*(alto?.066:.114)+.036*pasar*(1-vuelo);
  h.position.y-=Math.max(0,flexion-compresion);
  p.rotation.x-=agache*.13;
  cabeza.rotation.x+=agache*.057;
  // El brazo y las alas ceden solo cuando la uña encuentra resistencia.
  c.rotation.x+=.047*rechazo;
  cabeza.rotation.x-=.028*rechazo;
  for(const [id,s] of lados){
    const pie=r['Foot'+id],muslo=r['Thigh'+id],tibia=r['Shin'+id];
    const armado=r['UpperArm'+id],codo=r['Forearm'+id],mano=r['Hand'+id];
    const activo=doble||id===g.mano;
    const rodilla=activo&&fondo?pulso(f,.03,.22,.25,.43):0;
    const paso=(activo?1:-1)*(fondo?.41:.19)*golpe*pasoEnTierra;
    const flex=hundir*2.3+.57*rodilla+.35*salto;
    muslo.rotation.x+=flex+paso+.4*rodilla;
    tibia.rotation.x-=2*flex;
    pie.rotation.x+=flex-paso-.4*rodilla-.4*salto;
    r['Skirt'+id].rotation.x+=.6*flex+.32*paso;
    r['Ala'+id].rotation.z+=s*.105*rechazo;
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
      armado.rotation.set(lerp(armado.rotation.x,1.3,base)+1.32*arriba-.88*salida-.13*pasar,
        s*(.45*golpe+.68*salida),lerp(armado.rotation.z,s*.32,base)+s*(.83*arriba-.47*golpe-.58*salida),'YXZ');
      codo.rotation.set(lerp(codo.rotation.x,.37,base)+.29*arriba-.31*golpe,0,lerp(codo.rotation.z,-s*.1,base));
      mano.rotation.set(mano.rotation.x*(1-base),lerp(mano.rotation.y,s*1.31,base),0);
      if(falloTijera){
        // La izquierda sale por encima del cruce. La derecha abre el codo
        // por fuera y se pliega bajo el mentón al terminar el segundo paso.
        const izquierda=id==='L';
        const abrir=izquierda?pulso(f,.755,.845,.86,.97):pulso(f,.805,.89,.9,.99);
        armado.rotation.x+=(izquierda?.27:.055)*abrir;
        armado.rotation.y-=s*.23*abrir;
        armado.rotation.z+=s*(izquierda?.27:.36)*abrir;
        codo.rotation.x+=(izquierda?.38:.24)*abrir;
        mano.rotation.y-=s*.32*abrir;
        // Abrir al frenar y plegar las varillas después de la raíz del ala.
        r['Ala'+id].rotation.z+=s*.17*pasar*(1-vuelo)+.085*balance;
        r['Abanico'+id].rotation.y+=s*.46*pulso(f,.745,.835,.86,.985)*(1-vuelo);
      }
      r['Abanico'+id].rotation.y*=(1-salto);
      r['Abanico'+id].rotation.z+=s*.83*salto;
    }
    codo.rotation.x+=.18*rechazo;
    mano.rotation.z+=s*.12*rechazo;
    if(blanco)orientar(r,id,blanco,pulso(f,.32,.49,.51,.67));
  }
}
