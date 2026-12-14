import * as T from 'three';
import {lados,tau} from '../../lib/figura.mjs';
import {volumen} from '../../lib/construccion.mjs';

export const largoLomo=1.12,cruz=-.314*largoLomo,cadera=.342*largoLomo;
const tinta=0x090810,abismo=0x12111e,carbon=0x1e1d2e,pelo=0x2b2b40,gris=0x39394e,brillo=0x52536c;
const hueso=0xe6d6c4,ambar=0xffac28;

// Secciones lanceoladas. La cresta recoge la luz y las dos caras se
// estrechan de manera distinta antes de doblarse en la punta.
function mechon(t,p,color,guia,ancho,fondo,exterior){
  const curva=new T.CatmullRomCurve3(guia.map(v=>new T.Vector3(...v)));
  const eje=new T.Vector3(...exterior).normalize(),u=new T.Vector3(),v=new T.Vector3();
  const geo=new T.BufferGeometry(),pos=[],rgb=[],idx=[],uv=[];
  const c=new T.Color(color),reflejo=new T.Color(brillo);
  const perfil=[.34,.74,1,.92,.67,.38,.17,.006];
  for(let i=0;i<perfil.length;i++){
    const f=i/(perfil.length-1),centro=curva.getPointAt(f),d=curva.getTangentAt(f);
    u.crossVectors(eje,d);
    if(u.lengthSq()<.00001)u.set(1,0,0);
    u.normalize();v.crossVectors(d,u).normalize();
    for(let j=0;j<8;j++){
      const a=j*tau/8,h=perfil[i];
      const punto=centro.clone().addScaledVector(u,ancho*Math.cos(a)*h).addScaledVector(v,fondo*Math.sin(a)*h);
      pos.push(...punto.toArray());
      const k=[.57,.97,1.14,.92,.62,.58,.51,.66][j]*(.78+.29*f);
      const destello=(j===2&&i>1&&i<5)?.23:(j===1&&i===3)?.18:0;
      rgb.push(c.r*k+reflejo.r*destello,c.g*k+reflejo.g*destello,c.b*k+reflejo.b*destello);
      uv.push(j/8,f);
      if(i){
        const izq=(i-1)*8+j,der=(i-1)*8+(j+1)%8;
        idx.push(izq,der,der+8,izq,der+8,izq+8);
      }
    }
  }
  for(let j=1;j<7;j++)idx.push(0,j+1,j,56,56+j,57+j);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const g=geo.toNonIndexed(),colores=[];
  for(const i of idx)colores.push(rgb[3*i],rgb[3*i+1],rgb[3*i+2]);
  t.pieza(p,g,color);g.setAttribute('color',new T.Float32BufferAttribute(colores,3));
  geo.dispose();
}

