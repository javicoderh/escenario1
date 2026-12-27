import {lados,patas,postura,pulso,vuelta} from '../../lib/patas-bosque.mjs';

export function prepararPose(r){
  const c=r.Centro,base=c.position.clone(),pisar=patas(r,2);
  return (a,f,{tiempo=0,suelo,estado={}}={})=>{
    const camina=a==='marcha',corre=a==='carrera';
    const paso=camina||corre?Math.sin(vuelta*f):0,respira=Math.sin(2.62*tiempo);
    const frena=a==='frenada'?pulso(f,0,.51,.57,1):0;
    const embiste=a==='testuz'?pulso(f,0,.33,.51,.94):0;
    const giro=embiste*Math.cos(Math.PI*pulso(f,.27,.58,.82,1));
    const agua=a==='cauce'?pulso(f,0,.32,.45,.76):0;
    const empuje=a==='cauce'?pulso(f,.36,.46,.49,.7):0;
    c.position.copy(base);c.position.y+=.018*respira+.085*paso-.116*agua-.115*empuje-.083*embiste;
    c.rotation.set(.061*paso-.24*embiste-.11*frena,.075*paso,.04*paso);
    r.Espina.rotation.set(.046*respira-.158*empuje,.165*giro,0);
    r.Cuello.rotation.set(-.61*embiste+.29*agua-.45*empuje+.09*paso,.66*giro,.083*paso);
    r.Cabeza.rotation.set(-.365*embiste-.045*respira,.32*giro+(estado.mirada??0),.23*giro);
    r.Quijada.rotation.x=-.29*agua;
    r.Racimo.rotation.set(.26*paso+.81*frena+.38*Math.sin(f*vuelta)*embiste,.21*respira,-.48*giro);
    r.Cola.rotation.set(.19*paso,.32*respira,.13*paso);
    for(const [l,s] of lados){
      r['Oreja'+l].rotation.set(-.09*respira,.34*Math.sin(tiempo*3.1+s),s*(.32*agua-.21*embiste));
      for(let i=1;i<=2;i++)for(const sign of ['A','B'])
        r['Dedo'+l+i+sign].rotation.z=(sign==='A'?1:-1)*(.23*frena+.12*empuje);
    }
    c.userData.luz=agua+empuje;
    postura(r,a,f,estado);
    pisar(f,camina?1.332:corre?2.28:0,corre?.35:.61,corre?.31:camina?.14:0,suelo,0,0,
      (p,i,s)=>{if(i===1){p.z-=.19*embiste+.14*frena;p.y+=.21*agua*(1-empuje)*(s===1?1:.76);}});
  };
}
