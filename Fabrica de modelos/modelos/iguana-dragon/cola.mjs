import {Euler,MathUtils,Quaternion,Vector3} from 'three';

const {clamp,lerp,smoothstep}=MathUtils;
const vuelta=Math.PI*2;

// Inclinación de cada tangente respecto de la horizontal, en el espacio
// del personaje. Un ángulo positivo dirige la cola hacia abajo en +Z.
const reposo=[.39,.62,.755,.805,.79,.69,.53,.32,.09,-.15,-.34,-.48];
const carrera=[.23,.32,.38,.39,.34,.25,.13,.015,-.10,-.19,-.23,-.18];

export function prepararCola(rig,poses){
  const anillos=reposo.map((_,i)=>rig['Cola'+i]);
  const largo=anillos[1].position.z;
  const padre=new Quaternion(),orientacion=new Quaternion(),sacro=new Quaternion();
  const arco=new Euler(0,0,0,'YXZ'),pos=new Vector3(),paso=new Vector3();
  const recogida=new Quaternion().setFromEuler(new Euler(.15,.43,0));

  return function posarCola(accion,f,{tiempo=f*(poses[accion]?.duracion??1),marcha,banco=0,sueloCola,
    vuelo=Number(accion==='vuelo'),sentado=accion==='Mind Focus'?f:0,mortal}={}){
    const caminar=Number(accion==='caminata'||accion==='sprint');
    const apoyo=marcha?.peso??caminar;
    const sprint=marcha?.sprint??Number(accion==='sprint');
    const ritmo=(marcha?.fase??f)*vuelta;
    const pasoActivo=apoyo*(1-sentado)*(1-vuelo);
    const impulso=pasoActivo*lerp(.54,1,sprint);
    const libre=1-smoothstep(sentado,.05,.93);
    const giro=mortal??(accion==='mortal direccional'?f:0);
    const cerrar=smoothstep(giro,.035,.22)*(1-smoothstep(giro,.73,.98));
    const calma=tiempo*vuelta/4;
    padre.copy(rig.Hips.quaternion);
    pos.copy(anillos[0].position).applyQuaternion(padre).add(rig.Hips.position);
    for(const [i,nodo] of anillos.entries()){
      const u=i/(anillos.length-1);
      // La base acompaña la pelvis. Cada anillo responde un poco después.
      // Dos pulsos verticales por zancada y un contrapeso lateral por ciclo.
      const retraso=2.75*u;
      const respirar=Math.sin(calma-retraso)+.27*Math.sin(2*calma-4.2*u);
      const ondular=(.017+.135*u*u)*respirar;
      const balanceo=lerp(.078,.145,sprint)*Math.sin(ritmo-retraso-.64);
      const lateral=lerp(ondular,balanceo*(.46+.64*u),pasoActivo);
      const guiñada=(lateral-banco*u*.83)*(.28+.72*libre);
      const vertical=(.019+.053*u*u)*Math.cos(calma-retraso-.36);
      const rebote=(.025+.075*u)*Math.sin(2*ritmo-4.1*u-.65);
      let angulo=lerp(reposo[i],carrera[i],impulso)+lerp(vertical,rebote,pasoActivo);
      angulo=lerp(angulo,carrera[i]*.31+vertical,vuelo);
      angulo=lerp(-.065*Math.cos(Math.PI*u)+vertical*.49,angulo,libre);

      // Compensar el giro de la pelvis de forma progresiva. Trabajar con
      // orientaciones absolutas evita sumar un desvío lateral doce veces.
      sacro.identity().slerp(rig.Hips.quaternion,(1-u)**3*.62);
      orientacion.setFromEuler(arco.set(angulo,guiñada,0,'YXZ')).premultiply(sacro);
      nodo.quaternion.copy(padre).invert().multiply(orientacion).slerp(recogida,cerrar);
      orientacion.multiplyQuaternions(padre,nodo.quaternion);
      paso.set(0,0,largo).applyQuaternion(orientacion);
      if(vuelo<.1&&cerrar<.01){
        // Ya se ha aplicado la altura de las caderas al plantar los pies.
        // Levantar solo el tramo que toca el suelo, conservando su longitud.
        const suelo=sueloCola?.(pos.x+paso.x,pos.z+paso.z)??0;
        const minimo=suelo+.123-i*.0089-pos.y;
        if(paso.y<minimo){
          const elevacion=-Math.asin(clamp(minimo/largo,-.999,.999));
          orientacion.setFromEuler(arco.set(elevacion,Math.atan2(paso.x,paso.z),0,'YXZ'));
          nodo.quaternion.copy(padre).invert().multiply(orientacion);
          paso.set(0,0,largo).applyQuaternion(orientacion);
        }
      }
      padre.copy(orientacion);
      pos.add(paso);
    }
  };
}
