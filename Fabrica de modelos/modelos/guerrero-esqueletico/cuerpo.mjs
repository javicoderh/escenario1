import {figura,lados,pulso,ss,tau} from '../../lib/figura.mjs';
import {leapWeight} from '../../../src/torso-contact.js';
import {craneo} from '../../lib/insignias.mjs';
import {sello} from '../../lib/ritos.mjs';
import {flexionarPierna,muestraReaccion,variantesReaccion} from '../../lib/reaccion.mjs';

const hueso=0xead6bc,sombra=0xb39681,metal=0x665262,borde=0xc19c88,cuero=0x38242e;
const tela=0x59203f,vino=0x852b51,oro=0xf4ce96,luz=0x52ffc0;

function anatomia(t){
  const {eje,grupo,masa,curva,barra,ovalo,gema,hoja}=t;
  const pelvis=eje(grupo,'Pelvis',0,.802,0),torax=eje(pelvis,'Costillas',0,.166,0);
  const frente=eje(torax,'Cráneo',0,.445,-.031);
  craneo(t,frente,.93,true);
  for(let i=0;i<11;i++){
    const y=-.149+i*.054;
    const z=.022+.064*Math.sin(Math.PI*i/10);
    barra(torax,i%2?sombra:hueso,[0,y,z],[0,y+.055,z],.031,.046,7);
    gema(torax,sombra,0,y+.036,z+.033,.052,.022,.042);
  }
  barra(torax,hueso,[0,.055,-.084],[0,.293,-.097],.021,.037,7);
  for(const [id,s] of lados){
    for(let i=0;i<6;i++){
      const y=.048+.038*i,x=.124+.039*Math.sin(i*.54);
      curva(torax,i===0?sombra:hueso,[[0,y+.036,.074],[s*x*.73,y+.032,.073],[s*x,y-.031,0],[s*x*.66,y-.055,-.072],[s*.018,y+.006,-.094]],
        [.016,.014,.013,.012,.009],false,6);
    }
    curva(torax,hueso,[[0,.27,-.09],[s*.087,.301,-.047],[s*.189,.284,0]],[.024,.019,.028]);
    ovalo(pelvis,sombra,s*.079,.024,0,.084,.073,.072);
    curva(pelvis,hueso,[[0,-.029,-.061],[s*.071,-.065,-.059],[s*.136,.009,0],[s*.16,.101,.02]],[.017,.028,.057,.016]);
    const brazo=eje(torax,'Brazo'+id,s*.191,.287,0);
    const codo=eje(brazo,'Codo'+id,0,-.239,0),mano=eje(codo,'Mano'+id,0,-.218,0);
    const muslo=eje(pelvis,'Muslo'+id,s*.109,-.026,0);
    const rodilla=eje(muslo,'Rodilla'+id,0,-.366,0),pie=eje(rodilla,'Pie'+id,0,-.365,0);
    for(const [parte,d,r] of [[brazo,.239,.025],[muslo,.366,.034],[rodilla,.365,.024],[codo,.218,.02]]){
      barra(parte,hueso,[0,0,0],[0,-d,0],r,r*.73,7);
      for(const y of [0,-d])ovalo(parte,hueso,0,y,0,r*1.49,r*1.36,r*1.48);
      if(parte===codo||parte===rodilla){
        barra(parte,sombra,[.02*s,0,0],[.026*s,-d,0],r*.51,r*.61,6);
        masa(parte,metal,[[-d+.025,.038,.036],[-d*.65,.046,.049],[-d*.31,.062,.063]]);
        for(const y of [-d+.023,-d*.33])barra(parte,borde,[0,y,0],[0,y+.015,0],.045-y*.05,.048-y*.05);
        gema(parte,borde,0,-d*.51,-.058,.017,.038,.009);
      }
    }
    ovalo(rodilla,hueso,0,0,-.033,.032,.04,.026);
    ovalo(pie,hueso,0,-.031,-.024,.052,.046,.066);
    ovalo(mano,sombra,0,-.029,0,.042,.048,.036);
    for(let i=-2;i<=2;i++){
      const x=i*.021,z=-.158+.009*Math.abs(i);
      barra(pie,hueso,[x*.47,-.023,-.045],[x,-.064,z],.013,.01,5);
      barra(pie,hueso,[x,-.064,z],[x,-.07,z-.026],.012,.008,5);
      curva(mano,hueso,[[s*.022,-.027,x*.89],[s*.026,-.071,x],[-s*.015,-.078,x],[-s*.029,-.05,x]],[.01,.011,.01,.007],false,5);
    }
  }
  masa(pelvis,cuero,[[0,.169,.101],[.058,.151,.093]]);
  gema(pelvis,borde,0,.03,-.11,.041,.039,.017);
  const tabardo=eje(pelvis,'Harapos',0,.01,-.093);
  hoja(tabardo,tela,[[-.09,0],[.091,0],[.08,-.228],[.045,-.19],[.009,-.344],[-.011,-.269],[-.07,-.302],[-.046,-.21],[-.09,-.237]],0,.014,false,(x,y)=>y*.16+.012*Math.sin(x*48));
  for(const [,s] of lados)curva(tabardo,oro,[[0,-.052,-.033],[s*.04,-.124,-.046],[0,-.189,-.056]],[.003,.007,.003]);
  for(const z of [-1,1])curva(torax,cuero,[[.16,.31,z*.041],[.074,.174,z*.122],[-.035,.048,z*.118],[-.11,-.09,z*.065]],[.04,.039,.028,.022]);
  for(let i=0;i<3;i++)ovalo(torax,i===1?vino:tela,0,.299+i*.028,0,.154-.013*i,.051,.13-.009*i);
  gema(torax,metal,0,.178,-.134,.056,.09,.027);
  gema(torax,luz,0,.178,-.157,.036,.063,.019,true);
  for(let i=0;i<2;i++){
    const tira=eje(torax,'Bufanda'+i,.091,.32,.071);
    hoja(tira,i?vino:tela,[[0,0],[.086,.02],[.35,-.109],[.298,-.098],[.393,-.186],[.241,-.147],[.183,-.121],[.159,-.158]],.02,.009,false,x=>x*.64);
  }
  const hombrera=eje(t.rig.BrazoR,'Hombrera');
  ovalo(hombrera,metal,.022,.016,0,.109,.103,.111);
  for(let i=0;i<5;i++){
    const a=i*.68;
    ovalo(hombrera,borde,.023+.101*Math.cos(a),-.018,-.108*Math.sin(a),.012,.012,.012);
  }
  const escudo=eje(t.rig.ManoL,'Escudo',-.023,-.044,-.053);
  ovalo(escudo,metal,0,0,0,.202,.242,.048);
  ovalo(escudo,tela,0,0,-.013,.177,.218,.056);
  for(let i=0;i<14;i++){
    const a=i*tau/14;
    ovalo(escudo,borde,.183*Math.cos(a),.22*Math.sin(a),-.031,.011,.011,.011);
  }
  for(const [,s] of lados)curva(escudo,oro,[[0,.169,-.061],[s*.096,0,-.069],[0,-.169,-.061]],[.004,.012,.003]);
  gema(escudo,luz,0,0,-.081,.023,.045,.01,true);
  const hierro=eje(t.rig.ManoR,'Espada',0,-.048,0);
  barra(hierro,cuero,[0,.112,0],[0,-.127,0],.021);
  barra(hierro,borde,[-.109,-.103,0],[.109,-.103,0],.021,.02);
  hoja(hierro,0xb5a3aa,[[-.036,-.1],[.036,-.1],[.046,-.423],[0,-.551],[-.046,-.423]],0,.017);
  gema(hierro,metal,0,-.318,0,.016,.212,.019);
  eje(hierro,'Acento',0,-.536,0);
}

