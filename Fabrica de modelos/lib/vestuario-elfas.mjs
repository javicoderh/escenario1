import {lados} from './figura.mjs';
import {crearMano} from './manos.mjs';
import {rostro} from './rostros-elfas.mjs';

export function vestir(t,oscura){
  const {eje,rig,grupo,ovalo,masa,barra,curva,hoja,gema}=t;
  const c=oscura?{piel:0xc790b9,medio:0x996490,luz:0x775074,pelo:0x23182f,mecha:0x422745,metal:0xe0c7b1,iris:0x53fac4,
    tela:0x552142,seda:0x802c64,cuero:0x2e2034,oscura}:
    {piel:0xf6bf92,medio:0xe5a27b,luz:0xffe798,pelo:0xbe7438,mecha:0xf4bf64,metal:0xffbe52,iris:0x3de2a3,
    tela:0x7f1932,seda:0xb72b48,cuero:0x41212a,oscura};
  const {piel,medio,metal,iris,tela,seda,cuero}=c;
  const hips=eje(grupo,'Hips',0,1),spine=eje(hips,'Spine',0,.192),chest=eje(spine,'Chest',0,.317);
  eje(chest,'Head',0,.213,-.018);
  masa(chest,piel,[[.028,.133,.082],[.084,.061,.052],[.18,.049,.05],[.214,.061,.055]]);
  masa(spine,oscura?cuero:piel,[[-.21,.169,.116],[-.111,.142,.103],[-.029,.115,.087],[.05,.109,.084],[.139,.135,.101],[.21,.147,.104]]);
  masa(chest,oscura?cuero:tela,[[-.167,.129,.095],[-.11,.145,.113,0,-.013],[-.05,.169,.133,0,-.018],[.012,.164,.114],[.049,.135,.087],[.071,.085,.073]]);
  masa(chest,cuero,[[.079,.07,.066],[.125,.059,.056]]);
  masa(chest,metal,[[.112,.062,.06],[.12,.062,.059]]);
  masa(chest,metal,[[-.164,.135,.101],[-.151,.138,.103]]);
  masa(hips,cuero,[[-.116,.153,.081],[-.064,.186,.124],[.028,.182,.127],[.096,.146,.102]]);
  masa(hips,tela,[[.013,.192,.134],[.068,.175,.12],[.101,.153,.107]]);
  masa(hips,metal,[[.065,.177,.123],[.074,.173,.121]]);
  for(const [,s] of lados){
    curva(chest,metal,[[0,.092,-.064],[s*.1,.034,-.074],[s*.13,-.026,-.101],[s*.077,-.11,-.113],[s*.036,-.158,-.104]],[.004,.006,.005,.004,.002]);
    curva(chest,metal,[[s*.108,.043,.069],[s*.053,-.032,.114],[s*.091,-.144,.08]],[.005,.004,.005]);
    if(oscura){
      for(let j=0;j<2;j++)curva(spine,metal,[[s*.046,.081-.017*j,-.086],[s*(.059+.03*j),.008,-.083+j*.022],[s*(.11+.03*j),-.103,-.075+j*.031]],[.004,.003,.006]);
      for(let i=0;i<5;i++)barra(spine,metal,[-s*.046,.125-i*.039,.104],[s*.046,.084-i*.039,.105],.002);
    }
    curva(hips,metal,[[0,.008,-.139],[s*.102,.029,-.113],[s*.177,.075,-.033]],[.007,.005,.007]);
    curva(hips,metal,[[0,.041,.138],[s*.091,.069,.11],[s*.167,.08,.038]],[.003,.004,.005]);
  }
  for(const [p,y,z,r] of [[chest,.04,-.102,.025],[hips,.03,-.14,.04]]){
    gema(p,metal,0,y,z,r,r*1.43,.021);gema(p,iris,0,y,z-.019,r*.59,r,.011,true);
  }
  function faldon(p,s,alto,z){
    const a=alto;
    const puntos=[[-.063,0],[.073,0],[.112,-.4*a],[.088,-.77*a],[.013,-a],[-.061,-.79*a],[-.093,-.46*a]];
    const vuelo=(x,y)=>z+.18*y*y+.017*Math.sin(x*41)+.04*y;
    hoja(p,tela,puntos,0,.018,false,vuelo);
    const coord=(x,y)=>[x,y,vuelo(x,y)-.011];
    for(let i=0;i<puntos.length;i++)barra(p,metal,coord(...puntos[i]),coord(...puntos[(i+1)%puntos.length]),.004);
    for(const lado of [-1,1])curva(p,metal,[coord(0,-a*.89),coord(.035*lado,-a*.74),coord(0,-a*.62),coord(lado*.02,-a*.54)],[.002,.006,.003,.001]);
    gema(p,seda,0,-a*.74,vuelo(0,-a*.74)-.017,.021,.047,.009);
    p.rotation.y=s*.55;
  }
  if(oscura)faldon(eje(hips,'Tabard',0,.034,-.156),0,.56,0);
  for(const [id,s] of lados){
    const arm=eje(chest,'UpperArm'+id,s*.173,.018),fore=eje(arm,'Forearm'+id,0,-.289),mano=eje(fore,'Hand'+id,0,-.279);
    ovalo(arm,piel,0,-.009,0,.067,.073,.069);
    masa(arm,piel,[[-.305,.035,.034],[-.252,.041,.045],[-.142,.053,.056],[-.053,.059,.062],[.004,.05,.05]]);
    masa(arm,cuero,[[-.142,.055,.06],[-.11,.057,.061]]);
    masa(arm,metal,[[-.117,.058,.063],[-.109,.059,.064]]);
    ovalo(fore,piel,0,0,0,.039,.04,.041);
    masa(fore,piel,[[-.282,.024,.028],[-.101,.047,.046],[0,.036,.043]]);
    masa(fore,cuero,[[-.286,.034,.039],[-.201,.037,.044],[-.082,.053,.054],[-.061,.055,.058]]);
    for(const [y,r] of [[-.274,.038],[-.077,.056]])masa(fore,metal,[[y,r,r+.004],[y+.011,r+.001,r+.005]]);
    curva(fore,metal,[[s*.045,-.072,-.035],[s*.039,-.153,-.02],[s*.017,-.255,-.04]],[.006,.004,.002]);
    gema(fore,iris,s*.046,-.129,-.015,.01,.025,.013,true);
    crearMano(t,rig,mano,s,id,{piel:oscura?piel:cuero,medio,luz:medio,dedo:piel,una:oscura?cuero:0xffdfbb});
    mano.scale.setScalar(.82);
    const muslo=eje(hips,'Thigh'+id,s*.095,-.004),rodilla=eje(muslo,'Shin'+id,0,-.404),pie=eje(rodilla,'Foot'+id,0,-.424);
    const skirt=eje(hips,'Skirt'+id,s*.176,.031,-.016);
    faldon(skirt,s,oscura?.72:.653,-.058);
    const cola=eje(hips,'Cola de seda '+id,s*.097,.047,.112);
    faldon(cola,-s,oscura?.82:.54,.026);
    masa(muslo,piel,[[-.415,.052,.062],[-.309,.065,.07],[-.184,.084,.091],[-.068,.095,.106],[.008,.088,.099]]);
    masa(muslo,cuero,[[-.125,.095,.105],[-.078,.099,.115],[.015,.099,.106]]);
    if(s<0)for(const y of [-.226,-.174]){
      masa(muslo,cuero,[[y,.085,.094],[y+.023,.091,.099]]);
      gema(muslo,metal,-.057,y+.011,-.078,.018,.018,.009);
    }
    const alto=oscura?.125:.041;
    masa(rodilla,cuero,[[-.453,.041,.043],[-.31,.046,.057],[-.175,.068,.078,0,.009],[-.072,.063,.071],[.022,.059,.066],[alto,.066,.076]]);
    masa(rodilla,metal,[[alto-.012,.069,.079],[alto,.069,.079]]);
    hoja(rodilla,tela,[[0,alto+.032],[-.055,alto-.022],[-.044,-.098],[0,-.217],[.044,-.098],[.055,alto-.022]],-.071,.013,false,x=>x*x*7);
    for(const a of [-1,1])curva(rodilla,metal,[[a*.056,alto-.018,-.055],[0,alto+.031,-.075],[-a*.051,-.043,-.064],[0,-.205,-.082],[a*.027,-.313,-.057]],[.004,.006,.005,.004,.002]);
    masa(pie,cuero,[[-.149,.062,.128,0,-.066],[-.111,.066,.134,0,-.067],[-.071,.058,.103,0,-.033],[.027,.043,.051]]);
    masa(pie,0x241728,[[-.163,.062,.128,0,-.066],[-.145,.067,.133,0,-.066]]);
    curva(pie,metal,[[-.056,-.125,-.135],[0,-.093,-.193],[.056,-.125,-.135]],[.003,.005,.003]);
  }
  rostro(t,c);
  return c;
}
