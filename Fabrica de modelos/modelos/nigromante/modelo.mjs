import {elfa} from './cuerpo.mjs';
import {crearAnima} from './anima.mjs';
import {ataquesVarita,vuelosAnima} from './guardia.mjs';

const glsl=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
export function crearModelo({original=false}={}){
  const actor=elfa({original,id:'nigromante',url:import.meta.url,glsl,oscura:true});
  const posar=actor.posar;
  let cometa;
  function montar(){
    cometa=crearAnima(original);
    actor.grupo.add(cometa);
    cometa.rotation.y=Math.PI;
    cometa.scale.setScalar(.00001);
  }
  if(original)montar();
  // La mesa y Blender muestran una descarga en el espacio del modelo.
  // En la partida el proyectil vive en la escena y sigue al blanco.
  actor.posar=(accion,f,opts)=>{
    const lanzar=ataquesVarita.includes(accion);
    if(lanzar && !cometa)montar();
    if(cometa){
      cometa.visible=original||lanzar && f>.48 && f<1;
      const t=lanzar?Math.max(0,(f-.72)/.28):0;
      if(t>0)posar(accion,.72,{tiempo:.72*.64});
      if(lanzar){
        if(!t)posar(accion,f,opts);
        actor.grupo.worldToLocal(actor.foco.getWorldPosition(cometa.position));
        cometa.position.z-=t*2.35;
        const vuelo=vuelosAnima[ataquesVarita.indexOf(accion)];
        const arco=4*t*(1-t)*.18;
        cometa.position.x-=vuelo.lado*arco;
        cometa.position.y+=vuelo.altura*arco;
      }else cometa.position.set(0,1,0);
      cometa.scale.setScalar(lanzar?Math.max(.00001,Math.min(1,(f-.48)/.24,(1-f)*14)):.00001);
      if(!original)cometa.getObjectByName('Velo de ánima').material.uniforms.reloj.value=opts?.tiempo??f*.64;
      if(lanzar && !t)return;
    }
    posar(accion,f,opts);
  };
  return actor;
}
