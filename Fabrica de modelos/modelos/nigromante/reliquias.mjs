import * as T from 'three';

const hueso=0xead7c6,sombra=0x967b83,filo=0xffeddc,negro=0x130d20;
const plata=0xb5a4b5,oro=0xdfac55,bronce=0x825336,amatista=0x9c25fa,lila=0xf29aff;
const lados=[-1,1];

function estrella(t,p,x,y,z,r,color){
  const puntas=Array.from({length:8},(_,i)=>{
    const u=i*Math.PI/4,dist=i%2?r*.24:r;
    return [x+Math.sin(u)*dist*.62,y+Math.cos(u)*dist];
  });
  t.hoja(p,color,puntas,z,.004,color===lila);
}

// Dos coronas desfasadas refractan el color en facetas largas y cortas.
function diamante(t,p,z){
  const anillo=(r,y,a)=>Array.from({length:8},(_,i)=>
    [Math.cos(i*Math.PI/4+a)*r,y,z+Math.sin(i*Math.PI/4+a)*r*.81]);
  const e=anillo(.042,0,0),c=anillo(.022,.039,.32);
  const colores=[0xaa30fb,0x6b12cb,0xe287ff,0x9824ef,0x781bd3,0xd877ff,0xb02afa,0x7125d7];
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    for(const [a,b,d,color] of [
      [e[i],e[j],[0,-.079,z],colores[i]],[e[i],c[i],e[j],colores[j]],
      [e[j],c[i],c[j],colores[(i+3)%8]],[c[i],[0,.076,z],c[j],colores[(i+4)%8]],
    ]){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d],3));
      g.computeVertexNormals();t.pieza(p,g,color,true);
    }
    t.barra(p,lila,e[i],e[j],.00085,.00085,4,true);
    if(i%2===0)t.barra(p,0xf8adff,e[i],[0,-.079,z],.0012,.0003,4,true);
  }
}

function cuerno(t,p,s,grande){
  if(grande){
    const arco=new T.CatmullRomCurve3([[.052,.084,-.025],[.095,.125,-.004],[.14,.13,.05],
      [.165,.096,.097],[.16,.048,.128],[.132,.014,.125]].map(([x,y,z])=>new T.Vector3(s*x,y,z)));
    const radio=u=>.047*(1-u**1.5)+.0004;
    for(let i=0;i<13;i++){
      const u=i/13,w=(i+1)/13;
      const a=arco.getPointAt(u),b=arco.getPointAt(w),c=arco.getPointAt(u+.019);
      const color=i<4?hueso:i<6?0xaf9082:i<10?0x574248:0x312533;
      t.barra(p,i<5?sombra:negro,a.toArray(),c.toArray(),radio(u)*.97,radio(u)*1.03,10);
      t.barra(p,color,c.toArray(),b.toArray(),radio(u)*1.04,radio(w)*.97,10);
    }
    return;
  }
  const pts=[[.044,.153,.016],[.081,.181,.022],[.099,.214,.018],[.087,.254,.005],[.06,.288,-.014],[.036,.305,-.02]];
  const radios=[.023,.024,.019,.013,.007,.0006];
  const a=pts.map(([x,y,z])=>[s*x,y,z]);
  t.curva(p,hueso,a,radios,false,11);
  for(let i=0;i<4;i++){
    const ini=new T.Vector3(...a[i]),fin=new T.Vector3(...a[i+1]);
    const inicio=ini.clone().lerp(fin,.06),final=ini.clone().lerp(fin,i===0?.57:.13);
    const r=T.MathUtils.lerp(radios[i],radios[i+1],.09);
    t.barra(p,i===0?bronce:sombra,inicio.toArray(),final.toArray(),r*1.08,r*1.035,10);
    if(!i)t.barra(p,oro,inicio.toArray(),ini.lerp(fin,.22).toArray(),r*1.13,r*1.1,10);
  }
}

