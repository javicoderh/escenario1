import {lados} from './figura.mjs';

export function rostro(t,c){
  const {eje,rig,ovalo,masa,gema,curva,hoja}=t,{piel,pelo,mecha,luz,metal,oscura,iris}=c;
  const cabeza=rig.Head,craneo=eje(cabeza,'Peinado',0,0,0),boca=oscura?0x672c59:0x9a3949;
  const tinta=0x281729,sombra=oscura?0x986489:0xbf7665;
  masa(cabeza,piel,[[-.101,.018,.028,0,-.065],[-.091,.043,.052,0,-.047],[-.064,.071,.074,0,-.03],
    [-.023,.094,.097,0,-.014],[.012,.098,.103,0,-.002],[.053,.101,.109],[.11,.084,.092],[.142,.046,.049]],16);
  // Planos pequeños del puente nasal, filtrum y labios.
  masa(cabeza,piel,[[-.041,.009,.008,0,-.11],[-.034,.015,.015,0,-.113],[-.019,.01,.013,0,-.109],[.025,.007,.009,0,-.099]],7);
  curva(cabeza,boca,[[-.029,-.056,-.101],[-.009,-.054,-.108],[0,-.056,-.109],[.011,-.054,-.108],[.029,oscura?-.058:-.053,-.101]],[.0009,.0035,.0024,.0033,.0008]);
  curva(cabeza,sombra,[[-.017,-.059,-.104],[0,-.062,-.109],[.017,-.059,-.104]],[.001,.004,.001]);
  const alza=oscura?.011:0;
  const mirada=eje(cabeza,'Mirada',0,.002+alza,0);
  for(const [,s] of lados){
    const punto=(x,y,z)=>[x*s,y,z];
    const contorno=[[.09,-.033],[.132,-.007],[.205,oscura?.082:.058],[.12,.035],[.087,.021]];
    hoja(cabeza,piel,contorno.map(([x,y])=>[s*x,y]),0,.023,false,x=>(Math.abs(x)-.09)*.24);
    hoja(cabeza,sombra,[[.104,-.016],[.179,oscura?.062:.044],[.105,.021]].map(([x,y])=>[s*x,y]),-.013,.004,false,x=>(Math.abs(x)-.09)*.24);
    curva(cabeza,metal,[punto(.111,.004,-.011),punto(.121,-.016,-.013),punto(.109,-.04,-.011),punto(.102,-.007,.008)],[.003,.004,.003,.002]);
    gema(cabeza,iris,.11*s,-.046,-.014,.007,.015,.006,true);
    const orbita=eje(mirada,'Ojo '+s,s*.044,.002,-.097);
    orbita.rotation.y=-s*.45;orbita.rotation.z=s*(oscura?.24:.14);
    ovalo(orbita,tinta,0,0,0,.032,.014,.008);
    ovalo(orbita,oscura?0xbddfcc:0xfff0d0,0,-.002,-.002,.028,.012,.008);
    ovalo(orbita,iris,0,-.001,-.008,.0115,.012,.004,true);
    ovalo(orbita,0x10222a,0,-.001,-.012,.004,.009,.002);
    ovalo(orbita,0xffffed,-.004,.004,-.014,.003,.003,.001,true);
    curva(orbita,tinta,[[-s*.028,.003,-.006],[0,.011,-.007],[s*.026,.006,-.006],[s*.038,.013,0]],[.001,.0035,.004,.0005]);
    curva(cabeza,oscura?tinta:0x82492c,[punto(.014,.022+alza,-.111),punto(.046,oscura?.051:.034,-.098),punto(.082,.031+alza,-.066)],[.003,.006,.001]);
    if(oscura)curva(cabeza,0x4c264b,[punto(.058,-.001,-.094),punto(.065,-.02,-.084),punto(.061,-.044,-.074)],[.004,.003,.0003]);
    else for(let j=0;j<4;j++)ovalo(cabeza,0xb96449,s*(.034+.009*j),-.024-.004*(j%2),-.106+.005*j,.0019,.0017,.0019);
    // Raya nacida en la coronilla. Las mechas dejan libre la mirada.
    for(let i=0;i<4;i++){
      const f=i*.018;
      curva(craneo,i%2?pelo:mecha,[punto(.006,.108,.034),punto(.026+f,.133,-.022),punto(.071+f*.46,.095,-.062+f*.7),
        punto(.091+f*.4,.015,-.065+f),punto(.088+f*.48,-.091,-.044+f),punto(.063+f,-.174+.012*i,-.062+f)],
        [.033,.036,.029,.017,.014,.001],false,9);
    }
    for(let i=0;i<5;i++)curva(craneo,i%2?pelo:mecha,[punto(.026,.126,-.04+i*.017),punto(.081,.116,-.028+i*.02),punto(.107,.049,.015+i*.012),punto(.072,-.045,.067+i*.009)],[.026,.029,.024,.002]);
    curva(cabeza,metal,[punto(.081,.063,-.077),punto(.032,.067,-.111),[0,.046,-.118]],[.002,.004,.002]);
    if(oscura)curva(cabeza,metal,[punto(.075,.085,-.087),punto(.034,.084,-.115),[0,.12,-.108]],[.002,.005,.001]);
  }
  gema(cabeza,metal,0,.061,-.117,.017,.032,.007);
  gema(cabeza,iris,0,.061,-.125,.01,.02,.005,true);
  ovalo(craneo,pelo,0,.077,.018,.108,.088,.113);
  ovalo(craneo,mecha,0,.106,.109,.073,.072,.069);
  for(let i=-2;i<=2;i++)curva(craneo,i%2?pelo:luz,[[0,.105,-.077],[i*.026,.151,0],[i*.024,.143,.088],[0,.089,.158]],[.011,.019,.021,.012]);
  const base=eje(cabeza,'BraidBase',0,.086,.141);
  let padre=base;
  for(let i=0;i<3;i++){
    if(i)padre=eje(padre,i===1?'BraidMiddle':'BraidEnd',0,-.196,i===1?.076:.021);
    const z=i===0?.076:i===1?.021:0;
    for(let j=0;j<4;j++){
      const s=j%2?1:-1,f=j/4,r=.033-i*.004;
      curva(padre,j%2?mecha:pelo,[[s*r,-.196*f,z*f],[0,-.196*f-.037,z*(f+.14)+.014*s],[-s*r,-.196*f-.074,z*(f+.25)]],[r*.82,r*1.12,r*.69],false,10);
    }
    if(oscura||i===2){
      masa(padre,metal,[[-.208,.038,.032,0,z],[-.199,.046,.045,0,z],[-.187,.039,.036,0,z]]);
      gema(padre,iris,0,-.2,z+.045,.012,.019,.009,true);
    }
  }
  curva(padre,mecha,[[0,-.2,0],[.009,-.25,.014],[-.036,-.34,.04]],[.03,.036,.001]);
}
