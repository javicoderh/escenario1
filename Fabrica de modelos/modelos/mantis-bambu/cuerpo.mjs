import {patas,lados,pulso,postura,vuelta} from '../../lib/patas-bosque.mjs';

export function prepararPose(r){
  const mover=patas(r,2),c=r.Centro,base=c.position.clone();
  return (a,f,{estado={},suelo,tiempo=0}={})=>{
    const corta=a==='tijera',salta=a==='tallo',marcha=a==='marcha',corre=a==='carrera';
    const t=corta?f*1.16:f*1.9,ritmo=corre||marcha?1:0;
    const respira=Math.sin(tiempo*2.62),paso=ritmo*Math.sin(f*vuelta);
    const vigila=corta?pulso(t,0,.16,.75,1.13):salta?pulso(t,0,.34,.85,1.42):0;
    const pliega=salta?pulso(t,0,.36,.39,.55):0;
    const vuelo=salta?pulso(t,.39,.55,.69,.85):0;
    const cae=salta?pulso(t,.73,.9,.95,1.48):0;
    const uno=corta?pulso(t,.23,.415,.47,.72):0;
    const dos=corta?pulso(t,.55,.735,.79,1.14):0;
    c.position.copy(base);
    c.position.y+=.011*respira+.035*paso-.26*pliega-.177*cae;
    c.position.z-=.23*(uno+dos);
    c.rotation.set(-.21*ritmo-.41*vuelo-.18*cae,.29*(uno-dos),.045*paso+.12*(estado.herida??0));
    r.Torax.rotation.set(-.06*respira-.28*vigila-.24*vuelo,.19*cae,.09*pliega+.20*cae);
    r.Cabeza.rotation.set(.2*vigila+.28*vuelo,(estado.mirada??.15*respira)*(1-vigila),-.11*respira);
    r.Cola.rotation.x=.12*paso-.27*vuelo+.07*respira;
    for(const [l,s] of lados){
      const cruce=(s===1?uno:dos)+cae;
      const abrir=vigila*(1-cruce);
      r['Brazo'+l].rotation.set(.22*abrir-.16*cruce+(.58-.08*s)*cae,
        s*(-.32*abrir+1.1*cruce),s*(.12*ritmo-.52*abrir),'YXZ');
      r['Codo'+l].rotation.x=-.98*cruce-.3*vuelo;
      r['Hoz'+l].rotation.set(1.15*cruce+.32*abrir,0,s*(.45*abrir+.16*cruce));
      r['Antena'+l].rotation.x=-.084*respira+.43*vuelo-.24*cae;
      r['Mirada'+l].rotation.y=.075*respira;
    }
    postura(r,a,f,estado);
    mover(f,corre?1.32:marcha?.736:0,corre?.4:.62,.179*ritmo,suelo,vuelo,vuelo);
  };
}