export function modelar(t){
  const {grupo,eje,ovalo,pieza,curva,hoja}=t;
  const lomo=eje(grupo,'Lomo',0,.713,0),pecho=eje(lomo,'Pecho',0,.024,cruz);
  const grupa=eje(lomo,'Grupa',0,-.013,cadera);
  const cuello=eje(pecho,'Gorguera',0,.066,-.105),cabeza=eje(cuello,'Testuz',0,.115,-.217);
  const quijada=eje(cabeza,'Quijada',0,-.06,-.091);
  const peloEn=(...args)=>mechon(t,...args);
  function huso(p,c,secciones){
    pieza(p,volumen(secciones.map(([z,w,h,y=0])=>[z,w,h,0,-y]),{segmentos:12}).rotateX(Math.PI/2),c);
  }
  huso(lomo,carbon,[[-.61,.11,.119],[-.48,.24,.29],[-.31,.274,.328],[-.119,.232,.278,.028],
    [.08,.179,.205,.061],[.203,.18,.195,.071],[.364,.219,.233,.037],[.56,.152,.16,.038],[.59,.04,.07]]);
  ovalo(pecho,carbon,0,-.027,-.063,.267,.319,.275);
  ovalo(grupa,carbon,0,.008,0,.239,.243,.228);
  curva(cuello,carbon,[[0,-.08,.073],[0,.049,-.037],[0,.116,-.154],[0,.132,-.21]],[.254,.285,.209,.152],false,14);
  // Tres coronas escalonadas ensanchan la cruz y se abren hacia atrás.
  for(let j=0;j<3;j++)for(let i=0;i<15;i++){
    const a=(i+j*.44)*tau/15,x=Math.sin(a),y=Math.cos(a),k=.098*j;
    const z=-.21+k,alza=.06*Math.sin(4.5*i+2.3*j);
    const r=.39+.021*j+.026*Math.cos(i*5+j*2);
    const tono=y<-.25?[abismo,carbon,pelo]:[carbon,pelo,gris];
    peloEn(cuello,tono[(i+j*2)%3],[
      [.136*x,.112+.121*y-.043*j,z],[.26*x,.08+.219*y-.043*j,z+.089],
      [.33*x,.068+.316*y-.038*j,z+.176],[r*x,.064+r*y-.047*j+alza,z+.336+.041*Math.sin(i)]
    ],.107,.074,[x,y,-.44]);
  }
  for(let i=-2;i<=2;i++){
    const s=Math.sign(i),k=Math.abs(i);
    peloEn(cuello,i%2?pelo:gris,[[i*.046,.199,-.243],[i*.057,.293,-.173],[i*.069,.372,-.091],
      [i*.072+.062*s,.544-.054*k,.041+.034*k]],.069,.053,[s*.41,.71,-1]);
    peloEn(pecho,i%2?carbon:abismo,[[i*.061,.163,-.214],[i*.084,-.021,-.297],[i*.071,-.245,-.254],
      [i*.063,-.437+.05*k,-.155]],.088,.073,[s*.54,-.31,-1]);
  }
  for(const [id,s] of lados){
    for(let i=0;i<5;i++){
      const z=-.24+.142*i,y=i<2?.23:.217;
      peloEn(lomo,i%2?carbon:pelo,[[s*.069,y,z],[s*.093,y+.066,z+.124],[s*.064,y+.092,z+.228],
        [s*.065,y+.072+.035*Math.sin(i),z+.317]],.085,.048,[s*.42,1,0]);
      peloEn(lomo,i%2?carbon:abismo,[[s*.139,.031,z],[s*.188,-.045,z+.036],[s*.169,-.139,z+.086],
        [s*.164,-.179+.028*i,z+.165]],.077,.041,[s,-.3,0]);
    }
  }
  // Puente nasal y morro más estrechos que las sienes. El maxilar se abre
  // bajo los colmillos superiores y deja los incisivos en dos hileras.
  huso(cabeza,pelo,[[-.348,.052,.041,-.046],[-.314,.081,.053,-.042],[-.251,.092,.064,-.032],
    [-.197,.106,.091,-.004],[-.139,.152,.127,.017],[-.045,.179,.159,.033],[.093,.156,.139,.026],[.17,.096,.114]]);
  huso(quijada,carbon,[[-.258,.047,.021,-.057],[-.221,.068,.033,-.057],[-.116,.083,.036,-.036],[-.012,.111,.056,-.016],[.076,.091,.058,.006]]);
  ovalo(cabeza,tinta,0,-.043,-.341,.069,.042,.032);
  ovalo(cabeza,gris,0,-.024,-.364,.044,.008,.007);
  for(const [id,s] of lados){
    const A=(x,y,z)=>[s*x,y,z];
    ovalo(cabeza,0x03030a,s*.032,-.046,-.366,.014,.008,.006);
    const oreja=eje(cabeza,'Oreja '+id,s*.112,.12,.002);
    curva(oreja,abismo,[[0,-.034,.015],A(.019,.055,.006),A(.068,.183,-.018)],[.08,.065,.001],false,10);
    hoja(oreja,tinta,[[-.041,.006],[.036,.008],[s*.063,.16]],-.071,.013,false,(x,y)=>.22*y);
    peloEn(oreja,carbon,[A(.009,.017,-.065),A(.025,.059,-.072),A(.051,.124,-.061)],.027,.011,[0,0,-1]);
    const ojo=eje(cabeza,'Ojo '+id,s*.088,.034,-.18);
    ojo.rotation.set(0,-s*.61,s*.36,'YXZ');
    ovalo(ojo,tinta,0,0,0,.049,.024,.021);
    ovalo(ojo,ambar,0,-.001,-.021,.024,.009,.005,true);
    ovalo(ojo,0x3d1e09,0,0,-.026,.004,.009,.002);
    ovalo(ojo,0xffffce,-.007,.002,-.027,.003,.003,.002,true);
    curva(cabeza,tinta,[A(.024,.01,-.222),A(.086,.053,-.187),A(.151,.074,-.117)],[.004,.016,.0004]);
    peloEn(cabeza,carbon,[A(.012,.021,-.212),A(.054,.066,-.198),A(.114,.109,-.127),A(.156,.134,-.064)],.034,.027,[s*.31,.65,-1]);
    for(let j=0;j<3;j++){
      const z=-.291+j*.025,y=.005+j*.014;
      curva(cabeza,abismo,[A(.006,y,z-.01),A(.035,y+.005,z),A(.072,y-.016,z+.022)],[.0009,.004,.001]);
    }
    for(let i=0;i<4;i++){
      const y=.091-i*.057;
      peloEn(cabeza,i%2?carbon:pelo,[A(.099,y,-.151),A(.171,y-.019,-.103),A(.215,y-.038,.005),
        A(.252+.014*i,y-.094-.023*i,.081)],.051,.043,[s,.12,-.62]);
    }
    curva(cabeza,tinta,[A(.018,-.086,-.348),A(.071,-.084,-.301),A(.092,-.052,-.216),A(.108,-.062,-.142)],[.009,.023,.033,.01]);
    curva(cabeza,hueso,[A(.075,-.071,-.295),A(.081,-.12,-.289),A(.071,-.161,-.268)],[.016,.012,.0004],false,9);
    for(let j=0;j<5;j++){
      const z=-.266+j*.022,x=.084+.003*j,y=-.071+.006*j;
      t.barra(cabeza,hueso,A(x,y,z),A(x+.003,y-.03,z+.009),.011,.001,6);
      t.barra(quijada,hueso,A(x,-.047+j*.006,z+.097),A(x,-.019+j*.006,z+.087),.009,.0008,6);
    }
    for(let j=0;j<3;j++){
      const x=.009+.016*j;
      t.barra(cabeza,hueso,A(x,-.082,-.342),A(x,-.103,-.34),.008,.005,6);
      t.barra(quijada,hueso,A(x,-.046,-.25),A(x,-.03,-.251),.008,.004,6);
    }
  }
  eje(cabeza,'Colmillo superior',0,-.109,-.345);
  const cola=eje(grupa,'Cola',0,.121,.132),punta=eje(cola,'Penacho',0,-.179,.401);
  curva(cola,carbon,[[0,0,0],[0,-.004,.147],[0,-.053,.269],[0,-.179,.401]],[.105,.139,.156,.143],false,12);
  curva(punta,abismo,[[0,0,0],[0,-.14,.12],[0,-.327,.142],[0,-.518,.012]],[.148,.173,.104,.001],false,12);
  for(let i=0;i<10;i++){
    const x=Math.cos(i*tau/10),y=Math.sin(i*tau/10);
    peloEn(cola,i%3?carbon:pelo,[[x*.059,y*.053,.046],[x*.125,y*.119-.018,.167],
      [x*.156,y*.145-.099,.311],[x*.141,y*.181-.186,.496] ],.073,.048,[x,y,.28]);
    peloEn(punta,[pelo,carbon,abismo][i%3],[[x*.09,.053,y*.071],[x*.16,-.119,.112+y*.131],
      [x*.172,-.318,.148+y*.161],[x*.099,-.514+.068*Math.cos(i*2),.029+y*.153]],.095,.065,[x,0,y]);
  }
  const patas=[];
  for(const [id,s] of lados)for(const trasera of [false,true]){
    const tag=(trasera?'trasera ':'delantera ')+(id==='L'?'I':'D');
    const a=trasera?.313:.349,b=trasera?.341:.359,x=s*(trasera?.166:.201);
    const hombro=eje(trasera?grupa:pecho,'Raíz '+tag,x,0,0);
    const codo=eje(hombro,'Bisagra '+tag,0,-a,0);
    const talon=trasera?eje(codo,'Corvejón '+tag,0,-b,0):null;
    const pie=eje(talon??codo,'Zarpa '+tag,0,trasera?-.182:-b,0);
    const z=trasera?cadera+.093:cruz-.06;
    patas.push({s,trasera,hombro,codo,pie,talon,a,b,x,z});
    ovalo(hombro,pelo,.013*s,-.067,0,trasera?.141:.137,.236,trasera?.176:.152);
    curva(hombro,carbon,[[0,0,0],[0,-.165,0],[0,-a,0]],[.117,.126,.072],false,11);
    curva(codo,pelo,[[0,.047,0],[0,-.032,0],[0,-b*.49,.013],[0,-b,0]],[.068,.086,.063,.045],false,10);
    ovalo(codo,carbon,0,-b*.5,.021,.066,.091,.064);
    if(talon){
      ovalo(talon,pelo,0,0,.017,.064,.061,.074);
      curva(talon,carbon,[[0,.025,.01],[0,-.094,0],[0,-.19,0]],[.059,.041,.055]);
    }
    for(let i=-1;i<=1;i++){
      const zz=i*.067;
      peloEn(hombro,i?carbon:gris,[[s*.091,.058,zz],[s*.136,-.043,zz+.015],
        [s*.131,-.146,zz+.056],[s*.145,-.232,zz+.126]],.063,.035,[s,.15,.18]);
      peloEn(codo,i?carbon:pelo,[[s*.042,-.007,zz*.4],[s*.069,-.08,zz*.39+.027],
        [s*.058,-.155,zz*.4+.059],[s*.047,-.21,zz*.42+.124]],.029,.021,[s,0,.27]);
    }
    ovalo(pie,carbon,0,.014,-.034,.1,.083,.115);
    for(let i=0;i<4;i++){
      const xx=(i-1.5)*.048,zz=-.117+Math.abs(i-1.5)*.018;
      ovalo(pie,pelo,xx,-.017,zz,.037,.054,.067);
      curva(pie,hueso,[[xx,-.019,zz-.034],[xx*1.06,-.032,zz-.068],[xx*1.09,-.064,zz-.091]],
        [.015,.014,.0003],false,7);
      if(!trasera&&i<3)eje(pie,'Garra '+(s<0?'I ':'')+(i-1),xx*1.09,-.064,zz-.091);
    }
    eje(pie,'Huella '+tag,0,-.071,-.065);
  }
  return patas;
}
