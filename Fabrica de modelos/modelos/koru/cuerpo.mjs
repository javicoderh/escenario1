import {patas,postura,pulso,subir,vuelta} from '../../lib/patas-bosque.mjs';
export function prepararPose(r){
  const c=r.Centro,base=c.position.clone(),pisar=patas(r,2);
  return (a,f,{tiempo=0,suelo,estado={}}={})=>{
    const camina=a==='marcha',corre=a==='carrera',t=a==='dique'?4.35*f:f;
    const sprint=a==='dique'?pulso(t,1.18,1.35,2.85,3.45):0;
    const raspa=a==='dique'?(pulso(t,0,.23,.28,.51)+pulso(t,.53,.75,.86,1.04)):0;
    const fase=sprint?(Math.max(0,t-1.35)/.33)%1:f;
    const paso=camina||corre||sprint?Math.sin(vuelta*fase):0;
    const cuerno=a==='cornada'?pulso(t,0,.24,.39,.65):0;
    const pala=a==='cornada'?pulso(t,.23,.43,.54,.97):0;
    const golpe=a==='choque'?pulso(t,0,.081,.78,1):0;
    const agua=a==='chorro'?pulso(t,0,.31,.49,.95):0;
    const duerme=a==='derrota'?subir(f,0,.92):0;
    const giro=.74*(cuerno-pala);
    c.position.copy(base);c.position.y+=.031*Math.sin(tiempo*2.62)+.078*paso-.226*cuerno-.372*golpe-.59*duerme;
    c.rotation.set(.06*paso-.125*sprint-.14*golpe,.176*giro,.061*paso+.38*golpe);
    r.Espina.rotation.set(-.082*raspa,.163*giro,0);
    r.Cuello.rotation.set(-.497*cuerno+.245*pala-.29*sprint+.21*agua+.148*golpe,giro,.26*agua);
    r.Cabeza.rotation.set(-.34*cuerno+.19*pala+.055*paso,.31*giro+(estado.mirada??0),-.27*golpe+.194*agua);
    r.Quijada.rotation.x=-.13*(agua+pala);
    r.Cola.rotation.y=.35*Math.sin(3*tiempo)+.46*sprint;
    r.Yugo.rotation.set(-.07*raspa+.29*golpe,0,.07*paso);
    r.Yugo.scale.setScalar(1-subir(duerme,.63,1));
    for(let i=0;i<3;i++){
      const bell=r['Campana'+i];
      const rota=i<(estado.perdidas??(a==='choque'?1:0));
      const cae=rota&&a==='choque'&&i===(estado.perdidas??1)-1;
      bell.rotation.x=.125*Math.sin(tiempo*3+i)+.43*paso+.53*golpe*Math.sin(t*22-i);
      bell.rotation.z=.35*giro;
      bell.position.y=-1.146-(cae?subir(t,0,.23)*.74:0);
      bell.scale.setScalar(rota?(cae?1-subir(t,.17,.27):0):1);
    }
    c.userData.luz=raspa+sprint+.42*agua;
    postura(r,a,f,estado);
    pisar(fase,camina?1.1:corre?2.4:sprint*3.3,sprint?.29:corre?.44:.66,
      corre||sprint?.27:camina?.154:0,suelo,0,0,(p,i,s)=>{
        if(i===1&&s===1){p.y+=.292*raspa;p.z+=.412*raspa;}
        p.z+=(i===1?-.29:.21)*duerme;
      });
  };
}
