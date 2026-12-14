import * as THREE from 'three';
import {volumen} from '../../lib/construccion.mjs';
import {piel,medio,sombra,luz} from './brazos.mjs';
import {delinear} from './piezas.mjs';

// Altura, semiancho y profundidad en mm respecto del pecho.
// El cuello, los pectorales y el abdomen son una sola superficie cerrada.
const perfiles=[
  [-486,146,110],[-412,166,118],[-355,159,118],[-288,148,113],
  [-232,149,111],[-182,168,119],[-133,195,129],[-64,216,140],
  [0,221,143],[51,214,132],[79,188,119],[107,130,98],[146,83,82],[218,72,71],[241,53,58],
];
function radios(y){
  let i=1;
  while(i<perfiles.length-1 && perfiles[i][0]<y)i++;
  const a=perfiles[i-1],b=perfiles[i],f=(y-a[0])/(b[0]-a[0]);
  return [THREE.MathUtils.lerp(a[1],b[1],f),THREE.MathUtils.lerp(a[2],b[2],f)];
}
export function profundidad(x,y,frente){
  const [w,d]=radios(y), u=Math.abs(x);
  const caida=Math.sqrt(Math.max(0,1-(x/w)**2));
  const musculo=(cx,cy,rx,ry)=>Math.max(0,1-((u-cx)/rx)**2-((y-cy)/ry)**2)**1.45;
  let relieve=0;
  if(frente){
    relieve=38*musculo(108,-11,112,82)+10*musculo(91,50,80,26)
      +13*musculo(137,-171+u*.22,45,110)+12*musculo(79,-314,31,103);
    for(let j=0;j<3;j++) relieve+=16*musculo(40,-102-69*j,46,42);
    relieve-=6*musculo(0,-297,11,14);
  }else{
    relieve=23*musculo(105,3,91,83)+13*musculo(104,-126,69,119)
      +11*musculo(42,-229,32,131)-9*musculo(0,-71,20,190);
  }
  return (frente?-1:1)*(d+relieve)*caida;
}
export function crearTorso(t,pecho){
  const cortes=[];
  for(let i=0;i<perfiles.length-1;i++){
    const a=perfiles[i][0],b=perfiles[i+1][0],n=Math.ceil((b-a)/16);
    for(let j=0;j<n;j++){
      const y=THREE.MathUtils.lerp(a,b,j/n);
      cortes.push([y/1000,...radios(y).map(r=>r/1000)]);
    }
  }
  cortes.push(perfiles.at(-1).map(n=>n/1000));
  const g=volumen(cortes,{segmentos:24,uv:(x,y,z,cara)=>{
    const frente=cara==='frente';
    return [(239+(frente?-1:1)*x*228)/1536,1-((frente?123:626)-y*240)/1024];
  }});
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*1000,y=p.getY(i)*1000;
    if(Math.abs(p.getZ(i))>1e-5) p.setZ(i,profundidad(x,y,p.getZ(i)<0)/1000);
  }
  g.computeVertexNormals();
  const torso=new THREE.Mesh(g,delinear(new THREE.MeshStandardMaterial({color:piel,roughness:.79})));
  torso.name='Torso';
  pecho.add(torso);
  // Surcos de inserción y luces de borde de anchura variable.
  function trazo(s,color,puntos,ancho,frente=true){
    const datos=[],indices=[];
    const curva=new THREE.SplineCurve(puntos.map(([x,y])=>new THREE.Vector2(x*s,y)));
    for(let i=0;i<=20;i++){
      const u=i/20,c=curva.getPoint(u),d=curva.getTangent(u);
      for(const k of [-1,1]){
        const r=k*(.08+ancho*Math.sin(Math.PI*u)**.65);
        const x=c.x-d.y*r,y=c.y+d.x*r;
        datos.push(x/1000,y/1000,(profundidad(x,y,frente)+(frente?-1.4:1.4))/1000);
      }
      const b=i*2;
      if(i)indices.push(b-2,b-1,b,b,b-1,b+1);
    }
    const cinta=new THREE.BufferGeometry();
    cinta.setAttribute('position',new THREE.Float32BufferAttribute(datos,3));
    if(!frente) indices.reverse();
    cinta.setIndex(indices);cinta.computeVertexNormals();t.pieza(pecho,cinta,color);
  }
  for(const s of [-1,1]){
    trazo(s,sombra,[[0,-8],[14,-44],[58,-61],[123,-72],[167,-59],[198,-22]],4.8);
    trazo(s,luz,[[33,39],[85,50],[130,42],[167,27]],4);
    trazo(s,medio,[[75,133],[68,95],[52,71],[15,55]],4);
    trazo(s,sombra,[[62,-266],[82,-301],[116,-326],[140,-358]],3);
    for(let j=0;j<3;j++){
      const y=-127-j*66;
      trazo(s,sombra,[[0,y+3],[28,y],[59,y+2],[83,y+24]],2.6);
      trazo(s,luz,[[18,y+39],[37,y+46],[68,y+41]],2.3);
    }
    for(let j=0;j<3;j++){
      const x=177-j*12,y=-75-j*34;
      trazo(s,medio,[[x,y],[x-19,y-20],[91,y-37]],4);
    }
    trazo(s,sombra,[[27,61],[91,-12],[142,-29],[190,4]],4,false);
    trazo(s,medio,[[34,-271],[68,-193],[77,-142],[132,-80]],4,false);
  }
  trazo(1,sombra,[[0,-73],[0,-122],[0,-178],[0,-253]],1.8);
  trazo(1,sombra,[[0,65],[0,-6],[0,-102],[0,-190]],2.4,false);
  t.ovalo(pecho,sombra,0,-.297,-.11,.006,.012,.004);
}
