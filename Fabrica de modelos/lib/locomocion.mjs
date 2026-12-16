import {Euler,MathUtils,Quaternion,Vector3} from 'three';

const {clamp,lerp,smoothstep}=MathUtils;
const vuelta=2*Math.PI;
// Duración de una zancada completa a 30 fps en el taller.
export const fotogramas={caminata:16,sprint:14};

// Trayectoria del tobillo durante el recobro. Cada fila da la fracción del
// recobro, el desplazamiento longitudinal, la luz bajo la suela y el cabeceo.
// En sprint se recoge primero el talón, después avanza la rodilla y por
// último el pie barre hacia atrás antes de tomar el peso.
const caminar=[
  [0,.455,0,-.53],[.17,.46,.069,-.64],[.42,.16,.092,-.32],
  [.69,-.23,.065,.04],[.87,-.39,.037,.20],[1,-.385,0,.18],
];
const correr=[
  [0,.465,0,-.72],[.13,.59,.175,-1.10],[.32,.435,.446,-1.23],
  [.45,.201,.494,-1.02],[.58,-.085,.413,-.74],[.70,-.315,.317,-.38],
  [.85,-.44,.144,-.025],[1,-.255,0,-.085],
];

function tobillo(salida,fase,curva,apoyo){
  const inicio=curva.at(-1),fin=curva[0];
  if(fase<apoyo){
    const u=fase/apoyo;
    const giro=inicio[3]*(1-smoothstep(u,0,.26))+fin[3]*smoothstep(u,.56,1);
    return salida.set(lerp(inicio[1],fin[1],u),0,giro);
  }
  const f=(fase-apoyo)/(1-apoyo);
  let j=1;
  while(j<curva.length-1 && f>curva[j][0]) j++;
  const a=curva[j-2],b=curva[j-1],c=curva[j],d=curva[j+1];
  const dt=c[0]-b[0],u=(f-b[0])/dt;
  // Igualar la velocidad longitudinal a la del apoyo al despegar y aterrizar.
  for(let k=1;k<=3;k++){
    const borde=k===1?(fin[1]-inicio[1])*(1-apoyo)/apoyo:0;
    const m=a?(c[k]-a[k])/(c[0]-a[0]):borde;
    const n=d?(d[k]-b[k])/(d[0]-b[0]):borde;
    salida.setComponent(k-1,lerp(b[k],c[k],u*u*(3-2*u))+dt*u*(1-u)*(m*(1-u)-n*u));
  }
  return salida;
}

// Solo la fase libre de la zancada. El juego resuelve el apoyo sobre el terreno.
export function recobroSprint(salida,fraccion){
  return tobillo(salida,.25+.75*fraccion,correr,.25);
}

