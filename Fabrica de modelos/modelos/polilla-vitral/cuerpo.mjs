import {patas,lados,pulso,postura} from '../../lib/patas-bosque.mjs';

export function prepararPose(r){
  const mover=patas(r,3),c=r.Centro,base=c.position.clone();
  return (a,f,{estado={},tiempo=0,suelo}={})=>{
    const dispara=a==='aguja',rosa=a==='roseton',vuela=a==='vuelo';
    const t=f*(rosa?3.95:1.1);
    const une=dispara?pulso(t,.02,.45,.52,.82):0;
    const pulsoLuz=i=>pulso(t,i-.31,i,i+.01,i+.21);
    const luz=rosa?pulsoLuz(1.1)+pulsoLuz(1.75):une;
    const pliega=rosa?pulso(t,1.75,2.36,3.46,3.91):0;
    const vuelo=a==='reposo'||a==='derrota'?0:1-pliega;
    const fase=vuela?f:(tiempo/.72)%1;
    const batir=x=>{
      const u=(x+1)%1;
      return .39*(pulso(u,0,.16,.17,.32)+pulso(u,.32,.5,.51,.67))+.16*pulso(u,.6,.74,.86,1);
    };
    c.position.copy(base);
    c.position.y+=.018*Math.sin(2.62*tiempo)+vuelo*(.18*batir(fase-.07)-.032)-.145*pliega;
    c.rotation.set(-.12*vuelo+.11*une,0,.102*(estado.herida??0)+.07*vuelo*Math.sin(tiempo*3));
    c.userData.luz=luz;
    r.Cabeza.rotation.x=.09*une-.048*Math.cos(tiempo*2.62);
    for(const [l,s] of lados){
      const a1=vuelo*batir(fase),a2=vuelo*batir(fase-.062);
      r['Ala'+l].rotation.set(-.38*vuelo,-s*1.29*pliega,-s*(1.42*a1+.87*pliega-.13*luz),'YXZ');
      r['Abanico'+l].rotation.set(-.2*vuelo,-s*.98*pliega,s*(.22*vuelo-.65*a2+.18*pliega),'YXZ');
      r['Antena'+l].rotation.z=s*(.484*une+.055*Math.sin(tiempo*6));
      r['Mirada'+l].rotation.y=.06*Math.sin(tiempo*3);
    }
    postura(r,a,f,estado);
    mover(f,0,.64,0,suelo,vuelo);
  };
}
