import {MathUtils,Quaternion,Vector3} from 'three';

const {smoothstep,lerp,clamp}=MathUtils;
const abajo=new Vector3(0,-1,0), vertical=new Vector3(0,1,0);

// Poses de la pelvis en el espacio del personaje. El torso termina su arco
// después del cambio de apoyo. La raíz del jugador sigue en manos del timón.
// Cada fila indica fase, X, altura, Z, giro y balanceo.
// Paso de la sandalia libre desde guardia, elevación y tiempos de despegue,
// plantado, recogida y apoyo final. El otro pie soporta la transferencia.
const frases=[
  {lado:1,paso:[.53,-.47,.21],tiempos:[.08,.355,.68,.94],claves:[
    [0,0,.835,0,-.24,0],[.20,-.215,.735,.07,.55,.12],
    [.355,-.062,.61,-.055,.42,.07],[.50,.135,.605,-.185,-.14,-.04],
    [.66,.382,.665,-.24,-.91,-.18],[.83,.145,.77,-.092,-.55,-.09],[1,0,.835,0,-.24,0]]},
  {lado:-1,paso:[-.135,-.605,.32],tiempos:[.065,.42,.70,.94],claves:[
    [0,0,.835,0,-.24,0],[.21,.145,.932,.125,-.56,-.08],
    [.3,.10,.91,.018,-.46,-.05],[.42,-.046,.73,-.21,-.19,.033],
    [.55,-.17,.505,-.435,.22,.145],[.69,-.128,.56,-.37,.2,.075],
    [.84,.032,.79,-.106,-.09,.015],[1,0,.835,0,-.24,0]]},
  {lado:1,paso:[.225,-.735,.19],tiempos:[.07,.37,.66,.93],claves:[
    [0,0,.835,0,-.24,0],[.16,-.075,.75,.06,-.4,.04],
    [.3,.207,.515,-.08,-.85,-.155],[.4,.175,.575,-.245,-.72,-.13],
    [.5,.045,.745,-.37,-.075,.05],[.615,-.065,.95,-.375,.48,.175],
    [.76,-.067,.835,-.17,.27,.065],[1,0,.835,0,-.24,0]]},
  {lado:-1,paso:[-.065,-.755,.233],tiempos:[.21,.475,.65,.94],claves:[
    [0,0,.835,0,-.24,0],[.20,.126,.718,.27,.285,-.15],
    [.305,.11,.659,.16,.21,-.088],[.445,-.07,.595,-.375,-.36,.062],
    [.525,-.16,.562,-.565,-.61,.134],[.635,-.155,.59,-.51,-.64,.092],
    [.82,.04,.78,-.09,-.33,.02],[1,0,.835,0,-.24,0]]},
  {lado:1,paso:[.39,-.63,.29],tiempos:[.065,.515,.715,.94],claves:[
    [0,0,.835,0,-.24,0],[.11,-.105,.682,-.118,.16,.085],
    [.28,-.108,.874,-.17,.18,.035],[.405,-.09,.802,-.21,.26,.055],
    [.50,.09,.635,-.30,-.13,-.065],[.63,.29,.55,-.355,-.82,-.148],
    [.81,.098,.745,-.132,-.66,-.08],[1,0,.835,0,-.24,0]]},
];

