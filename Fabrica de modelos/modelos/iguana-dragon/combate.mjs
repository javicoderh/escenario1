import {MathUtils} from 'three';
import {lados} from './formas.mjs';
import {secuencia,movimiento} from './combo.mjs';
import {BREATH_PULSES} from '../../../src/dragon.js';

const {smoothstep:s,lerp}=MathUtils;
const ventana=(f,a,b,c,d)=>s(f,a,b)*(1-s(f,c,d));
export const IMPACTO_STOMP=.61;
export const CONTACTO_LENGUA=.43;

// En partida un ataque puede empezar en carrera o sustituir a otro a
// media vuelta. Guardar la última pose local, sin mover la raíz de juego.
export function crearEnlaceCombate(r){
  const piezas=['Hips','Spine','Chest','Head'];
  for(const [id] of lados){
    for(const nombre of ['UpperArm','Forearm','Hand','Ala','Abanico','Skirt'])piezas.push(nombre+id);
  }
  const rotaciones=piezas.map(nombre=>[r[nombre],r[nombre].quaternion.clone(),/^(Ala|Abanico)/.test(nombre)]);
  const cadera=r.Hips.position.clone();
  let anterior=null,tiempo=0,duracion=0,ultimoPaso=null,origenPaso=null;
  let cruceEscalonado=false;
  function reiniciar(enCurso=null){
    anterior=enCurso;
    ultimoPaso=origenPaso=null;
    cruceEscalonado=false;
    tiempo=duracion=0;
  }
  function preparar(accion,dt,pasos){
    if(accion!==anterior){
      // Concluir antes de la primera ventana de contacto, incluso con prisa.
      duracion=Math.min(.12,(accion?.duration??1)*.22);
      tiempo=0;
      for(const [n,q] of rotaciones)q.copy(n.quaternion);
      cadera.copy(r.Hips.position);
      origenPaso=ultimoPaso;
      cruceEscalonado=(accion?.id==='zarpazo'&&(anterior?.id==='stomp'||anterior?.id==='aliento'))
        ||(anterior?.id==='tormenta'&&!!accion?.claw);
      anterior=accion;
    }
    tiempo=Math.min(duracion,tiempo+dt);
    // La carga no da un paso. Desde guardia conservar las huellas que ya
    // fijó el terreno. Desde una garra terminar de recoger el pie anterior.
    if(accion?.id==='tormenta'&&!origenPaso)pasos=null;
    ultimoPaso=pasos;
    if(!pasos||!origenPaso||tiempo>=duracion)return pasos;
    // Soltar el apoyo anterior antes del despegue de la primera garra al 5,5 %.
    const peso=s(tiempo,0,cruceEscalonado?duracion*.25:duracion);
    for(const [id] of lados){
      for(const campo of ['x','z','height','pitch','yaw']){
        pasos[id][campo]=lerp(origenPaso[id][campo],pasos[id][campo],peso);
      }
    }
    return pasos;
  }
  function aplicar(vuelo=0){
    if(tiempo>=duracion)return;
    const previo=1-s(tiempo,0,duracion);
    // La cadera inicia el cruce, el pecho la sigue y el brazo termina de cargar.
    const pelvis=cruceEscalonado?1-s(tiempo,0,duracion*.45):previo;
    const torso=cruceEscalonado?1-s(tiempo,0,duracion*.75):previo;
    // El batido continúa a la fase de la sustentación aunque cambie la garra.
    const alas=previo*(1-vuelo);
    for(const [n,q,esAla] of rotaciones){
      const peso=esAla?alas:n===r.Hips?pelvis:n===r.Spine||n===r.Chest?torso:previo;
      n.quaternion.slerp(q,peso);
    }
    r.Hips.position.lerp(cadera,pelvis);
  }
  return {reiniciar,preparar,aplicar};
}

// El primer y el último golpe se leen más tiempo en extensión. El mismo
// acento llega después a los hombros y al borde de las alas.
const acentosAliento=[
  {peso:1,sostener:.021,fin:.078},
  {peso:.78,sostener:.012,fin:.078},
  {peso:.91,sostener:.012,fin:.078},
  {peso:1.22,sostener:.026,fin:.094},
];
export function pulsoAliento(f,retraso=0){
  let acento=0;
  for(const [i,fase] of BREATH_PULSES.entries()){
    const {peso,sostener,fin}=acentosAliento[i];
    acento+=peso*ventana(f-fase-retraso,-.042,0,sostener,fin);
  }
  return acento;
}

