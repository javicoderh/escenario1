import {Vector3} from 'three';
import {lados} from './formas.mjs';

// Cada extremo se fija a la superficie de una pieza. Los puntos se leen
// después de resolver la pisada y la cola, incluso durante un salto.
export function prepararTormenta(rig,inversa,arco){
  const anclas=[],rutas=[],emisores=[];
  function punto(nombre,x=0,y=0,z=0){
    const p=new Vector3();
    anclas.push({nodo:rig[nombre],local:new Vector3(x,y,z),p});
    return p;
  }
  function ruta(ancho,...puntos){
    rutas.push({ancho,puntos});
  }
  const hebilla=punto('Hips',0,.1,-.265);
  const nuca=punto('Chest',0,.08,.23);
  for(const [id,s] of lados){
    const hombro=punto('UpperArm'+id,s*.1,.065,-.075);
    const costado=punto('Spine',s*.174,.195,-.133);
    const cadera=punto('Hips',s*.235,.055,.045);
    const rodilla=punto('Shin'+id,s*.117,-.025,-.091);
    const tobillo=punto('Foot'+id,s*.092,-.025,-.037);
    const garra=punto('DedoPie3'+id,s*.046,.012,-.11);
    // Dibujar ambos perfiles de la coraza sin cruzar el rostro.
    ruta(.054,hombro,punto('Chest',s*.115,-.05,-.22),costado,hebilla);
    ruta(.049,nuca,punto('Chest',s*.21,-.087,.145),punto('Spine',s*.151,.117,.138),cadera);
    ruta(.057,hebilla,punto('Hips',s*.2,.12,-.142),cadera,
      punto('Skirt'+id,s*.192,-.28,-.102),rodilla);
    ruta(.052,rodilla,punto('Shin'+id,s*.12,-.231,.044),tobillo,garra);
    ruta(.043,hombro,punto('Forearm'+id,s*.095,-.02,.016),punto('Hand'+id,s*.06,0,-.035));
    for(const p of [hombro,costado,cadera,rodilla,tobillo,garra,punto('PuntaAla'+id)]){
      emisores.push({p,s});
    }
  }
  // La cresta de la cola tiene doce anillos. Seguir su curvatura en vez
  // de tender una recta entre el cinturón y la punta.
  const cola=[punto('Hips',0,.063,.194)];
  for(let i=0;i<12;i+=2){
    const s=i%4===0?-1:1,r=.113-i*.0089;
    const p=punto('Cola'+i,s*(r+.019),r*.69,.115);
    cola.push(p);
    emisores.push({p,s});
  }
  cola.push(punto('Cola11',0,.02,.185));
  ruta(.043,...cola);

  const raiz=new Vector3(),punta=new Vector3(),rama=new Vector3(),velocidad=new Vector3();
  return function descargar(t,carga,destello){
    for(const {nodo,local,p} of anclas){
      p.copy(local).applyMatrix4(nodo.matrixWorld).applyMatrix4(inversa);
    }
    for(let j=0;j<rutas.length;j++){
      const {ancho,puntos}=rutas[j];
      for(let i=1;i<puntos.length;i++){
        const pulso=.84+.22*Math.cos(17*t-1.46*i-2.3*j);
        arco(puntos[i-1],puntos[i],ancho*carga*(pulso+.53*destello),.108+.056*destello,7);
      }
    }
    // La velocidad se conserva durante la vida de cada chispa. La punta se
    // desprende, la rama se abre y el trazo se acorta antes de apagarse.
    for(let i=0;i<emisores.length;i++){
      const {p,s}=emisores[i];
      const ciclo=t*(3.7+i%4*.49)+i*.618;
      const paso=Math.floor(ciclo),u=(ciclo-paso)/.72;
      if(u>=1)continue;
      const angulo=i*2.4+paso*4.17;
      const longitud=(.28+.12*Math.cos(angulo*1.7))*(1+.73*destello);
      const radio=carga*(.034+.018*destello)*Math.sin(Math.PI*u);
      velocidad.set(s*(.72+.32*Math.cos(angulo)),.45+.51*Math.sin(angulo),.73*Math.cos(angulo)).multiplyScalar(longitud);
      raiz.copy(p).addScaledVector(velocidad,u*u);
      punta.copy(p).addScaledVector(velocidad,1-(1-u)**3);
      rama.lerpVectors(raiz,punta,.63);
      rama.y+=radio*2.8;
      rama.z+=radio*2.65*Math.sin(angulo);
      arco(raiz,punta,radio,.058,5);
      arco(raiz,rama,radio*.63,.042,3);
    }
  };
}
