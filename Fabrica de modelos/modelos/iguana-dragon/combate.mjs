import {MathUtils} from 'three';
import {lados} from './formas.mjs';
import {secuencia,movimiento} from './combo.mjs';

const {smoothstep:s,lerp}=MathUtils;
const ventana=(f,a,b,c,d)=>s(f,a,b)*(1-s(f,c,d));
export const IMPACTO_STOMP=.61;

// Coordenadas del apoyo en el plano de la raíz, antes de aplicar el
// desnivel y el giro sobre la punta. La misma trayectoria llega a Blender.
export function pisadas(accion,f,guardia){
  [accion,f]=movimiento(accion,f);
  const g=secuencia.find(a=>a.id===accion),stomp=accion==='stomp';
  const final=g?.mano==='ambas',largo=accion==='estocada';
  const abrir=ventana(f,.13,.48,.75,.99);
  const carga=ventana(f,0,.21,.28,.49);
  const acento=ventana(f,.24,.49,.57,.91);
  const caer=ventana(f,.26,.50,.79,1);
  const levantar=ventana(f,.16,.406,.49,IMPACTO_STOMP);
  const paso={};
  for(const [id,signo] of lados){
    const derecha=id==='R',ataca=g?.mano===id;
    const apoyo=paso[id]={x:signo*(.254+.035*guardia),z:signo*(.024+.13*guardia),height:0,
      yaw:-signo*.17,pitch:0};
    if(stomp){
      if(!derecha)continue;
      apoyo.x+=.135*ventana(f,.18,.43,.79,.98);
      apoyo.z-=.41*ventana(f,.16,.5,.79,.98);
      apoyo.height=.62*levantar+.063*ventana(f,.8,.87,.88,.98);
      apoyo.pitch=-.28*levantar;
      apoyo.yaw-=.19*levantar;
    }else if(final){
      apoyo.x+=signo*.092*caer;
      apoyo.z*=1-.59*caer;
      apoyo.height=.42*ventana(f,.18,.37,.39,.565)+.047*ventana(f,.8,.88,.89,1);
      apoyo.pitch=-.51*ventana(f,.17,.32,.39,.55);
      apoyo.yaw-=signo*.21*caer;
    }else if(g){
      // Un talón gira y el otro toma el suelo. La guardia recupera su
      // escalón durante la salida sin arrastrar el pie de apoyo.
      const avance=largo?.32:.103;
      if(ataca){
        apoyo.z-=avance*abrir;
        apoyo.height=(largo?.215:.044)*ventana(f,.055,.23,.258,.435)+.045*ventana(f,.74,.81,.85,.985);
        apoyo.yaw+=signo*(.11*acento-.08*carga);
      }else{
        apoyo.pitch=-.34*acento;
        apoyo.yaw-=signo*.19*acento;
      }
    }else if(accion==='giro'){
      apoyo.height=.09*Math.sin(Math.PI*s(f,derecha?0:.5,derecha?.5:1));
      apoyo.yaw-=.79*s(f,derecha?0:.5,derecha?.5:1);
    }
  }
  return paso;
}

export function boxeo(r,g,f,guardia,t,vuelo){
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  const base=guardia*(1-vuelo);
  const golpe=g?ventana(f,0,.15,.74,1):0;
  const libre=base*(1-golpe);
  // La guardia continúa al enlazar. El movimiento de cabeza es menor que
  // el de los hombros y queda centrado sobre el rival.
  h.position.y-=.049*libre;
  h.position.x+=.021*libre*Math.sin(t*4.5);
  h.rotation.y-=.18*libre;
  p.rotation.x-=.09*libre;
  c.rotation.y-=.14*libre;
  cabeza.rotation.y+=.32*libre;
  for(const [id,signo] of lados){
    const manoLibre=g&&g.mano!==id&&g.mano!=='ambas';
    const cubrir=Math.max(libre,manoLibre?golpe:0);
    const hombro=r['UpperArm'+id],codo=r['Forearm'+id],mano=r['Hand'+id];
    hombro.rotation.x=lerp(hombro.rotation.x,id==='L'?.72:.49,cubrir);
    hombro.rotation.z=lerp(hombro.rotation.z,signo*.21,cubrir);
    codo.rotation.x=lerp(codo.rotation.x,id==='L'?1.94:2.23,cubrir);
    codo.rotation.z=lerp(codo.rotation.z,-signo*.43,cubrir);
    mano.rotation.x=lerp(mano.rotation.x,.22,cubrir);
    mano.rotation.y=lerp(mano.rotation.y,-signo*.23,cubrir);
  }
  if(!g||g.mano==='ambas')return;
  const lado=g.mano==='R'?1:-1;
  const pivote=ventana(f,.16,.421,.52,.86);
  h.rotation.y+=lado*(.22*pivote-.13*ventana(f,0,.145,.19,.36));
  h.position.x+=lado*(.04*ventana(f,0,.18,.22,.39)-.059*pivote)*(1-vuelo);
  cabeza.rotation.y-=lado*.21*pivote;
}

export function pisoton(r,f){
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  const transferir=ventana(f,0,.29,.49,.66);
  const elevar=ventana(f,.16,.41,.49,IMPACTO_STOMP);
  const carga=ventana(f,0,.126,.16,.36);
  const impacto=ventana(f,.49,.686,.705,.99);
  const peso=ventana(f,0,.14,.72,1);
  h.position.x+=-.184*transferir+.068*impacto;
  h.position.y+=-.138*carga+.026*elevar-.225*impacto;
  h.position.z-=.104*impacto;
  h.rotation.set(-.09*carga-.1*impacto,-.23*elevar+.19*impacto,.16*elevar-.076*impacto);
  p.rotation.x+=-.17*carga+.095*elevar-.34*impacto;
  p.rotation.z+=.11*transferir;
  c.rotation.y+=.27*elevar-.23*impacto;
  cabeza.rotation.x+=.08*elevar+.21*impacto;
  for(const [id,signo] of lados){
    const brazo=r['UpperArm'+id],codo=r['Forearm'+id];
    brazo.rotation.x+=peso*(id==='R'?-.43:.63)+.37*impacto;
    brazo.rotation.z+=signo*(.47*peso+.61*elevar);
    codo.rotation.x+=.61*peso;
    r['Skirt'+id].rotation.x+=(id==='R'?1.31*elevar:.12*transferir)+.58*impacto;
    r['Skirt'+id].rotation.z+=signo*(.19*peso+.27*impacto);
    r['Ala'+id].rotation.z+=signo*(.3*elevar-.09*impacto);
    for(let j=0;j<4;j++){
      r['DedoPie'+j+id].rotation.x+=(id==='R'?-.26*elevar:.08*transferir)*(1-j*.1);
    }
  }
}
