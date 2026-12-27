import {patas,lados,pulso,postura,vuelta} from '../../lib/patas-bosque.mjs';

export function prepararPose(r){
  const mover=patas(r,3),c=r.Centro;
  const inicio=c.position.clone();
  return (a,f,{estado={},suelo,tiempo=0}={})=>{
    const volcado=a==='vuelco',embiste=a==='mecha',topa=a==='topetazo';
    const t=f*2.75,veloz=a==='carrera',marcha=a==='marcha';
    const carga=embiste?pulso(t,.03,.67,.9,1.04):topa?pulso(f,0,.28,.31,.4):0;
    const golpe=topa?pulso(f,.28,.4,.46,.89):0;
    const corre=embiste?pulso(t,.78,.9,1.65,1.91):0;
    const fase=embiste?Math.max(0,(t-.9)*10/ .75)%1:f;
    const ritmo=veloz||marcha?1:corre;
    const latido=Math.sin(tiempo*2.62),paso=Math.sin(fase*vuelta);
    const dorso=volcado?pulso(f,0,.1,.87,1):0;
    // La raíz rueda sobre la placa, con el farol hacia arriba.
    r.Raiz.rotation.z=Math.PI*dorso;
    r.Raiz.position.y=.798*dorso+.145*Math.sin(Math.PI*dorso);
    c.position.copy(inicio);
    c.position.y+=.008*latido+.021*ritmo*Math.sin(fase*2*vuelta)-.093*carga+.07*golpe;
    c.position.z+=.046*carga-.18*golpe;
    c.rotation.set(-.105*carga+.126*golpe,.039*paso*ritmo,.047*paso*ritmo-.12*(estado.herida??0));
    c.userData.luz=.64+.12*latido-.5*carga+.36*dorso;
    r.Cabeza.rotation.set(-.47*carga+.47*golpe+.1*corre,.043*latido,0);
    for(const [l,s] of lados){
      r['Placa'+l].rotation.z=s*(.014+.012*latido+.17*dorso+.045*corre);
      r['Boca'+l].rotation.y=s*(.08*latido+.21*carga);
      r['Mirada'+l].rotation.y=.09*latido;
    }
    r.Cabo.rotation.set(0,.36*paso*ritmo+.12*latido,.42*dorso);
    postura(r,a,f,estado);
    mover(volcado?(f*5)%1:fase,volcado?.19:veloz?.861:marcha?.504:.6*corre,
      veloz||embiste?.4:.6,volcado?.065:.089*ritmo,volcado?null:suelo,.32*corre+.44*dorso,.21*golpe);
  };
}
