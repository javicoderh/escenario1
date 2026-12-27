import {MathUtils,Quaternion,Vector3} from 'three';
import {faseMortal} from '../../lib/acrobacia.mjs';
import {flexionarDedo,nombresDedos} from '../../lib/manos.mjs';
import {createLotusPose} from '../../../src/character-lotus-pose.js';
import {lados} from './formas.mjs';

const {lerp,smoothstep:suave}=MathUtils;
const vuelta=Math.PI*2;
const arco=(f,a,b,c,d)=>suave(f,a,b)*(1-suave(f,c,d));

// La mano de apoyo se recoge antes del corte. La que corta extiende
// primero el índice, separa las uñas y frena desde el borde del meñique.
export function articular(r,id,s,t,f,golpe,activa,canal,guardia,marcha,loto,gesto){
  const mano=gesto?.manos?.[id];
  for(const [j,nombre] of nombresDedos.entries()){
    const atraso=j*.018;
    const liberar=activa?arco(f,.16+atraso,.37+atraso,.55-atraso,.82-atraso):0;
    const base=.075+j*.032+.03*Math.sin(1.9*t-j*.43)+.15*guardia+.19*marcha;
    const recoger=golpe?arco(f,.01,.21,.68,.99)*(activa?.18:.32):0;
    const cierre=lerp((base+recoger)*(1-liberar)*(1-.79*canal),[.39,.15,.19,.24,.49][j],loto);
    flexionarDedo(r,id,nombre,mano?.[nombre]??cierre);
    if(j===4)continue;
    const nudillo=r['Nudillos'+nombre+id];
    nudillo.rotation.x=(1.5-j)*(.042+.12*liberar+.071*canal+.051*loto);
    nudillo.rotation.y=s*(1.5-j)*(.058+.085*liberar);
    r['Falanges'+nombre+id].rotation.z+=s*.17*liberar;
  }
}

export function batir(r,id,s,{fase,vuelo,potencia,freno,avance,banco,rechazo,recepcion,
  respirar,carrera,cargar,expandir,loto,cierre}){
  const raiz=r['Ala'+id].rotation,mano=r['Abanico'+id].rotation;
  const descenso=-Math.cos(fase),recobro=(1-descenso)*.5;
  const empuje=vuelo*(1-cierre);
  // La muñeca nace 54 grados por encima del hombro. Neutralizar ese ángulo
  // en vuelo. El descenso coincide con el máximo de fuerza a fase pi.
  const altura=-.94+(.67+.15*potencia+.05*freno)*Math.sin(fase)+s*banco*.55;
  raiz.set(
    lerp(.044*respirar+.13*carrera+.09*cargar,.12+.22*avance+.14*descenso,empuje),
    -s*lerp(.07+.17*carrera+.35*loto,.13+.24*recobro+.16*avance,empuje),
    s*(lerp(.028*respirar+.08*expandir+.12*loto,altura,empuje)+.24*rechazo-.14*recepcion),
    'YXZ');
  // Las varillas ceden al invertir el movimiento. En el recobro se
  // presentan de canto y el abanico se barre hacia la espalda.
  const retardo=1.03+.21*potencia;
  mano.set(
    lerp(-.09-.12*carrera,.21*Math.cos(fase-.8),empuje),
    -s*lerp(.74*(1-expandir)+.045*respirar+.08*carrera+.35*loto,.44*recobro-.08*freno,empuje),
    s*lerp(.04*expandir+.31*loto,1.92+.34*Math.sin(fase-retardo)+.12*freno,empuje),
    'YZX');
  raiz.y=lerp(raiz.y,-s*1.21,cierre);
  raiz.z=lerp(raiz.z,-s*.43,cierre);
  mano.y=lerp(mano.y,-s*.42,cierre);
  mano.z=lerp(mano.z,s*.52,cierre);
}

export function prepararPostura(r){
  const loto=createLotusPose(r,{claws:true});
  const giro=new Quaternion(),direccion=new Vector3();
  function plegar(progress,respirar){
    if(progress<=0)return;
    loto(progress,respirar);
    const abrir=suave(progress,.12,.78),reposar=suave(progress,.35,.96);
    r.Spine.rotation.x+=.015*reposar*respirar;
    r.Head.rotation.x+=.14*reposar;
    r.Lazo.rotation.x=lerp(r.Lazo.rotation.x,1.46,abrir);
    r.Lazo.scale.y=1-.43*abrir;
    for(const [id,s] of lados){
      const frontal=r['Skirt'+id],dorso=r['SedaDorsal'+id];
      // Las piezas de tela se abren en el costado y caen a ambos lados.
      frontal.rotation.set(lerp(frontal.rotation.x,.18,abrir),-s*.43*abrir,s*lerp(.04,1.29,abrir),'YXZ');
      dorso.rotation.set(-1.23*abrir,-s*.35*abrir,s*.48*abrir,'YXZ');
      frontal.scale.y=dorso.scale.y=1-.34*abrir;
      const brazo=r['UpperArm'+id],ante=r['Forearm'+id],mano=r['Hand'+id];
      brazo.rotation.set(lerp(brazo.rotation.x,-.10,reposar),0,s*lerp(.32,.38,reposar),'ZXY');
      ante.rotation.set(lerp(ante.rotation.x,.87,reposar),0,-s*lerp(.07,.47,reposar),'ZXY');
      mano.rotation.set(.68*reposar,s*.42*reposar,-s*1.5*reposar,'XYZ');
    }
  }
  function rodar(f,eje){
    if(!eje)return;
    direccion.copy(eje).normalize();
    giro.setFromAxisAngle(direccion,vuelta*faseMortal(f));
    r.Hips.quaternion.premultiply(giro);
  }
  return {plegar,rodar};
}