// Los radios y distancias se expresan en metros del rig de referencia.
// La altura del tobillo, la punta y el talón pertenecen al calzado del diseño.
export function crearLocomocion(rig,{escala=1,tobillera=.163,punta=.212,talon=.071}={}){
  if(!(escala>0 && tobillera>0 && punta>0 && talon>0))throw Error('Medidas de marcha inválidas');
  const a=rig.ShinL.position.length(), b=rig.FootL.position.length();
  const paso=new Vector3(), rapido=new Vector3(), destino=new Vector3();
  const local=new Quaternion(),muslo=new Quaternion(),tibia=new Quaternion(),q=new Quaternion();
  const e=new Euler();
  function pierna(id,s,marcha,peso){
    const {fase,sprint,largo}=marcha;
    const f=(fase+(s<0?.5:0))%1;
    tobillo(paso,f,caminar,.55).lerp(tobillo(rapido,f,correr,.25),sprint);
    const giro=paso.z*largo;
    // El talón y la punta de Sandalia L/R tienen distintos brazos de palanca.
    const altura=tobillera*Math.cos(giro)+(giro<0?punta:talon)*Math.abs(Math.sin(giro));
    const hip=rig['Thigh'+id],shin=rig['Shin'+id],foot=rig['Foot'+id];
    destino.set(s*lerp(.174,.143,sprint),altura+paso.y*largo,paso.x*largo).multiplyScalar(escala);
    destino.sub(rig.Hips.position).applyQuaternion(local).sub(hip.position);
    const d=clamp(destino.length(),Math.abs(a-b)+.001,a+b-.001);
    const flexion=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
    const angulo=flexion-Math.atan2(destino.z,Math.hypot(destino.x,destino.y));
    muslo.setFromEuler(e.set(angulo,0,Math.atan2(destino.x,-destino.y),'ZXY'));
    tibia.setFromEuler(e.set(-Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1)),0,0,'XYZ'));
    hip.quaternion.slerp(muslo,peso);
    shin.quaternion.slerp(tibia,peso);
    q.copy(rig.Hips.quaternion).multiply(muslo).multiply(tibia).invert();
    q.multiply(muslo.setFromEuler(e.set(giro,-s*.055,0,'YXZ')));
    foot.quaternion.slerp(q,peso);
    const seda=rig['Skirt'+id]?.rotation;
    if(!seda)return;
    seda.x=lerp(seda.x,-.07+.39*angulo,peso);
    seda.z=lerp(seda.z,s*(.17+.13*sprint),peso);
  }
  return function avanzar(marcha){
    const {fase,sprint,peso,frente,largo}=marcha;
    // Dejar el desplazamiento lateral y el retroceso al paso direccional.
    const mezcla=peso*smoothstep(frente,.48,.98);
    if(!mezcla)return;
    const t=fase*vuelta, compas=t+.86*sprint;
    const giro=Math.cos(compas)*largo, apoyo=Math.sin(t+.62*sprint);
    const altura=lerp(.929-.029*Math.cos(2*t-.74),.934-.046*Math.sin(2*t),sprint);
    const {Hips,Spine,Chest,Head}=rig;
    Hips.position.x=lerp(Hips.position.x,escala*apoyo*lerp(.034,.014,sprint),mezcla);
    Hips.position.y=lerp(Hips.position.y,altura*escala,mezcla);
    Hips.rotation.set(lerp(Hips.rotation.x,-.02-.05*sprint,mezcla),
      lerp(Hips.rotation.y,giro*(.085+.036*sprint),mezcla),
      lerp(Hips.rotation.z,apoyo*(.04-.022*sprint),mezcla));
    Spine.rotation.x=lerp(Spine.rotation.x,-.055-.195*sprint+.015*Math.sin(2*t),mezcla);
    Spine.rotation.z=lerp(Spine.rotation.z,-.047*apoyo,mezcla);
    Chest.rotation.y=lerp(Chest.rotation.y,-(.195+.09*sprint)*giro,mezcla);
    Head.rotation.y=lerp(Head.rotation.y,(.093+.052*sprint)*giro,mezcla);
    Head.rotation.x=lerp(Head.rotation.x,.05+.205*sprint-.012*Math.sin(2*t),mezcla);
    local.copy(Hips.quaternion).invert();
    pierna('R',1,marcha,mezcla);
    pierna('L',-1,marcha,mezcla);
  };
}

// La mano acompaña al hombro opuesto a la pierna adelantada. El antebrazo
// y la muñeca invierten el sentido un poco más tarde que el brazo.
export function crearBraceo(rig,cerrarMano){
  const q=new Quaternion(),e=new Euler();
  function girar(nodo,x,y,z,peso){
    nodo.quaternion.slerp(q.setFromEuler(e.set(x,y,z,'ZXY')),peso);
  }
  return (id,s,marcha,libre)=>{
    const {fase,sprint,peso,frente}=marcha;
    const mezcla=peso*libre;
    if(!mezcla)return;
    const t=vuelta*fase+.86*sprint+(s<0?Math.PI:0);
    const direccion=clamp(frente,-1,1);
    const impulso=-Math.cos(t-.09)*direccion;
    const arrastre=-Math.cos(t-.42)*direccion;
    const amplitud=lerp(.39,.94,sprint);
    const balanceo=lerp(-.19,-.39,sprint)+amplitud*impulso;
    const flexion=lerp(.43+.13*arrastre,1.47+.32*arrastre,sprint);
    girar(rig['UpperArm'+id],balanceo,s*(.052*arrastre-.07*sprint),
      s*(.39-.095*sprint+.035*Math.sin(t)),mezcla);
    girar(rig['Forearm'+id],flexion,s*.055,-s*(.105+.22*sprint),mezcla);
    girar(rig['Hand'+id],-.045+.067*Math.sin(t-.54),s*.055,s*.04*arrastre,mezcla);
    cerrarMano?.(rig,id,s,1-libre+mezcla*(.16+.29*sprint));
  };
}
