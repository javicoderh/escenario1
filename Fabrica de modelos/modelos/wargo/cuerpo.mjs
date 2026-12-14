import * as T from 'three';
import {figura,lados,v,tau,ss,lerp,clamp,pulso} from '../../lib/figura.mjs';
import {volumen} from '../../lib/construccion.mjs';
import {sello} from '../../lib/ritos.mjs';

const obsidiana=0x171522,pelo=0x292939,carbon=0x201f2f,gris=0x44475d,negro=0x0e0c17;
const oro=0xffae35,ascua=0xde4728,marfil=0xffdfac,jade=0x39c5c5;
// Alargar sólo el tronco. El cráneo, la gorguera, las patas y la cola conservan volumen.
export const largoLomo=1.12;
const cruz=-.299*largoLomo,cadera=.323*largoLomo;

function modelar(t){
  const {eje,grupo,curva,ovalo,hoja,gema,barra,pieza}=t;
  const tronco=eje(grupo,'Lomo',0,.719,0),pecho=eje(tronco,'Pecho',0,.024,cruz);
  const grupa=eje(tronco,'Grupa',0,-.013,cadera);
  const cuello=eje(pecho,'Gorguera',0,.105,-.087),cabeza=eje(cuello,'Testuz',0,.2,-.209);
  const quijada=eje(cabeza,'Quijada',0,-.074,-.052);
  function huso(n,c,filas){
    const escala=n===tronco?largoLomo:1;
    pieza(n,volumen(filas.map(([z,w,h,y=0])=>[z*escala,w,h,0,-y]),{segmentos:12}).rotateX(Math.PI/2),c);
  }
  huso(tronco,carbon,[[-.532,.106,.161,.026],[-.416,.239,.345,.036],[-.268,.26,.34,.029],
    [-.113,.227,.294,.017],[.102,.17,.208,.062],[.247,.195,.212,.046],[.364,.217,.223,.021],[.519,.124,.144,.021]]);
  ovalo(pecho,pelo,0,-.049,-.069,.257,.349,.242);
  ovalo(grupa,carbon,0,-.024,0,.227,.228,.218);
  curva(cuello,carbon,[[0,-.116,.029],[0,.048,-.025],[0,.161,-.167],[0,.213,-.204]],[.237,.262,.209,.154],false,14);
  // Dos estratos de subpelo y una gola irregular alrededor de la cruz.
  for(let j=0;j<3;j++)for(let i=0;i<13;i++){
    const a=i*tau/13+j*.19,x=Math.sin(a),y=Math.cos(a),k=j*.071;
    curva(cuello,[carbon,pelo,obsidiana,gris][(i+j*2)%4],[
      [x*.128,.147-k+.14*y,-.179+k],[x*(.195+.023*j),.098-k+.205*y,-.061+k],
      [x*(.237+.022*j),.036-k+.252*y,.029+k],[x*(.218+.023*j),-.062-k+.277*y,.18+k+.054*Math.sin(i*5)]],
      [.054,.078,.049,.0006],false,6);
  }
  for(let i=-2;i<=2;i++){
    curva(pecho,i%2?pelo:obsidiana,[[i*.066,.175,-.157],[i*.091,-.014,-.238],[i*.073,-.241,-.185],[i*.079,-.442+Math.abs(i)*.059,-.123]],
      [.049,.077,.061,.001]);
  }
  // Cráneo ancho entre las orejas, transición nasal larga y mandíbula independiente.
  huso(cabeza,pelo,[[-.322,.059,.042,-.038],[-.251,.076,.061,-.042],[-.177,.088,.079,-.017],
    [-.102,.147,.131,.015],[.025,.168,.163,.019],[.136,.115,.122,.014]]);
  huso(quijada,negro,[[-.271,.041,.018,-.003],[-.226,.071,.033,-.016],[-.104,.078,.029,-.033],[.022,.103,.066,-.011]]);
  ovalo(cabeza,negro,0,-.033,-.316,.074,.042,.04);
  ovalo(cabeza,gris,0,-.012,-.34,.036,.009,.013);
  for(const [id,s] of lados){
    const oreja=eje(cabeza,'Oreja '+id,s*.108,.106,.041);
    curva(oreja,obsidiana,[[0,-.023,0],[s*.019,.062,0],[s*.046,.192,.031]],[.077,.064,.002]);
    hoja(oreja,0x734456,[[-.04,.015],[.04,.014],[s*.045,.169]],-.056,.011,false,(x,y)=>.42*y);
    const ojo=eje(cabeza,'Ojo '+id,s*.082,.033,-.153);
    ojo.rotation.set(0,-s*.52,s*.32,'YXZ');
    ovalo(ojo,negro,0,0,0,.047,.023,.022);
    ovalo(ojo,oro,0,-.001,-.018,.029,.011,.007,true);
    ovalo(ojo,negro,0,0,-.025,.004,.011,.002);
    curva(cabeza,obsidiana,[[s*.019,.015,-.188],[s*.086,.071,-.146],[s*.156,.087,-.056]],[.01,.027,.002]);
    curva(cabeza,oro,[[0,.061,-.146],[s*.054,.106,-.116],[s*.105,.119,-.042]],[.016,.011,.001]);
    for(let i=0;i<4;i++){
      const y=.043-i*.044;
      curva(cabeza,i===1?jade:carbon,[[s*.116,y,-.101],[s*.175,y-.026,-.025],[s*.204,y-.084,.055],[s*(.239+.013*i),y-.13,.136]],[.024,.047,.037,.0001]);
    }
    for(let i=0;i<4;i++)barra(cabeza,marfil,[s*.061,-.065,-.27+.03*i],[s*.066,-.125+.011*i,-.272+.03*i],.011,.001,6);
    const marca=[[s*.24,.098,-.218],[s*.205,.092,-.032],[s*.184,.13,.136],[s*.215,.11,.31],[s*.153,.091,.487]];
    curva(tronco,jade,marca.map(([x,y,z])=>[x,y,z*largoLomo]),[.002,.012,.017,.009,.001]);
  }
  gema(cabeza,oro,0,.111,-.113,.029,.064,.021);
  eje(cabeza,'Colmillo superior',0,-.087,-.332);
  const cola=eje(grupa,'Cola',0,.119,.106),punta=eje(cola,'Penacho',0,-.175,.387);
  curva(cola,carbon,[[0,0,0],[0,.018,.118],[0,-.058,.274],[0,-.175,.387]],[.087,.114,.139,.132],false,12);
  curva(punta,obsidiana,[[0,0,0],[0,-.128,.092],[0,-.301,.152],[0,-.49,.119]],[.138,.135,.089,.001],false,12);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a);
    curva(punta,i%2?carbon:pelo,[[x*.091,.045,z*.057],[x*.118,-.12,.092+z*.094],[x*.089,-.31,.149+z*.086],[x*.076,-.42,.138+z*.089]],[.041,.048,.039,.001]);
  }
  for(let i=0;i<2;i++){
    const y=-.075-.095*i,z=.057+.061*i;
    barra(punta,i?oro:ascua,[0,y+.037,z-.026],[0,y-.036,z+.026],.16-i*.011,.158-i*.013,14);
  }
  const patas=[];
  for(const [id,s] of lados)for(const trasera of [false,true]){
    const tag=(trasera?'trasera ':'delantera ')+(id==='L'?'I':'D');
    const a=trasera?.35:.334,b=trasera?.371:.347,x=s*(trasera?.158:.186);
    const hombro=eje(trasera?grupa:pecho,'Raíz '+tag,x,0,0);
    const codo=eje(hombro,'Bisagra '+tag,0,-a,0);
    const pie=eje(codo,'Zarpa '+tag,0,-b,0);
    const z=trasera?cadera+.081:cruz-.049;
    patas.push({s,trasera,hombro,codo,pie,a,b,x,z});
    ovalo(hombro,pelo,.009*s,-.054,0,trasera?.129:.139,.232,.157);
    curva(hombro,carbon,[[0,0,0],[0,-.16,0],[0,-a,0]],[.12,.115,.067],false,10);
    curva(codo,pelo,[[0,.042,0],[0,-.025,0],[0,-b*.49,.031],[0,-b,0]],[.052,.082,.053,.043],false,9);
    ovalo(codo,carbon,0,-b*.48,.028,.058,.075,.069);
    for(let i=0;i<3;i++)curva(hombro,i%2?gris:obsidiana,[[s*.056,-.026,i*.063],[s*.084,-.121,i*.065],[s*.119,-.252,.071+i*.063]],[.049,.058,.001]);
    if(!trasera){
      ovalo(hombro,oro,s*.154,-.044,-.013,.01,.031,.031,true);
      for(const lado of [-1,1])curva(hombro,ascua,[[s*.118,.069,lado*.041],[s*.149,-.051,lado*.076],[s*.114,-.153,lado*.047]],[.002,.021,.001]);
    }
    ovalo(pie,carbon,0,.003,-.028,.091,.074,.105);
    for(let i=-1;i<=1;i++){
      const zz=-.114+Math.abs(i)*.017;
      ovalo(pie,pelo,i*.051,-.018,zz,.039,.053,.067);
      barra(pie,0x867789,[i*.051,-.031,zz-.041],[i*.051,-.059,zz-.091],.015,.001,6);
      if(!trasera)eje(pie,'Garra '+(s<0?'I ':'')+i,i*.051,-.059,zz-.091);
    }
    eje(pie,'Huella '+tag,0,-.071,-.065);
  }
  return patas;
}

