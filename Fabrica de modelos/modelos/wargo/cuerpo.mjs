import * as T from 'three';
import {figura,lados,v,tau,ss,lerp,clamp,pulso} from '../../lib/figura.mjs';
import {sello} from '../../lib/ritos.mjs';
import {muestraOla} from '../../lib/ola.mjs';
import {muestraReaccion,variantesReaccion} from '../../lib/reaccion.mjs';
import {modelar,cruz,cadera} from './pelaje.mjs';
export {largoLomo} from './pelaje.mjs';

export const ataques=[
  {pose:'zarpazo izquierdo',side:-1,duration:.60,contact:.54,from:.32,to:.706,power:.68,lift:.04,cross:.32},
  {pose:'arañazo',side:1,duration:.60,contact:.50,from:.36,to:.665,power:.73,lift:.18,cross:-.32},
  {pose:'mordida',side:0,duration:.72,contact:.55,from:.285,to:.59,power:.91,lift:.03,cross:0},
  {pose:'caída de garras',side:-1,duration:.80,contact:.625,from:.44,to:.716,both:true,power:1.21,lift:0,cross:0},
];
export const duracionSalto=.8;
export function alturaSalto(f){
  const u=clamp((f-.1)/.76,0,1);
  return 4*1.45*u*(1-u);
}

const frente=v(0,-1,0),ejeX=v(1,0,0);

