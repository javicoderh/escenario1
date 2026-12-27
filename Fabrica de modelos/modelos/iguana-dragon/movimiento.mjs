import {Vector3,MathUtils} from 'three';
import {articularTransicion,cierreMortal,compensarBrazo,muestraAcrobacia} from '../../lib/acrobacia.mjs';
import {crearLocomocion,crearBraceo} from '../../lib/locomocion.mjs';
import {recibirGolpe} from '../../lib/reaccion.mjs';
import {lados} from './formas.mjs';
import {movimiento,secuencia,coreografia} from './combo.mjs';

import {prepararPostura,articular,batir} from './postura.mjs';
import {boxeo,pisadas,pisoton,canalizar,CONTACTO_LENGUA,pulsoAliento} from './combate.mjs';
import {createShamanFeet,dragonFoot} from '../../../src/physics/shaman-feet.js';

const {smoothstep:suave,lerp}=MathUtils;
const ventana=(f,a,b,c,d)=>suave(f,a,b)*(1-suave(f,c,d));
const frente=new Vector3(0,0,-1);
export function lengua(r,f,objetivo,acierto=true){
  const raiz=r.Lengua,fin=new Vector3(0,-.71,-5);
  const retorno=suave(f,.52,.77);
  const salida=suave(f,.23,CONTACTO_LENGUA);
  const avance=salida*(.68+.32*salida)*(1-retorno);
  // Comprimir la punta sobre el contacto sin desplazar su anclaje.
  // Al recuperar el volumen, la curva de retorno ya viaja hacia la boca.
  const choque=acierto&&f>=CONTACTO_LENGUA?1-suave(f,.475,.565):0;
  if(avance){
    // En el taller, fijar el blanco respecto al modelo para que el retroceso
    // del cuello no arrastre la punta durante el contacto.
    if(objetivo)fin.copy(raiz.worldToLocal(objetivo.clone()));
    else if(acierto)raiz.worldToLocal(r.Hips.parent.localToWorld(fin.set(0,.92,-5.27)));
  }
  const dir=fin.clone().multiplyScalar(avance);
  // La holgura viaja de la punta a la boca. Reducirla con la longitud
  // visible para que un blanco cercano no produzca un pliegue al recoger.
  const centro=lerp(.86,.14,retorno);
  const onda=Math.min(.16,.08*dir.length())*Math.sin(Math.PI*retorno);
  const previo=new Vector3(),actual=new Vector3(),delta=new Vector3();
  for(let i=0;i<8;i++){
    const u=(i+1)/8,n=r['Tramo'+i];
    actual.copy(dir).multiplyScalar(u);
    actual.z-=.06*(1-avance)*u;
    if(u<1){
      const curva=1-suave(Math.abs(u-centro),0,.43);
      actual.y+=Math.sin(Math.PI*u)*(.08*avance-onda*curva);
    }
    delta.subVectors(actual,previo);
    n.position.copy(previo);
    const ancho=1+.13*choque*u*u;
    n.scale.set(ancho,ancho,delta.length()*10);
    n.quaternion.setFromUnitVectors(frente,delta.normalize());
    previo.copy(actual);
  }
  r.PuntaLengua.position.copy(actual);
  const radio=.01+.99*avance;
  r.PuntaLengua.scale.set(1+.24*choque,1+.16*choque,1-.30*choque).multiplyScalar(radio);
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
    fisica=null,enJuego=false,enTierra=false,rapidez=0,banco=0,mortal,eje,recogida=0,acrobacia,blancoBajo=0,rechazoGarra=0,
    reaccion,apoyoImpacto=1,falloTijera=false,garraAerea=false,alturaVuelo=0,prepararApoyo=0}={})=>{
    const cae=accion==='aterrizaje';
    if(!enJuego)acrobacia=muestraAcrobacia(accion,f);
    if(!enJuego&&acrobacia){
      mortal=acrobacia.progreso;
      eje=acrobacia.eje;
      salto=recogida=acrobacia.apice;
    }
    const giroAereo=mortal??0,cierre=cierreMortal(giroAereo);
    const rechazo=fisica?.push??acrobacia?.impulso??0;
    const recepcion=fisica?.landing??acrobacia?.recepcion??0;
    const compresion=fisica?.compression??acrobacia?.compresion??0;
    const extension=Math.max(fisica?.reach??acrobacia?.extension??0,rechazo)*(1-cierre);
    // Soltar la flexión de las uñas durante la extensión, antes de que
    // el tobillo quede anclado al suelo. El resto del cuerpo aún amortigua.
    const recogerDedos=enTierra?0:(.23*salto+.12*vuelo)*(1-Math.max(extension,prepararApoyo));
    const altura=acrobacia?.altura??alturaVuelo;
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
    const impulso=sopla?ventana(f,.216,.303,.78,.936):canal*ventana(f,.16,.32,.69,.95);
    const pulso=sopla?-.066*pulsoAliento(f):0;
    const tormenta=accion==='tormenta'?ventana(f,.25,.48,.63,1):0;
    const cruzar=accion==='tormenta'?ventana(f,0,.24,.28,.5):0;
    // En el último pulso la boca ya retrocede mientras las alas aún frenan.
    const alasCanal=sopla?ventana(f,.225,.324,.79,.96):.38*impulso;
    const expandir=Math.max(tormenta,stomp?ventana(f,.12,.36,.56,.92)*.79:0,alasCanal,tajo*.56,vuelo,carga*.3);
    const tension=Math.max(ataque,abrir,tormenta,cruzar,guardia);
    const giro=golpe*(-.6*cargar+.56*tajo+.5*arrastre);
    // Enderezar el pecho durante el corte aéreo y compensar en el cuello
    // para mantener la mirada en el blanco. La física conserva la altura.
    const estabilizar=.12*vuelo*tajo;
    const flex=.242+.14*tension+.23*cruzar+.15*cargar;
    const paso=marcha?.peso??0,carrera=(marcha?.sprint??0)*paso;
    h.position.set(.045*golpe*(cargar-tajo),.998-.828*(1-Math.cos(flex))+.062*aire,
      .073*cargar-.185*tajo-.09*arrastre-.08*impulso);
    h.rotation.set(-(.19+.21*rapidez)*vuelo,giro*.32,.035*golpe*tajo+banco*vuelo);
    p.rotation.set(-.034-.012*respirar-.14*tajo+.084*cargar-.14*impulso+.13*tormenta-.39*vuelo+pulso+estabilizar,
      .3*giro,.14*golpe*(cargar-arrastre));
    c.rotation.set(-.018*respirar-.084*tajo-.08*cruzar,.49*giro,-.08*golpe*tajo);
    cabeza.rotation.set(.04+(.49+.20*rapidez)*vuelo+.1*tajo-.14*abrir+.26*impulso-.32*tormenta-pulso-estabilizar,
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
      const parpadeo=ventana((t+1.3)%4,1.8,1.87,1.89,1.97);
      r['Párpado'+id].scale.y=.025+.98*Math.max(loto,parpadeo*(sopla?1-abrir:1));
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
      compensarBrazo(r,id,s,acrobacia,'dragon',1-tension);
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
    articularTransicion(r,acrobacia,'dragon',{apoyos:true});
    for(const [id] of lados){
      for(let j=0;j<4;j++)r['DedoPie'+j+id].rotation.x=(1-j*.08)*(.22*rechazo-recogerDedos+.18*loto);
    }
    if(stomp)pisoton(r,f,recepcion>0?Math.max(0,compresion):0);
    if(canal||accion==='tormenta')canalizar(r,accion,f,vuelo);
    boxeo(r,gesto,f,guardia*(1-cierre),t,vuelo,recepcion,accion);
    if(gesto)coreografia(r,gesto,f,objetivo,vuelo,{
      blancoBajo,rechazo:rechazoGarra,falloTijera,garraAerea,
      compresion:garraAerea&&recepcion>0?Math.max(0,compresion):0,
    });
    // La rodilla de la estocada y la tijera ya han posado. Ahora llevar
    // las plantas debajo de la pelvis según el tiempo que falta para tocar.
    if(extension>0)for(const [id] of lados){
      const pierna=r['Thigh'+id],tibia=r['Shin'+id],pie=r['Foot'+id];
      pierna.rotation.x=lerp(pierna.rotation.x,.15-h.rotation.x,extension);
      tibia.rotation.x=lerp(tibia.rotation.x,-.28,extension);
      pie.rotation.x=lerp(pie.rotation.x,.13-.31*rechazo-.12*extension,extension);
    }
    recibirGolpe(r,'dragon',reaccion,apoyoImpacto,true);
    const enSuelo=(accion==='salto'&&f<=.13)||(acrobacia&&altura===0&&!cae);
    const plantar=stomp||gesto||canal||enSuelo||reaccion||accion==='reposo'||accion==='tormenta'||cae&&f>=.2;
    if(!enJuego&&plantar&&(!garraAerea||enTierra)){
      const pasos=garraAerea?pisadas('reposo',0,guardia):pisadas(accion,f,guardia,falloTijera);
      taller.plant(h.parent,fijo,0,1,0,guardia,0,null,0,pasos);
    }
    postura.plegar(sentado,respirar);
    postura.rodar(giroAereo,eje);
    if(!enJuego||!lenguaActiva)lengua(r,lenguaActiva?f:0,objetivo);
  };
}