export function animador(r){
  // Tres frases con distinto reparto de altura, rotación y continuación.
  const frases=[
    [[.49,-.49,.62],[1.02,.18,.04],[.38,.72,-.57]],
    [[1.94,-.21,.14],[.88,.09,-.21],[-.11,.33,.06]],
    [[-.58,.3,-.04],[.92,-.15,.24],[1.62,-.54,.48]],
  ];
  return function pose(time,stride,swing,rising,guard=0,style=0,fase=time*2.32,salto=false,reaccion=null){
    const ritmo=fase*tau,f=1-rising,carga=pulso(swing,0,.32,.56),acento=pulso(swing,.32,.56,.75),eco=pulso(swing,.56,.75,1);
    const giro=j=>frases[style][0][j]*carga+frases[style][1][j]*acento+frases[style][2][j]*eco;
    const emerge=ss(f,0,.75),alza=ss(f,.34,.89),mirada=ss(f,.58,.96);
    const resorte=pulso(f,.35,.78,1);
    const pulsoPaso=Math.sin(ritmo)*stride;
    // El controlador calcula el alcance con el corte en 0,56. Sólo el tren
    // inferior puede conservar una corrección de pose durante ese contacto.
    const impulso=salto?pulso(swing,0,.095,.21):0;
    const subir=salto?pulso(swing,.12,.36,.56):0;
    const aire=salto?leapWeight(swing,.56):0;
    const caer=salto?pulso(swing,.56,.78,.94):0;
    const recibir=salto?pulso(swing,.89,.96,1):0;
    const baja=(style===2?.148:.094)*carga+.053*acento+.042*guard+(style===1?.056:.014)*eco;
    r.Pelvis.position.set(.015*pulsoPaso-.051*carga+.042*eco,.802+.009*Math.sin(3*time)*(1-stride)-baja-.045*stride*Math.cos(2*ritmo)-.92*(1-emerge)+.041*resorte,.074*carga-.119*acento);
    r.Pelvis.rotation.set(-.18*stride-.32*(1-emerge),.116*pulsoPaso-.15*guard+.32*giro(1),.05*pulsoPaso);
    r.Costillas.position.y=.166-.223*(1-alza);
    r.Costillas.rotation.set(-.094-.95*(1-alza)+.14*resorte-.28*acento+.13*carga,.74*giro(1)-.25*pulsoPaso+.132*guard,.16*giro(2));
    r['Cráneo'].position.y=.445+.22*(1-mirada);
    r['Cráneo'].rotation.set(-.63*(1-mirada)+.14*acento+.15*stride,-.7*giro(1)+.06*Math.sin(time*1.3),-.124*eco);
    r.Mandíbula.rotation.x=-.103-.117*acento-.32*resorte-.034*Math.sin(4*time);
    r.Harapos.rotation.x=.11*stride-.41*guard+.18*pulsoPaso;
    for(let i=0;i<2;i++)r['Bufanda'+i].rotation.set(.25*i+.14*Math.sin(time*3+i)+.16*eco,-.56-.22*i-.41*stride,.13*i+.15*stride*Math.sin(ritmo-i));
    r.BrazoR.rotation.set(-.105+giro(0)-.53*pulsoPaso-.58*(1-alza),-.113-.36*giro(1),.32+.48*giro(2)+.46*resorte);
    r.CodoR.rotation.set(.51+.43*guard+.57*carga-.41*acento+.27*pulsoPaso,0,-.11);
    r.ManoR.rotation.set(.32-.29*acento+.4*eco,0,-.26*giro(2));
    r.Espada.rotation.x=.16+.18*guard-.41*acento;
    r.BrazoL.rotation.set(.12+.37*guard+.26*pulsoPaso-.17*eco,.08,-.32-.36*resorte);
    r.CodoL.rotation.set(.86+.32*guard-.11*pulsoPaso,0,.15);
    r.Escudo.rotation.set(-.98-.69*guard-.15*pulsoPaso,.14,.12);
    // El escudo contrapesa la hoja. El brazo de la espada se recoge
    // después del contacto, antes de levantar otra vez la guardia.
    r.BrazoL.rotation.z-=.19*carga+.24*acento;
    r.Escudo.rotation.y+=.34*carga-.3*eco;
    r.Costillas.rotation.y+=(style===0?.18:-.07)*eco;
    r.ManoR.rotation.x+=(style===2?.18:-.12)*eco;
    r.BrazoR.rotation.x-=(style===1?.23:.08)*eco;
    r.Pelvis.position.y-=.066*impulso+.086*recibir;
    r.Pelvis.rotation.y+=(style===1?-.33:.43)*(subir-.72*caer);
    r.Costillas.rotation.y-=(style===1?-.18:.27)*(subir-.62*caer);
    r.Costillas.rotation.x+=.18*subir-.22*recibir;
    r.BrazoL.rotation.z-=.36*subir+.19*caer;
    r.Harapos.rotation.x-=.24*aire;
    for(const [id,s] of lados){
      const a=ritmo+(s<0?Math.PI:0),paso=Math.cos(a)*stride;
      const recobro=Math.max(0,-Math.sin(a))*stride;
      const rodilla=.41+.83*recobro+.4*baja*5+.34*guard+.9*(1-emerge)
        +(.92-.19*s)*aire+.35*impulso+.47*recibir;
      const muslo=r['Muslo'+id],pie=r['Pie'+id];
      muslo.rotation.set(.5*rodilla+.69*paso+s*(.22*guard+.17*acento-.54*aire+.38*caer),0,s*(.135+.16*guard));
      r['Rodilla'+id].rotation.x=-rodilla;
      pie.rotation.x=rodilla-muslo.rotation.x-.49*recobro-.55*aire;
      r['Brazo'+id].position.x=s*(.191+.16*(1-alza));
    }
    if(reaccion){
      // La mano del escudo puede cerrarse durante el corte. La columna
      // devuelve el eje del filo a su trayectoria al alcanzar la fase 0,56.
      const {x,z,carga:peso,lado}=reaccion;
      const libre=(1-acento)*alza;
      const flexion=.052*peso*libre*(1-aire)*(1-.65*stride);
      r.Pelvis.position.y-=flexion;
      for(const [id] of lados)flexionarPierna(r['Muslo'+id],r['Rodilla'+id],r['Pie'+id],flexion);
      r.Costillas.rotation.x+=.21*z*libre;
      r.Costillas.rotation.z-=.22*x*libre;
      r.Costillas.rotation.y+=.15*lado*libre;
      r['Cráneo'].rotation.z+=.16*x*libre;
      r['Cráneo'].rotation.x-=.17*z*libre;
      r.CodoL.rotation.x+=.36*peso*alza;
      r.Escudo.rotation.y-=.26*lado*alza;
    }
  };
}

export const golpes=['media luna','caída','ascenso'];
export function guerrero({id,url,glsl,original}){
  const t=figura('Guerrero de la cripta');anatomia(t);
  const animar=animador(t.rig);
  let fx;
  function posar(a,f,{tiempo=f*4,estado}={}){
    const salto=a==='salto con espada',i=salto?2:golpes.indexOf(a),rise=a==='alzar'?1-f:0;
    const reaccion=muestraReaccion(a,f,'skeleton',estado);
    animar(tiempo,Number(a==='carrera'),i<0?0:f,rise,Number(i>=0||!!reaccion),Math.max(0,i),f,salto,reaccion);
    if(salto)t.rig.Pelvis.position.y+=1.1*leapWeight(f,.56);
    fx?.actualizar('alzar',tiempo,Math.sin(Math.PI*rise),.68,1.35);
  }
  const actor=t.terminar({id,url,glsl,original,posar,extras:{animar,combinaciones:{'reacción al golpe':variantesReaccion}},perfil:n=>[n==='Cráneo'?.003:.0038,0]});
  if(!original){
    fx=sello(t.grupo,'Puerta de la cripta');
    fx.grupo.rotation.x=-Math.PI/2;fx.grupo.position.y=.02;
  }
  return actor;
}
