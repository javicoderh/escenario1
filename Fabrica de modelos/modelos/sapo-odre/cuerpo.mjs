import {patas,lados,pulso,postura,subir,vuelta} from '../../lib/patas-bosque.mjs';

export function prepararPose(r){
  const mover=patas(r,2),c=r.Centro,base=c.position.clone();
  return (a,f,{estado={},tiempo=0,suelo}={})=>{
    const salto=a==='desborde',escupe=a==='escupitajo',corre=a==='carrera',anda=a==='marcha';
    const t=f*(salto?2.45:1.25),respira=Math.sin(tiempo*2.62);
    const hincha=salto?pulso(t,0,.55,1.14,1.42):escupe?pulso(t,0,.46,.55,.75):0;
    const agacha=salto?pulso(t,.12,.5,.51,.69):0;
    const estira=salto?pulso(t,.51,.68,.84,1.11):0;
    const cae=salto?pulso(t,1.06,1.19,1.24,1.85):0;
    const abre=escupe?pulso(t,.32,.54,.58,.93):0;
    const paso=corre?Math.sin(f*Math.PI)**2:anda?.3*Math.sin(f*vuelta)**2:0;
    c.position.copy(base);
    c.position.y+=.015*respira-.174*agacha+.116*paso-.137*cae;
    c.position.z-=.087*abre;
    c.rotation.set(.25*estira-.17*cae,.058*paso,.098*(estado.herida??0));
    r.Lomo.scale.set(1+.19*cae,1-.18*cae,1+.05*cae);
    r.Cabeza.rotation.x=.22*abre+.13*estira-.1*agacha;
    r.Quijada.rotation.x=-.58*abre;
    c.userData.luz=hincha;
    for(const [l,s] of lados){
      r['Saco'+l].scale.setScalar(.97+.03*respira+(salto||s<0?.37:0)*hincha);
      r['Parpado'+l].rotation.x=-.54*Math.max(cae,subir(respira,.95,1));
      r['Mirada'+l].rotation.y=.092*respira;
    }
    postura(r,a,f,estado);
    mover(f,corre?1.122:anda?.536:0,corre?.38:.59,corre?.151:anda?.079:0,suelo,
      (salto?pulso(t,.59,.89,.96,1.15):0)*.56,estira);
  };
}
