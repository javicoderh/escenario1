import * as T from 'three';
import {articulacion,volumen} from '../../lib/construccion.mjs';
import {taller} from '../../lib/taller.mjs';

export const lados=[['L',-1],['R',1]];
export const jade=0x268477,verde=0x49a58b,sombra=0x15565b,menta=0xb1d69f,
  turquesa=0x12d5bc,mar=0x0b9f99,marfil=0xffefbb,oro=0xf5aa27,sol=0xffda49,
  cobre=0xa35c22,tinta=0x121c32,negro=0x253348,indigo=0x2a2952,lila=0x484376;
const v=([x,y,z])=>new T.Vector3(x,y,z);
export function herramientas(){
  const t=taller(null),rig={};
  // Todas las medidas del esculpido están en milímetros.
  function eje(p,n,x=0,y=0,z=0){
    const a=articulacion(p,n,x/1000,y/1000,z/1000);
    a.isBone=true;
    return rig[n]=a;
  }
  function masa(p,c,filas,n=10){
    t.pieza(p,volumen(filas.map(f=>f.map(a=>a/1000)),{segmentos:n}),c);
  }
  function oval(p,c,x,y,z,w,h,d,rz=0,ry=0,lit=false,seg=12){
    t.pieza(p,new T.SphereGeometry(1,seg,Math.ceil(seg*.67)).scale(w,h,d)
      .rotateZ(rz).rotateY(ry).translate(x,y,z).scale(.001,.001,.001),c,lit);
  }
  function malla(p,c,pts,idx,lit=false){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
    g.setIndex(idx);g.scale(.001,.001,.001);g.computeVertexNormals();
    t.pieza(p,g,c,lit);
  }
  // Anillos normales a la trayectoria con sección oval, cierre y radio por estación.
  function asta(p,c,filas,n=8,lit=false){
    const pts=[],idx=[],ruta=filas.map(v),u=new T.Vector3(0,0,1),b=new T.Vector3();
    for(const [j,o] of ruta.entries()){
      const a=ruta[Math.min(j+1,ruta.length-1)].clone().sub(ruta[Math.max(0,j-1)]).normalize();
      if(Math.abs(u.dot(a))>.97)u.set(1,0,0);
      u.addScaledVector(a,-u.dot(a)).normalize();
      b.crossVectors(a,u);
      const [,,,r,h=r]=filas[j];
      for(let i=0;i<n;i++){
        const f=i*2*Math.PI/n,k=j*n+i,l=j*n+(i+1)%n;
        pts.push(o.clone().addScaledVector(u,r*Math.cos(f)).addScaledVector(b,h*Math.sin(f)).toArray());
        if(j)idx.push(k-n,l-n,k,k,l-n,l);
      }
    }
    const end=(ruta.length-1)*n;
    for(let i=1;i<n-1;i++)idx.push(0,i+1,i,end,end+i,end+i+1);
    malla(p,c,pts,idx,lit);
  }
  function linea(p,c,r,pts,lit=false){asta(p,c,pts.map(a=>[...a,r]),5,lit);}
  function chapa(p,c,pts,z,d=4,lit=false,curva){
    t.hoja(p,c,pts.map(([x,y])=>[x/1000,y/1000]),z/1000,d/1000,lit,
      curva?(x,y)=>curva(x*1000,y*1000)/1000:undefined);
  }
  function rayo(p,x,y,z,s,k=1){
    chapa(p,sol,[[1,45],[-25,-4],[-5,-2],[-18,-49],[28,12],[6,9],[25,45]]
      .map(([a,b])=>[x+a*s*k,y+b*k]),z,4,true);
  }
  return {t,rig,eje,masa,oval,malla,asta,linea,chapa,rayo};
}