function movimiento({rig:r},patas){
  const destino=v(),brazo=v(),ante=v(),polo=v(),pieLocal=v();
  const q=new T.Quaternion(),absoluta=new T.Quaternion(),base=new T.Quaternion(),talonLocal=new T.Quaternion();

  // Cada huella se resuelve en el espacio del lomo. El tarso trasero
  // tiene una tercera articulación entre el corvejón y la planta.
  function apoyar({hombro,codo,talon,pie,a,b,trasera},x,y,z,giro,desliza,tarso){
    const raiz=hombro.parent;
    base.multiplyQuaternions(r.Lomo.quaternion,raiz.quaternion);
    destino.set(x,y,z);
    if(talon){
      talonLocal.setFromAxisAngle(ejeX,tarso);
      destino.sub(pieLocal.copy(pie.position).applyQuaternion(talonLocal));
    }
    destino.sub(r.Lomo.position).applyQuaternion(q.copy(r.Lomo.quaternion).invert());
    destino.sub(raiz.position).applyQuaternion(q.copy(raiz.quaternion).invert());
    hombro.position.set(hombro.position.x,0,desliza);
    destino.sub(hombro.position);
    const vertical=Math.sqrt(Math.max(0,(a+b-.003)**2-destino.x**2-destino.z**2));
    hombro.position.y=clamp(vertical+destino.y,-.139,0);
    destino.y-=hombro.position.y;
    const d=clamp(destino.length(),Math.abs(a-b)+.0001,a+b-.0001);
    destino.normalize();
    polo.set(0,destino.z,-destino.y).normalize();
    const h=(a*a+d*d-b*b)/(2*d);
    brazo.copy(destino).multiplyScalar(h).addScaledVector(polo,(trasera?-1:1)*Math.sqrt(Math.max(0,a*a-h*h)));
    ante.copy(destino).multiplyScalar(d).sub(brazo).normalize();
    hombro.quaternion.setFromUnitVectors(frente,brazo.normalize());
    absoluta.setFromUnitVectors(frente,ante);
    codo.quaternion.copy(hombro.quaternion).invert().multiply(absoluta);
    q.multiplyQuaternions(base,absoluta).invert();
    if(talon){
      talon.quaternion.copy(q).multiply(talonLocal);
      q.copy(talonLocal).invert();
    }
    pie.quaternion.copy(q).multiply(absoluta.setFromAxisAngle(ejeX,giro));
  }

  return (accion,f,{acecho=accion==='acecho'?1:0,mezcla=accion==='galope'?1:accion==='trote'?.36:0,
    impulso=1,longitud,esquiva=0,salto=0,asalto=false,faseReposo=f,giro=0,arrastre=giro,
    estado,reaccion=muestraReaccion(accion,f,'wargo',estado)}={})=>{
    const ataque=ataques.find(a=>a.pose===accion);
    const libre=accion==='salto'?f:salto;
    const elevar=pulso(libre,.05,.24,.52),bajar=pulso(libre,.47,.77,.91);
    const comprimir=pulso(libre,0,.072,.14),frenar=pulso(libre,.83,.915,1);
    const aire=alturaSalto(libre)/1.45;
    const relevo=ss(libre,0,.16)*(1-ss(libre,.81,1));
    const paso=['caminata','acecho','trote','galope'].includes(accion)?impulso*(1-relevo):0;
    const trote=ss(mezcla,0,.36),carrera=ss(mezcla,.36,1),rapidez=carrera*paso;
    const sigilo=acecho*(1-trote);
    const ritmo=f*tau,calma=faseReposo*tau,echado=Number(accion==='echado');
    const atento=echado*pulso(f,.12,.39,.88);
    const respira=lerp(Math.sin(calma),Math.sin(ritmo),paso);
    const quieto=Number(accion==='reposo'||paso>0)*(1-paso);
    // La corrección al torso ya desplaza la raíz. La torsión se anula
    // justo donde se midió la garra o el colmillo.
    const cargaAlta=asalto&&ataque?pulso(f,.12,.32,ataque.contact):0;
    const descenso=asalto&&ataque?pulso(f,ataque.contact,.79,.96):0;
    const izq=ataque===ataques[0],der=ataque===ataques[1],muerde=ataque===ataques[2],cae=ataque===ataques[3];
    const s=ataque?.side??0;
    const p=(a,b,c)=>pulso(f,a,b,c);
    const carga=ataque?p(0,cae?.2:.23,cae?.39:.46):0;
    const alzar=izq?p(.015,.286,.577):der?p(.015,.256,.415):0;
    const barrido=izq?p(.29,.54,.87):0,ascenso=der?p(.364,.5,.852):0;
    const remate=der?p(.5,.631,.93):0,eco=izq?p(.54,.703,.94):0;
    const boca=muerde?p(.052,.365,.553):0,mordida=muerde?p(.24,.55,.925):0;
    const brinco=muerde?p(.22,.478,.744):cae?p(.208,.444,.714):0;
    const caida=cae?p(.405,.625,.87):0;
    const aterriza=cae||muerde?p(.626,.766,.947):0;
    const evita=accion==='evasion'?p(0,.48,1):esquiva;
    const balance=paso*Math.sin(ritmo-.32)*(1-.61*carrera);
    const suspension=paso*Math.cos(2*ritmo+.52);
    const ondula=rapidez*Math.sin(ritmo-.52);
    const estira=rapidez*Math.sin(ritmo-.72);
    const cabeceo=.24*elevar-.21*bajar+.11*cargaAlta-.1*descenso;
    const eleva=.58*alzar+.21*remate+.19*brinco-.148*caida-.076*aterriza+cabeceo;
    const avanza=barrido+ascenso;
    const golpe=avanza+mordida+caida;
    const recobro=ataque?p(ataque.contact,ataque.contact+.14,1):0;
    const alto=.713+.008*respira*(1-paso)-.076*sigilo-.065*carga-.066*aterriza
      +cadera*Math.sin(eleva)+brinco*(cae?.268:.18)-.396*echado-.072*evita
      +(.012+.031*carrera)*suspension-.022*paso;
    r.Lomo.position.set(-s*(.069*carga+.034*avanza)+.027*balance+.14*evita+.012*quieto*Math.sin(calma-.6),
      alto-.113*comprimir-.083*frenar-cadera*Math.sin(cabeceo),.092*carga-.12*avanza-.142*mordida-.145*caida+cadera*(1-Math.cos(eleva)));
    r.Lomo.rotation.set(eleva+.098*ondula-.028*sigilo,s*(.138*carga-.155*avanza)+.033*balance,
      .016*respira-.24*evita-.105*giro*paso-.079*s*alzar+.09*remate);
    r.Pecho.position.z=cruz-.043*estira+.038*recobro;
    r.Grupa.position.z=cadera+.042*estira;
    r.Pecho.rotation.set(.086*rapidez*Math.cos(ritmo)-.068*caida,s*(.19*alzar-.246*avanza)+.08*balance+.08*giro,
      s*.168*avanza+.042*balance+.165*remate);
    r.Grupa.rotation.set(-.109*rapidez*Math.cos(ritmo-.44),-.093*balance-.056*arrastre,-.041*balance);
    r.Gorguera.rotation.set(-.27*sigilo-.26*echado+.17*atento+.073*carga-.17*mordida+.031*respira-.066*paso-.096*ondula-.27*eleva,
      -s*.132*avanza-.06*balance+.15*giro,.024*respira-.049*balance);
    r.Testuz.rotation.set(-r.Gorguera.rotation.x*.44+.125*boca-.065*mordida-.61*eleva-.03*suspension,
      .052*respira-s*.17*eco+.093*giro-.042*balance+.24*atento,-.037*respira-.076*atento-.16*remate);
    r.Quijada.rotation.x=-.024-.63*boca-.106*carga-.085*brinco-.026*(1-paso)*(.5+.5*respira);
    // La cabeza continúa mientras los apoyos ya frenan la caja torácica.
    r.Pecho.rotation.x-=(cae?.15:.055)*recobro+.12*frenar+.074*bajar;
    r.Grupa.rotation.x+=.14*comprimir-.17*elevar+.16*aire-.14*pulso(libre,.86,.95,1);
    r.Lomo.rotation.y+=.13*giro*aire-.18*evita;
    r.Grupa.rotation.y+=.21*evita;
    r.Testuz.rotation.x+=(muerde?-.19:.08)*recobro;
    r.Grupa.rotation.y+=.12*s*recobro;
    const cola=lerp(Math.sin(calma-.55),Math.sin(ritmo-.87),paso);
    const punta=lerp(Math.sin(calma-1.25),Math.sin(ritmo-1.72),paso);
    r.Cola.rotation.set(-.24*paso-.21*brinco-.62*echado+.084*cola-.23*alzar-.126*aterriza+.24*elevar-.29*bajar-.17*frenar,
      .151*cola+.346*s*avanza+1.04*echado-.29*arrastre-.42*evita,0,'YXZ');
    r.Penacho.rotation.set(-.17-.21*aire-.43*echado+.084*punta-.17*rapidez,
      .22*punta+1.25*echado-.35*arrastre+.188*s*eco-.27*s*recobro,0,'YXZ');
    if(reaccion){
      // Cargar el tren delantero antes de resolver las cuatro huellas.
      // Conservar el alcance medido de la garra o del colmillo al tocar.
      const {x,z,carga:peso,lado}=reaccion;
      const libre=ataque ? 1-p(ataque.from,ataque.contact,ataque.to) : 1;
      const flexion=peso*libre*(1-aire)*(1-brinco);
      r.Lomo.position.y-=.067*flexion;
      r.Lomo.rotation.x+=.072*z*libre-.068*flexion;
      r.Pecho.rotation.z-=.18*x*libre;
      r.Pecho.rotation.y-=.11*x*libre;
      r.Grupa.rotation.z+=.104*lado;
      r.Gorguera.rotation.x-=.18*z*libre;
      r.Testuz.rotation.z+=.14*x*libre;
      r.Cola.rotation.y-=.48*lado;
      r.Penacho.rotation.x+=.16*peso;
    }
    for(const [id,lado] of lados){
      const oreja=lerp(Math.sin(calma+lado),Math.sin(ritmo+lado),paso);
      r['Oreja '+id].rotation.set(.06*oreja+.44*carga+.26*aire+.32*golpe,-.2*atento*lado,lado*(.046+.125*evita+.11*brinco));
      r['Ojo '+id].scale.y=1-.21*carga-.83*ss(Math.cos(calma-2.1),.992,1)*quieto;
    }
    for(const pata of patas){
      const {trasera,s:lado,x,z}=pata;
      const diagonal=(lado<0?.5:0)+(trasera?0:lerp(.75,.5,trote));
      const desfase=lerp(diagonal,(trasera?0:.5)+(lado<0?.91:0),carrera);
      const fase=(f+desfase)%1,apoyo=lerp(lerp(.682+.088*sigilo,.485,trote),.297,carrera);
      const u=clamp((fase-apoyo)/(1-apoyo),0,1),suelto=Math.sin(Math.PI*u)**2;
      const avance=fase-.5*apoyo-ss(u,0,1);
      const distancia=(longitud??lerp(lerp(.87,1.39,trote),2.42,carrera))*paso;
      const recorrido=avance*distancia*(1-.14*lado*giro);
      const activa=!trasera&&lado===s;
      const descanso=quieto*(1-acecho)*(1-aire);
      const acomodo=!trasera&&lado>0?pulso(faseReposo,.51,.61,.71)*(descanso+echado):0;
      const alturaPaso=paso*suelto*((trasera?.083:.103)+.041*trote+.095*carrera-.059*sigilo);
      const arma=activa?(.97*alzar+.41*barrido+.483*ascenso+.51*remate+.174*eco):.751*alzar;
      const manos=cae?.725*brinco+(.29+.052*lado)*caida:.31*brinco;
      const diagonalLibre=trasera?lado<0:lado>0;
      const desvio=evita*(diagonalLibre?1:.32);
      const vueloPata=trasera?pulso(libre,.14,.59,.91):pulso(libre,.06,.39,.79);
      const y=.071+alturaPaso+.031*acomodo+(trasera?.199*brinco:arma+manos)
        +vueloPata*(trasera?.245:.19)+.065*desvio+.1*(cargaAlta+descenso);
      const lateral=activa?s*(.18*alzar-.181*barrido-.287*eco-.125*ascenso+.121*remate):0;
      const cargaPie=trasera?.104*brinco:.042*carga-.233*mordida-(.411-.039*lado)*caida-.123*brinco;
      const desliza=recorrido*(trasera?.27:.34)-(trasera?0:.04*suelto*paso+.076*echado+.076*golpe);
      const asimetria=lado*(trasera?.049:.026)*quieto;
      const estirar=echado*(trasera?.241:.411+.033*lado+.013*respira);
      const extension=activa?.388*barrido+.333*ascenso+.19*remate+.23*eco+.096*alzar:0;
      const tobillo=paso*suelto*(-.12-.48*Math.cos(Math.PI*u))-(activa?.55:.27)*alzar-.21*aire
        +(!trasera&&cae?-.47*brinco-.19*caida:0)+(activa?.28*ascenso:0);
      const tarso=.216+.97*echado+.46*aire+.22*brinco-.59*recorrido+.43*paso*suelto+.24*carga;
      const arco=trasera?.21*elevar-.18*bajar:-.14*elevar-.25*bajar;
      apoyar(pata,x+lateral+.146*desvio+lado*(.047*echado+.013*suelto*paso),y,
        z+recorrido+cargaPie+asimetria-estirar-.043*acomodo-extension+arco+.038*lado*aire,
        tobillo-.16*elevar+.19*bajar,desliza,tarso+.27*bajar);
    }
    if(accion==='salto')r.Lomo.position.y+=alturaSalto(f);
  };
}