export function giroRemate(swing){
  if(swing?.variant!==4)return 0;
  return -2*Math.PI*smoothstep(swing.bodyPhase??swing.phase,.09,.49);
}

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
    posar(peso,orientacion,apoyo,vuelta){
      cadera.copy(rig.Hips.quaternion).invert();
      direccion.subVectors(destino,rig.Hips.position).applyQuaternion(cadera).sub(muslo.position);
      const largo=clamp(direccion.length(),.05,a+b-.001);
      direccion.normalize();
      polo.set(lado*.43,0,-1).applyAxisAngle(vertical,vuelta).applyQuaternion(cadera);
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
  const pivote=new Vector3(-.212,0,-.25),rotacion=new Quaternion();
  const orbitar=p=>p.sub(pivote).applyQuaternion(rotacion).add(pivote);
  return ({swing,flight=0,ground=1})=>{
    if(!swing)return;
    // El arma puede rebotar al tocar al rival. El cuerpo conserva la inercia.
    const f=swing.bodyPhase??swing.phase;
    const {claves,paso,lado,tiempos}=frases[swing.variant];
    const remate=swing.variant===4,vuelta=giroRemate(swing);
    const espacio=swing.espacio??1;
    // En la secuencia de la mesa no hay un controlador que mantenga la guardia.
    const peso=swing.secuencia ? 1 : smoothstep(f,0,remate ? .09 : .14)*(1-smoothstep(f,.82,1));
    const apoyo=peso*ground*(1-flight);
    const giro=canal(claves,f,4), balance=canal(claves,f,5);
    const hips=rig.Hips;
    for(const p of piernas)p.guardar();
    const distancia=canal(claves,f,3);
    hips.position.x=lerp(hips.position.x,canal(claves,f,1)*lerp(.72,1,espacio),peso);
    hips.position.z=distancia*peso*(distancia<0?espacio:1);
    hips.position.y=lerp(hips.position.y,canal(claves,f,2),apoyo);
    hips.rotation.y=lerp(hips.rotation.y,giro,peso);
    hips.rotation.z+=balance*peso;
    const salida=smoothstep(f,tiempos[0],tiempos[1]), regreso=smoothstep(f,tiempos[2],tiempos[3]);
    const avance=salida-regreso;
    const levantar=Math.sin(Math.PI*salida)+.72*Math.sin(Math.PI*regreso);
    const recoger=remate?smoothstep(f,.08,.21)*(1-smoothstep(f,.36,.52)):0;
    if(remate){
      rotacion.setFromAxisAngle(vertical,vuelta);
      // Girar sobre la planta izquierda. En vuelo se gira sobre el propio centro.
      pivote.set(-.212*apoyo,0,-.25*apoyo);
      orbitar(hips.position);
      hips.quaternion.premultiply(rotacion);
    }
    for(const pierna of piernas){
      const s=pierna.lado, movil=s===lado;
      const pasoLibre=movil?avance:0;
      pierna.destino.set(s*.212+paso[0]*pasoLibre*lerp(.72,1,espacio),.163+(movil?paso[2]*levantar:0),
        (s<0?-.25:.18)+paso[1]*pasoLibre*espacio);
      if(remate){
        if(movil){
          pierna.destino.x=lerp(pierna.destino.x,.064,recoger);
          pierna.destino.z=lerp(pierna.destino.z,-.11,recoger);
        }
        orbitar(pierna.destino);
      }
      pierna.anclar(apoyo);
    }
    if(apoyo>0){
      const maximo=Math.min(...piernas.map(p=>p.limite()));
      hips.position.y=lerp(hips.position.y,Math.min(maximo,hips.position.y),ground);
      for(const p of piernas)p.posar(ground*(1-flight),-p.lado*.17+giro*.39+vuelta,apoyo,vuelta);
    }
    rig.Head.rotation.y-=(giro+.24)*peso*.68+recoger*.42;
    rig.Spine.rotation.z-=balance*.64*peso;
    const eco=canal(claves,Math.max(0,f-.09),4)-giro+.43*recoger;
    const abrir=remate?smoothstep(f,.4,.57)*(1-smoothstep(f,.68,.94)):0;
    const pulso=(retraso)=>Math.sin(Math.PI*smoothstep(f-retraso,.31,.81));
    for(const [id,s] of [['L',-1],['R',1]]){
      rig['WingArm'+id].rotation.y+=peso*(eco*.72-s*.38*avance);
      rig['WingWrist'+id].rotation.z+=peso*(eco*.55+1.36*s*balance);
      rig['WingArm'+id].rotation.y+=s*(.52*abrir-.65*recoger);
      rig['WingArm'+id].rotation.z+=s*(.46*abrir-.27*recoger+.16*pulso(0));
      rig['WingWrist'+id].rotation.y-=s*.52*recoger;
      rig['WingWrist'+id].rotation.z+=s*.19*pulso(.055);
      rig['WingFingers'+id].rotation.z+=s*(.39*abrir+.25*pulso(.105));
      const tela=rig['Skirt'+id].rotation;
      tela.set(lerp(tela.x,-.14*avance+.17*eco,peso),eco*.38*peso,lerp(tela.z,s*(.42+.17*avance),peso));
    }
    rig.Head.getObjectByName('Coleta').rotation.z+=eco*.88*peso;
  };
}
