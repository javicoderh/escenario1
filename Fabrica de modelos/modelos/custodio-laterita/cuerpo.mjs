import {patas,postura,pulso,subir,vuelta} from '../../lib/patas-bosque.mjs';
export function prepararPose(r){
  const c=r.Centro,base=c.position.clone(),pisar=patas(r,1);
  return (a,f,{tiempo=0,suelo,estado={}}={})=>{
    const camina=a==='marcha',corre=a==='carrera',t=a==='rueda'?f*3.95:f*1.7;
    const paso=camina||corre?Math.sin(vuelta*f):0;
    const carga=a==='martillo'?pulso(t,0,.49,.55,.763):0;
    const golpe=a==='martillo'?pulso(t,.57,.75,.89,1.63):0;
    const rueda=a==='rueda'?pulso(t,0,1.13,2.18,3.76):0;
    const giro=a==='rueda'?Math.min(estado.freno??1,Math.max(0,Math.min(1,(t-1.3)/.85))):0;
    const recoil=estado.freno!==undefined?Math.sin(23*t)*.058*rueda:0;
    c.position.copy(base);c.position.x+=.092*paso-.114*carga;
    c.position.y+=.047*paso*paso-.206*golpe+.012*Math.sin(tiempo*2.62)-.113*rueda;
    c.rotation.set(-.14*golpe,0,.082*paso-.125*carga);
    r.Torso.rotation.set(.18*carga-.54*golpe,rueda*(giro-.5)*Math.PI*1.5-1.57*rueda+.23*(golpe-carga),recoil);
    r.Cabeza.rotation.set(-.135*carga+.12*golpe,(estado.mirada??0)-.41*rueda,0);
    r.HombroD.rotation.set(2.72*carga+.69*golpe+.31*paso,.21*carga,.39*rueda);
    r.CodoD.rotation.x=.36*carga-.34*golpe+.21*paso;
    r.Martillo.rotation.x=-.19*golpe;
    r.HombroI.rotation.set(-.38*paso+.48*golpe,.13*rueda,-1.48*rueda);
    r.CodoI.rotation.z=.13*rueda;
    r.Rueda.rotation.x=rueda*giro*vuelta*2.7-.41*paso;
    r.Tensor.scale.y=1-.39*rueda+.11*paso;
    c.userData.luz=.76*carga+rueda;
    postura(r,a,f,estado);
    pisar(f,camina?.864:corre?1.728:0,corre?.44:.63,corre?.23:camina?.138:0,suelo);
    if(camina||corre)for(const [l,offset] of [['D',0],['I',.5]]){
      const u=(f+offset)%1;
      r['Tobillo'+l+'1'].rotation.x+=.19*Math.sin(Math.PI*subir(u,.54,1));
    }
  };
}
