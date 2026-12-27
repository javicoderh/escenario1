import {MathUtils,Vector3} from 'three';

const {clamp,damp,lerp,smoothstep:ss}=MathUtils;
const frente=new Vector3(-1,0,0);
const lados=[['R',1],['L',-1]];
const pulso=(f,a,b,c)=>ss(f,a,b)*(1-ss(f,b,c));
export const cierreMortal=f=>ss(f,.035,.22)*(1-ss(f,.73,.98));

// Integral de una velocidad angular que crece al recoger las rodillas y
// decrece al abrir el cuerpo. El eje viene del desplazamiento, no de la cámara.
export function faseMortal(f){
  const t=clamp((f-.06)/.88,0,1),r=.26;
  if(t<r)return t*t/(2*r*(1-r));
  if(t>1-r)return 1-(1-t)**2/(2*r*(1-r));
  return (t-r*.5)/(1-r);
}

// La navegación ya gira y eleva la raíz. Aquí sólo se distribuye la inercia
// sobre las articulaciones. Un paso iniciado acaba incluso si se suelta el giro.
export function crearTransicion(){
  let giro=0,lado=0,paso=1,angulo=0,caida=0,edad=1,fuerza=0;
  return ({dt,delta,activo,grounded,jumping,verticalSpeed,arrival=Infinity,motion,speed,mortal,eje})=>{
    if(!activo&&!mortal){
      giro=lado=angulo=caida=0;
      paso=edad=1;
      return null;
    }
    const enPie=grounded && !mortal;
    const cambio=enPie?Math.atan2(Math.sin(delta),Math.cos(delta)):0;
    giro=damp(giro,dt?clamp(cambio/(dt*3.4),-1,1):0,14,dt);
    if(!enPie||speed>.85){
      angulo=lado=0;
      paso=1;
    }else{
      angulo+=cambio;
      if(paso===1 && Math.abs(angulo)>.16){
        lado=-Math.sign(angulo);
        angulo=0;
        paso=0;
      }
      paso=Math.min(1,paso+dt/.36);
    }
    if(grounded&&caida>0){
      fuerza=clamp(caida/8.2,.25,1.55);
      edad=0;
    }else edad+=dt;
    caida=jumping?Math.max(0,-verticalSpeed):0;
    const f=clamp(edad/.32,0,1);
    const recepcion=motion?.landing??(grounded?fuerza*pulso(f,0,.31,1):0);
    const extension=motion?.reach??(caida>0?1-ss(arrival,.025,.21):0);
    const impulso=motion?.push??(jumping?ss(verticalSpeed,5.3,8.2):0);
    const apice=jumping?1-ss(Math.abs(verticalSpeed),0,8.2):0;
    return {giro:enPie?giro:0,paso:paso<1?lado*Math.sin(2*Math.PI*paso)*(1-ss(speed,.08,.85)):0,
      altura:0,rumbo:0,impulso,recepcion,extension,apice,
      compresion:motion?.compression??.133*recepcion,
      progreso:mortal?.visualProgress??mortal?.progress??0,eje};
  };
}

// La mesa recorre el arco completo. En partida la física comunica los mismos
// hitos a partir de la velocidad vertical y de la distancia al suelo.
export function muestraAcrobacia(accion,f){
  const giro=accion==='giro',cae=accion==='aterrizaje',mortal=accion==='mortal direccional';
  if(!giro&&!cae&&!mortal&&accion!=='salto')return null;
  const u=giro||cae?0:mortal?f:clamp((f-.13)/.87,0,1);
  const carga=accion==='salto'?pulso(f,0,.067,.13):0;
  const impulso=mortal?1-ss(f,0,.12):accion==='salto'?pulso(f,.067,.13,.28):0;
  const recepcion=cae?pulso(f,.2,.46,1):0;
  return {giro:giro?-pulso(f,0,.38,1):0,paso:giro?Math.sin(2*Math.PI*f):0,
    rumbo:giro?-.79*ss(f,.1,.9):0,altura:cae?.42*(1-ss(f,0,.2)):4*1.87*u*(1-u),
    compresion:.115*carga+.14*recepcion,impulso,recepcion,
    apice:1-ss(Math.abs(2*u-1),0,1),extension:cae?1-ss(f,.2,.36):ss(u,.78,1),
    progreso:mortal?Math.min(1,f/.825):0,eje:mortal?frente:null};
}

