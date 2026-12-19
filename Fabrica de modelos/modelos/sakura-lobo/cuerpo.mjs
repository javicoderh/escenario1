import * as T from 'three';
import {madera,copas,altura} from './estructura.mjs';

const V=T.Vector3, tau=2*Math.PI;
function lote(grupo,nombre,grosor){
  const p=[],uv=[],c=[],caras=[];
  function vert(v,color,u,t){
    p.push(v.x,v.y,v.z);uv.push(u,t);c.push(color.r,color.g,color.b);
    return p.length/3-1;
  }
  function cerrar(){
    const g=new T.BufferGeometry();
    for(const [k,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(k,new T.Float32BufferAttribute(data,n));
    g.setIndex(caras);g.computeVertexNormals();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));
    mesh.name=nombre;mesh.userData.grosor=grosor;grupo.add(mesh);
  }
  return {vert,caras,cerrar};
}
const cafe=new T.Color(0x492d37),miel=new T.Color(0xd08b58);
function tallar({vert,caras},nudos,semilla){
  const grueso=nudos[0][3]>1,N=grueso?28:10;
  const ruta=new T.CatmullRomCurve3(nudos.map(p=>new V(...p)));
  const pasos=(nudos.length-1)*(grueso?4:2);
  let u=new V(1,0,0),anterior,dist=0,inicio;
  for(let j=0;j<=pasos;j++){
    const t=j/pasos,centro=ruta.getPoint(t),eje=ruta.getTangent(t);
    if(anterior)dist+=centro.distanceTo(anterior);
    anterior=centro;
    if(Math.abs(u.dot(eje))>.98)u.set(0,1,0);
    u.addScaledVector(eje,-u.dot(eje)).normalize();
    const v=new V().crossVectors(eje,u);
    const h=t*(nudos.length-1),k=Math.min(nudos.length-2,Math.floor(h));
    const r=T.MathUtils.lerp(nudos[k][3],nudos[k+1][3],h-k);
    for(let i=0;i<=N;i++){
      const a=i*tau/N;
      const giro=a+.26*Math.sin(t*5+semilla)+t*.72;
      const fibra=.6*Math.cos(5*a+semilla)+.4*Math.sin(9*a+t*5);
      const radio=r*(1+.14*fibra+.045*Math.sin(3*giro));
      const p=centro.clone().addScaledVector(u,radio*Math.cos(giro)).addScaledVector(v,radio*Math.sin(giro));
      const color=cafe.clone().lerp(miel,Math.max(.04,.43+.36*fibra+.13*Math.sin(2*giro)));
      const q=vert(p,color,i/N*(grueso?9:4),dist*.47+semilla);
      if(!i&&!j)inicio=q;
      if(i&&j)caras.push(q-N-2,q-N-1,q,q-N-2,q,q-1);
    }
  }
  const fin=inicio+pasos*(N+1);
  for(let i=1;i<N-1;i++)caras.push(inicio,inicio+i+1,inicio+i,fin,fin+i,fin+i+1);
}
const tonos=[0xffd2df,0xffb1c3,0xff8caa,0xf97799,0xffe2df].map(c=>new T.Color(c));
const oro=new T.Color(0xffc15a),rosa=new T.Color(0xae345e);
function sakura({vert,caras},p,normal,r,color,fase){
  const u=new V().crossVectors(normal,Math.abs(normal.y)>.9?new V(1,0,0):new V(0,1,0)).normalize();
  const v=new V().crossVectors(normal,u);
  const centro=vert(p.clone().addScaledVector(normal,r*.29),oro,0,0);
  const borde=[];
  for(let i=0;i<5;i++){
    const a=i*tau/5+fase;
    const punto=(x,y,z)=>p.clone().addScaledVector(u,r*(Math.cos(a)*y-Math.sin(a)*x))
      .addScaledVector(v,r*(Math.sin(a)*y+Math.cos(a)*x)).addScaledVector(normal,r*z);
    borde.push(vert(punto(0,.228,.135),oro,.6,.15));
    const pliegue=vert(punto(0,.58,.13),color,0,.58);
    const reverso=vert(punto(0,.57,-.04),color.clone().multiplyScalar(.72),0,.54);
    const contorno=[[0,.045,.085],[.35,.49,.19],[.39,.83,.35],[.16,1,.39],
      [0,.87,.31],[-.16,1,.39],[-.39,.8,.35],[-.32,.49,.19]];
    const ids=contorno.map(([x,y,z])=>vert(punto(x,y,z),color.clone().lerp(rosa,Math.max(0,.86-y)),1,y));
    for(let k=0;k<8;k++){
      const b=ids[k],c=ids[(k+1)%8];
      caras.push(pliegue,c,b,reverso,b,c);
    }
  }
  for(let i=0;i<5;i++)caras.push(centro,borde[i],borde[(i+1)%5]);
}
export function construir(grupo){
  const zonas=new Map();
  let seed=2611;
  const azar=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(const {zona,nudos} of madera){
    if(!zonas.has(zona))zonas.set(zona,lote(grupo,zona,zona==='Ramaje'?.035:.061));
    tallar(zonas.get(zona),nudos,azar()*12);
  }
  const flores=lote(grupo,'Pétalos',.012);
  const ramas=madera.filter(r=>r.zona==='Ramaje'||r.zona==='Cola').flatMap(r=>r.nudos);
  for(const [x,y,z,r] of copas){
    const centro=new V(x,y,z);
    let base,distancia=Infinity;
    for(const [a,b,c] of ramas){
      const d=(a-x)**2+(b-y)**2+(c-z)**2;
      if(d<distancia){base=[a,b,c,.14];distancia=d;}
    }
    if(distancia>.02)tallar(zonas.get('Ramaje'),[base,[x,y,z,.081]],azar());
    for(let j=0;j<13;j++){
      const h=1-2*(j+.5)/13,a=j*2.39996+z,l=Math.sqrt(1-h*h);
      const n=new V(Math.cos(a)*l,h,Math.sin(a)*l);
      const p=centro.clone().addScaledVector(n,r*(.72+.24*azar()));
      const tam=r*(.47+.23*azar());
      const color=tonos[Math.floor(azar()*tonos.length)].clone().multiplyScalar(.75+.27*h);
      sakura(flores,p,n,tam,color,tau*azar());
      const rama=zonas.get('Ramaje');
      const lateral=new V().crossVectors(n,new V(0,1,0)).normalize();
      const otro=new V().crossVectors(n,lateral);
      const arranque=[];
      for(let i=0;i<3;i++){
        const offset=lateral.clone().multiplyScalar(Math.cos(i*tau/3)).addScaledVector(otro,Math.sin(i*tau/3));
        arranque.push(rama.vert(centro.clone().addScaledVector(offset,.076),cafe,i/3,0));
        rama.vert(p.clone().addScaledVector(offset,.031),cafe,i/3,1);
      }
      for(let i=0;i<3;i++){
        const b=arranque[i],c=arranque[(i+1)%3];
        rama.caras.push(b,c,c+1,b,c+1,b+1);
      }
    }
  }
  for(const parte of zonas.values())parte.cerrar();
  flores.cerrar();
  // La escala se hornea para que el pivote quede en el terreno.
  const alto=new T.Box3().setFromObject(grupo,true).max.y;
  for(const pieza of grupo.children)pieza.geometry.scale(1,altura/alto,1);
}
export function prepararPose(){return ()=>{};}
