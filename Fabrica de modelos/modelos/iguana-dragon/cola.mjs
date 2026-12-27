import {cierreMortal,muestraAcrobacia} from '../../lib/acrobacia.mjs';
import {Euler,MathUtils,Quaternion,Vector3} from 'three';
import {balanceTijera,movimiento,secuencia} from './combo.mjs';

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
  const padreLibre=new Quaternion(),local=new Quaternion();
  const arco=new Euler(0,0,0,'YXZ'),pos=new Vector3(),paso=new Vector3();
  const recogida=new Quaternion().setFromEuler(new Euler(.15,.43,0));

  return function posarCola(accion,f,{tiempo=f*(poses[accion]?.duracion??1),marcha,banco=0,sueloCola,
    vuelo=Number(accion==='vuelo'),sentado=accion==='Mind Focus'?f:0,mortal,acrobacia=muestraAcrobacia(accion,f),
    reaccion,enJuego=false,falloTijera=false,garraAerea=false}={}){
    const caminar=Number(accion==='caminata'||accion==='sprint');
    const apoyo=marcha?.peso??caminar;
    const sprint=marcha?.sprint??Number(accion==='sprint');
    const ritmo=(marcha?.fase??f)*vuelta;
    const pasoActivo=apoyo*(1-sentado)*(1-vuelo);
    const impulso=pasoActivo*lerp(.54,1,sprint);
    const libre=1-smoothstep(sentado,.05,.93);
    const progreso=mortal??acrobacia?.progreso??0;
    const cierre=cierreMortal(progreso);
    const contrapeso=acrobacia?.giro??0,arcoSalto=acrobacia?.apice??0;
    const [gesto,fase]=movimiento(accion,f);
    const garra=secuencia.find(g=>g.id===gesto);
    const pisada=gesto==='stomp',doble=garra?.mano==='ambas';
    const giro=garra&&!doble?(garra.mano==='R'?1:-1):0;
    const calma=tiempo*vuelta/4;
    padre.copy(rig.Hips.quaternion);
    padreLibre.copy(padre);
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
      // La punta recibe el giro más tarde que el sacro. Reducir el retraso
      // en los dos extremos deja libre el enlace con la siguiente guardia.
      const fCola=fase-.52*u*fase*(1-fase);
      const cargar=smoothstep(fCola,.02,.18)*(1-smoothstep(fCola,.21,.42));
      const cruzar=smoothstep(fCola,.25,.51)*(1-smoothstep(fCola,.58,.98));
      const equilibrar=pisada ? .32*cruzar : doble&&falloTijera&&!garraAerea
        ? -.19*balanceTijera(fCola)*(1-vuelo) : giro*(.18*cargar-.29*cruzar);
      const frenar=reaccion ? .31*lerp(reaccion.x,reaccion.lado,u)*u : 0;
      const guiñada=(lateral-banco*u*.83-.27*contrapeso*u*u+equilibrar*u-frenar+(acrobacia?.rumbo??0))*(.28+.72*libre);
      const vertical=(.019+.053*u*u)*Math.cos(calma-retraso-.36);
      const rebote=(.025+.075*u)*Math.sin(2*ritmo-4.1*u-.65);
      let angulo=lerp(reposo[i],carrera[i],impulso)+lerp(vertical,rebote,pasoActivo);
      angulo=lerp(angulo,carrera[i]*.31+vertical,vuelo);
      if(pisada||doble){
        const bajar=doble ? .48 : .58;
        const recepcion=smoothstep(fCola,bajar,bajar+.13)*(1-smoothstep(fCola,.74,1));
        angulo-=(.08*cruzar+.19*recepcion)*(.36+.64*u)*(1-vuelo);
      }
      angulo-=arcoSalto*(.16+.15*Math.sin(Math.PI*u));
      angulo=lerp(-.065*Math.cos(Math.PI*u)+vertical*.49,angulo,libre);

      // Compensar el giro de la pelvis de forma progresiva. Trabajar con
      // orientaciones absolutas evita sumar un desvío lateral doce veces.
      sacro.identity().slerp(rig.Hips.quaternion,(1-u)**3*.62);
      orientacion.setFromEuler(arco.set(angulo,guiñada,0,'YXZ')).premultiply(sacro);
      // Formar cada ángulo entre dos tangentes libres. Usar la anterior
      // ya plegada haría que el extremo intentase deshacer todo el giro.
      const plegar=progreso<=.5?cierre:1-smoothstep(progreso,.62+.105*u,.9+.095*u);
      local.copy(padreLibre).invert().multiply(orientacion);
      padreLibre.copy(orientacion);
      nodo.quaternion.copy(local).slerp(recogida,plegar);
      orientacion.multiplyQuaternions(padre,nodo.quaternion);
      paso.set(0,0,largo).applyQuaternion(orientacion);
      if((sueloCola||(!enJuego&&vuelo<.1))&&plegar<.01){
        // Ya se ha aplicado la altura de las caderas al plantar los pies.
        // Levantar solo el tramo que toca el suelo, conservando su longitud.
        const suelo=sueloCola?.(pos.x+paso.x,pos.z+paso.z,pos.y+paso.y)??0;
        const minimo=suelo+.123-i*.0089-pos.y;
        if(paso.y<minimo){
          const elevacion=-Math.asin(clamp(minimo/largo,-.999,.999));
          orientacion.setFromEuler(arco.set(elevacion,Math.atan2(paso.x,paso.z),0,'YXZ'));
          nodo.quaternion.copy(padre).invert().multiply(orientacion);
          padreLibre.copy(orientacion);
          paso.set(0,0,largo).applyQuaternion(orientacion);
        }
      }
      padre.copy(orientacion);
      pos.add(paso);
    }
  };
}
