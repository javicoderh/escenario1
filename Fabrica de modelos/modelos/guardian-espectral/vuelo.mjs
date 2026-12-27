import {Matrix4,Quaternion,Vector3,MathUtils} from 'three';

const {clamp}=MathUtils;

// El pivote y las ascuas recorren la misma elipse, incluida la bajada
// delante del rostro. La fase de cada ascua corresponde a su retraso.
export function orbita(punto,angulo,cadera,abrir){
  const seno=Math.sin(angulo);
  return punto.set(cadera.x+(.94+.115*abrir)*Math.cos(angulo),
    cadera.y+.76+.11*Math.sin(2*angulo)-.49*Math.max(0,-seno)**5,
    cadera.z+(.73+.08*abrir)*seno);
}

// Comparar el mismo punto local en dos cuadros aísla la traslación y
// el giro del portador del avance natural del espíritu por la elipse.
export function crearArrastre(grupo){
  const anterior=new Matrix4(),actual=new Vector3(),delta=new Vector3();
  const retraso=new Vector3(),local=new Vector3();
  let ultimo=null,altura=0;
  return (origen,y,tiempo,dt)=>{
    if(dt==null){
      ultimo=null;
      return local.set(0,0,0);
    }
    grupo.localToWorld(actual.copy(origen));
    delta.copy(origen).applyMatrix4(anterior).sub(actual);
    if(ultimo==null || dt<=0 || tiempo<=ultimo || tiempo-ultimo>.15 || delta.lengthSq()>2.25){
      retraso.set(0,0,0);
    }else{
      delta.y+=altura-y;
      // Integrar el arrastre de una velocidad constante durante este paso.
      const freno=12*dt,retencion=Math.exp(-freno);
      retraso.multiplyScalar(retencion).addScaledVector(delta,.62*(1-retencion)/freno);
      retraso.clampLength(0,.16);
      retraso.y=clamp(retraso.y,-.095,.095);
    }
    ultimo=tiempo;altura=y;anterior.copy(grupo.matrixWorld);
    return grupo.worldToLocal(local.copy(actual).add(retraso)).sub(origen);
  };
}

// q y −q describen la misma orientación. Elegir el signo del giro relativo
// por continuidad evita invertir el arco al cruzar 180° durante el encaje.
export function crearEncaje(){
  const anterior=new Quaternion(),relativo=new Quaternion();
  let ultimo=null;
  return (orientacion,aro,peso,tiempo)=>{
    if(peso<=0 || peso>=1){
      ultimo=null;
      if(peso>=1)orientacion.copy(aro);
      return;
    }
    relativo.copy(aro).invert().multiply(orientacion).normalize();
    const continuo=ultimo!=null && tiempo>=ultimo && tiempo-ultimo<=.15;
    if((continuo?relativo.dot(anterior):relativo.w)<0){
      relativo.set(-relativo.x,-relativo.y,-relativo.z,-relativo.w);
    }
    anterior.copy(relativo);ultimo=tiempo;
    const seno=Math.hypot(relativo.x,relativo.y,relativo.z);
    if(seno<1e-8){orientacion.copy(aro);return;}
    const angulo=Math.atan2(seno,relativo.w)*(1-peso);
    const factor=Math.sin(angulo)/seno;
    relativo.set(relativo.x*factor,relativo.y*factor,relativo.z*factor,Math.cos(angulo));
    orientacion.multiplyQuaternions(aro,relativo);
  };
}
