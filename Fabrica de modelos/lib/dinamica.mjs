import {MathUtils,Matrix4,Quaternion,Vector3} from 'three';
import {validarAjustes} from './ajustes.mjs';
import {indexarPiezas} from './medidas.mjs';
import {crearSeparacion} from './separacion.mjs';

const paso=1/60;
const plano=()=>0;

// La pose aporta la trayectoria. El cuerpo solo suma la respuesta a impulsos y
// el desnivel de los apoyos, sin integrar dos veces un salto de autoría.
function crearCuerpo(grupo,c,buscar){
  const raiz=buscar(c.nodo),inversa=new Matrix4(),p=new Vector3(),origen=new Vector3();
  const apoyos=c.apoyos.map(a=>({nodo:buscar(a.nodo),puntos:a.puntos.map(v=>new Vector3().fromArray(v))}));
  for(const {nodo} of apoyos)if(!raiz.getObjectById(nodo.id))
    throw Error('El apoyo '+nodo.name+' debe depender de '+raiz.name);
  let altura=0,velocidad=0;
  return {
    reiniciar(){altura=velocidad=0;},
    impulsar(impulso){
      if(!Number.isFinite(impulso))throw Error('Indica el impulso vertical en N·s');
      velocidad+=impulso/c.masa;
    },
    aplicar(pasos,suelo=plano){
      for(let i=0;i<pasos;i++){
        altura+=velocidad*paso-.5*c.gravedad*paso*paso;
        velocidad-=c.gravedad*paso;
        if(altura<=0)altura=velocidad=0;
      }
      inversa.copy(grupo.matrixWorld).invert();
      let minimo=Infinity,desnivel=-Infinity;
      for(const {nodo,puntos} of apoyos)for(const local of puntos){
        p.copy(local).applyMatrix4(nodo.matrixWorld).applyMatrix4(inversa);
        const y=suelo(p.x,p.z);
        if(!Number.isFinite(y))continue;
        minimo=Math.min(minimo,p.y);
        desnivel=Math.max(desnivel,y-p.y);
      }
      // Conservar la suspensión de las dos piernas durante un sprint.
      const dy=altura+(Number.isFinite(desnivel)?desnivel+Math.max(0,minimo):0);
      if(Math.abs(dy)<1e-8)return;
      const aPadre=inversa.copy(raiz.parent.matrixWorld).invert().multiply(grupo.matrixWorld);
      origen.set(0,0,0).applyMatrix4(aPadre);
      raiz.position.add(p.set(0,dy,0).applyMatrix4(aPadre).sub(origen));
      raiz.updateWorldMatrix(false,true);
    },
  };
}

// Resorte amortiguado en la punta de un segmento. La articulación conserva
// su longitud y puede seguir a otra articulación de la misma cadena.
function crearSegmento(v,nodo,gravedad){
  const punta=new Vector3().fromArray(v.punta),objetivo=new Vector3();
  const actual=new Vector3(),velocidad=new Vector3(),fuerza=new Vector3();
  const a=new Vector3(),b=new Vector3(),q=new Quaternion(),base=new Quaternion();
  let iniciado=false;
  return {
    reiniciar(){iniciado=false;velocidad.set(0,0,0);},
    aplicar(pasos,viento){
      objetivo.copy(punta).applyMatrix4(nodo.matrixWorld);
      if(!iniciado){actual.copy(objetivo);iniciado=true;}
      // Euler implícito para mantener estable la respuesta con muelles rígidos.
      const divisor=1+paso*v.amortiguacion+paso*paso*v.rigidez;
      for(let i=0;i<pasos;i++){
        fuerza.subVectors(objetivo,actual).multiplyScalar(v.rigidez);
        fuerza.y-=gravedad;
        if(viento)fuerza.add(viento);
        velocidad.addScaledVector(fuerza,paso).divideScalar(divisor);
        actual.addScaledVector(velocidad,paso);
      }
      a.copy(punta).multiply(nodo.scale).applyQuaternion(nodo.quaternion);
      b.copy(actual);nodo.parent.worldToLocal(b);b.sub(nodo.position);
      if(b.lengthSq()<1e-10||a.lengthSq()<1e-10)return;
      base.copy(nodo.quaternion);
      q.setFromUnitVectors(a.normalize(),b.normalize());
      nodo.quaternion.premultiply(q);
      const angulo=base.angleTo(nodo.quaternion);
      if(angulo>v.limite)nodo.quaternion.slerp(base,1-v.limite/angulo);
      nodo.updateWorldMatrix(false,true);
    },
    proyectar(){
      // Descartar velocidad normal a la esfera y empujes contra los topes.
      objetivo.copy(punta).applyMatrix4(nodo.matrixWorld);
      fuerza.subVectors(actual,objetivo);
      if(fuerza.lengthSq()>1e-10){
        fuerza.normalize();
        velocidad.addScaledVector(fuerza,-Math.max(0,velocidad.dot(fuerza)));
      }
      actual.copy(objetivo);
    },
  };
}

