import {crearMano} from '../../lib/manos.mjs';
import {herramientas,lados,jade,verde,sombra,turquesa,mar,marfil,oro,sol,indigo,lila} from './formas.mjs';
import {ala,cola} from './alas.mjs';
import {cabeza} from './cabeza.mjs';
import {torso} from './torso.mjs';
export {prepararPose} from './movimiento.mjs';

function armadura({masa,oval,rayo,asta},p,s,largo,ancho){
  const a=ancho,b=largo;
  masa(p,indigo,[[-b,a*.7,a*.73],[-b+44,a*.71,a*.81],[-84,a,a*1.05],[-39,a*.94,a]]);
  for(const [y,r] of [[-b+4,.73],[-b+21,.74],[-49,1.01]]){
    masa(p,oro,[[y-6,a*r,a*r*1.04],[y+6,a*r+2,a*r*1.08]]);
    for(let j=-1;j<=1;j++)oval(p,sol,a*r*j*.67,y,-a*r*(1-.25*Math.abs(j))*1.07,6,6,6,0,0,false,6);
  }
  for(const k of [-1,1]){
    asta(p,lila,[[a*.64*k,-66,-a*.74,11],[a*.54*k,-b*.58,-a*.74,9],[a*.52*k,-b+12,-a*.48,6]]);
    asta(p,oro,[[a*.73*k,-58,-a*.71,5],[a*.64*k,-b*.58,-a*.71,5],[a*.52*k,-b+12,-a*.55,4]]);
  }
  rayo(p,0,-b*.52,-a*1.02,s,b/198);
  asta(p,oro,[[s*a*.91,-66,5,15],[s*a*1.16,-40,15,11],[s*a*1.33,9,21,1]]);
}
function brazo(h,pecho,id,s){
  const {t,rig,eje,masa,oval,asta,rayo}=h;
  const b=eje(pecho,'UpperArm'+id,s*247,24),c=eje(b,'Forearm'+id,0,-301),m=eje(c,'Hand'+id,0,-303);
  oval(b,jade,0,-9,0,112,107,114);
  masa(b,jade,[[-316,44,48],[-264,61,63],[-176,88,96],[-89,85,99],[-26,94,94]]);
  oval(b,verde,0,-163,-46,68,108,59);
  for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)oval(b,(j+k)%2?sombra:jade,s*(89-j*3-10*Math.abs(k)),-78-j*34+k%2*12,k*38,13,24,25,0,0,false,7);
  if(id==='L'){
    const a=eje(b,'Hombrera',0,5,0);
    for(let j=0;j<4;j++){
      const y=55-j*52,x=j*9*s,r=137-j*7;
      masa(a,j%2?indigo:0x35335f,[[y-50,r,r+2,x],[y-12,r-9,r,x],[y+23,r-22,r-9,x],[y+51,r-60,r-45,x]]);
      masa(a,oro,[[y-52,r+3,r+5,x],[y-42,r+4,r+6,x]]);
      for(let k=-1;k<=1;k++)for(const f of [-1,1])oval(a,oro,x+k*r*.67,y-30,r*(1-Math.abs(k)*.23)*f,7,7,7,0,0,false,7);
    }
    rayo(a,-12,51,-140,-1,.91);
  }
  oval(c,sombra,0,0,0,64,66,62);
  masa(c,jade,[[-310,41,45],[-197,51,59],[-93,74,80],[-19,62,66]]);
  armadura(h,c,s,269,83);
  crearMano(t,rig,m,s,id,{piel:jade,medio:sombra,luz:verde,una:marfil,independientes:true});
  m.scale.set(1.16,1.12,1.32);
  // Los metacarpianos forman un arco bajo el dorso escamado.
  for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)
    oval(m,(j+k)%2?verde:jade,s*(29-3*Math.abs(k)),-25-j*21,k*24,6,14,14,s*.17,0,false,7);
  for(const [j,n] of ['Índice','Medio','Anular','Meñique'].entries()){
    const d=rig['Yemas'+n+id],l=[27,33,28,19][j];
    const curva=[1,0,3,9][j];
    rig['Nudillos'+n+id].position.y+=curva/1000;
    oval(rig['Falanges'+n+id],verde,s*8,-6,0,6,10,10,0,0,false,7);
    asta(d,sombra,[[0,-l+11,0,12],[s*2,-l,0,12],[0,-l-6,0,10]]);
    asta(d,marfil,[[s*2,-l,0,11],[s*2,-l-10,0,10],[-s*5,-l-28,0,7],[-s*22,-l-44+curva,0,.7]]);
    eje(d,'Uña'+j+id,-s*22,-l-44+curva);
  }
  asta(rig['YemaPulgar'+id],marfil,[[-8*s,-34,6,12],[-10*s,-56,8,8],[5*s,-85,12,1]]);
}
function pierna(h,hips,id,s){
  const {eje,masa,oval,asta}=h;
  const muslo=eje(hips,'Thigh'+id,s*123,-9),rodilla=eje(muslo,'Shin'+id,0,-404),pie=eje(rodilla,'Foot'+id,0,-424);
  masa(muslo,jade,[[-417,73,78],[-353,83,91],[-235,117,117],[-87,120,132],[30,97,109]]);
  oval(muslo,verde,22*s,-237,-57,81,144,72);
  for(let j=0;j<5;j++)oval(muslo,j%2?sombra:jade,s*66,-262-j*26,-64,28,23,23,0,0,false,7);
  oval(rodilla,jade,0,0,0,81,77,87);
  masa(rodilla,sombra,[[-437,55,66],[-316,60,68],[-148,94,99,0,13],[-9,73,75]]);
  armadura(h,rodilla,s,389,108);
  masa(pie,sombra,[[-163,69,96,0,-18],[-155,82,104,0,-23],[-136,94,108,0,-30]],14);
  masa(pie,jade,[[-153,83,102,0,-23],[-132,100,113,0,-36],[-91,92,98,0,-31],[-50,74,76],[28,57,63]],14);
  for(let k=0;k<4;k++)oval(pie,k%2?jade:verde,0,-44-k*20,-69-k*19,51,15,11,0,0,false,9);
  for(let j=0;j<4;j++){
    const x=s*(j-1.5)*60,z=[-157,-183,-178,-147][j],w=[29,32,32,28][j];
    const dedo=eje(pie,'DedoPie'+j+id,x*.68,-112,-79);
    const fin=z+79;
    masa(dedo,sombra,[[-51,w-5,39,.48*x,fin+17],[-42,w,45,.45*x,fin+19],[-21,w,41,.42*x,fin+25]],8);
    asta(dedo,j%2?jade:0x319480,[[0,8,13,w+5],[x*.27,2,fin*.44,w+4],[x*.47,-12,fin,w-2]],10);
    oval(dedo,verde,x*.33,26,fin*.5,w*.77,9,22,0,0,false,8);
    asta(dedo,marfil,[[x*.45,-10,fin+10,22],[x*.49,-6,fin-7,20],[x*.56,-16,fin-30,14],
      [x*.64,-33,fin-47,7],[x*.69,-50,fin-57,1]],10);
    asta(dedo,0xfff8d5,[[x*.45,11,fin,4],[x*.49,8,fin-13,4],[x*.56,-5,fin-31,1]],5);
  }
}
function ropa(h,hips){
  const {eje,masa,oval,asta,chapa}=h;
  for(const [id,s] of lados){
    const p=eje(hips,'Skirt'+id,s*124,97);
    const trasero=eje(hips,'SedaDorsal'+id,s*124,97);
    for(const f of [-1,1])for(let j=0;j<3;j++){
      const paño=f<0?p:trasero;
      const x=s*(-73+j*82),z=f*(168-j*18),y=-614+j*46;
      const pts=[[x-49,0],[x+49,0],[x+96+s*24,y+19*s],[x-96+s*24,y-19*s]];
      const curva=(u,v)=>f*(-v*.084-28-((u-x)/95)**2*8-j*j*9);
      chapa(paño,j%2?0x343562:indigo,pts,z,21,false,curva);
      if(j===1)chapa(paño,oro,[[x-53,y+30],[x-53,y+164],[x+23,y+111],[x+23,y+69],[x-22,y+104],[x-22,y+30]],z+f*16,5,false,curva);
      chapa(paño,oro,[[x+96+s*24,y+19*s],[x-96+s*24,y-19*s],[x-93+s*24,y-19*s+29],[x+93+s*24,y+19*s+29]],z+f*15,5,false,curva);
    }
    masa(p,indigo,[[-507,24,129,s*173],[-350,30,151,s*151],[-140,46,163,s*100],[0,61,121,s*44]]);
    masa(p,oro,[[-513,28,137,s*174],[-487,31,143,s*170]]);
    asta(hips,oro,[[0,113,-177,29],[87*s,129,-198,33],[110*s,96,-186,29],[22*s,88,-201,26]]);
  }
  masa(hips,oro,[[55,212,178],[76,217,183],[111,210,179],[143,194,162]]);
  masa(hips,sol,[[103,213,182],[118,211,179]]);
  oval(hips,sol,0,100,-211,52,43,43);
  const lazo=eje(hips,'Lazo',0,95,-214);
  for(const s of [-1,1]){
    const l=s<0?420:501;
    chapa(lazo,s<0?oro:sol,[[0,0],[42*s,0],[117*s,-l+31],[44*s,-l]],-14,18,false,(x,y)=>.13*y);
  }
}
export function construir(grupo){
  const h=herramientas(),{eje,oval,asta,t}=h;
  const hips=eje(grupo,'Hips',0,1000),spine=eje(hips,'Spine',0,196),chest=eje(spine,'Chest',0,405);
  oval(hips,indigo,0,0,0,213,166,159);
  torso(h,spine,chest);
  for(const [id,s] of lados){
    ala(h,chest,id,s);brazo(h,chest,id,s);pierna(h,hips,id,s);
  }
  for(let j=0;j<8;j++){
    const y=180-j*56,z=j<2?65:130;
    asta(chest,j%2?mar:turquesa,[[0,y,z,42],[0,y+17,z+71,27],[0,y+50,z+155,1]],6);
  }
  ropa(h,hips);cabeza(h,chest);cola(h,hips);
  h.rig.Head.scale.set(.89,.89,.92);
  t.unir();
  grupo.traverse(o=>{
    if(!o.isMesh)o.isBone=true;
    if(o.isMesh&&/^(Head|Yemas|Ojo|Cuerno|Gola|Tramo|PuntaLengua|DedoPie|Abanico)/.test(o.name))o.userData.grosor=.0019;
  });
  grupo.isBone=false;
}
