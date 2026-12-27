import {Euler,Quaternion,Vector3} from 'three';
import {gestos,duracion,liberacion,faseCorte} from './acciones.mjs';

function rampa(t,a,b){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}

// Transformaciones relativas a la guardia. Blender y el visor comparten estos hitos.
export function postura(accion,fase,estado={}){
  const pose={};
  function girar(nodo,x,y,z,delta=[0,0,0]){
    pose[nodo]={delta,q:new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ')).toArray()};
  }
  const golpe=accion==='pinza',t=golpe?fase*duracion(gestos.pinza):0;
  const caminar=accion==='caminata'||accion==='trote';
  const aire=golpe?0:Math.sin(fase*Math.PI*2);
  const paso=caminar?Math.sin(fase*Math.PI*4):0;
  const mirar=golpe?rampa(t,.04,.26)-rampa(t,.55,.8):Math.sin(fase*Math.PI*4)*.12;
  const apoyo=rampa(t,0,.21)-rampa(t,1.13,1.77);
  const alza=rampa(t,.18,.65)-rampa(t,.68,.95);
  const corte=faseCorte(t,gestos.pinza)-rampa(t,1.08,1.8);
  const freno=rampa(t,.84,.95)-rampa(t,.95,1.24);
  const arco=gestos.pinza.arco*corte-16*(rampa(t,.17,.65)-rampa(t,1.08,1.8))*Math.PI/180;
  girar('Campana',0,0,0);
  girar('Torax',-.025*aire+.08*freno,.065*corte,.104*alza-.059*freno+(caminar?.051*aire:0),
    [-.075*apoyo,.014*aire-.034*apoyo+.047*alza-.018*freno+.021*paso,0]);
  const arrastre=rampa(t,0,.09)*(1-rampa(t,.21,.29));
  girar('BrazoD',.018*aire+.69*alza-.113*freno-.026*arrastre+(caminar?.085:0),
    arco-.115*arrastre,.061*alza);
  girar('MunecaD',.19*alza-.035*corte,-.12*alza,.21*alza-.11*corte);
  girar('MordazaD',-.26*alza+.248*corte,0,0);
  girar('BrazoI',-.036*apoyo+(caminar?.078-.035*aire:0),0,0);
  girar('MunecaI',0,0,0);
  girar('MordazaI',-.036*apoyo,0,0);
  for(const [lado,s] of [['D',1],['I',-1]]){
    girar('Ojo'+lado,-.25*mirar+.028*aire,0,s*.19*mirar);
    girar('Iris'+lado,.72*mirar,s*.33*mirar,0);
    girar('Palpo'+lado,.04*aire,0,s*(.09*aire-.11*apoyo));
  }
  const a=gestos[accion],seg=a?fase*duracion(a):0;
  const pulso=(i,j,k,l)=>rampa(seg,i,j)*(1-rampa(seg,k,l));
  function ojos(pliegue,vista=0){
    for(const [lado,s] of [['D',1],['I',-1]]){
      girar('Ojo'+lado,-.19*vista,0,s*(.17*vista-.99*pliegue));
      girar('Iris'+lado,.82*vista,s*.35*vista,0);
    }
  }
  if(accion==='carrera'){
    const preparacion=pulso(0,.65,.83,1.1),correr=pulso(.91,1.1,2.6,2.82);
    const rebote=pulso(2.54,2.7,2.78,3.5),pasos=8*(seg-1.1)/1.5;
    const lado=estado.lado??1;
    girar('Torax',.04*preparacion,0,lado*(.12*preparacion-.1*correr-.16*rebote),
      [lado*(.07*rebote-.055*preparacion),-.074*preparacion+.045*correr*Math.cos(pasos*Math.PI*4)-.08*rebote,0]);
    girar('BrazoD',.16*correr+.055*rebote,-.11*correr,0);
    girar('BrazoI',.22*correr,.16*correr,0);
    girar('MordazaD',.28*correr,0,0);
    ojos(pulso(.49,a.fijar,2.71,3.48));
  }else if(accion==='choque'){
    const peso=(.54+.46*rampa(seg,0,.22))*(1-rampa(seg,1.76,2.5));
    const lado=estado.lado??1;
    girar('Torax',.13*peso,0,-lado*peso*(.35+.08*Math.sin(15*seg)*Math.exp(-seg*2)),
      [lado*.12*peso,-.16*peso,0]);
    girar('BrazoD',.08*peso,.15*peso,0);
    girar('BrazoI',.14*peso,0,.06*peso);
    ojos(peso);
  }else if(accion==='campanada'){
    const alto=pulso(.03,.84,1.08,a.aviso),caida=pulso(1.12,a.aviso,1.48,2.52);
    const vibracion=Math.max(0,seg-a.aviso);
    girar('Torax',-.12*alto+.17*caida,0,.055*alto,[0,.13*alto-.14*caida,0]);
    girar('Campana',-.16*alto+.28*caida+.09*Math.sin(23*vibracion)*Math.exp(-3*vibracion),0,0);
    girar('BrazoD',.23*alto-.012*caida,0,0);
    girar('BrazoI',.26*alto-.034*caida,0,0);
    ojos(caida,pulso(.02,.43,1.02,1.31));
  }else if(accion==='chorro'){
    const abrir=pulso(.04,.61,1.02,1.65),salida=pulso(.62,.9,.91,1.07);
    const culata=pulso(.9,1.03,1.11,1.56);
    girar('BrazoI',(.55+(estado.elevacion??0)*.47)*abrir+.13*culata,-.48*abrir,.09*abrir);
    girar('MunecaI',-.25*abrir+.15*salida+.22*culata,.21*abrir,0);
    girar('MordazaI',-.39*abrir+.25*culata,0,0);
    girar('Torax',.06*salida-.08*culata,-.16*abrir,-.06*abrir,[.054*abrir,0,.092*culata]);
    ojos(.55*culata);
  }else if(accion==='liberacion'){
    const s=fase*liberacion,alzarse=rampa(s,.11,.8),bajar=rampa(s,0,.17)*(1-rampa(s,.23,.89));
    girar('Campana',.86*alzarse,0,-.32*alzarse,[.4*alzarse,1.32*alzarse,.37*alzarse]);
    girar('Torax',.13*bajar,0,-.11*bajar,[0,-.115*bajar,0]);
    ojos(bajar);
  }
  return pose;
}

// La punta retrocede a la velocidad del suelo durante el apoyo. La interpolación
// cúbica de la vuelta enlaza la misma velocidad al salir y al volver a tocar.
function prepararPata(rig,id,desfase){
  const coxa=rig['Coxa'+id],rodilla=rig['Rodilla'+id],tarso=rig['Tarso'+id];
  const a=rodilla.position.clone(),b=tarso.position.clone(),pie=rig['Punta'+id].position;
  const l1=a.length(),l2=b.length(),u=a.clone().normalize(),v=b.clone().normalize();
  const eje=new Vector3(),doblez=new Vector3(),hueco=new Vector3();
  const giro=new Quaternion(),dedo=new Quaternion(),z=new Vector3(0,0,1);
  const lado=id[0]==='D'?1:-1;
  return (fase,peso,paso,apoyo,ladoPaso)=>{
    if(!peso){
      coxa.quaternion.identity();rodilla.quaternion.identity();tarso.quaternion.identity();
      return;
    }
    const t=((fase+desfase)%1+1)%1,vuelo=rampa(t,apoyo,1);
    const alzar=t<apoyo?0:peso*Math.sin(Math.PI*(t-apoyo)/(1-apoyo))**2;
    dedo.setFromAxisAngle(z,lado*.13*alzar);
    // Resolver primero la posición del tobillo. El plano de flexión lo da
    // la rodilla de la guardia, conservando las longitudes de ambos segmentos.
    hueco.copy(pie).applyQuaternion(dedo);
    eje.copy(a).add(b).add(pie).sub(hueco);
    eje.x+=peso*ladoPaso*paso*(apoyo*.5-t+vuelo);
    eje.y+=(.116+.15*(paso-.63))*alzar;
    const d=Math.min(l1+l2-.00001,eje.length());
    eje.normalize();
    const along=(d*d+l1*l1-l2*l2)/(2*d);
    doblez.copy(a).addScaledVector(eje,-a.dot(eje)).normalize()
      .multiplyScalar(Math.sqrt(Math.max(0,l1*l1-along*along))).addScaledVector(eje,along);
    hueco.copy(eje).multiplyScalar(d).sub(doblez);
    coxa.quaternion.setFromUnitVectors(u,doblez.normalize());
    giro.setFromUnitVectors(v,hueco.normalize());
    rodilla.quaternion.copy(coxa.quaternion).invert().multiply(giro);
    tarso.quaternion.copy(giro).invert().multiply(dedo);
  };
}

export function prepararPose(rig){
  const patas=[];
  for(const lado of ['D','I'])for(let i=1;i<=4;i++)
    patas.push(prepararPata(rig,lado+i,(i%2===(lado==='D'?1:0))?0:.5));
  const bases=new Map(Object.keys(postura('reposo',0)).map(n=>[n,rig[n].position.clone()]));
  return (accion,fase,{estado={}}={})=>{
    const carrera=accion==='carrera',trote=accion==='trote',libre=accion==='liberacion';
    const t=fase*duracion(gestos.carrera);
    const peso=carrera?rampa(t,.92,1.1)*(1-rampa(t,2.6,2.82)):libre?rampa(fase,.46,.68):
      Number(trote||accion==='caminata');
    const fasePaso=carrera?Math.min(8,Math.max(0,(t-1.1)*8/1.5)):libre?fase*liberacion/.7:fase;
    for(const mover of patas)mover(fasePaso,peso,carrera?1.125:trote?.875:.63,
      carrera?.38:trote?.45:.56,estado.lado??1);
    rig.Campana.scale.setScalar(libre?1-.999*rampa(fase,.31,.44):1);
    for(const [n,{delta,q}] of Object.entries(postura(accion,fase,estado))){
      const p=bases.get(n);
      rig[n].position.set(p.x+delta[0],p.y+delta[1],p.z+delta[2]);
      rig[n].quaternion.fromArray(q);
    }
  };
}
