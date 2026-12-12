import * as THREE from 'three';
import {articulacion as pivot} from '../../lib/construccion.mjs';
import {oro, tinta, v} from './piezas.mjs';
import {centroAro,crearBastonRunico,entradaAro} from './baston-runico.mjs';

const {smoothstep,clamp,lerp}=THREE.MathUtils;
const abajo=v(0,-1,0), arriba=v(0,1,0);
export const ataques=['barrido','martillo','ascendente','estocada'];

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
  [[-1,.14,.18],[.97,-.26,-.25], .62,-.57],
  [[-.19,.95,.32],[.2,-.58,-.73],-.19,.18],
  [[.96,-.58,-.07],[-.84,.87,-.1],-.54,.48],
  [[-.53,.21,-.84],[-.22,.18,-1], .34,-.11],
];

export function girarTorso(rig,swing){
  if(!swing) return;
  const {variant:i}=swing;
  const f=swing.bodyPhase??swing.phase;
  const [, ,carga,salida]=gestos[i];
  const vuelta=smoothstep(f,0,.31)*(1-smoothstep(f,.68,1));
  const giro=lerp(carga,salida,smoothstep(f,.26,.67))*vuelta;
  rig.Chest.rotation.y+=giro;
  rig.Head.rotation.y-=.78*giro;
  const impulso=Math.sin(Math.PI*f)**2;
  rig.Spine.rotation.x-=[.13,.245,.11,.31][i]*impulso;
  rig.Head.rotation.x+=.17*impulso;
  rig.Spine.rotation.z+=vuelta*(i===2 ? -.22 : i===0 ? .13 : 0);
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
  return (punto,orientacion,direccion)=>{
    // Intersección del eje del bastón con la esfera de alcance del brazo.
    // Si se agota la extensión, la muñeca se desliza por el mango.
    if(direccion){
      eje.subVectors(brazo.position,punto);
      const centro=eje.dot(direccion);
      const margen=Math.sqrt(Math.max(0,(a+b-.002)**2-eje.lengthSq()+centro*centro));
      punto.addScaledVector(direccion,clamp(0,centro-margen,centro+margen));
    }
    eje.subVectors(punto,brazo.position);
    const d=clamp(eje.length(),.04,a+b-.0001);
    eje.normalize();
    polo.set(s*.49,-1,.32);
    polo.addScaledVector(eje,-polo.dot(eje)).normalize();
    const proyeccion=(a*a+d*d-b*b)/(2*d);
    codo.copy(eje).multiplyScalar(proyeccion).addScaledVector(polo,Math.sqrt(Math.max(0,a*a-proyeccion**2)));
    muneca.copy(eje).multiplyScalar(d).sub(codo).normalize();
    brazo.quaternion.setFromUnitVectors(abajo,codo.normalize());
    inversa.copy(brazo.quaternion).invert();
    antebrazo.quaternion.setFromUnitVectors(abajo,muneca.applyQuaternion(inversa));
    mano.quaternion.copy(antebrazo.quaternion).invert().multiply(inversa).multiply(orientacion);
  };
}

export function crearManejo(rig,t) {
  const {arma,baston,espada,foco,gema}=construirArma(rig,t);
  const brazos=[crearBrazo(rig,'L',-1),crearBrazo(rig,'R',1)];
  const eje=v(), agarre=v(), blanco=v(), centro=v(), golpe=v(), direccion=v(), libre=v(), destino=v();
  const inicio=v(), fin=v(), tangente=v(), guardiaCentro=v(), guardiaEje=v();
  const giro=new THREE.Quaternion(), vertical=v();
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
  function animar({time,stance=0,step=0,lotus=0,swing,weapon='staff',possession=0,flight=0}){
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
    centro.lerp(destino.set(-.025,-.268+.014*step,-.348),guardia);
    eje.set(-.11,1,-.09).lerp(destino.set(-.64,.465,-.61),guardia).normalize();
    if(swing) {
      const {phase:f,variant:i,aim,release=0}=swing;
      const [antes,despues]=gestos[i];
      const preparar=smoothstep(f,0,.30), volver=Math.max(release,smoothstep(f,.70,1));
      guardiaCentro.copy(centro);guardiaEje.copy(eje);
      const z=i===3?-.22:-.34;
      agarre.set(i===2 ? .16 : -.16,i===1 ? .078 : -.26,z);
      if(aim) rig.Chest.worldToLocal(blanco.copy(aim));
      else blanco.set(0,-.36,-1.22);
      const cerca=1-smoothstep(-blanco.z,.36,1.1);
      direccion.subVectors(blanco,destino.set(-.34*cerca,-.25,-.22-.06*cerca)).normalize();
      golpe.copy(blanco).addScaledVector(direccion,-largo);
      arco(centro,agarre,golpe,destino.set(i===0 ? .21 : -.12,i===1 ? -.29 : -.18,-.38),f,i===3);
      arco(eje,inicio.fromArray(antes).normalize(),direccion,fin.fromArray(despues).normalize(),f,i===3);
      centro.lerp(guardiaCentro,1-preparar*(1-volver));
      eje.lerp(guardiaEje,1-preparar*(1-volver)).normalize();
    } else {
      centro.lerp(destino.set(-.185,-.143,-.405),carga);
      eje.lerp(destino.set(-.38,.89,-.24),carga).normalize();
    }
    centro.lerp(destino.set(0,-.40,-.44),lotus);
    eje.lerp(destino.set(-1,0,0),lotus).normalize();
    if(swing && baston.visible && flight<.5) respetarSuelo(largo);
    arma.position.copy(centro);
    arma.quaternion.setFromUnitVectors(arriba,eje);
    const offset=clamp(destino.set(0,-.26,-.32).sub(centro).dot(eje),-.53,largo-.28);
    for(const [i,s] of [[0,-1],[1,1]]){
      libre.set(.359*s,-.507+.041*Math.sin(time*1.8),-.19+s*.115*step);
      libre.lerp(destino.set(.24*s,-.41,-.27),lotus);
      const peso=i===0?1:dosManos?Math.max(guardia,carga,lotus):0;
      // Separar las manos en guardia y dejar que el agarre se deslice
      // durante el golpe sin forzar la extensión máxima de los codos.
      const amplitud=swing ? Math.sin(Math.PI*swing.phase)**2*(1-(swing.release??0)) : 0;
      const separacion=lerp(.208,.154,Math.max(amplitud,lotus));
      const ajuste=dosManos?lerp(0,offset-s*separacion,Math.max(guardia,carga,lotus)):0;
      agarre.copy(centro).addScaledVector(eje,ajuste);
      if(!weapon && swing && i===0) agarre.copy(centro);
      if(!weapon && !swing) agarre.copy(libre);
      brazos[i](libre.lerp(agarre,peso),arma.quaternion,dosManos && peso===1 ? eje : null);
    }
  }
  return {foco,animar};
}
