import {Vector3,MathUtils} from 'three';
import {crearLocomocion,crearBraceo} from '../../lib/locomocion.mjs';
import {lados} from './formas.mjs';
import {movimiento,secuencia,coreografia} from './combo.mjs';

import {prepararPostura,articular,batir} from './postura.mjs';
import {boxeo,pisadas,pisoton} from './combate.mjs';
import {createShamanFeet,dragonFoot} from '../../../src/physics/shaman-feet.js';

const {smoothstep:suave,lerp}=MathUtils;
const ventana=(f,a,b,c,d)=>suave(f,a,b)*(1-suave(f,c,d));
const frente=new Vector3(0,0,-1);
function lengua(r,f,objetivo){
  const raiz=r.Lengua,fin=new Vector3(0,-.71,-5);
  const avance=ventana(f,.23,.43,.52,.77);
  if(avance&&objetivo)fin.copy(raiz.worldToLocal(objetivo.clone()));
  const dir=fin.clone().multiplyScalar(avance);
  const previo=new Vector3(),actual=new Vector3(),delta=new Vector3();
  for(let i=0;i<8;i++){
    const u=(i+1)/8,n=r['Tramo'+i];
    actual.copy(dir).multiplyScalar(u);
    actual.z-=.06*(1-avance)*u;
    actual.y+=Math.sin(Math.PI*u)*avance*(.08+.18*Math.sin(u*8-f*18)*ventana(f,.52,.64,.71,.77));
    delta.subVectors(actual,previo);
    n.position.copy(previo);
    n.scale.set(1,1,delta.length()*10);
    n.quaternion.setFromUnitVectors(frente,delta.normalize());
    previo.copy(actual);
  }
  r.PuntaLengua.position.copy(actual);
  r.PuntaLengua.scale.setScalar(.01+.99*avance);
  r.PuntaLengua.quaternion.copy(r.Tramo7.quaternion);
  // Guardar dentro del paladar sin perder la jerarquía al exportar.
  raiz.visible=avance>0;
}

