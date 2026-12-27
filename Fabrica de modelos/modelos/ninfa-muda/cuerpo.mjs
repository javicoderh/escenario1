import {patas,lados,postura,pulso,vuelta} from '../../lib/patas-bosque.mjs';
export function prepararPose(r){
  const c=r.Centro,base=c.position.clone(),pisar=patas(r,2);
  return (a,f,{tiempo=0,suelo,estado={}}={})=>{
    const camina=a==='marcha',corre=a==='carrera',muda=a==='muda',t=f*(muda?2.6:1.24);
    const paso=camina||corre?Math.sin(vuelta*f):0;
    const uno=a==='palas'?pulso(t,.12,.395,.42,.67):0;
    const dos=a==='palas'?pulso(t,.42,.69,.735,1.16):0;
    const cava=muda?pulso(t,.03,.43,1.18,1.66):0;
    const sale=muda?pulso(t,1.18,1.51,1.61,2.29):0;
    const abre=muda?pulso(t,0,.21,.33,1.56):0;
    c.position.copy(base);c.position.y+=.026*Math.sin(tiempo*2.62)+.041*paso-1.57*cava+.32*sale;
    c.position.z-=.18*(uno+dos);
    c.rotation.set(-.41*cava+.24*sale,.25*(uno-dos),.076*paso);
    r.Cabeza.rotation.set(-.16*(uno+dos)+.25*sale,estado.mirada??0,0);
    for(const [l,s] of lados){
      const hit=s>0?uno:dos,swim=s*Math.sin(24*t)*cava;
      r['Pala'+l].rotation.set(.31*(uno+dos)-.28*hit+.52*swim,.09*s+s*(.98*hit-.27*abre),-.24*s*hit);
      r['Membrana'+l].rotation.z=s*(.06*Math.sin(7*tiempo)+.49*sale);
      r['Valva'+l].rotation.z=s*.37*abre;
      r['Valva'+l].scale.setScalar(muda?1-.997*pulso(t,.18,.24,1.63,2.58):1);
    }
    c.userData.luz=abre+.34*(uno+dos);
    postura(r,a,f,estado);
    pisar(muda?(t*3)%1:f,camina?.765:corre?1.421:0,corre?.38:.62,corre?.18:camina?.094:0,suelo,
      0,0,(p,i,s)=>{p.y-=1.57*cava;p.z+=s*.15*cava*Math.sin(24*t);});
  };
}
