import {lados,subir} from '../../lib/patas-bosque.mjs';

export function prepararPose(r){
  const c=r.Centro,base=c.position.clone();
  return (action,f,{tiempo=0,estado={}}={})=>{
    const flight=action==='liberacion',t=flight?f*3:0;
    const lift=subir(t,.18,.52),push=subir(t,.16,.64);
    const breath=Math.sin(tiempo*2.61);
    c.position.copy(base);
    c.position.y+=.022*breath-.27*subir(t,0,.17)*(1-push)+lift*(.39+1.86*t*t);
    c.position.z-=push*(.72*t+1.9*t*t);
    c.rotation.x=lift*.29;
    r.Cabeza.rotation.x=.04*breath+.25*push;
    const beat=estado.voz??0;
    c.userData.luz=flight?.95:.61+.34*Math.sin(tiempo*6.28);
    for(let i=0;i<8;i++)r['Celda'+i].visible=flight||i>=beat;
    for(const [l,s] of lados){
      for(let j=0;j<2;j++){
        const a=r['Ala'+l+j];
        const swing=Math.sin((t-.062*j)*12.7)*subir(t,.04,.18);
        a.rotation.set((j?-.13:.09)*lift,-s*lift*.17,s*(.07*breath+.49*swing));
      }
      for(let j=0;j<3;j++)r['Pata'+l+j].rotation.x=push*(.61+.14*j);
    }
  };
}