// El origen de las tres versiones es la amatista. La cara mira a -Z.
export function osario(t,p,tipo){
  const libre=tipo==='cometa',escudo=tipo==='escudo';
  t.masa(p,hueso,[[.032,.002,.003,0,-.139],[.068,.011,.017,0,-.117],
    [.109,.022,.035,0,-.082],[.131,.048,.052,0,-.044],
    [.162,.064,.066,0,-.011],[.19,.057,.061,0,.002],
    [.21,.034,.044,0,.004],[.217,.012,.017,0,.006]],12);
  for(const s of lados){
    cuerno(t,p,s,false);
    const pt=(x,y,z)=>[s*x,y,z];
    t.curva(p,negro,[pt(.014,.145,-.088),pt(.033,.157,-.081),pt(.054,.172,-.059)],[.006,.018,.003]);
    t.curva(p,amatista,[pt(.021,.149,-.099),pt(.032,.156,-.096),pt(.043,.166,-.084)],[.002,.009,.0005],true);
    t.ovalo(p,0xffbaff,s*.032,.157,-.104,.003,.006,.003,true);
    t.curva(p,filo,[pt(.009,.149,-.091),pt(.036,.176,-.077),pt(.058,.185,-.043)],[.003,.009,.001]);
    t.curva(p,sombra,[pt(.017,.126,-.093),pt(.046,.133,-.074),pt(.062,.148,-.041)],[.002,.007,.002]);
    t.curva(p,negro,[pt(.006,.093,-.121),pt(.01,.104,-.12),pt(.012,.115,-.11)],[.0006,.0028,.0005]);
    for(let k=0;k<3;k++){
      const y=.115-.048*k, r=.082-.011*k;
      const costilla=[pt(.03,y,.026),pt(r*.82,y-.018,.018),pt(r,y-.048,-.029),
        pt(r*.78,y-.08,-.063),pt(.042-.009*k,y-.103,-.072)];
      t.curva(p,libre?0xf3a0ff:hueso,costilla,[.009,.013,.012,.008,.0008],libre,9);
      t.curva(p,libre?0x941add:sombra,costilla.map(([x,h,z])=>[x,h-.005,z+.004]),[.006,.012,.013,.008,.001],libre);
    }
    if(!escudo){
      t.curva(p,0x402550,[pt(.041,.146,.012),pt(.079,.082,.026),pt(.081,.015,.018),pt(.028,-.091,.009)],[.023,.027,.023,.009]);
      estrella(t,p,s*.092,.064,-.002,.033,oro);
    }
  }
  diamante(t,p,escudo?-.069:-.037);
  if(!escudo)estrella(t,p,0,.104,.067,.061,oro);
}

