import {MathUtils} from 'three';
import {flexionarDedo} from './manos.mjs';

// Elevación y giro de cejas, apertura del ojo, comisuras y mandíbula.
export const expresiones={
  Neutra:[0,0,1,0,0],
  Atención:[.008,-.09,1.2,-.04,.004],
  Firme:[-.004,.29,.74,-.15,0],
  Sonrisa:[.002,-.13,.79,.26,.002],
};
const lados=[['L',-1],['R',1]];

export function construirRostro(t,eje,cabeza,{piel,medio,union,oro}){
  const labio=eje(cabeza,'Mandíbula',0,-.056,-.111);
  t.ovalo(labio,medio,0,-.003,0,.017,.003,.003);
  for(const [id,s] of lados){
    const ojo=eje(cabeza,'Ojo'+id,s*.043,.004,-.104);
    t.ovalo(ojo,union,0,0,0,.021,.008,.008);
    t.ovalo(ojo,oro,0,0,-.007,.006,.006,.003);
    const parpado=eje(cabeza,'Párpado'+id,s*.043,.015,-.109);
    t.ovalo(parpado,piel,0,0,0,.022,.005,.005);
    const ceja=eje(cabeza,'Ceja'+id,s*.043,.026,-.105);
    t.hilo(ceja,medio,.005,[[s*-.023,0,-.009],[s*.004,.006,-.001],[s*.026,.001,.02]]);
    const boca=eje(cabeza,'Comisura'+id,0,-.054,-.111);
    t.hilo(boca,union,.0025,[[0,0,0],[s*.014,0,.001],[s*.026,.001,.004]]);
  }
}

function parpadeo(t){
  // Cierre rápido y reapertura más lenta. El reloj admite pausa y saltos de fase.
  const fase=MathUtils.euclideanModulo(t,3.83);
  return MathUtils.smoothstep(fase,1.36,1.42)-MathUtils.smoothstep(fase,1.43,1.55);
}

// Se aplica sobre la pose base recién restaurada, después del braceo y del agarre.
export function interpretar(rig,tiempo,{expresion='Neutra',intensidad=1,cierre,manos={}}={}){
  if(rig['PárpadoL']){
    if(!Object.hasOwn(expresiones,expresion))throw Error('Expresión desconocida · '+expresion);
    const [alto,giro,apertura,curva,boca]=expresiones[expresion],peso=MathUtils.clamp(intensidad,0,1);
    rig['Mandíbula'].position.y-=boca*peso;
    for(const [id,s] of lados){
      const parpado=MathUtils.clamp(cierre?.[id]??(typeof cierre==='number'?cierre:parpadeo(tiempo)),0,1);
      rig['Ojo'+id].scale.y*=MathUtils.lerp(1,apertura,peso)*(1-.96*parpado);
      rig['Párpado'+id].position.y-=.010*parpado;
      rig['Ceja'+id].position.y+=alto*peso;
      rig['Ceja'+id].rotation.z+=s*giro*peso;
      rig['Comisura'+id].rotation.z+=s*curva*peso;
    }
  }
  for(const [id,dedos] of Object.entries(manos))
    for(const [nombre,valor] of Object.entries(dedos))flexionarDedo(rig,id,nombre,valor);
}