export function canalizar(r,accion,f,vuelo){
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  const planta=1-vuelo;
  if(accion==='languetazo'){
    // La pelvis arranca antes que el cuello. El pecho frena al tocar
    // y el abanico recoge la inercia mientras la punta sigue fija.
    const fijar=ventana(f,0,.17,.235,.35),salir=ventana(f,.22,.39,.46,.7);
    const cuello=ventana(f,.255,CONTACTO_LENGUA,.55,.92);
    const freno=ventana(f,CONTACTO_LENGUA,.51,.535,.675);
    const volver=ventana(f,.49,.655,.68,.94);
    const tragar=ventana(f,.65,.77,.8,.965);
    h.position.z+=planta*(.096*fijar-.075*salir+.025*freno+.042*volver);
    h.position.y-=planta*(.081*fijar+.024*freno+.028*volver);
    const inclinar=.17*fijar-.172*salir+.076*freno+.083*volver;
    c.rotation.x+=inclinar;
    cabeza.rotation.x-=inclinar;
    cabeza.position.z+=.065*fijar-.062*cuello+.027*freno;
    r.Mandíbula.rotation.x-=.075*cuello;
    r.Gola.scale.x+=.25*fijar-.12*salir+.1*tragar;
    r.Gola.scale.y+=.14*tragar;
    for(const [id,signo] of lados){
      r['UpperArm'+id].rotation.x+=.44*fijar-.51*salir+.18*volver;
      r['Forearm'+id].rotation.x+=.52*fijar+.12*freno+.28*volver;
      r['Ala'+id].rotation.z+=signo*(.14+.065*planta)*ventana(f,.29,.47,.55,.88);
      r['Abanico'+id].rotation.y-=signo*.16*planta*ventana(f,.39,.54,.58,.84);
    }
  }else if(accion==='aliento'){
    // Cargar sobre la pierna de atrás. La cadera sale durante la pausa
    // del pecho. El cuello mantiene la mirada al deshacer la torsión.
    const aire=ventana(f,.018,.155,.24,.302),cadera=ventana(f,.02,.15,.21,.29);
    const salir=pulsoAliento(f),freno=pulsoAliento(f,.05),alas=pulsoAliento(f,.066);
    const giro=.24*aire-.08*salir;
    h.position.z+=planta*(.098*cadera-.029*salir+.053*freno);
    h.position.y-=planta*(.093*cadera+.035*freno);
    h.position.x+=planta*.038*cadera;
    p.rotation.x+=.17*aire+.075*freno;
    c.rotation.x-=.127*salir;
    c.rotation.y+=giro;
    c.rotation.z+=.076*aire-.037*salir;
    cabeza.rotation.y-=giro;
    cabeza.rotation.x+=.127*salir-.17*aire-.075*freno;
    cabeza.position.z+=.038*aire-.059*salir;
    r.Mandíbula.rotation.x+=.27*aire-.073*salir;
    r.Gola.scale.x+=.35*aire+.17*salir;
    r.Gola.scale.y+=.15*aire+.09*freno;
    for(const [id,signo] of lados){
      r['Ceja'+id].rotation.z+=signo*(.12*aire+.07*salir);
      r['UpperArm'+id].rotation.x+=(.48-.24*signo)*aire-.43*salir+.16*freno;
      r['UpperArm'+id].rotation.z+=signo*(.2*salir-.18*aire);
      r['Forearm'+id].rotation.x+=.57*aire+.22*freno;
      r['Hand'+id].rotation.y+=signo*(.38*aire-.27*salir);
      r['Ala'+id].rotation.z+=signo*planta*(.21*freno-.105*aire);
      r['Abanico'+id].rotation.y-=signo*planta*.18*alas;
    }
  }else if(accion==='tormenta'){
    const cerrar=ventana(f,0,.23,.27,.43),abrir=ventana(f,.28,.47,.51,.75);
    const caer=ventana(f,.53,.68,.71,1);
    h.position.y+=planta*(-.055*cerrar+.027*abrir-.069*caer);
    p.rotation.x+=-.17*cerrar+.12*abrir-.1*caer;
    cabeza.rotation.x+=.075*cerrar+.09*caer;
    for(const [id,signo] of lados){
      r['UpperArm'+id].rotation.z+=signo*(.32*abrir-.11*cerrar);
      r['Forearm'+id].rotation.x+=.5*cerrar+.38*caer;
      r['Hand'+id].rotation.y+=signo*(.64*cerrar-.55*abrir);
      r['Ala'+id].rotation.z+=signo*.26*ventana(f,.345,.54,.62,.93);
    }
  }
}
// La pierna ya tiene velocidad al tocar tierra. El frenado posterior
// corresponde a la flexión de la pelvis, con el pie quieto.
const alzarPie=f=>s(f,.18,.405)*(1-Math.pow(MathUtils.clamp((f-.49)/(IMPACTO_STOMP-.49),0,1),2));