export function wargo({id,url,glsl,original,partida}){
  const t=figura('Wargo de la Hunter'),patas=modelar(t),avanzar=movimiento(t,patas);
  let vinculo,ola;
  const punto=v(),direccion=v();
  function posar(a,f,opt={}){
    avanzar(a,f,opt);
    if(vinculo)vinculo.actualizar('evasion',opt.tiempo??f,a==='evasion'?Math.sin(Math.PI*f):opt.invocado??opt.esquiva??0,.68,.91);
    if(ola){
      const gesto=ataques.find(x=>x.pose===a);
      const k=gesto?pulso(f,gesto.from,gesto.contact,gesto.to+.12):0;
      const foco=gesto?.side===0?'Colmillo superior':gesto?.side===1?'Garra 0':'Garra I 0';
      t.grupo.worldToLocal(t.rig[foco].getWorldPosition(punto));
      direccion.set(gesto?.both?0:-(gesto?.side??0),gesto?.both?-2:gesto?.side===1?1.2:gesto?.side===0?-.13:-1.15,-.93);
      ola(punto,direccion,.94*k,.56*k);
    }
  }
  const actor=t.terminar({id,url,glsl,original,posar,extras:{combinaciones:{'reacción al golpe':variantesReaccion}},perfil:n=>[n.startsWith('Ojo')?.001:
    /Testuz|Quijada|Oreja|Zarpa/.test(n)?.0045:.0083,/Gorguera|Pecho|Cola|Penacho|Raíz|Lomo|Grupa/.test(n)?.88:0]});
  if(!partida){ola=muestraOla(actor);posar('reposo',0);}
  if(!original){
    vinculo=sello(t.grupo,'Vínculo del wargo');vinculo.grupo.rotation.x=-Math.PI/2;vinculo.grupo.position.y=.023;
    actor.mesh.name='Pelaje';
  }
  return actor;
}
