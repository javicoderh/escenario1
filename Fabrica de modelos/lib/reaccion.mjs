import {MathUtils} from 'three';

// Frenado en s⁻¹ y tiempo hasta cada acento en segundos. La mesa y
// el juego comparten el mismo reloj aunque la partida acumule impactos.
export const perfilesImpacto={
  shaman:      {freno:9.65,choque:.095,apoyo:.167,flexion:.088,giro:-.075},
  dragon:      {freno:9.35,choque:.094,apoyo:.158,flexion:.095,giro:.092},
  archer:      {freno:8.70,choque:.076,apoyo:.137,flexion:.061,giro:.154},
  necromancer: {freno:9.15,choque:.085,apoyo:.152,flexion:.072,giro:-.128},
  wargo:       {freno:10.2,choque:.072,apoyo:.128},
  skeleton:    {freno:8.45,choque:.065,apoyo:.122},
};
export const duracionReaccion=.65;
const pulso=u=>u*Math.exp(1-u);

// De la toma de contacto a la flexión máxima transcurren tres cuadros a
// 30 fps. Seguir el tiempo de la pose, también durante los pasos del bastón.
export function crearTransicionReaccion(){
  let apoyo;
  return (golpe,dt,enSuelo,cierre)=>{
    apoyo??=Number(enSuelo);
    apoyo=MathUtils.clamp(apoyo+(enSuelo?dt:-dt)/.1,0,1);
    if(!golpe || cierre>=1)return null;
    const peso=1-cierre;
    return {x:golpe.x*peso,z:golpe.z*peso,carga:golpe.carga*peso,lado:golpe.lado*peso,
      apoyo:MathUtils.smoothstep(apoyo,0,1)};
  };
}

// El pecho cede primero. La flexión empieza con velocidad cero y
// alcanza su máximo más tarde. Los dos acentos terminan sin salto.
export function sumarReaccion(total,perfil,t,x,z){
  const fin=1-MathUtils.smoothstep(t,.38,duracionReaccion);
  const golpe=pulso(t/perfil.choque)*fin;
  const carga=pulso(t/perfil.apoyo)**2*fin;
  total.x+=x*golpe;
  total.z+=z*golpe;
  total.carga+=Math.hypot(x,z)*carga;
  total.lado+=x*carga;
  total.fondo+=z*carga;
}

// Origen del golpe en la mesa, expresado como empuje local. El frente es −Z.
export const variantesReaccion={
  'De frente':{empujeLocal:[0,1]},
  'Flanco izquierdo':{empujeLocal:[1,0]},
  'Flanco derecho':{empujeLocal:[-1,0]},
  'Por la espalda':{empujeLocal:[0,-1]},
};

// Respuesta del resorte horizontal de una criatura en la mesa. En partida
// manda el desplazamiento resuelto por el terreno y los demás cuerpos.
export function reaccionCriatura(accion,fase,opciones,freno){
  if(accion!=='reacción al golpe')return opciones.reaccion;
  const [x,z]=opciones.estado?.empujeLocal??[.8,.6];
  const peso=pulso(fase*.9*freno)*(1-MathUtils.smoothstep(fase,.7,1));
  return {x:x*peso,z:z*peso};
}

export function variantesCriatura(nombre,ritmo,acciones){
  const segunda={variante:true};
  const golpes={...variantesReaccion,[nombre]:segunda};
  for(const [lado,estado] of Object.entries(variantesReaccion)){
    golpes[nombre+' · '+lado]={...estado,...segunda};
  }
  const lista={reposo:{[nombre]:segunda},'reacción al golpe':golpes};
  for(const accion of acciones)lista[accion]={[nombre]:{...segunda,ritmoVisor:ritmo}};
  return lista;
}

export function muestraReaccion(accion,f,clase,estado){
  if(accion!=='reacción al golpe')return null;
  const [x,z]=estado?.empujeLocal??[.6,.8];
  const respuesta={x:0,z:0,carga:0,lado:0,fondo:0};
  sumarReaccion(respuesta,perfilesImpacto[clase],f*duracionReaccion,x,z);
  return respuesta;
}

// Mantener la proyección de cada tobillo y el ángulo de suela al
// acortar la pierna en el plano de flexión. El chamán y la iguana
// usan su propio ajuste de planta sobre el terreno en partida.
export function flexionarPierna(muslo,rodilla,pie,bajada){
  if(!bajada)return;
  const a=rodilla.position.length(),b=pie.position.length();
  const alfa=muslo.rotation.x,beta=rodilla.rotation.x;
  const y=a*Math.cos(alfa)+b*Math.cos(alfa+beta)-bajada;
  const z=a*Math.sin(alfa)+b*Math.sin(alfa+beta);
  const k=-Math.acos(MathUtils.clamp((y*y+z*z-a*a-b*b)/(2*a*b),-1,1));
  const h=Math.atan2(z,y)-Math.atan2(b*Math.sin(k),a+b*Math.cos(k));
  muslo.rotation.x=h;
  rodilla.rotation.x=k;
  pie.rotation.x+=alfa+beta-h-k;
}

export function recibirGolpe(r,clase,reaccion,suelo,apoyos=false){
  if(!reaccion)return;
  const {x,z,carga,lado}=reaccion;
  suelo*=reaccion.apoyo??1;
  const {flexion,giro}=perfilesImpacto[clase];
  const hundir=flexion*carga*suelo;
  const giroPecho=giro*z-.11*x;
  const elfa=clase==='archer'||clase==='necromancer';
  r.Hips.position.y-=hundir;
  r.Spine.rotation.x+=.17*z-.083*carga;
  r.Spine.rotation.z-=.18*x;
  r.Chest.rotation.x+=.07*z;
  r.Chest.rotation.y+=giroPecho;
  r.Chest.rotation.z+=.085*lado-.06*x;
  r.Head.rotation.x+=.077*carga-.15*z;
  r.Head.rotation.z+=.16*x-.054*lado;
  r.Head.rotation.y-=giroPecho*.74;
  for(const id of ['L','R']){
    const s=id==='R'?1:-1;
    if(!apoyos)flexionarPierna(r['Thigh'+id],r['Shin'+id],r['Foot'+id],hundir);
    const abrir=(carga-s*lado)*(.11+.13*(1-suelo));
    if(clase==='dragon'){
      r['Ala'+id].rotation.z+=s*abrir;
      r['Abanico'+id].rotation.y-=s*.18*carga;
    }else if(elfa){
      const ala=r['WingArm'+id].rotation;
      ala.z+=s*abrir*(clase==='archer'?1:.63);
      r['WingWrist'+id].rotation.y-=s*.13*carga;
    }
  }
}