// Coordenadas del apoyo en el plano de la raíz, antes de aplicar el
// desnivel y el giro sobre la punta. La misma trayectoria llega a Blender.
export function pisadas(accion,f,guardia,falloTijera=false){
  [accion,f]=movimiento(accion,f);
  const g=secuencia.find(a=>a.id===accion),stomp=accion==='stomp';
  const final=g?.mano==='ambas',largo=accion==='estocada';
  const abrir=ventana(f,.13,.48,.75,.99);
  const carga=ventana(f,0,.21,.28,.49);
  const acento=ventana(f,.24,.49,.57,.91);
  const levantar=alzarPie(f);
  const paso={};
  for(const [id,signo] of lados){
    const derecha=id==='R',ataca=g?.mano===id;
    const apoyo=paso[id]={x:signo*(.254+.035*guardia),z:signo*(.024+.13*guardia),height:0,
      yaw:-signo*.17,pitch:0};
    if(stomp){
      if(!derecha)continue;
      apoyo.x+=.135*ventana(f,.18,.405,.82,.975);
      apoyo.z-=.41*ventana(f,.18,.405,.82,.975);
      apoyo.height=.62*levantar+.063*ventana(f,.8,.87,.88,.98);
      apoyo.pitch=-.28*levantar;
      apoyo.yaw-=.19*levantar;
    }else if(final){
      // Tras fallar, desplazar cada pie solo entre su despegue y su apoyo.
      const inicio=derecha?.78:.9,fin=derecha?.9:1;
      const vuelta=(f-inicio)/(fin-inicio);
      const caer=falloTijera?s(f,.26,.50)*(1-s(vuelta,.08,.92)):ventana(f,.26,.50,.79,1);
      const recoger=falloTijera?ventana(vuelta,0,.45,.55,1):ventana(f,.8,.88,.89,1);
      apoyo.x+=signo*.092*caer;
      apoyo.z*=1-.59*caer;
      apoyo.height=.42*ventana(f,.18,.37,.39,.565)+.047*recoger;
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

// Tiempos de vuelta a la misma postura de boxeo. El aliento necesita
// espacio delante de la boca hasta que se atenúa el último rayo.
const salidaCorta={cuerpo:[.76,.98],L:[.72,.91],R:[.79,.98]};
const salidasAGuardia={
  stomp:salidaCorta,
  languetazo:salidaCorta,
  aliento:{cuerpo:[.815,.985],L:[.8,.95],R:[.85,.99]},
  tormenta:{cuerpo:[.7,.97],L:[.68,.93],R:[.75,.99]},
};

export function boxeo(r,g,f,guardia,t,vuelo,recepcion=0,accion){
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  const base=guardia*(1-vuelo);
  // En el aire los brazos protegen el rostro sin cargar peso en los pies.
  const brazos=guardia*(1-.18*vuelo);
  const salida=salidasAGuardia[accion];
  if(salida&&(!brazos||f<=salida.L[0]))return;
  const golpe=g?ventana(f,0,.15,.74,1):0;
  const libre=base*(1-golpe)*(salida?s(f,...salida.cuerpo):1);
  const apoyar=libre*recepcion;
  // La guardia continúa al enlazar. El movimiento de cabeza es menor que
  // el de los hombros y queda centrado sobre el rival.
  h.position.y-=.049*libre;
  h.position.x+=.021*libre*Math.sin(t*4.5);
  h.rotation.y-=.18*libre;
  p.rotation.x-=.09*libre;
  c.rotation.y-=.14*libre;
  cabeza.rotation.y+=.32*libre;
  // Al flexionar, mantener la mirada a la altura del rival. La izquierda
  // gana espacio por delante mientras la derecha se cierra junto al mentón.
  cabeza.rotation.x+=.055*apoyar;
  for(const [id,signo] of lados){
    const manoLibre=g&&g.mano!==id&&g.mano!=='ambas';
    let cubrir=Math.max(brazos*(1-golpe),manoLibre?golpe:0);
    // La izquierda abre la guardia. En el languetazo, la derecha espera
    // a que la lengua esté dentro de la boca antes de cubrir el mentón.
    if(salida) cubrir=brazos*s(f,...salida[id]);
    else if(manoLibre) cubrir=lerp(cubrir,lerp(brazos,1,golpe),g.id==='zarpazo'?1:vuelo);
    const hombro=r['UpperArm'+id],codo=r['Forearm'+id],mano=r['Hand'+id];
    hombro.rotation.x=lerp(hombro.rotation.x,id==='L'?.72:.49,cubrir);
    hombro.rotation.z=lerp(hombro.rotation.z,signo*.21,cubrir);
    codo.rotation.x=lerp(codo.rotation.x,id==='L'?1.94:2.23,cubrir);
    codo.rotation.z=lerp(codo.rotation.z,-signo*.43,cubrir);
    hombro.rotation.x+=(id==='L'?.17:.065)*apoyar;
    codo.rotation.x+=(id==='L'?-.21:.095)*apoyar;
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

export function pisoton(r,f,compresionAlCaer=0){
  const {Hips:h,Spine:p,Chest:c,Head:cabeza}=r;
  const transferir=ventana(f,0,.215,.49,.66);
  const elevar=alzarPie(f);
  const carga=ventana(f,0,.126,.16,.36);
  const impacto=ventana(f,.49,.686,.705,.99);
  const peso=ventana(f,0,.14,.72,1);
  h.position.x+=-.209*transferir+.068*impacto;
  // La recepción ya bajó la pelvis. Completar solo la flexión que falta
  // para cargar el apoyo izquierdo antes de alzar la pierna derecha.
  const bajar=Math.max(0,.138*carga-compresionAlCaer);
  h.position.y+=-bajar+.026*elevar-.225*impacto;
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
