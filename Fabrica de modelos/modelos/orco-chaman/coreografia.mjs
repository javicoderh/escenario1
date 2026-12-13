import {MathUtils,Quaternion,Vector3} from 'three';

const {smoothstep,lerp,clamp}=MathUtils;
const abajo=new Vector3(0,-1,0), vertical=new Vector3(0,1,0);

// Poses de la pelvis en el espacio del personaje. El torso termina su arco
// después del cambio de apoyo. La raíz del jugador sigue en manos del timón.
// Cada fila indica fase, X, altura, Z, giro y balanceo.
const frases=[
  {lado:1,paso:[.27,-.22,.158],claves:[
    [0,0,.835,0,-.24,0],[.24,-.133,.736,.042,.33,.09],
    [.46,.005,.62,-.067,-.12,-.035],[.65,.198,.71,-.116,-.78,-.15],
    [.83,.061,.81,-.045,-.43,-.065],[1,0,.835,0,-.24,0]]},
  {lado:-1,paso:[-.079,-.293,.223],claves:[
    [0,0,.835,0,-.24,0],[.21,.108,.887,.085,-.49,-.055],
    [.34,.059,.818,.014,-.38,-.033],[.535,-.094,.559,-.216,.15,.115],
    [.72,-.091,.685,-.111,.15,.06],[1,0,.835,0,-.24,0]]},
  {lado:1,paso:[.221,-.241,.127],claves:[
    [0,0,.835,0,-.24,0],[.18,-.047,.762,0,-.46,.015],
    [.32,.13,.571,-.042,-.76,-.157],[.59,-.086,.906,-.165,.37,.15],
    [.78,-.079,.81,-.075,.081,.048],[1,0,.835,0,-.24,0]]},
  {lado:-1,paso:[-.04,-.38,.148],claves:[
    [0,0,.835,0,-.24,0],[.235,.113,.73,.188,.23,-.118],
    [.48,-.098,.602,-.277,-.54,.107],[.62,-.106,.639,-.283,-.65,.115],
    [.82,.016,.796,-.079,-.33,.02],[1,0,.835,0,-.24,0]]},
];

function canal(claves,f,k){
  let i=0;
  while(i<claves.length-2 && f>claves[i+1][0])i++;
  const a=claves[Math.max(0,i-1)],b=claves[i],c=claves[i+1],d=claves[Math.min(i+2,claves.length-1)];
  const u=clamp((f-b[0])/(c[0]-b[0]),0,1);
  return lerp(b[k],c[k],u*u*(3-2*u))+.5*u*(1-u)*((c[k]-a[k])*(1-u)-(d[k]-b[k])*u);
}

function pierna(rig,lado){
  const id=lado===1?'R':'L';
  const muslo=rig['Thigh'+id],tibia=rig['Shin'+id],pie=rig['Foot'+id];
  const a=tibia.position.length(), b=pie.position.length();
  const origen=new Vector3(),direccion=new Vector3(),rodilla=new Vector3(),polo=new Vector3();
  const giro=new Quaternion(),inversa=new Quaternion(),cadera=new Quaternion();
  const destino=new Vector3(),inicial=new Vector3(),orientacionInicial=new Quaternion();
  return {lado,destino,
    guardar(){
      inicial.copy(pie.position).applyQuaternion(tibia.quaternion).add(tibia.position)
        .applyQuaternion(muslo.quaternion).add(muslo.position)
        .applyQuaternion(rig.Hips.quaternion).add(rig.Hips.position);
      orientacionInicial.copy(rig.Hips.quaternion).multiply(muslo.quaternion).multiply(tibia.quaternion).multiply(pie.quaternion);
    },
    anclar(peso){destino.lerp(inicial,1-peso);},
    limite(){
      origen.copy(muslo.position).applyQuaternion(rig.Hips.quaternion).add(rig.Hips.position);
      const horizontal=(origen.x-destino.x)**2+(origen.z-destino.z)**2;
      return destino.y+Math.sqrt(Math.max(0,(a+b-.002)**2-horizontal))-(origen.y-rig.Hips.position.y);
    },
    posar(peso,orientacion,apoyo){
      cadera.copy(rig.Hips.quaternion).invert();
      direccion.subVectors(destino,rig.Hips.position).applyQuaternion(cadera).sub(muslo.position);
      const largo=clamp(direccion.length(),.05,a+b-.001);
      direccion.normalize();
      polo.set(lado*.43,0,-1).applyQuaternion(cadera);
      polo.addScaledVector(direccion,-polo.dot(direccion)).normalize();
      const avance=(a*a+largo*largo-b*b)/(2*largo);
      rodilla.copy(direccion).multiplyScalar(avance).addScaledVector(polo,Math.sqrt(Math.max(0,a*a-avance*avance)));
      direccion.multiplyScalar(largo).sub(rodilla).normalize();
      giro.setFromUnitVectors(abajo,rodilla.normalize());
      muslo.quaternion.slerp(giro,peso);
      inversa.copy(giro).invert();
      giro.setFromUnitVectors(abajo,direccion.applyQuaternion(inversa));
      tibia.quaternion.slerp(giro,peso);
      orientacionInicial.slerp(inversa.setFromAxisAngle(vertical,orientacion),apoyo);
      giro.copy(tibia.quaternion).invert().multiply(inversa.copy(muslo.quaternion).invert()).multiply(cadera).multiply(orientacionInicial);
      pie.quaternion.slerp(giro,peso);
    }};
}

