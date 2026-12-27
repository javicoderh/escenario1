// Hornear para la línea de tiempo de Blender las mismas claves e inercia del visor.
// Se parte de los pivotes de modelo.glb exportados en guardia.
import {writeFileSync} from 'node:fs';
import {gestos,duracion} from '../modelos/bronce/acciones.mjs';
import {crearModelo} from '../modelos/bronce/modelo.mjs';
import ficha from '../modelos/bronce/ficha.json' with {type:'json'};

const modelo=crearModelo({partida:true}),acciones={};
await modelo.listo;
const huesos=Object.entries(modelo.rig).filter(([,o])=>!o.isMesh && o.name!=='Raiz')
  .map(([nombre,o])=>[nombre,o,o.position.clone()]);
for(const [accion,pose] of Object.entries(ficha.poses)){
  // Mantener los fotogramas de autoría aunque cambie la cadencia de combate.
  const n=Math.round((gestos[accion]?duracion(gestos[accion]):pose.duracion)*30);
  modelo.dinamica.reiniciar();
  const claves=acciones[accion]=[];
  for(let i=0;i<=n;i++){
    modelo.posar(accion,i/n,{delta:1/30});
    const clave={};
    for(const [nombre,o,p] of huesos){
      if(!/^(Torax|Brazo|Muneca|Mordaza|Ojo|Iris|Palpo|Campana|Coxa|Rodilla|Tarso)/.test(nombre))continue;
      clave[nombre]={delta:o.position.clone().sub(p).toArray(),q:o.quaternion.toArray(),escala:o.scale.x};
    }
    claves.push(clave);
  }
}
writeFileSync(new URL('../../.preview/bronce-claves.json',import.meta.url),JSON.stringify(acciones));
modelo.liberar();
