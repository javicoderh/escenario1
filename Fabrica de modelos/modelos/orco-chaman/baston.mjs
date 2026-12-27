import * as THREE from 'three';
import {articulacion as pivot} from '../../lib/construccion.mjs';
import {oro, tinta, v} from './piezas.mjs';
import {centroAro,crearBastonRunico,entradaAro} from './baston-runico.mjs';
import {compensarBrazo} from '../../lib/acrobacia.mjs';
import {cerrarMano} from './brazos.mjs';
import {crearBraceo} from './locomocion.mjs';
import {anclaje,guia} from './bandolera.mjs';

const {smoothstep,clamp,lerp}=THREE.MathUtils;
const arriba=v(0,1,0);
export const ataquesBase=['barrido','martillo','ascendente','estocada'];
export const ataques=[...ataquesBase,'remate'];
export const indiceRemate=ataques.indexOf('remate');
export const combo='combo de bastón';
const serie=['barrido','ascendente','estocada','remate'].map(nombre=>ataques.indexOf(nombre));

// Solo en la mesa hay un blanco fijo. El juego obtiene el instante de
// contacto del barrido de las esferas y emplea la misma respuesta del cuerpo.
export function reaccionAlContacto(swing,fase){
  const avance=Math.max(0,fase-swing.freezeStart-swing.hold);
  const resto=1-swing.freezeStart-swing.hold;
  swing.bodyPhase=swing.freezeStart+avance+swing.hold*smoothstep(avance,0,resto);
  const edad=swing.bodyPhase-swing.contactPhase;
  swing.phase=swing.contactPhase-swing.recoil*smoothstep(edad,0,.1);
  swing.release=smoothstep(swing.bodyPhase,swing.contactPhase+.06,1);
  if(swing.blocked&&swing.weapon==='staff'){
    // El aro rebota primero. El pecho absorbe el esfuerzo algo más tarde.
    const u=edad/(1-swing.contactPhase);
    swing.rebote=smoothstep(u,0,.19)*(1-smoothstep(u,.19,.63));
    swing.freno=smoothstep(u,.05,.31)*(1-smoothstep(u,.31,.92));
    swing.release=smoothstep(u,.08,.84);
  }
}

export function gestoDeMesa(accion,fase,estado){
  const secuencia=accion===combo;
  const i=secuencia?Math.min(serie.length-1,Math.floor(fase*serie.length)):0;
  const variant=secuencia?serie[i]:ataques.indexOf(accion);
  if(variant<0)return null;
  const f=secuencia?fase*serie.length-i:fase;
  const swing={variant,phase:f,elapsed:f,weapon:'staff',struck:!!(secuencia||estado?.contacto)&&f>=.5,
    blocked:estado?.contacto==='bloqueo'};
  if(secuencia)swing.secuencia={nombre:combo,indice:i,total:serie.length};
  if(i>0)swing.entrada={variante:serie[i-1],peso:1};
  if(swing.struck){
    Object.assign(swing,{freezeStart:.5,contactPhase:.5,hold:secuencia?(variant===indiceRemate ? .076 : .051):.038,recoil:.043});
    reaccionAlContacto(swing,f);
  }
  return swing;
}

// Centros locales respecto de la gema, la punta de la hoja o el puño.
// Los adornos del guardián y los efectos de posesión no tienen contacto.
export function superficiesDeGolpe(arma){
  const zonas=[];
  const esfera=(x,y,radio)=>zonas.push({offset:v(x,y,0),radius:radio,previous:v(),current:v()});
  if(arma==='staff'){
    esfera(0,0,.092);
    for(const s of [-1,1]){
      esfera(s*.102,-.054,.055);
      esfera(s*.127,.051,.047);
      esfera(s*.149,.126,.037);
    }
    for(let i=0;i<8;i++) esfera(0,-.115-.085*i,i<3?.052:.039);
  }else if(arma){
    const largo=arma==='greatsword'?1.12:.94;
    for(let i=0;i<10;i++) esfera(0,-.029-largo*.09*i,.036+.002*i);
  }else esfera(0,-.04,.085);
  return zonas;
}

// Ejes del bastón al cargar el peso y al completar el golpe, en el marco del torso.
const gestos=[
  [[-1,.18,-.27],[1,-.12,-.33],.69,-.74],
  [[-.31,1,.55],[.39,-.94,-.54],-.39,.395],
  [[.97,-.85,-.25],[-.69,1,.31],-.71,.81],
  [[-.49,.3,-.89],[-.18,.14,-1], .59,-.29],
  [[-.92,.55,-.22],[1,-.31,-.2],.46,-.86],
];

