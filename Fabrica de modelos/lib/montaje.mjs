import {delinearSilueta} from './acabado.mjs';
import {prepararDinamica} from './dinamica.mjs';
import {prepararDetalle} from './detalle.mjs';

// La plantilla del visor y el GLB de cada expediente comparten estos controles.
export function montarControles(grupo,ficha,prepararPose,{original=false,materiales,cabello=new Map()}={}){
  const rig=Object.create(null);
  // La posición y la escala de la instancia pertenecen al juego.
  grupo.traverse(o=>{if(o!==grupo&&o.name)rig[o.name]=o;});
  const animar=prepararPose(rig);
  // La escena de Blender recibe las transformaciones de construcción.
  if(original)return {rig,dinamica:{posar:animar}};
  const dinamica=prepararDinamica(grupo,ficha,animar);
  delinearSilueta(grupo,{materiales,cabello,
    ancho:(nombre,malla)=>malla.material.isMeshBasicMaterial?0:
      malla.userData.grosor??(/^(Ojo|Párpado|Ceja|Mandíbula|Comisura)/.test(nombre)?.0007:
        /^(Nudillos|Falanges|Yemas|Pulgar|YemaPulgar)/.test(nombre)?.0026:.004),
  });
  const detalle=prepararDetalle(grupo,ficha.estandar?.detalle);
  dinamica.posar('reposo',0);
  return {rig,dinamica,detalle};
}
