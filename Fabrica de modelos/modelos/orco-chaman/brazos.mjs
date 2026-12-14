import * as THREE from 'three';
import {crearMano} from '../../lib/manos.mjs';
export {cerrarMano} from '../../lib/manos.mjs';
import {articulacion,volumen,superficieEliptica} from '../../lib/construccion.mjs';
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
  const superficie=superficieEliptica(perfil.map(f=>f.map(mm=>mm/1000)),.0022);
  const punto=(a,y)=>superficie(a,y/1000);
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
  crearMano(t,rig,wrist,s,id,{piel,medio,luz,articulacionMedia:0xb1a255,dedo:0xc6b669,una:0xb4b272});
}
