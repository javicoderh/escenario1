import {lados,patas,postura,pulso,subir,vuelta} from '../../lib/patas-bosque.mjs';
export function prepararPose(r){
  const c=r.Centro,base=c.position.clone(),seed=r.Semilla.position.clone(),pisar=patas(r,2);
  return (a,f,{tiempo=0,suelo,estado={}}={})=>{
    const camina=a==='marcha',corre=a==='carrera',paso=camina||corre?Math.sin(vuelta*f):0;
    const salta=a==='afluente',t=salta?2.6*f:a==='brazos'?3*f:f;
    const pliega=salta?pulso(t,0,.3,.39,.63):0;
    const vuelo=salta?pulso(t,.4,.65,.85,1.14):0;
    const cae=salta?pulso(t,.991,1.15,1.27,1.92):0;
    const punta=a==='asta'?pulso(f,.04,.4,.47,.94):0;
    const surge=a==='brazos'?pulso(t,0,1.04,1.19,1.45):0;
    const gota=a==='gota'?pulso(t,0,.48,.54,.94):0;
    c.position.copy(base);
    c.position.y+=.029*Math.sin(2.62*tiempo)+.113*paso-.28*pliega-.297*cae+.235*surge-.247*punta;
    c.rotation.set(.123*paso+.168*vuelo-.23*punta-.219*cae+.241*surge,0,.081*cae-.089*paso);
    r.Espina.rotation.set(-.13*pliega-.162*punta,.092*paso,0);
    r.Cuello.rotation.set(-.615*punta+.16*pliega+.235*cae+.23*gota,.083*paso,0);
    r.Cabeza.rotation.set(-.323*punta-.119*vuelo+.16*cae,estado.mirada??0,-.081*gota);
    r.Cola.rotation.set(.362*vuelo+.266*paso,.194*Math.sin(3*tiempo),0);
    r.Cinta.rotation.x=.38*paso-.66*vuelo;
    r.Cinta.scale.setScalar(estado.reflejo?0:a==='derrota'?1-subir(f,.16,.43):1);
    r.Semilla.position.copy(seed);r.Semilla.position.y+=.86*gota;
    r.Semilla.scale.setScalar(a==='gota'&&f<.53?subir(f,0,.3):0);
    for(const [l,s] of lados){
      r['Oreja'+l].rotation.set(-.198*vuelo,.185*Math.sin(tiempo*3+s),-.21*s*punta);
      for(let i=0;i<3;i++){
        const lamp=r['Farol'+l+i];
        lamp.rotation.set(.354*paso+.63*punta-.43*vuelo+.37*cae*Math.sin(16*t-i*.24),
          0,.134*Math.sin(3.7*tiempo+s+i)+.18*surge*s);
        lamp.scale.setScalar(1+(a==='brazos'?.32*pulso(t,i*.32,i*.32+.28,1.4,1.75):0));
      }
    }
    c.userData.luz=surge+gota+vuelo;
    postura(r,a,f,estado);
    pisar(f,camina?1.368:corre?2.728:0,corre?.33:.64,corre?.31:camina?.131:0,suelo,vuelo,vuelo,
      (p,i,s)=>{
        if(i===1){p.x+=s*.22*punta;p.y+=.41*surge+.17*vuelo+(s>0?.155:0)*cae*(1-subir(t,1.068,1.15));}
        else p.y+=.41*vuelo;
      });
  };
}