function demonio(t){
  // Frente local -Z girado hacia +X. La nuca apoya en el casquete del deltoides.
  const p=t.eje(t.rig.Chest,'Hombrera de marfil',.247,.05,0);
  p.rotation.y=-Math.PI/2;
  p.scale.setScalar(.81);
  // Dos faldones abovedados con tres puntas y un canto de latón en relieve.
  for(const k of [1,0]){
    const r=.154-.021*k,y=.044-.07*k;
    const perfil=(a,f)=>{
      const onda=Math.abs(Math.sin(a*2));
      return [Math.sin(a)*r*(.72+.28*f),y-.118*f+.033*onda*f,
        .04-Math.cos(a)*(.074+.052*f-.012*k)];
    };
    const pos=[],ind=[],borde=[];
    for(let i=0;i<=32;i++){
      const a=(i/32-.5)*Math.PI*1.14;
      borde.push(perfil(a,1));
      for(let j=0;j<=4;j++){
        pos.push(...perfil(a,j/4));
        const l=i*5+j;
        if(i&&j)ind.push(l-6,l-5,l,l-6,l,l-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(ind);g.computeVertexNormals();
    t.pieza(p,g,k?0x462043:0x642f5c);
    t.hilo(p,oro,.0059,borde);
    for(const s of lados)t.ovalo(p,oro,s*.113,y-.058,-.044,.007,.007,.006);
  }
  t.masa(p,hueso,[[-.087,.044,.02,0,-.085],[-.06,.069,.052,0,-.074],
    [-.02,.091,.074,0,-.042],[.024,.116,.103,0,-.011],[.074,.106,.095],
    [.11,.071,.065],[.126,.023,.038]],12);
  for(const s of lados){
    cuerno(t,p,s,true);
    const a=(x,y,z)=>[s*x,y,z];
    t.curva(p,negro,[a(.011,.009,-.118),a(.051,.019,-.104),a(.091,.046,-.069)],[.011,.035,.012]);
    t.curva(p,amatista,[a(.024,.005,-.136),a(.05,.015,-.137),a(.076,.039,-.115)],[.002,.012,.001],true);
    t.curva(p,filo,[a(.006,.02,-.126),a(.049,.052,-.116),a(.094,.076,-.057),a(.106,.099,-.019)],[.012,.021,.014,.002]);
    t.curva(p,hueso,[a(.025,-.038,-.119),a(.08,-.014,-.097),a(.115,.017,-.061)],[.009,.021,.004]);
    t.curva(p,filo,[a(.054,-.043,-.11),a(.057,-.096,-.146),a(.035,-.163,-.143)],[.018,.012,.0006]);
    t.curva(p,lila,[a(.032,.004,-.139),a(.049,.016,-.148),a(.062,.03,-.135),a(.071,.046,-.121)],[.001,.005,.002,.0003],true);
    t.hoja(p,hueso,[[s*.04,.046],[s*.122,.066],[s*.105,.028],[s*.129,.002],[s*.078,-.027]],-.057,.034);
    for(let i=0;i<3;i++)t.barra(p,hueso,a(.009+i*.014,-.054,-.128),a(.009+i*.014,-.081-.005*i,-.138),.009,.001,6);
    t.curva(p,oro,[a(.024,.078,-.094),a(.04,.099,-.064),a(.063,.1,-.042)],[.002,.007,.001]);
  }
  for(const s of lados)t.gema(p,negro,s*.009,-.026,-.127,.009,.021,.008);
  t.gema(p,negro,0,.079,-.099,.025,.036,.009);
  t.gema(p,amatista,0,.079,-.108,.021,.032,.011,true);
  t.gema(p,lila,-.004,.085,-.118,.006,.014,.003,true);
}

function llama(t,p,id){
  const b=t.eje(p,'Llama violeta '+id,0,.218,0);
  for(const s of lados){
    t.curva(b,0x8017dc,[[0,.003,0],[s*.019,.024,0],[s*.018,.042,.001],[s*.023,.057,0]],[.005,.01,.005,.0003],true);
    t.curva(b,0xf391ff,[[0,.001,s*.007],[.003,.018,s*.014],[-.006,.033,s*.01],[0,.045,0]],[.003,.012,.008,.0005],true);
  }
  t.curva(b,0xb132ff,[[0,.002,0],[0,.026,0],[.006,.044,0],[-.005,.067,0],[0,.089,0]],[.004,.02,.012,.006,.0003],true);
  return b;
}

function varita(t,p){
  t.masa(p,0x301539,[[.055,.018,.018],[.12,.009,.009],[.47,.011,.011],[.59,.017,.017],[.608,.024,.024]],9);
  t.barra(p,0x542260,[0,-.064,0],[0,.064,0],.016,.016,12);
  for(const s of lados){
    const puntos=Array.from({length:24},(_,i)=>[.016*Math.sin(s*i*.79),-.059+i*.005,.016*Math.cos(i*.79)]);
    t.hilo(p,s<0?0x885284:0x382039,.0026,puntos);
    t.curva(p,amatista,[[.002,.103,s*.01],[.003,.35,s*.011],[0,.553,s*.016]],[.0008,.0021,.0006],true);
    t.curva(p,oro,[[0,.519,s*.014],[s*.009,.562,s*.014],[0,.585,s*.018]],[.0005,.004,.01]);
    estrella(t,p,0,.586,s*.022,.042,oro);
  }
  for(const y of [-.072,.066,.591]){
    t.barra(p,bronce,[0,y-.009,0],[0,y+.009,0],.021,.02,12);
    t.barra(p,oro,[0,y-.005,0],[0,y+.005,0],.022,.022,12);
  }
  t.gema(p,oro,0,-.098,0,.025,.034,.025);
  t.gema(p,0x301333,0,-.118,0,.021,.034,.021);
  for(let i=0;i<4;i++){
    const y=.597+i*.023;
    t.curva(p,hueso,[[-.017,y,.003],[0,y+.009,-.013],[.018,y+.023,0],[0,y+.027,.014],[-.017,y+.024,.003]],[.007,.011,.009,.01,.007]);
  }
  const foco=t.eje(p,'Foco de la varita',0,.747,0);
  foco.scale.setScalar(.64);
  osario(t,foco,'varita');
  return {foco,fuego:llama(t,foco,'de la varita')};
}

function escudo(t,p){
  const borde=[[0,.178],[.048,.171],[.071,.181],[.084,.164],[.122,.148],[.156,.111],
    [.186,.106],[.224,.111],[.208,.027],[.189,-.042],[.184,-.104],[.161,-.127],
    [.119,-.218],[.094,-.3],[.074,-.325],[.034,-.395],[0,-.476]];
  const silueta=[...borde,...borde.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const dorso=x=>-.119+.84*x*x;
  const capa=(c,k,z,d)=>t.hoja(p,c,silueta.map(([x,y])=>[x*k,(y+.14)*k-.14]),z,d,false,dorso);
  capa(negro,1,0,.043);
  capa(plata,.984,0,.047);
  capa(0x5a506d,.942,0,.052);
  capa(0x271738,.901,0,.057);
  for(const s of lados){
    const linea=(c,puntos,radios,fondo=.034,luz=false)=>t.curva(p,c,
      puntos.map(([x,y])=>[s*x,y,dorso(x)-fondo]),radios,luz);
    linea(0x69466d,[[.186,.066],[.154,-.069],[.096,-.19],[.058,-.282],[.018,-.397]],[.002,.009,.008,.005,.001]);
    linea(0xc049ff,[[.083,-.157],[.05,-.243],[.052,-.286],[.018,-.382]],[.001,.0035,.003,.0008],.037,true);
    linea(0xc049ff,[[.049,-.26],[.06,-.292],[.078,-.304]],[.002,.003,.0005],.037,true);
    for(const z of [.041,-.036]){
      linea(oro,[[0,.156],[.081,.107],[.117,.084],[.177,.069],[.171,.042]],[.004,.008,.005,.009,.001],z);
      linea(oro,[[.122,.056],[.11,.033],[.154,.041],[.192,.075]],[.001,.008,.006,.001],z);
      estrella(t,p,.147*s,-.099,dorso(.147)-z,.047,oro);
    }
    linea(0xd0ad74,[[.152,-.035],[.147,-.099],[.137,-.146]],[.001,.006,.0005]);
    // La cara interior deja hueco para los nudillos bajo cada correa.
    for(const [y,r] of [[0,.114],[-.152,.074]]){
      const x=s*r,z=dorso(x)+.037;
      t.hoja(p,0x422047,[[x-.017,y-.036],[x,y-.049],[x+.017,y-.035],[x+.017,y+.036],[x,y+.046],[x-.017,y+.035]],z,.012);
      for(const dy of [-.032,0,.032])t.ovalo(p,oro,x,y+dy,z+.015,.006,.006,.006);
    }
  }
  for(const [y,r] of [[0,.114],[-.152,.074]]){
    const z=x=>-.059*(x/r)**4;
    const tira=[-1,-.84,-.63,-.37,0,.37,.63,.84,1].map(u=>u*r);
    for(const h of [-.011,0,.011])t.hilo(p,0x67336f,.012,tira.map(x=>[x,y+h,z(x)]));
    for(const h of [-.015,.015])for(let k=-7;k<7;k++){
      const x=k*r/8,fin=x+.081*r;
      t.barra(p,0xc980d6,[x,y+h,z(x)+.012],[fin,y+h,z(fin)+.012],.0011,.0011,4);
    }
  }
  estrella(t,p,0,.098,-.083,.056,lila);
  for(const z of [-.151,-.082])estrella(t,p,0,-.36,z,.067,oro);
  for(let i=0;i<5;i++){
    const y=-.192-i*.031;
    t.gema(p,hueso,0,y,-.169,.032-i*.004,.035,.017);
    for(const s of lados)t.barra(p,hueso,[0,y-.008,-.17],[s*(.038-i*.005),y+.025,-.163],.012-i*.0018,.002,6);
  }
  const frente=t.eje(p,'Cráneo del escudo',0,-.11,-.19);
  frente.scale.setScalar(1.35);
  osario(t,frente,'escudo');
  return llama(t,frente,'del escudo');
}

export function reliquias(t){
  demonio(t);
  const cetro=t.eje(t.rig.HandL,'Varita de ánimas',.041,-.076,0);
  const defensa=t.eje(t.rig.HandR,'Escudo de hueso',-.041,-.076,0);
  const {foco,fuego}=varita(t,cetro);
  const brasas=escudo(t,defensa);
  for(const pieza of [cetro,defensa])pieza.scale.setScalar(1/.82);
  const funda=t.eje(t.rig.Chest,'Soporte de la varita',-.174,-.527,.217);
  funda.rotation.set(0,Math.PI,.59,'YXZ');
  const broche=t.eje(t.rig.Chest,'Soporte del escudo',0,-.098,.278);
  broche.rotation.y=Math.PI;
  // Las presillas se fijan al torso, bajo el escudo y separadas de la trenza.
  for(const y of [.32,.51]){
    t.pieza(funda,new T.BoxGeometry(.044,.042,.073).translate(0,y,.062),0x392235);
    t.barra(funda,0x683758,[0,y-.023,0],[0,y+.023,0],.021,.021,12);
  }
  t.barra(broche,bronce,[0,0,.064],[0,0,.134],.027,.039,12);
  t.gema(broche,oro,0,0,.054,.035,.042,.019);
  return {cetro,defensa,foco,fuego,brasas,funda,broche};
}
