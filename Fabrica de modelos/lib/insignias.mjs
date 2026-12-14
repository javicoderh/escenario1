import {lados,v} from './figura.mjs';
import {reliquias} from '../modelos/nigromante/reliquias.mjs';
import {arcoFenix,reposoCuerda} from '../modelos/blood-elf-hunter/fenix.mjs';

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
  if(c.oscura)return reliquias(t);
  const {rig,eje,masa,curva,barra,gema}=t,{metal,iris,cuero}=c;
  const quiver=eje(rig.Hips,'Quiver',.208,.008,.083);
  quiver.rotation.z=-.18;
  masa(quiver,cuero,[[-.277,.047,.055],[.019,.065,.069],[.044,.07,.076]]);
  masa(quiver,metal,[[.031,.073,.077],[.045,.073,.077]]);
  const bow=eje(rig.Chest,'Bow'),nock=eje(bow,'BowNock',-reposoCuerda),cuerdas=[];
  arcoFenix(t,bow,quiver);
  for(const [,s] of lados){
    const hilo=eje(bow,'Hilo solar '+s,-reposoCuerda,s*.786,0);
    barra(hilo,0xffe3a4,[0,0,0],[0,1,0],.0028,.0028,6);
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
