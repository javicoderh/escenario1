import {Euler,MathUtils,Quaternion,Vector3} from 'three';

export const ataquesVarita=['ánima','ánima lateral','ánima ascendente','ánima descendente'];
// La altura y la desviación multiplican el tiempo de vuelo. Las cuatro
// curvas vuelven al eje de la varita al llegar al blanco.
export const vuelosAnima=[
  {altura:.86,lado:0,empuje:.86,elevacion:0},
  {altura:.44,lado:1.25,empuje:.78,elevacion:.05},
  {altura:-.32,lado:0,empuje:.82,elevacion:.36},
  {altura:1.56,lado:0,empuje:1.08,elevacion:0},
];
const {smoothstep:ss,lerp}=MathUtils;
const abajo=new Vector3(0,-1,0);
const palma=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI/2);

// Ángulos del hombro, apertura lateral del antebrazo, inclinación y giro
// de la varita, torsión del pecho y flexión. Preparación, descarga y eco.
const poses=[
  [[-.22,.69,.04,.31,.23,.11],[.51,.31,-.88,-.04,-.25,-.18],[.36,.36,-.58,.08,-.21,-.11]],
  [[.12,1.09,-.28,.94,.52,.04],[.33,.28,-.64,-.16,-.37,-.10],[.24,.13,-.56,-.41,-.49,-.07]],
  [[.33,.77,-.96,.52,.20,-.18],[.57,.48,-.38,.08,-.18,.08],[.49,.54,-.07,.14,-.12,.11]],
  [[.51,.55,.18,.16,.14,.16],[.4,.39,-.92,.11,-.20,-.19],[.25,.43,-1.05,.16,-.16,-.23]],
];

export function crearGuardia(r,obj){
  const upper=new Vector3(),ante=new Vector3(),polo=new Vector3(),pos=new Vector3();
  const q=new Quaternion(),inv=new Quaternion(),giro=new Quaternion(),euler=new Euler();
  const canales=new Float32Array(6);
  const {cetro,defensa,funda,broche}=obj;

  function brazo(lado,s,avance,apertura,peso,flexion){
    const a=r['UpperArm'+lado],b=r['Forearm'+lado],mano=r['Hand'+lado];
    // El húmero cuelga del hombro. El antebrazo se pliega hacia el frente
    // y arriba en el plano exterior, sin invertir el codo al cruzar el pecho.
    upper.set(.075*s,-Math.cos(avance),-Math.sin(avance)).normalize();
    polo.set(s*Math.sin(apertura),0,-Math.cos(apertura));
    polo.addScaledVector(upper,-polo.dot(upper)).normalize();
    const angulo=MathUtils.degToRad(50)+flexion;
    ante.copy(upper).multiplyScalar(-Math.cos(angulo)).addScaledVector(polo,Math.sin(angulo));
    q.setFromUnitVectors(abajo,upper);
    a.quaternion.slerp(q,peso);
    inv.copy(q).invert();
    q.setFromUnitVectors(abajo,ante);
    b.quaternion.slerp(inv.multiply(q),peso);
    mano.quaternion.slerp(q.invert().multiply(giro).multiply(palma),peso);
  }

  function guardar(pieza,destino,s,k){
    const mano=pieza.parent;
    pieza.position.set(-s*.041,-.076,0);
    pieza.quaternion.copy(palma).invert();
    if(k<=0)return;
    // Resolver cada paso en el espacio del pecho y devolverlo a la mano.
    // Así se conserva el mismo hueso al correr, volar o invertir la transición.
    r.Chest.worldToLocal(pieza.getWorldPosition(pos));
    const paso=Math.sin(Math.PI*k);
    pos.lerp(destino.position,k);
    pos.x+=s*paso*.48;
    pos.y+=paso*(s<0?.22:.32);
    pos.z+=.09*paso;
    mano.worldToLocal(r.Chest.localToWorld(pos));
    pieza.position.copy(pos);
    mano.getWorldQuaternion(inv).invert();
    r.Chest.getWorldQuaternion(q).premultiply(inv);
    // Pasar de perfil por el lado de cada brazo fija el sentido de la media vuelta.
    inv.setFromEuler(euler.set(0,-s*Math.PI/2,0)).premultiply(q);
    pieza.quaternion.slerp(inv,k);
    inv.slerp(q.multiply(destino.quaternion),k);
    pieza.quaternion.slerp(inv,k);
  }

  function preparar(variante,tension,retroceso,libre){
    const [carga,golpe,eco]=poses[variante];
    const a=ss(tension,0,.43),b=ss(tension,.39,1);
    const despues=ss(1-retroceso,0,.38),vuelta=ss(1-retroceso,.31,1);
    const guardia=[.05,.53,-.18,.19,0,0];
    for(let i=0;i<6;i++){
      const valor=retroceso>0
        ?lerp(lerp(golpe[i],eco[i],despues),guardia[i],vuelta)
        :lerp(lerp(guardia[i],carga[i],a),golpe[i],b);
      canales[i]=lerp(guardia[i],valor,libre);
    }
    r.Chest.rotation.y+=canales[4];
    r.Spine.rotation.x+=canales[5];
    r.Spine.rotation.z+=.13*canales[4];
  }
  function mover({tiempo,guardado,recoger,vaiven,apoyo,subida,descenso,salida,pacto,filo,f,tension,recoil,aimPoint}){
    const varita=ss(guardado,0,.62),escudo=ss(guardado,.36,1);
    const [avance,apertura,pitch,roll]=canales;
    const arco=filo*Math.cos(f*Math.PI);
    const lanzar=Math.max(tension,recoil);
    let vertical=0,lateral=0;
    if(aimPoint){
      r.Chest.worldToLocal(pos.copy(aimPoint));
      vertical=MathUtils.clamp(Math.atan2(pos.y,Math.hypot(pos.x,pos.z)),-.21,.21)*lanzar;
      lateral=MathUtils.clamp(Math.atan2(-pos.x,-pos.z),-.48,.48)*lanzar;
    }
    const inclinacion=Math.max(-1.05,pitch+vertical+.27*subida-.41*salida);
    giro.setFromEuler(euler.set(inclinacion,lateral,roll-.69*arco,'YXZ'));
    // Soltar el agarre de forma gradual durante el recorrido de cada pieza.
    brazo('L',-1,avance+.032*vaiven+.09*apoyo+.61*subida-.16*descenso+.27*salida,
      apertura-.56*arco,recoger*(1-ss(varita,.08,.95)),.12*salida+.19*Math.sin(Math.PI*lanzar));
    guardar(cetro,funda,-1,varita);
    giro.setFromEuler(euler.set(.09+.06*vaiven,-.29+.36*pacto,-.08-.11*subida));
    brazo('R',1,.16+.04*vaiven-.1*apoyo+.31*pacto+.09*lanzar,
      .57-1.19*pacto+.19*subida,recoger*(1-ss(escudo,.08,.95)),.18*pacto);
    guardar(defensa,broche,1,escudo);
    for(const [i,llama] of [obj.fuego,obj.brasas].entries()){
      llama.rotation.z=.12*Math.sin(tiempo*6+i);
      llama.scale.y=1+.13*Math.sin(tiempo*8+i)+.37*lanzar;
    }
  }
  return {preparar,mover};
}