function movimiento({rig:r},patas){
  const destino=v(),ejeX=v(1,0,0),q=new T.Quaternion(),local=new T.Quaternion(),inversa=new T.Quaternion();
  function apoyar({hombro,codo,pie,a,b,trasera},x,y,z,giro,deslizamiento,soporte){
    // El objetivo y el torso se resuelven en el mismo espacio, incluso al
    // cambiar de cubierta a tierra o al girar al lado de la Hunter.
    const base=hombro.parent;
    local.copy(base.quaternion).invert();
    destino.set(x,y,z).sub(r.Lomo.position).applyQuaternion(inversa).sub(base.position).applyQuaternion(local);
    hombro.position.z=deslizamiento;
    hombro.position.y=0;
    destino.sub(hombro.position);
    // La escápula acompaña el apoyo. Si el paso se abre, la articulación
    // desciende antes de llegar al límite de extensión de la pata.
    const vertical=Math.sqrt(Math.max(0,(a+b-.004)**2-destino.x**2-destino.z**2));
    hombro.position.y=soporte*clamp(vertical+destino.y,-.115,0);
    destino.y-=hombro.position.y;
    const d=clamp(destino.length(),Math.abs(a-b)+.001,a+b-.0001);
    const apertura=Math.acos(clamp((d*d+a*a-b*b)/(2*d),-1,1));
    const direccion=-Math.atan2(destino.z,Math.hypot(destino.x,destino.y));
    const signo=trasera?1:-1;
    hombro.rotation.set(direccion+signo*apertura,0,Math.atan2(destino.x,-destino.y),'ZXY');
    codo.rotation.x=-signo*Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
    q.multiplyQuaternions(r.Lomo.quaternion,base.quaternion).multiply(hombro.quaternion).multiply(codo.quaternion).invert();
    pie.quaternion.setFromAxisAngle(ejeX,giro).premultiply(q);
  }
  return (accion,f,{ladoAtaque=accion==='zarpazo izquierdo'?-1:1,acecho=accion==='acecho'?1:0,
    mezcla=accion==='galope'?1:0,impulso=1,longitud,esquiva=0,salto=0,
    faseReposo=f,giro=0,arrastre=giro}={})=>{
    const galope=accion==='galope',trote=accion==='trote',movil=galope||trote||accion==='caminata'||accion==='acecho';
    const paso=movil?impulso:0,carrera=galope?ss(mezcla,.36,.96):0,rapidez=carrera*paso;
    const ritmo=f*tau,calma=faseReposo*tau,echado=Number(accion==='echado');
    const atento=echado*pulso(f,.12,.39,.88);
    const respira=lerp(Math.sin(calma),Math.sin(ritmo),paso);
    const quieto=Number(accion==='reposo'||movil)*(1-paso);
    const garra=accion==='arañazo'||accion==='zarpazo izquierdo',muerde=accion==='mordida';
    const saltoLibre=accion==='salto'?f:salto;
    const carga=garra||muerde?pulso(f,0,.257,.49):0;
    const tira=garra?pulso(f,.25,.54,.89):0,boca=muerde?pulso(f,.095,.38,.62):0;
    const muerdeYa=muerde?pulso(f,.225,.55,.925):0;
    const vuelo=muerde?pulso(f,.245,.478,.77):0;
    const levanta=garra?pulso(f,.031,.315,.59):0;
    const eco=garra?pulso(f,.54,.72,1):0;
    const evita=accion==='evasion'?pulso(f,0,.48,1):esquiva;
    const aire=Math.sin(Math.PI*saltoLibre),s=ladoAtaque;
    const late=Math.sin(calma)*(1-paso)*.009;
    const balance=paso*Math.sin(ritmo-.32)*(1-.55*carrera);
    const suspension=paso*Math.cos(2*ritmo-.41);
    const ondula=rapidez*Math.sin(ritmo-.56);
    r.Lomo.position.set(-s*(.084*carga+.061*tira)+.023*balance+.14*evita+.012*quieto*Math.sin(calma-.6),
      .719+late-.054*acecho-.112*carga+.124*levanta+.146*vuelo-.415*echado-.073*evita+
        (.019+.037*carrera)*suspension-.024*paso,
      .109*carga-.137*tira-.124*muerdeYa);
    r.Lomo.rotation.set(.21*levanta+.07*vuelo+.077*ondula,s*(.135*carga-.146*tira)+.027*balance,
      .016*respira-.24*evita-.115*giro*paso);
    r.Pecho.rotation.set(.093*rapidez*Math.cos(ritmo),s*(.174*levanta-.2*tira)+.077*balance+.08*giro,
      s*.18*tira+.042*balance);
    r.Grupa.rotation.set(-.14*rapidez*Math.cos(ritmo-.44),-.089*balance-.056*arrastre,-.041*balance);
    r.Gorguera.rotation.set(-.24*acecho-.37*echado+.17*atento+.124*carga-.135*muerdeYa+.038*respira-.097*paso-.072*ondula,
      -s*.165*tira-.06*balance+.15*giro,.024*respira-.034*balance);
    r.Testuz.rotation.set(-r.Gorguera.rotation.x*.46+.125*boca-.08*muerdeYa-.12*levanta-.022*suspension,
      .075*respira-s*.17*eco+.09*giro-.042*balance+.24*atento,-.046*respira-.07*atento);
    r.Quijada.rotation.x=-.64*boca-.046*(1-paso)*(.5+.5*respira);
    const cola=lerp(Math.sin(calma-.55),Math.sin(ritmo-.87),paso);
    const punta=lerp(Math.sin(calma-1.25),Math.sin(ritmo-1.72),paso);
    r.Cola.rotation.set(-.182*paso-.14*vuelo-.49*echado+.095*cola,
      .19*cola+.24*s*tira+1.04*echado-.29*arrastre,0,'YXZ');
    r.Penacho.rotation.set(-.11-.21*aire-.41*echado+.096*punta,
      .23*punta+1.25*echado-.31*arrastre,0,'YXZ');
    for(const [id,lado] of lados){
      const oreja=lerp(Math.sin(calma+lado),Math.sin(ritmo+lado),paso);
      r['Oreja '+id].rotation.set(.06*oreja+.45*carga+.26*aire,-.2*atento*lado,lado*(.046+.125*evita));
    }
    inversa.copy(r.Lomo.quaternion).invert();
    for(const pata of patas){
      const {trasera,s:lado,x,z}=pata;
      const diagonal=(lado<0?.5:0)+(trasera?0:trote?.5:lerp(.74,.5,ss(mezcla,0,.34)));
      const desfase=lerp(diagonal,(trasera?0:.49)+(lado<0?.146:0),carrera);
      const p=(f+desfase)%1,apoyo=lerp(trote?.48:lerp(.66,.49,ss(mezcla,0,.34)),.295,carrera);
      const u=clamp((p-apoyo)/(1-apoyo),0,1);
      const suelto=Math.sin(Math.PI*u)**2;
      // La zarpa recorre el suelo a la velocidad del cuerpo. El retorno
      // conserva esa tangente al despegar y al volver a tocar el suelo.
      const avance=p-.5*apoyo-ss(u,0,1);
      const distancia=(longitud??(galope?2.35:trote?1.38:.85))*paso;
      const recorrido=avance*distancia*(1-.14*lado*giro);
      const golpe=!trasera&&garra&&lado===s;
      const levantar=golpe?.377*levanta+.326*tira+.151*eco:0;
      const descanso=quieto*(1-acecho)*(1-aire);
      const acomodo=!trasera&&lado>0?pulso(faseReposo,.51,.61,.71)*(descanso+echado):0;
      const alto=.071+levantar+suelto*paso*((trasera?.101:.134)+.119*carrera)+.032*acomodo+
        (trasera?vuelo*.108:vuelo*.175)+aire*(trasera?.19:.15);
      const lateral=golpe?s*(.068*levanta-.133*tira-.21*eco):0;
      const frente=trasera?.075*carga+.08*vuelo:.15*carga-.202*muerdeYa;
      const retraccion=trasera?.24:.33;
      const desliza=recorrido*retraccion-(trasera?0:.044*suelto*paso+.07*echado);
      const asimetria=lado*(trasera?.049:.026)*quieto;
      const estirar=echado*(trasera?.264:.419+.036*lado+.012*respira);
      const tobillo=paso*suelto*(-.32-.62*Math.cos(Math.PI*u))-.79*levanta*Number(golpe)-aire*.41;
      apoyar(pata,x+lateral+lado*(.053*echado+.016*suelto*paso),alto,
        z+recorrido+frente+asimetria-estirar-.043*acomodo-(golpe?.39*tira+.117*levanta:0)+.13*aire*(trasera?1:-1),
        tobillo,desliza,(movil||accion==='reposo')?(1-suelto*paso)*(1-aire):0);
    }
  };
}

export function wargo({id,url,glsl,original}){
  const t=figura('Wargo de la Hunter'),patas=modelar(t),avanzar=movimiento(t,patas);
  let estela;
  function posar(a,f,opt={}){
    avanzar(a,f,opt);
    if(estela)estela.actualizar('evasion',opt.tiempo??f,a==='evasion'?Math.sin(Math.PI*f):opt.invocado??opt.esquiva??0,.68,.91);
  }
  const actor=t.terminar({id,url,glsl,original,posar,perfil:n=>[n.startsWith('Ojo')?.001:.0045,/Gorguera|Pecho|Cola|Penacho|Raíz/.test(n)?.83:0]});
  if(!original){
    estela=sello(t.grupo,'Vínculo del wargo');estela.grupo.rotation.x=-Math.PI/2;estela.grupo.position.y=.023;
    actor.mesh.name='Pelaje';
  }
  return actor;
}