export function prepararPose(r){
  for(const [id] of lados){
    for(let i=0;i<4;i++)r['Uña'+i+id].userData.contactos=[{offset:new Vector3(),radius:.018}];
  }
  r.PuntaLengua.userData.contactos=[{offset:new Vector3(0,0,-.04),radius:.042}];
  const postura=prepararPostura(r);
  const taller=createShamanFeet(r,dragonFoot);
  const fijo={heading:0,generation:0,phase:0,support:.55,cadence:1,push:0};
  const andar=crearLocomocion(r,{punta:.24,talon:.079}),braceo=crearBraceo(r);
  return (accion,f,{tiempo:t=f,objetivo,marcha,vuelo=Number(accion==='vuelo'),batido=f,
    sentado=accion==='Mind Focus'?f:0,guardia=0,carga=0,salto=0,gesto:manos,
    fisica=null,enJuego=false,rapidez=0,banco=0,mortal,eje,recogida=0}={})=>{
    const cae=accion==='aterrizaje',brinca=accion==='salto',voltereta=accion==='mortal direccional';
    if(voltereta){mortal=f;eje=new Vector3(-1,0,0);}
    const giroAereo=mortal??0,cierre=ventana(giroAereo,.035,.22,.73,.98);
    const u=voltereta?.825*f:suave(f,.13,1);
    if(brinca||voltereta){salto=Math.sin(Math.PI*u);recogida=salto;}
    const rechazo=fisica?.push??(brinca?ventana(f,.069,.13,.14,.23):0);
    const recepcion=fisica?.landing??(cae?ventana(f,.2,.47,.5,1):0);
    const compresion=fisica?.compression??(.14*recepcion+(brinca?.115*Math.sin(Math.PI*Math.min(f/.13,1)):0));
    const extension=Math.max(fisica?.reach??0,rechazo)*(1-cierre);
    const altura=cae?.42*(1-suave(f,0,.2)):brinca||voltereta?4*1.87*u*(1-u):0;
    const loto=suave(sentado,.28,.96);
    const fase=fisica?.beat??batido*2*Math.PI;
    const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
    if(!marcha&&['caminata','sprint'].includes(accion))
      marcha={fase:f%1,sprint:Number(accion==='sprint'),peso:1,frente:1,largo:1};
    const aire=fisica?0:-vuelo*Math.sin(fase-.55),respirar=Math.sin(t*Math.PI*.5);
    [accion,f]=movimiento(accion,f);
    const gesto=secuencia.find(g=>g.id===accion);
    const stomp=accion==='stomp';
    if(gesto&&!enJuego)guardia=1;
    const golpe=gesto?(gesto.mano==='L'?-1:1):0;
    const ataque=ventana(f,0,.22,.68,1)*Math.abs(golpe);
    const cargar=ventana(f,0,.24,.26,.48)*Math.abs(golpe);
    const tajo=ventana(f,.25,.5,.54,.88)*Math.abs(golpe);
    const arrastre=ventana(f,.42,.65,.7,1)*Math.abs(golpe);
    const lenguaActiva=accion==='languetazo',sopla=accion==='aliento';
    const canal=Number(sopla||lenguaActiva),abrir=canal*ventana(f,.02,.22,.76,.95);
    const impulso=canal*ventana(f,.16,.32,.69,.95);
    const pulso=sopla?abrir*Math.cos((f-.3)*Math.PI*2/.15)*.046:0;
    const tormenta=accion==='tormenta'?ventana(f,.25,.48,.63,1):0;
    const cruzar=accion==='tormenta'?ventana(f,0,.24,.28,.5):0;
    const expandir=Math.max(tormenta,stomp?ventana(f,.12,.36,.56,.92)*.79:0,impulso*(sopla?1:.38),tajo*.56,vuelo,carga*.3);
    const tension=Math.max(ataque,abrir,tormenta,cruzar,guardia);
    const giro=golpe*(-.6*cargar+.56*tajo+.5*arrastre);
    const flex=.242+.14*tension+.23*cruzar+.15*cargar;
    const paso=marcha?.peso??0,carrera=(marcha?.sprint??0)*paso;
    h.position.set(.045*golpe*(cargar-tajo),.998-.828*(1-Math.cos(flex))+.062*aire,
      .073*cargar-.185*tajo-.09*arrastre-.08*impulso);
    h.rotation.set(-(.19+.21*rapidez)*vuelo,giro*.32,.035*golpe*tajo+banco*vuelo);
    p.rotation.set(-.034-.012*respirar-.14*tajo+.084*cargar-.14*impulso+.13*tormenta-.39*vuelo+pulso,
      .3*giro,.14*golpe*(cargar-arrastre));
    c.rotation.set(-.018*respirar-.084*tajo-.08*cruzar,.49*giro,-.08*golpe*tajo);
    cabeza.rotation.set(.04+(.49+.20*rapidez)*vuelo+.1*tajo-.14*abrir+.26*impulso-.32*tormenta-pulso,
      -.89*giro+.082*Math.sin(t*Math.PI/2)*(1-tension),.024*respirar-.04*golpe*ataque);
    cabeza.position.set(0,.272+.023*abrir,-.042-.087*impulso);
    r.Mandíbula.rotation.x=-.022-.014*respirar-abrir*(sopla?.69:.43)-.19*tormenta+pulso;
    r.Gola.scale.set(1+.24*abrir,1+.045*respirar+.2*abrir,1);
    r.Gola.rotation.x=.25+.45*abrir+.09*respirar;
    r.Lazo.scale.y=1;
    r.Lazo.rotation.set(.1+.16*paso+.3*vuelo,.16*respirar,.15*giro);
    r.Hombrera.rotation.z=.15*ataque;
    for(const [id,s] of lados){
      const activo=Number(s===golpe),arm=r['UpperArm'+id],ante=r['Forearm'+id],mano=r['Hand'+id];
      r['Párpado'+id].scale.y=.025+.98*Math.max(loto,ventana((t+1.3)%4,1.8,1.87,1.89,1.97));
      r['Ceja'+id].rotation.z=s*(.06+.14*tension);
      r['Comisura'+id].rotation.z=s*(-.08-.21*abrir);
      const rodilla=flex+.29*salto+.5*recogida-.26*vuelo;
      r['Thigh'+id].rotation.set(lerp(rodilla,2.49+s*.06,cierre),-s*.10,s*(.14+.11*cierre));
      r['Shin'+id].rotation.set(lerp(-2*flex-.82*vuelo-.55*salto-.61*recogida,-2.69,cierre),0,0);
      r['Foot'+id].rotation.set(lerp(flex-.46*vuelo-.37*salto,-.55,cierre),0,-s*.14);
      r['Skirt'+id].scale.y=r['SedaDorsal'+id].scale.y=1;
      r['Skirt'+id].rotation.set(.08+.14*tension+.58*recogida+.89*cierre,0,s*.038,'YXZ');
      r['SedaDorsal'+id].rotation.set(-.06-.24*paso-.41*vuelo,0,s*.039,'YXZ');
      arm.rotation.set(-.1+.02*respirar+.44*guardia-.51*vuelo+.8*cruzar+.39*tormenta,0,
        s*(.32+.025*respirar+.67*tormenta+.34*abrir+.34*vuelo+.26*salto),'XYZ');
      ante.rotation.set(.29+.62*guardia+.93*cruzar,.36*s*cruzar,-s*(.07+.72*cruzar),'XYZ');
      mano.rotation.set(.09*respirar,0,0);

      if(marcha)braceo(id,s,marcha,1-tension);
      if(golpe){
        const a=activo?ataque:0;
        arm.rotation.set(lerp(arm.rotation.x,activo?.88+.55*tajo-.68*arrastre:.59,ataque),
          s*(.14*tajo+.55*arrastre-.75*cargar)*activo,
          s*lerp(.32,activo?.56+.53*cargar-.55*tajo-.46*arrastre:.3,ataque),'YXZ');
        ante.rotation.set(.29+.73*ataque-.8*tajo*activo,s*.17*a,-s*(.07+.36*ataque-.39*tajo*activo));
        mano.rotation.set(-.06*a,s*1.29*a,s*(.41*cargar-.37*arrastre)*activo);

      }
      articular(r,id,s,t,f,!!gesto,!!gesto&&(activo||gesto.mano==='ambas'),abrir,guardia,carrera,loto,manos);
      batir(r,id,s,{fase,vuelo,potencia:fisica?.flightPower??.35,
        freno:Math.max(fisica?.flare??0,fisica?.reach??0),avance:rapidez,banco,rechazo,
        recepcion,respirar,carrera,cargar,expandir,loto,cierre});
    }
    if(marcha){
      andar(marcha);
      const lateral=marcha.lateral??0;
      const pasoLibre=marcha.peso*(1-suave(marcha.frente,.48,.98));
      const cambio=Math.sin(marcha.fase*Math.PI*2)*pasoLibre;
      h.position.x+=.032*cambio;
      h.position.y-=pasoLibre*(.052+.024*Math.cos(marcha.fase*Math.PI*4));
      h.rotation.y+=cambio*.11-.38*lateral*pasoLibre;
      h.rotation.z+=.04*cambio;
      c.rotation.y-=cambio*.14-.38*lateral*pasoLibre;
      p.rotation.z-=.072*lateral*pasoLibre;
    }
    h.position.y+=altura-compresion;
    p.rotation.x-=compresion*.65+(fisica?.lean??0)*(marcha?.frente??1)+.95*cierre;
    p.rotation.z-=(fisica?.lean??0)*(marcha?.lateral??0);
    c.rotation.x-=.38*cierre;
    cabeza.rotation.x-=.74*cierre;
    if(accion==='giro')h.rotation.y=-.79*suave(f,.1,.9);
    for(const [id] of lados){
      const pierna=r['Thigh'+id],tibia=r['Shin'+id],pie=r['Foot'+id];
      pierna.rotation.x=lerp(pierna.rotation.x,.15-h.rotation.x,extension);
      tibia.rotation.x=lerp(tibia.rotation.x,-.28,extension);
      pie.rotation.x=lerp(pie.rotation.x,.13-.31*rechazo-.12*extension,extension);
      for(let j=0;j<4;j++)r['DedoPie'+j+id].rotation.x=(1-j*.08)*(.22*rechazo-.23*salto-.12*vuelo+.18*loto);
    }
    if(!canal&&!stomp&&accion!=='tormenta')boxeo(r,gesto,f,guardia*(1-cierre),t,vuelo);
    if(gesto)coreografia(r,gesto,f,objetivo,vuelo);
    if(stomp)pisoton(r,f);
    if(!enJuego&&(stomp||gesto||canal||accion==='giro'||accion==='reposo'||accion==='tormenta'||cae&&f>=.2)){
      taller.plant(h.parent,fijo,0,1,0,guardia,0,null,0,pisadas(accion,f,guardia));
    }
    postura.plegar(sentado,respirar);
    postura.rodar(giroAereo,eje);
    lengua(r,lenguaActiva?f:0,objetivo);
  };
}