// Cada salida conserva una guardia distinta hasta que arranca el siguiente gesto.
// Centro, dirección del aro y torsión del pecho en el espacio del portador.
const salidas=[
  [[.13,-.215,-.333],[.88,.32,-.39],-.36],
  [[-.135,-.306,-.32],[-.86,-.21,-.53],.22],
  [[-.12,-.08,-.335],[-.49,.83,-.22],.36],
  [[.115,-.24,-.335],[.72,.35,-.69],-.21],
];

export function guardiaDeEnlace(swing,enlace){
  if(!swing)return enlace;
  if(swing.weapon!=='staff')return null;
  const f=swing.bodyPhase??swing.phase;
  if(f<.3&&swing.entrada)return {variante:swing.entrada.variante,
    peso:swing.entrada.peso*(1-smoothstep(f,.035,.3))};
  if(swing.struck&&!swing.blocked&&f>.69&&swing.variant!==indiceRemate)
    return {variante:swing.variant,peso:smoothstep(f,.69,1)};
  return null;
}

export function girarTorso(rig,swing,enlace){
  if(enlace){
    const torsion=salidas[enlace.variante][2]*enlace.peso;
    rig.Chest.rotation.y+=torsion;
    rig.Head.rotation.y-=.79*torsion;
  }
  if(!swing) return;
  const {variant:i}=swing;
  const f=swing.bodyPhase??swing.phase;
  const [, ,carga,salida]=gestos[i];
  const vuelta=smoothstep(f,0,.31)*(1-smoothstep(f,.68,1));
  const giro=lerp(carga,salida,smoothstep(f,.26,.67))*vuelta;
  rig.Chest.rotation.y+=giro;
  rig.Head.rotation.y-=.78*giro;
  const impulso=Math.sin(Math.PI*f)**2;
  rig.Spine.rotation.x-=[.21,.39,.205,.41,.235][i]*impulso;
  rig.Head.rotation.x+=.21*impulso;
  rig.Spine.rotation.z+=vuelta*[.215,-.08,-.32,.06,.19][i];
  if(swing.freno){
    // Recoger el hombro sin perder de vista al rival ni mover las sandalias.
    const lado=i===2?1:-1;
    rig.Spine.rotation.x+=.13*swing.freno;
    rig.Chest.rotation.y+=lado*.18*swing.freno;
    rig.Head.rotation.x-=.1*swing.freno;
    rig.Head.rotation.y-=lado*.15*swing.freno;
  }
}

function construirArma(rig,t){
  const {pieza,hoja}=t;
  const arma=pivot(rig.Chest,'Arma principal',0,0,0);
  const baston=pivot(arma,'Bastón de jade',0,0,0);
  const espada=pivot(arma,'Hoja de acero',0,0,0);
  const foco=pivot(arma,'Punto de impacto',0,centroAro,0);
  const gema=crearBastonRunico(baston);
  pieza(espada,new THREE.CylinderGeometry(.027,.027,.41,10).translate(0,-.067,0),tinta);
  hoja(espada,oro,[[-.146,.088],[-.126,.171],[0,.109],[.126,.171],[.146,.088],[0,.044]],0,.066);
  hoja(espada,0xcad9de,[[-.056,.104],[-.047,.82],[0,.94],[.047,.82],[.056,.104]],0,.032);
  hoja(espada,0x536077,[[-.023,.104],[0,.86],[.023,.104]],-.021,.012);
  return {arma,baston,espada,foco,gema};
}