export function crearCoreografia(rig){
  const piernas=[pierna(rig,-1),pierna(rig,1)];
  return ({swing,flight=0,ground=1})=>{
    if(!swing)return;
    // El arma puede rebotar al tocar al rival. El cuerpo conserva la inercia.
    const f=swing.bodyPhase??swing.phase;
    const {claves,paso,lado}=frases[swing.variant];
    const peso=smoothstep(f,0,.16)*(1-smoothstep(f,.8,1));
    const apoyo=peso*ground*(1-flight);
    const giro=canal(claves,f,4), balance=canal(claves,f,5);
    const hips=rig.Hips;
    for(const p of piernas)p.guardar();
    hips.position.x=lerp(hips.position.x,canal(claves,f,1),peso);
    hips.position.z=canal(claves,f,3)*peso;
    hips.position.y=lerp(hips.position.y,canal(claves,f,2),apoyo);
    hips.rotation.y=lerp(hips.rotation.y,giro,peso);
    hips.rotation.z+=balance*peso;
    const salida=smoothstep(f,.055,.32), regreso=smoothstep(f,.66,.94);
    const avance=salida-regreso;
    const levantar=Math.sin(Math.PI*salida)+.72*Math.sin(Math.PI*regreso);
    for(const pierna of piernas){
      const s=pierna.lado, movil=s===lado;
      pierna.destino.set(s*.212+(movil?paso[0]*avance:0),.163+(movil?paso[2]*levantar:0),
        (s<0?-.25:.18)+(movil?paso[1]*avance:0));
      pierna.anclar(apoyo);
    }
    if(apoyo>0){
      const maximo=Math.min(...piernas.map(p=>p.limite()));
      hips.position.y=lerp(hips.position.y,Math.min(maximo,hips.position.y),ground);
      for(const p of piernas)p.posar(ground*(1-flight),-p.lado*.17+giro*.39,apoyo);
    }
    rig.Head.rotation.y-=(giro+.24)*peso*.68;
    rig.Spine.rotation.z-=balance*.64*peso;
    const eco=canal(claves,Math.max(0,f-.09),4)-giro;
    for(const [id,s] of [['L',-1],['R',1]]){
      rig['WingArm'+id].rotation.y+=peso*(eco*.72-s*.38*avance);
      rig['WingWrist'+id].rotation.z+=peso*(eco*.55+1.36*s*balance);
      const tela=rig['Skirt'+id].rotation;
      tela.set(lerp(tela.x,-.14*avance+.17*eco,peso),eco*.38*peso,lerp(tela.z,s*(.42+.17*avance),peso));
    }
    rig.Head.getObjectByName('Coleta').rotation.z+=eco*.88*peso;
  };
}
