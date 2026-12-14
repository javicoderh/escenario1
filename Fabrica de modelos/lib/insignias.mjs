import {lados,v} from './figura.mjs';

export function craneo(t,p,escala,conMandibula=false){
  const {masa,ovalo,curva,barra,gema,eje}=t,marfil=0xe2ccac,negro=0x25182a;
  p.scale.setScalar(escala);
  masa(p,marfil,[[-.083,.067,.067,0,-.039],[-.05,.087,.084,0,-.02],[-.03,.118,.104,0,-.012],[.032,.127,.118],[.109,.129,.115,0,.015],[.16,.105,.088,0,.026],[.184,.058,.064,0,.027],[.194,.012,.02,0,.028]]);
  const mandibula=conMandibula?eje(p,'Mandíbula',0,0,0):p;
  for(const [,s] of lados){
    ovalo(p,negro,s*.052,.025,-.107,.044,.039,.022);
    ovalo(p,0x65ffcc,s*.05,.02,-.129,.009,.012,.006,true);
    curva(p,marfil,[[s*.009,.036,-.126],[s*.058,.06,-.125],[s*.104,.082,-.072]],[.016,.019,.009]);
    curva(p,marfil,[[s*.058,-.017,-.112],[s*.104,-.018,-.071],[s*.126,.008,-.028]],[.009,.019,.009]);
    barra(mandibula,marfil,[s*.092,-.022,-.015],[s*.063,-.127,-.08],.016,.019);
    for(let j=0;j<4;j++){
      const x=s*(j+.5)*.016,z=-.108+.002*j*j;
      barra(p,marfil,[x,-.068,z],[x,-.093,z],.01,.006,6);
      barra(mandibula,marfil,[x,-.12,z],[x,-.1,z],.008,.006,6);
    }
  }
  curva(mandibula,marfil,[[-.067,-.12,-.08],[0,-.132,-.105],[.067,-.12,-.08]],[.017,.019,.017]);
  gema(p,negro,0,-.023,-.116,.019,.033,.012);
  gema(p,0x6fffc6,0,.107,-.104,.017,.034,.014,true);
  curva(p,0x705252,[[.028,.169,-.061],[.044,.136,-.091],[.032,.126,-.098],[.052,.09,-.103]],[.003,.002,.002,.001]);
}

export function equipo(t,c){
  const {rig,eje,ovalo,masa,curva,barra,gema,hoja}=t,{metal,iris,tela,cuero,seda}=c;
  if(c.oscura){
    const hombro=eje(rig.UpperArmR,'Hombrera de marfil',.024,.036,-.014);
    craneo(t,hombro,.86);
    for(const [,s] of lados)for(let j=0;j<2;j++)
      curva(hombro,metal,[[s*.061,.101,.043+j*.046],[s*(.133+.042*j),.19,.058+j*.051],[s*.081,.33-.053*j,.052+j*.05]],[.035,.024,.001]);
    const cetro=eje(rig.HandL,'Varita de ánimas',0,-.056,0);
    const foco=eje(cetro,'Foco de la varita',0,.425,0);
    barra(cetro,cuero,[0,-.205,0],[0,.361,0],.029,.019);
    for(const [,s] of lados){
      curva(cetro,metal,[[0,.22,0],[s*.088,.35,.004],[s*.067,.467,.015],[s*.019,.522,.012]],[.023,.017,.014,.001]);
      curva(cetro,seda,[[s*.012,-.17,.02],[-s*.024,.06,-.01],[s*.017,.24,.003]],[.008,.008,.006]);
    }
    gema(foco,iris,0,0,0,.038,.082,.038,true);
    const defensa=eje(rig.HandR,'Escudo de hueso',.037,-.064,0);
    ovalo(defensa,cuero,0,0,-.052,.169,.232,.041);
    for(const [,s] of lados){
      curva(defensa,metal,[[0,.248,-.05],[s*.163,.101,-.054],[s*.152,-.1,-.054],[0,-.272,-.06]],[.012,.022,.02,.004]);
      for(let i=0;i<4;i++)curva(defensa,metal,[[0,.129-i*.061,-.113],[s*.107,.086-i*.05,-.089],[s*(.145-.008*i),.129-i*.055,-.065]],[.012,.014,.003]);
    }
    gema(defensa,iris,0,0,-.13,.038,.071,.021,true);
    return {foco,cetro,defensa};
  }
  const quiver=eje(rig.Hips,'Quiver',.208,.008,.083);
  quiver.rotation.z=-.18;
  masa(quiver,cuero,[[-.277,.047,.055],[.019,.065,.069],[.044,.07,.076]]);
  masa(quiver,metal,[[.031,.073,.077],[.045,.073,.077]]);
  for(let i=-2;i<=2;i++){
    const x=i*.023,y=.131+.015*Math.cos(i);
    barra(quiver,metal,[x,.018,0],[x*1.29,y,0],.004);
    gema(quiver,0xffead2,x*1.29,y,0,.01,.042,.021);
  }
  const bow=eje(rig.Chest,'Bow'),nock=eje(bow,'BowNock',-.122),cuerdas=[];
  for(const [,s] of lados){
    const rama=[[0,0,0],[.02,.206*s,0],[.079,.379*s,0],[.012,.61*s,0],[-.124,.786*s,0]];
    curva(bow,tela,rama,[.024,.039,.052,.033,.004],false,10);
    for(const z of [-.029,.029]){
      curva(bow,metal,rama.map(([x,y])=>[x+.01,y,z]),[.007,.01,.013,.009,.001]);
      curva(bow,metal,[[.035,s*.18,z],[.125,s*.31,z],[.111,s*.421,z],[.151,s*.48,z]],[.01,.02,.012,.001]);
    }
    gema(bow,iris,.035,s*.18,0,.032,.055,.052,true);
    const hilo=eje(bow,'Hilo solar '+s,-.124,s*.786,0);
    barra(hilo,0xffe3a4,[0,0,0],[0,1,0],.0022,.0022,5);
    cuerdas.push(hilo);
  }
  // Broche solar y dos tiras que continúan por el reverso del torso.
  for(const z of [-1,1]){
    curva(rig.Chest,cuero,[[.14,.047,z*.052],[.068,-.023,z*.139],[-.068,-.118,z*.116],[-.126,-.166,z*.053]],[.022,.019,.021,.021]);
    gema(rig.Chest,metal,.072,-.018,z*.156,.03,.032,.014);
    gema(rig.Chest,iris,.072,-.018,z*.17,.014,.017,.006,true);
  }
  const hacia=v(),arriba=v(0,1,0);
  return {foco:nock,actualizar(){
    for(const hilo of cuerdas){
      hacia.subVectors(nock.position,hilo.position);
      hilo.scale.y=hacia.length();
      hilo.quaternion.setFromUnitVectors(arriba,hacia.normalize());
    }
  }};
}