// Resolver el codo de cada brazo en el plano formado por hombro, muñeca y
// un polo exterior. Los dos agarres se deslizan sobre el mismo eje rígido.
function crearBrazo(rig,side,s){
  const brazo=rig['UpperArm'+side], antebrazo=rig['Forearm'+side], mano=rig['Hand'+side];
  const a=antebrazo.position.length(), b=mano.position.length();
  const eje=v(), polo=v(), codo=v(), muneca=v(), inversa=new THREE.Quaternion();
  const x=v(),y=v(),z=v(),base=new THREE.Matrix4(),agarre=new THREE.Quaternion();
  const postura=new THREE.Quaternion(),libre=new THREE.Quaternion(),offset=v(),torsion=new THREE.Quaternion();
  // Dar a ambos huesos el mismo plano de flexión evita girar el brazal
  // alrededor de la muñeca cuando el codo cruza la línea del torso.
  function orientar(rotacion,dir,frente){
    y.copy(dir).normalize().negate();
    x.crossVectors(frente,y).normalize();
    z.crossVectors(x,y);
    rotacion.setFromRotationMatrix(base.makeBasis(x,y,z));
  }
  return (punto,direccion,orientacion,cierre,puno)=>{
    cerrarMano(rig,side,s,puno?1:cierre);
    if(cierre>0){
      // Conservar la posición del pulgar al cruzar el eje del hombro. En ese
      // punto la proyección del codo por sí sola invertiría la palma.
      offset.subVectors(brazo.position,punto).add(polo.set(s*.08,-.18,.12));
      offset.applyQuaternion(inversa.copy(orientacion).invert());
      const neutro=s===1?.78:lerp(.39,-.78,smoothstep(.32+punto.x,0,.36));
      const lateral=offset.x*Math.cos(neutro)-offset.z*Math.sin(neutro);
      const fondo=offset.x*Math.sin(neutro)+offset.z*Math.cos(neutro);
      const giro=neutro+.48*Math.atan2(lateral,Math.max(.30,fondo+.09));
      y.set(Math.sin(giro),0,Math.cos(giro)).applyQuaternion(orientacion);
      z.copy(direccion).negate();
      x.crossVectors(y,z);
      agarre.setFromRotationMatrix(base.makeBasis(x,y,z));
      // El eje atraviesa la pinza de los dedos, por delante de la muñeca.
      offset.set(-s*.049,-.079,0).applyQuaternion(agarre);
      punto.addScaledVector(offset,-cierre);
    }
    // Intersección del eje del bastón con la esfera de alcance del brazo.
    // Si se agota la extensión, la muñeca se desliza por el mango.
    if(cierre===1){
      eje.subVectors(brazo.position,punto);
      const centro=eje.dot(direccion);
      const margen=Math.sqrt(Math.max(0,(a+b-.002)**2-eje.lengthSq()+centro*centro));
      punto.addScaledVector(direccion,clamp(0,centro-margen,centro+margen));
    }
    eje.subVectors(punto,brazo.position);
    const d=clamp(eje.length(),.04,a+b-.0001);
    eje.normalize();
    polo.set(s*.65,-1,.47);
    polo.addScaledVector(eje,-polo.dot(eje)).normalize();
    const proyeccion=(a*a+d*d-b*b)/(2*d);
    codo.copy(eje).multiplyScalar(proyeccion).addScaledVector(polo,Math.sqrt(Math.max(0,a*a-proyeccion**2)));
    muneca.copy(eje).multiplyScalar(d).sub(codo).normalize();
    polo.negate();
    orientar(brazo.quaternion,codo,polo);
    inversa.copy(brazo.quaternion).invert();
    orientar(postura,muneca,polo);
    orientar(libre,muneca,polo.set(-s*.18,.25,-1));
    if(cierre>0) libre.slerp(agarre,cierre);
    // La pronación corresponde al antebrazo. Dejar solo la flexión en la
    // muñeca y repartir el giro axial a lo largo del radio y el cúbito.
    mano.quaternion.copy(postura).invert().multiply(libre);
    const q=mano.quaternion;
    torsion.set(0,q.y,0,q.w).normalize();
    postura.multiply(torsion);
    antebrazo.quaternion.copy(inversa).multiply(postura);
    mano.quaternion.premultiply(torsion.invert());
  };
}

