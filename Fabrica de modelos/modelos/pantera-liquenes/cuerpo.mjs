import {lados,patas,postura,pulso,subir,vuelta} from '../../lib/patas-bosque.mjs';

export function prepararPose(r){
  const c=r.Centro,base=c.position.clone(),pisar=patas(r,2);
  return (a,f,{tiempo=0,suelo,estado={}}={})=>{
    const camina=a==='marcha',corre=a==='carrera',paso=camina||corre?Math.sin(vuelta*f):0;
    const salta=a==='musgo',t=salta?2.1*f:.88*f,ataca=a==='desgarro';
    const junta=salta?pulso(t,0,.31,.41,.57):0;
    const vuela=salta?pulso(t,.45,.59,.79,.95):0;
    const cae=salta?pulso(t,.8,.966,1.04,1.64):0;
    const garra=ataca?pulso(t,.025,.28,.41,.67):0;
    const corte=ataca?subir(t,.289,.467):0;
    const gira=garra*(1-2*corte),respira=Math.sin(2.62*tiempo);
    c.position.copy(base);
    c.position.y+=.014*respira+.054*paso-(camina?.105:0)-.183*junta-.152*cae;
    c.position.z-=.17*garra;
    c.rotation.set(.15*junta-.19*cae+.09*paso,.21*gira,.078*paso+.16*garra);
    r.Espina.rotation.set(-.16*junta+.15*vuela-.16*cae,.093*paso-.28*gira,.03*paso);
    r.Cabeza.rotation.set(.073*respira+.23*junta-.2*cae,estado.mirada??0,-.12*gira);
    r.Quijada.rotation.x=-.6*(garra+vuela)-.032*(1+respira);
    for(const [l,s] of lados){
      r['Oreja'+l].rotation.set(-.32*vuela,.16*Math.sin(3*tiempo+s),s*(.18*garra-.33*cae));
      r['Escapula'+l].position.z=-.502+.078*s*paso+(s<0?.12:-.1)*garra;
    }
    for(let i=0;i<7;i++){
      const h=r['Cola'+i],u=salta?pulso(t,.17+.037*(6-i),.45+.035*(6-i),.92,1.65):0;
      h.rotation.set(-.29*u+.056*Math.sin(3*tiempo-i*.7),.13*Math.sin(4*tiempo-i*.68)-garra*(i<2?.48:.09),.055*paso);
    }
    c.userData.luz=garra+vuela;
    postura(r,a,f,estado);
    pisar(f,camina?1.224:corre?2.304:0,corre?.31:.67,corre?.235:camina?.079:0,suelo,vuela,vuela,
      (p,i,s)=>{if(i===1&&s===1){p.x-=garra*corte*.76;p.y+=garra*.535;p.z-=garra*.51;}});
  };
}