export function prepararDinamica(grupo,ficha,animar){
  const e=ficha.estandar??{},d=e.dinamica;
  const errores=validarAjustes(e);
  if(errores.length)throw Error(errores.join('\n'));
  if(!d)return {posar:animar,pendientes:[]};
  const indice=indexarPiezas(grupo),bases=new Map();
  function buscar(nombre){
    const n=indice.get(nombre);
    if(!n||n===grupo)throw Error('Dinámica · pivote ausente o repetido · '+nombre);
    bases.set(n,[n.position.clone(),n.quaternion.clone()]);
    return n;
  }
  const datos=d.cuerpo&&{...d.cuerpo};
  const cuerpo=datos&&crearCuerpo(grupo,datos,buscar);
  const segmentos=d.inercia.map(v=>crearSegmento(v,buscar(v.nodo),d.cuerpo?.gravedad??18));
  const tronco=datos?.tronco&&{...datos.tronco};
  function ajustarMasa(masa){
    if(!datos||!Number.isFinite(masa)||masa<=0)throw Error('Indica una masa positiva en kg');
    datos.masa=masa;
    // A igual rigidez del torso, un cuerpo más pesado tarda más en recuperar la postura.
    const rigidez=36000/masa;
    if(tronco)Object.assign(tronco,{rigidez,amortiguacion:1.7*Math.sqrt(rigidez)});
  }
  if(tronco){
    ajustarMasa(datos.masa);
    segmentos.unshift(crearSegmento(tronco,buscar(tronco.nodo),0));
  }
  const separar=crearSeparacion(d.volumenes,buscar);
  let resto=0,pendientes=[];

  function reiniciar(){
    resto=0;cuerpo?.reiniciar();
    for(const s of segmentos)s.reiniciar();
  }
  function aplicar(accion,fase,opciones,pasos){
    for(const [n,[p,q]] of bases){n.position.copy(p);n.quaternion.copy(q);}
    animar(accion,fase,opciones);
    grupo.updateWorldMatrix(true,true);
    cuerpo?.aplicar(pasos,opciones.suelo);
    for(const [i,s] of segmentos.entries())s.aplicar(pasos,i===0&&tronco?undefined:opciones.viento);
    pendientes=separar();
    for(const s of segmentos)s.proyectar();
  }
  function posar(accion,fase,opciones={}){
    const pose=ficha.poses[accion]??{},duracion=pose.duracion??1;
    const tiempo=opciones.tiempo??fase*duracion;
    const opts={...opciones,tiempo};
    function anterior(i){
      const t=tiempo-i*paso;
      const f=pose.ciclo?MathUtils.euclideanModulo(fase-i*paso/duracion,1):
        MathUtils.clamp(pose.mantener?t/duracion:fase-i*paso/duracion,0,1);
      aplicar(accion,f,{...opts,tiempo:pose.ciclo?t:Math.max(0,t)},1);
    }
    if(opciones.delta!==undefined){
      // Reproducción continua. Acotar la recuperación tras una pestaña inactiva.
      if(!Number.isFinite(opciones.delta)||opciones.delta<0)throw Error('Delta de simulación inválido');
      resto+=Math.min(opciones.delta,8*paso);
      const pasos=Math.floor(resto/paso);
      resto-=pasos*paso;
      for(let i=pasos-1;i>0;i--)anterior(i);
      aplicar(accion,fase,opts,Math.min(1,pasos));
      return;
    }
    // El arrastre y la CLI reconstruyen una ventana fija. La pose nunca depende
    // de la acción o del fotograma consultados antes de esta llamada.
    reiniciar();
    if(segmentos.length)for(let i=24;i>0;i--)anterior(i);
    aplicar(accion,fase,opts,1);
  }
  return {posar,reiniciar,impulsar:cuerpo?.impulsar,ajustarMasa,get pendientes(){return pendientes;}};
}
