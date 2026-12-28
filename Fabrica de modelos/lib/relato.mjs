export function interlocutor(r,tilt,hand){
  const c=r.Centro,y=c.position.y;
  return (action,f,{tiempo=0,estado={}}={})=>{
    const pulse=action==='escucha'?(estado.pausa??Math.sin(Math.PI*f)**2):0;
    const salute=action==='saludo'?Math.sin(Math.PI*f)**2:0;
    const air=Math.sin(tiempo*Math.PI*.5);
    c.position.y=y+.006*air;
    c.rotation.set(-.035*pulse,0,tilt*.18);
    r.Cabeza.rotation.set(.028*air+.17*pulse+.19*salute,tilt+.059*Math.sin(tiempo*1.57),-.049*pulse);
    r.BrazoD.rotation.x=.016*air+hand*pulse+.86*salute;
    r.BrazoD.rotation.z=salute*(.33+.15*Math.sin(4*Math.PI*f));
    r.BrazoI.rotation.x=-.036*air+.39*pulse;
    r.BrazoI.rotation.z=-.17*pulse;
  };
}