// Referencia sobre plano para los tres bípedos de botas o sandalias.
// La flexión parte de la longitud real de las dos piezas de cada pierna.
export function prepararMuestra(r,a,base){
  const cierre=cierreMortal(a.progreso);
  r.Hips.position.y=base+a.altura-a.compresion;
  r.Spine.rotation.x-=.65*a.compresion+.95*cierre;
  r.Chest.rotation.x-=.38*cierre;
  r.Head.rotation.x-=.74*cierre;
  for(const [l,s] of lados){
    const muslo=r['Thigh'+l],tibia=r['Shin'+l],pie=r['Foot'+l];
    const flex=Math.acos(clamp((base-.163-a.compresion)/(tibia.position.length()+pie.position.length()),0,1));
    // Antes del despegue y en la toma de contacto la planta aún está
    // apoyada. Extender la rodilla sólo con espacio para la punta del pie.
    const libre=ss(a.altura,0,.21);
    const k=lerp(flex,.15,libre*Math.max(a.impulso,a.extension));
    muslo.rotation.set(k+.55*a.apice,0,s*.09);
    tibia.rotation.set(-2*k-.8*a.apice,0,0);
    pie.rotation.set(k-libre*(.31*a.impulso+.12*a.extension+.35*a.apice),0,-s*.09);
  }
}

const perfiles={
  archer:{lado:1,giro:1.08,rodilla:.44,torso:.23},
  necromancer:{lado:-1,giro:.77,rodilla:.32,torso:.14},
  shaman:{lado:-1,giro:.86,rodilla:.34,torso:.21},
  dragon:{lado:1,giro:.94,rodilla:.41,torso:.28},
};

export function articularTransicion(r,a,clase,{apoyos=false}={}){
  if(!a)return;
  const perfil=perfiles[clase],elfa=clase==='archer'||clase==='necromancer';
  const {impulso,apice,extension,recepcion,progreso,rumbo}=a;
  const cierre=cierreMortal(progreso),abierto=1-cierre;
  const giro=a.giro*perfil.giro,rebote=recepcion*abierto;
  const ascenso=apice*abierto*(1-extension);
  const torsion=perfil.lado*perfil.torso*ascenso;
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  h.rotation.y+=rumbo-.13*giro+.48*torsion;
  p.rotation.y+=.16*giro-.41*torsion;
  p.rotation.z+=.105*giro-.06*perfil.lado*rebote;
  p.rotation.x+=.092*impulso-.14*rebote-.09*ascenso;
  c.rotation.y+=.15*giro-torsion;
  cabeza.rotation.y+=.29*giro+.66*torsion;
  cabeza.rotation.x+=.14*rebote-.12*extension-.085*impulso;
  cabeza.rotation.z-=.075*giro;
  for(const [l,s] of lados){
    const muslo=r['Thigh'+l].rotation,tibia=r['Shin'+l].rotation,pie=r['Foot'+l].rotation;
    const lead=s*perfil.lado;
    if(!apoyos){
      // El lado que pivota flexiona la pierna mientras la otra suela sostiene.
      const alzar=Math.max(0,a.paso*s);
      muslo.x+=.31*alzar;
      tibia.x-=.62*alzar;
      pie.x+=.24*alzar;
      pie.y+=.14*giro+.11*alzar*Math.sign(a.giro);
    }
    const rodilla=perfil.rodilla*ascenso;
    muslo.x+=lead*rodilla;
    tibia.x-=(.54+.19*lead)*rodilla;
    pie.x-=.18*rodilla;
    if(clase!=='dragon'){
      muslo.x=lerp(muslo.x,2.53+lead*.08,cierre);
      muslo.z=lerp(muslo.z,s*.25,cierre);
      tibia.x=lerp(tibia.x,-2.69,cierre);
      pie.x=lerp(pie.x,-.55,cierre);
    }
    if(elfa){
      const raiz=r['WingArm'+l].rotation,muneca=r['WingWrist'+l].rotation;
      const punta=r['WingFingers'+l].rotation;
      const retardo=ss(progreso,.10,.31)*(1-ss(progreso,.78,1));
      raiz.y=lerp(raiz.y,-s*1.23,cierre);
      raiz.z=lerp(raiz.z+s*(.28*impulso+.21*extension-.22*rebote)+.12*giro,-s*.38,cierre);
      muneca.y=lerp(muneca.y,-s*.68,cierre);
      muneca.z=lerp(muneca.z,-s*.54,cierre);
      punta.y=lerp(punta.y,-s*.5,retardo);
      punta.z=lerp(punta.z,s*.35,retardo);
    }
  }
  if(a.eje && clase!=='dragon')h.rotateOnWorldAxis(a.eje,2*Math.PI*faseMortal(progreso));
}

export function compensarBrazo(r,l,s,a,clase,libre){
  if(!a||!libre)return;
  const lead=s*perfiles[clase].lado;
  const k=libre*(1-cierreMortal(a.progreso));
  r['UpperArm'+l].rotation.x+=k*(-.49*lead*a.apice-.32*a.impulso+.25*a.recepcion-.19*s*a.giro);
  r['UpperArm'+l].rotation.z+=k*s*(.27*a.extension+.19*a.apice+.12*a.recepcion);
  r['Forearm'+l].rotation.x+=k*(.32*a.apice+.14*a.recepcion);
}

