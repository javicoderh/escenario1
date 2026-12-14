import * as THREE from 'three';
import {articulacion,volumen} from '../../lib/construccion.mjs';
import {oro,jade} from './piezas.mjs';

// Tonos de la primera lámina del orco (frente, brazo y costado).
export const piel=0xbeb273, medio=0xaba260, sombra=0x837640, luz=0xd4c586;
export const linea=0x221a28;
const cuero=0x46293a, tinta=0x212336;
const tau=Math.PI*2;

// Secciones ovaladas en milímetros desde la articulación proximal.
export function forma(t,p,color,filas,lados=10){
  const g=volumen(filas.map(([y,a,b,x=0,z=0])=>[y/1000,a/1000,b/1000,x/1000,z/1000]),
    {segmentos:lados});
  t.pieza(p,g,color);
  return g;
}

function brazal(t,fore,s){
  const perfil=[[-311,39,36],[-260,46,43],[-210,56,54],[-137,70,64],
    [-82,79,72,4*s,-6],[-45,74,67,3*s,-7],[-6,56,54],[23,40,40]];
  forma(t,fore,piel,perfil);
  if(s<0) tatuar(t,fore,perfil,[[-112,7],[-99,21,16],[-73,8],[-60,5],[-49,19,15],[-26,7]]);
  forma(t,fore,cuero,[[-278,49,47],[-255,54,51],[-203,68,62],[-158,76,71],[-123,80,77]]);
  for(const [y,r,h,c] of [[-279,51,10,oro],[-246,56,4,oro],[-194,73,7,oro],[-155,81,4,linea],[-124,84,8,cuero]]){
    forma(t,fore,c,[[y-h,r-3,r-5],[y-h*.65,r,r-2],[y+h*.65,r+2,r],[y+h,r-2,r-4]],9);
  }
  t.ovalo(fore,linea,.018*s,-.214,-.057,.036,.043,.015);
  t.ovalo(fore,oro,.018*s,-.214,-.063,.033,.04,.014);
  t.ovalo(fore,jade,.018*s,-.214,-.073,.024,.031,.012);
  t.ovalo(fore,0xb4fff4,.011*s,-.203,-.084,.006,.009,.003,true);
}