export function crearManejo(rig,t) {
  const {arma,baston,espada,foco,gema}=construirArma(rig,t);
  const bracear=crearBraceo(rig);
  const brazos=[crearBrazo(rig,'L',-1),crearBrazo(rig,'R',1)];
  const eje=v(), agarre=v(), blanco=v(), centro=v(), golpe=v(), direccion=v(), libre=v(), destino=v();
  const inicio=v(), fin=v(), tangente=v(), guardiaCentro=v(), guardiaEje=v();
  const giro=new THREE.Quaternion(), vertical=v();
  const radial=v(),normal=v(),correccion=v();
  // La línea de ataque pasa por una tangente al torso y termina en el blanco.
  // Evita alinear el pomo con el esternón incluso al acortar la estocada.
  function apuntar(lado){
    radial.set(blanco.x,0,blanco.z);
    const d=radial.length();
    if(d<1e-5)radial.set(0,0,-1);
    else radial.divideScalar(d);
    const radio=.247,k=Math.min(.98,radio/Math.max(d,1e-5));
    normal.set(-radial.z,0,radial.x).multiplyScalar(lado*Math.sqrt(1-k*k)).addScaledVector(radial,k);
    destino.copy(normal).multiplyScalar(radio);
    destino.y=-.105;
    direccion.subVectors(blanco,destino).normalize();
  }
  // Restringir la distancia perpendicular desde cada hombro al mango. La
  // muñeca conserva margen para el grosor de la palma al deslizar la pinza.
  function limitarAgarre(){
    for(const brazo of [rig.UpperArmL,rig.UpperArmR]){
      relativo(brazo.position);
      const d=correccion.length();
      if(d>.491)centro.addScaledVector(correccion,(d-.491)/d);
    }
  }
  function relativo(punto){
    correccion.subVectors(punto,centro);
    correccion.addScaledVector(eje,-correccion.dot(eje));
  }
  // La superficie del suelo se expresa en el espacio del torso. Mantener
  // la inclinación dentro del arco que deja libre la gema y el extremo inferior.
  function respetarSuelo(largo){
    let altura=0;
    destino.copy(centro);
    for(const parte of [rig.Chest,rig.Spine,rig.Hips]) destino.applyQuaternion(parte.quaternion).add(parte.position);
    altura=destino.y;
    giro.copy(rig.Hips.quaternion).multiply(rig.Spine.quaternion).multiply(rig.Chest.quaternion);
    vertical.copy(arriba).applyQuaternion(giro.invert());
    const actual=eje.dot(vertical);
    const limite=clamp(actual,(.247-altura)/largo,(altura-.078)/.91);
    if(limite!==actual){
      eje.addScaledVector(vertical,-actual).normalize().multiplyScalar(Math.sqrt(Math.max(0,1-limite*limite)));
      eje.addScaledVector(vertical,limite).normalize();
    }
  }
  // Dos cúbicas con la misma velocidad al cruzar la línea de ataque.
  // Sólo se frena al contactar o terminar el recorrido.
  function arco(out,a,b,c,f,estocada=false){
    const u=clamp((f-.30)/.20,0,2), t=u<1?u:u-1;
    if(estocada) tangente.subVectors(b,a).multiplyScalar(.55);
    else tangente.subVectors(c,a).multiplyScalar(.72);
    return out.lerpVectors(u<1?a:b,u<1?b:c,t*t*(3-2*t))
      .addScaledVector(tangente,u<1?t*t*(t-1):t*(1-t)**2);
  }
  function animar({time,stance=0,step=0,lotus=0,swing,weapon='staff',staffStow=0,possession=0,flight=0,marcha,acrobacia},enlace) {
    const dosManos=weapon==='staff'||weapon==='greatsword';
    arma.visible=!!weapon;
    baston.visible=weapon==='staff';
    espada.visible=!!weapon&&!baston.visible;
    espada.scale.y=dosManos?1.19:1;
    const largo=baston.visible ? centroAro : espada.visible ? .94*espada.scale.y : 0;
    foco.position.y=largo;
    const apertura=smoothstep(possession,.48,entradaAro);
    gema.visible=apertura<1;
    gema.scale.setScalar(Math.max(.001,1-apertura));
    const carga=Math.sin(possession*Math.PI);
    const guardia=swing ? Math.max(stance,smoothstep(swing.phase,0,.22)) : stance;
    centro.set(-.42,-.484+.033*step+.022*Math.sin(2*time),-.214-.13*flight);
    if(marcha) centro.z-=(.13+.07*marcha.sprint)*marcha.peso*marcha.frente*
      Math.cos(2*Math.PI*marcha.fase+.86*marcha.sprint);
    centro.lerp(destino.set(-.025,-.268+.014*step,-.348),guardia);
    eje.set(-.11,1,-.09).lerp(destino.set(-.64,.465,-.61),guardia).normalize();
    if(enlace){
      const [pos,dir]=salidas[enlace.variante];
      centro.lerp(destino.fromArray(pos),enlace.peso);
      eje.lerp(destino.fromArray(dir).normalize(),enlace.peso).normalize();
    }
    if(swing) {
      const {phase:f,variant:i,aim,release=0}=swing;
      const [antes,despues]=gestos[i];
      const preparar=smoothstep(f,0,.30), volver=Math.max(release,smoothstep(f,.70,1));
      guardiaCentro.copy(centro);guardiaEje.copy(eje);
      const remate=i===indiceRemate;
      agarre.set(i===2 ? .18 : i===3 ? -.285 : -.158,
        i===1 ? .24 : remate ? -.115 : i===3 ? -.145 : -.275,
        i===3 ? -.17 : remate ? -.27 : -.353);
      if(aim) rig.Chest.worldToLocal(blanco.copy(aim));
      else blanco.set(0,-.36,-1.22);
      if(baston.visible)apuntar(i===2?1:-1);
      else direccion.subVectors(blanco,destino.set(0,-.25,-.22)).normalize();
      golpe.copy(blanco).addScaledVector(direccion,-largo);
      // El aro gira con el portador hasta que recupera el frente. Lanzarlo
      // antes obligaría a los brazos a apuntar al blanco a través de la espalda.
      const avance=remate && f<.5 ? .30+.20*clamp((f-.395)/.105,0,1) : f;
      arco(centro,agarre,golpe,destino.set(i===0||remate ? .235 : -.12,i===1 ? -.325 : -.18,-.38),avance,i===3);
      arco(eje,inicio.fromArray(antes).normalize(),direccion,fin.fromArray(despues).normalize(),avance,i===3);
      // Separar el aro del pecho en los dos arcos transversales. Así el eje
      // nunca pasa por el vector cero cuando la cadera y los hombros giran.
      if(i===0||i===2||remate) eje.z-=.55*Math.sin(Math.PI*clamp((avance-.30)/.20,0,2))**2;
      centro.lerp(guardiaCentro,1-preparar*(1-volver));
      eje.lerp(guardiaEje,1-preparar*(1-volver)).normalize();
      if(swing.rebote){
        // El mango conserva el agarre a dos manos. Resolver los límites de
        // hombro y suelo sobre esta postura, antes de colocar los dedos.
        centro.z+=.085*swing.rebote;
        centro.y+=.046*swing.rebote;
        eje.y+=.19*swing.rebote;
        eje.normalize();
      }
    } else {
      centro.lerp(destino.set(-.185,-.143,-.405),carga);
      eje.lerp(destino.set(-.38,.89,-.24),carga).normalize();
    }
    centro.lerp(destino.set(0,-.40,-.44),lotus);
    eje.lerp(destino.set(-1,0,0),lotus).normalize();
    // El mismo bastón rodea el hombro izquierdo y se apoya entre las alas.
    // El foco lleva consigo el sello, las llamas y el guardián durante el giro.
    const guardar=baston.visible && !swing ? staffStow : 0;
    if(guardar>0){
      const lado=smoothstep(guardar,0,.4), atras=smoothstep(guardar,.25,.64);
      const apoyo=smoothstep(guardar,.59,1);
      centro.lerp(destino.set(-.66,-.21,lerp(-.23,.34,atras)),lado);
      eje.lerp(destino.set(-.13,1,.03),lado);
      // En loto el mango se desliza por las dos presillas sin perder el eje.
      centro.lerp(destino.copy(anclaje).addScaledVector(guia,.39*lotus),apoyo);
      eje.lerp(guia,apoyo).normalize();
    }
    if(swing&&baston.visible){
      if(flight<.5)respetarSuelo(largo);
      limitarAgarre();
      if(flight<.5)respetarSuelo(largo);
    }
    arma.position.copy(centro);
    arma.quaternion.setFromUnitVectors(arriba,eje);
    const offset=clamp(destino.set(0,-.26,-.32).sub(centro).dot(eje),-.53,largo-.28);
    for(const [i,s] of [[0,-1],[1,1]]){
      libre.set(.477*s,-.498+.014*Math.sin(time*1.8),-.093+s*.115*step);
      libre.lerp(destino.set(.24*s,-.41,-.27),lotus);
      const peso=i===0 ? 1-smoothstep(guardar,.60,.94)
        : dosManos ? Math.max(guardia,carga,lotus)*(1-smoothstep(guardar,0,.3)) : 0;
      // Separar las manos en guardia y dejar que el agarre se deslice
      // durante el golpe sin forzar la extensión máxima de los codos.
      const amplitud=swing ? Math.sin(Math.PI*swing.phase)**2*(1-(swing.release??0)) : 0;
      const separacion=lerp(.208,swing?.variant===3?.116:.154,Math.max(amplitud,lotus));
      const ajuste=dosManos?lerp(i===0?.135:0,offset-s*separacion,Math.max(guardia,carga,lotus)):0;
      agarre.copy(centro).addScaledVector(eje,ajuste);
      if(!weapon && swing && i===0) agarre.copy(centro);
      if(!weapon && !swing) agarre.copy(libre);
      brazos[i](libre.lerp(agarre,peso),eje,arma.quaternion,weapon?peso:0,!weapon && !!swing && i===0);
      if(marcha) bracear(i===0?'L':'R',s,marcha,weapon?1-peso:1);
      compensarBrazo(rig,i===0?'L':'R',s,acrobacia,'shaman',weapon?1-peso:1);
    }
    // Al llevarlo en la espalda el guardián mira hacia fuera.
    if(guardar>0) arma.rotateY(Math.PI*smoothstep(guardar,.4,1));
  }
  return {foco,animar};
}
