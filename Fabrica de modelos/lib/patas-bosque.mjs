import {Vector3,Quaternion,MathUtils} from 'three';
export const {smoothstep:subir,clamp}=MathUtils;
export const pulso=(t,a,b,c,d)=>subir(t,a,b)*(1-subir(t,c,d));
export const lados=[['D',1],['I',-1]];
export const vuelta=Math.PI*2;

// El tórax absorbe el peso antes de resolver las patas. El desplazamiento
// del impacto sigue perteneciendo al actor, fuera del esqueleto.
export function postura(r,accion,fase,estado){
  const c=r.Centro;
  const alerta=accion==='alerta'?subir(fase,.18,1):0;
  const frena=accion==='frenada'?pulso(fase,0,.47,.5,1):0;
  const herida=accion==='reaccion'?pulso(fase,0,.25,.26,1):estado.herida??0;
  const cae=accion==='derrota'?subir(fase,0,.86):0;
  c.position.y-=.065*frena+.048*herida+.20*cae;
  c.position.z+=.055*herida-.06*frena;
  c.rotation.x+=.11*alerta-.15*frena+.11*herida-.23*cae;
  c.rotation.z+=(r.Torax?.86:r.PlacaD?1.23:.24)*cae;
  r.Cabeza.rotation.x+=.17*alerta-.13*herida-.26*cae;
  if(r.PlacaD){
    c.userData.luz*=1-cae;
    for(const [l,s] of lados)r['Placa'+l].rotation.z+=s*.095*alerta;
  }
  if(r.ParpadoD)for(const [l] of lados)r['Parpado'+l].rotation.x-=.55*cae;
  if(r.AlaD)for(const [l,s] of lados){
    r['Ala'+l].rotation.z-=s*.29*cae;
    r['Abanico'+l].rotation.y-=s*.8*cae;
  }
}

// Resolver el triángulo en el plano original de la rodilla. La posición del
// pie se expresa en la raíz para compensar el balanceo del cuerpo.
export function patas(rig,pares){
  const centro=rig.Centro,origen=centro.position.clone(),lista=[];
  const eje=new Vector3(),codo=new Vector3(),tobillo=new Vector3(),inv=new Quaternion(),inversaBase=new Quaternion();
  for(const [lado,s] of lados)for(let i=1;i<=pares;i++){
    const id=lado+i,base=rig['Base'+id],rodilla=rig['Rodilla'+id],pie=rig['Tobillo'+id];
    const a=rodilla.position.clone(),b=pie.position.clone(),inicial=origen.clone().add(base.position).add(a).add(b);
    const l=a.length(),m=b.length(),u=a.clone().normalize(),v=b.clone().normalize();
    const desfase=((i%2===1)===(s>0))?0:.5;
    lista.push((fase,largo,apoyo,alzada,suelo,recoger,estirar,gesto)=>{
      const t=(fase+desfase)%1,aire=clamp((t-apoyo)/(1-apoyo),0,1);
      const z=largo*(t-apoyo*.5-subir(aire,0,1));
      const y=alzada*Math.sin(Math.PI*aire)**2;
      const h=suelo?.(inicial.x,inicial.z+z)??0;
      tobillo.copy(inicial);
      tobillo.z+=z+estirar*(i===pares?.37:-.15);
      tobillo.y+=y+clamp(h,-.25,.25)+recoger*(i===pares?.15:.23);
      tobillo.x*=1-.32*recoger;
      gesto?.(tobillo,i,s,aire);
      eje.copy(tobillo).sub(centro.position).applyQuaternion(inv).sub(base.position);
      const d=clamp(eje.length(),Math.abs(l-m)+1e-5,l+m-1e-5);
      eje.normalize();
      const x=(l*l-m*m+d*d)/(2*d);
      codo.copy(a).addScaledVector(eje,-a.dot(eje)).normalize()
        .multiplyScalar(Math.sqrt(Math.max(0,l*l-x*x))).addScaledVector(eje,x);
      tobillo.copy(eje).multiplyScalar(d).sub(codo);
      base.quaternion.setFromUnitVectors(u,codo.normalize());
      rodilla.quaternion.setFromUnitVectors(v,tobillo.normalize());
      pie.quaternion.copy(rodilla.quaternion).invert().multiply(inv);
      rodilla.quaternion.premultiply(inversaBase.copy(base.quaternion).invert());
    });
  }
  return (fase,largo,apoyo,altura,suelo,recoger=0,estirar=0,gesto)=>{
    inv.copy(centro.quaternion).invert();
    for(const animar of lista)animar(fase,largo,apoyo,altura,suelo,recoger,estirar,gesto);
  };
}