// Relieve ajustado a cada corte del brazo. Los triángulos se cierran sobre la
// circunferencia en vez de proyectarse en una sola cara del deltoides.
function tatuar(t,p,perfil,bandas,sol=false){
  function punto(a,y){
    let i=1;
    while(i<perfil.length-1 && perfil[i][0]<y)i++;
    const [h,x,z,cx=0,cz=0]=perfil[i-1], [k,u,w,dx=0,dz=0]=perfil[i];
    const l=(b,c)=>THREE.MathUtils.lerp(b,c,(y-h)/(k-h));
    const relieve=2.2;
    return [(l(cx,dx)+(l(x,u)+relieve)*Math.sin(a))*.001,y*.001,(l(cz,dz)-(l(z,w)+relieve)*Math.cos(a))*.001];
  }
  const vertices=[];
  for(const [y,h,n] of bandas){
    const pasos=n || 28;
    for(let i=0;i<pasos;i++){
      const a=tau*i/pasos,b=tau*(i+1)/pasos;
      const r=punto(a,y),s=punto(b,y);
      if(n){
        const medio=punto((a+b)/2,y),punta=punto((a+b)/2,y+h);
        vertices.push(...r,...punta,...medio,...medio,...punta,...s);
      }
      else{
        const u=punto(a,y+h),w=punto(b,y+h);
        vertices.push(...r,...u,...s,...u,...w,...s);
      }
    }
  }
  if(sol){
    // Desplegar el motivo en milímetros de arco alrededor del deltoides.
    // Tanto el borde interior como el exterior siguen el perfil a su altura.
    const marca=(u,v)=>punto(-Math.PI/2-u/100,v-18);
    const polar=(a,r,k=0)=>marca(r*Math.cos(a)-k*Math.sin(a),r*Math.sin(a)+k*Math.cos(a));
    for(const radio of [48,61]){
      for(let i=0;i<48;i++){
        const a=tau*i/48,b=tau*(i+1)/48;
        const l=polar(a,radio-3.8),r=polar(a,radio+3.8);
        const m=polar(b,radio-3.8),n=polar(b,radio+3.8);
        vertices.push(...l,...r,...m,...m,...r,...n);
      }
    }
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      let l=polar(a,11),r=l;
      for(let j=1;j<=4;j++){
        const t=j/4,m=polar(a,11+33*t,-10*t),n=polar(a,11+26*t,9*t);
        vertices.push(...l,...m,...n);
        if(j>1) vertices.push(...l,...n,...r);
        l=m;r=n;
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.computeVertexNormals();
  t.pieza(p,g,tinta);
}

const dedos=['Índice','Medio','Anular','Meñique'];
function mano(t,rig,p,s,id){
  // -Y apunta a los dedos, -Z al índice. Las palmas se enfrentan en reposo.
  forma(t,p,piel,[[-95,19,46,0,1],[-85,26,55],[-61,31,54],[-33,29,46],[-6,32,37],[14,28,32]],8);
  t.ovalo(p,medio,-s*.021,-.048,-.017,.019,.041,.027);
  const base=rig['Nudillos'+id]=articulacion(p,'Nudillos'+id,0,-.083,0);
  const media=rig['Falanges'+id]=articulacion(base,'Falanges'+id,0,-.041,0);
  const final=rig['Yemas'+id]=articulacion(media,'Yemas'+id,0,-.029,0);
  dedos.forEach((nombre,i)=>{
    const x=s*[0,.003,.001,-.003][i],z=(i-1.5)*.026;
    const r=[.013,.014,.013,.0115][i],l=[.027,.033,.028,.019][i];
    const alto=i===3?.032:.041;
    // Los tres segmentos tienen centros comunes en las articulaciones.
    for(const [nodo,len,radio,dy] of [[base,alto,r,alto-.041],[media,.029,r*.93,0],[final,l,r*.86,0]]){
      const g=volumen([[-len-.003,radio*.58,radio*.61],[-len+.005,radio*.9,radio*.91],
        [-.005,radio,radio],[.003,radio*.86,radio*.87]],{segmentos:4});
      t.pieza(nodo,g.translate(x,dy,z),nodo===media?0xb1a255:0xc6b669);
    }
    t.ovalo(base,luz,x+s*r*.53,.001,z,.008,.011,.009);
    t.hoja(final,0xb4b272,[[x+s*r*.88,-l+.003],[x+s*r*1.07,-l+.008],[x+s*r,-l+.017],
      [x+s*r*.83,-l+.018]],z,.012);
    articulacion(final,nombre+' '+id,x,-l,z);
  });
  const pulgar=rig['Pulgar'+id]=articulacion(p,'Pulgar'+id,-s*.015,-.029,-.032);
  forma(t,pulgar,piel,[[-49,14,15,-s*25,-24],[-36,19,18,-s*21,-23],[-17,21,20,-s*11,-12],[6,13,14]],6);
  const punta=rig['YemaPulgar'+id]=articulacion(pulgar,'YemaPulgar'+id,-s*.025,-.042,-.024);
  forma(t,punta,piel,[[-44,9,10,-s*8,5],[-38,13,14,-s*8,4],[-14,15,16,-s*5],[6,14,13]],6);
  t.ovalo(punta,0xb4b272,-s*.007,-.032,-.009,.009,.011,.004);
}

export function cerrarMano(rig,id,s,cierre){
  rig['Nudillos'+id].rotation.z=-s*(.10+.98*cierre);
  rig['Falanges'+id].rotation.z=-s*(.22+1.06*cierre);
  rig['Yemas'+id].rotation.z=-s*(.14+1.03*cierre);
  rig['Pulgar'+id].rotation.set(.22-.4*cierre,.07*s,-s*(.12+.55*cierre));
  rig['YemaPulgar'+id].rotation.set(-.23-1.36*cierre,0,s*.24*cierre);
}

export function crearBrazoOrco(rig,t,id,s){
  const brazo=rig['UpperArm'+id]=articulacion(rig.Chest,'UpperArm'+id,s*.219,.025,0);
  const filas=[[-300,39,42],[-278,55,59,0,4],[-235,65,71,0,2],[-190,80,88,2*s,-6],
    [-154,85,92,2*s,-6],[-120,82,84],[-99,88,86,3*s],[-72,99,94,6*s],
    [-38,107,101,7*s],[-4,105,100,5*s],[28,91,86,2*s],[54,68,67],[71,41,44],[76,17,23]];
  forma(t,brazo,piel,filas,14);
  const fore=rig['Forearm'+id]=articulacion(brazo,'Forearm'+id,0,-.279,0);
  brazal(t,fore,s);
  if(id==='L'){
    tatuar(t,brazo,filas,[[-220,7],[-204,12],[-185,22,18],[-158,7],[-145,12],[-124,5],
      [-97,8],[-82,23,22],[-54,12],[-36,6]],true);
  }else{
    // Separación entre las cabezas del deltoides y el bíceps.
    t.hilo(brazo,sombra,.003,[[.093,-.059,-.049],[.063,-.098,-.067],[.013,-.119,-.086]]);
    t.hilo(brazo,luz,.004,[[.014,-.133,-.092],[.027,-.159,-.094],[.019,-.177,-.092]]);
  }
  const wrist=rig['Hand'+id]=articulacion(fore,'Hand'+id,0,-.31,0);
  mano(t,rig,wrist,s,id);
}
