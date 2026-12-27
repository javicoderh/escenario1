import {elfa} from './cuerpo.mjs';
import {sueltaTriple} from '../../lib/elfas.mjs';
import {Quaternion,Vector3,MathUtils} from 'three';
import {crearFlecha} from './fenix.mjs';
import {muestraOla} from '../../lib/ola.mjs';

const glsl=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
export function crearModelo({original=false}={}){
  const actor=elfa({original,id:'blood-elf-hunter',url:import.meta.url,glsl,oscura:false});
  // En partida el controlador de tiro mantiene las flechas en el mundo.
  // La escena editable conserva los mismos pivotes al recorrer la línea de tiempo.
  const posar=actor.posar,local=new Quaternion(),rumbo=new Vector3();
  const flechas=[];
  let ola;
  function montar(){
    const centro=crearFlecha(original);
    for(const i of [0,-1,1]){
      const pieza=i?centro.clone():centro;
      if(i)pieza.traverse(o=>o.name+=' · '+(i<0?'I':'D'));
      pieza.scale.setScalar(.00001);
      actor.grupo.add(pieza);flechas.push(pieza);
    }
    ola=muestraOla(actor);
  }
  actor.posar=(a,f,opts)=>{
    const triple=a==='tripleShot',doble=a==='doble',disparo=doble||triple||a==='disparo';
    if(disparo&&!ola)montar();
    if(!ola){posar(a,f,opts);return;}
    const segunda=doble&&f>=.505,liberar=triple?sueltaTriple:doble?(segunda?.8:.41):.72;
    const vuelo=Math.max(0,f-liberar);
    if(disparo&&vuelo)posar(a,liberar,{tiempo:liberar*(triple?.67:doble?.84:.64)});
    else posar(a,f,opts);
    actor.grupo.getWorldQuaternion(local).invert();
    const k=disparo?MathUtils.smoothstep(f,segunda?.505:triple?.11:0,segunda?.56:triple?.21:.13)*
      (1-MathUtils.smoothstep(vuelo,doble&&!segunda?.068:.15,doble&&!segunda?.095:.215)):0;
    for(const [j,pieza] of flechas.entries()){
      const lado=j===0?0:j===1?-1:1;
      pieza.scale.setScalar(Math.max(.00001,!j||triple?k:0));
      actor.grupo.worldToLocal(actor.foco.getWorldPosition(pieza.position));
      actor.foco.getWorldQuaternion(pieza.quaternion).premultiply(local);
      pieza.rotateY(Math.PI/2+.145*lado);pieza.rotateZ(1.12);
      rumbo.set(0,0,1).applyQuaternion(pieza.quaternion);
      if(disparo)pieza.position.addScaledVector(rumbo,vuelo*10);
      if(!j){
        const fuerza=k*MathUtils.smoothstep(vuelo,0,.095);
        ola(pieza.position,rumbo,1.22*fuerza,.35*fuerza);
      }
    }
    if(disparo&&vuelo)posar(a,f,opts);
  };
  if(original){montar();actor.posar('reposo',0);}
  return actor;
}
