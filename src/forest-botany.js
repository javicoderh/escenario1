import * as T from 'three';
import {seeded} from './forest-craft.js';

// Tramas radiales de corteza, grupos de hojas y flores. Todos los colores
// están pintados por vértice para mantener la veta durante las ráfagas.
function surface(){
  const points=[],colors=[],faces=[];
  function vertex(p,c,k=1){
    points.push(...p);colors.push(c.r*k,c.g*k,c.b*k);
    return points.length/3-1;
  }
  function stem(a,b,r1,r2,color,n=6){
    const base=new T.Vector3(...a),dir=new T.Vector3(...b).sub(base).normalize();
    const side=new T.Vector3(dir.y,-dir.x,0).normalize();
    const across=new T.Vector3().crossVectors(dir,side);
    for(let i=0;i<n;i++){
      const angle=i/n*Math.PI*2;
      const shift=side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(across,Math.sin(angle));
      const j=vertex(base.clone().addScaledVector(shift,r1).toArray(),color,.54+.17*(i%3));
      vertex(new T.Vector3(...b).addScaledVector(shift,r2).toArray(),color,1.17);
      const next=i===n-1?j-2*i:j+2;
      faces.push(j,next,j+1,j+1,next,next+1);
    }
  }
  function leaf(a,b,width,angle,color){
    const cx=(a[0]+b[0])*.5,cz=(a[2]+b[2])*.5,h=(a[1]+b[1])*.5+width*.44;
    const x=width*Math.cos(angle),z=width*Math.sin(angle);
    const i=vertex(a,color,.53);
    vertex([cx-x,h,cz-z],color,.94);vertex(b,color,1.38);vertex([cx+x,h,cz+z],color);
    faces.push(i,i+1,i+2,i,i+2,i+3);
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(faces);g.computeVertexNormals();return g;
  }
  return {vertex,stem,leaf,faces,finish};
}

export function treeGeometry(fine,pine){
  const rnd=seeded(pine?419:122);
  const bark=surface(),leaves=surface();
  const wood=new T.Color('#553542'),gold=new T.Color('#996058');
  const a=[0,-.62,0],b=[.23,2.4,-.31],c=pine?[0,6,0]:[-.53,4.3,.14];
  const end=pine?[.22,11,0]:[.39,6.7,-.28];
  bark.stem(a,b,.86,.52,wood);bark.stem(b,c,.53,.37,wood);bark.stem(c,end,.38,.09,wood);
  if(fine)for(let i=0;i<8;i++){
    const phi=i*2.4;
    bark.stem([0,1,0],[2.3*Math.sin(phi),-.29,2.3*Math.cos(phi)],.42,.12,wood);
  }
  function tuft(x,y,z,w,h,n,k){
    const tone=new T.Color(k,k,k),ring=[];
    const top=leaves.vertex([x+.12*w,y+h,z],tone,1.35);
    const base=leaves.vertex([x,y-h*.64,z],tone,.41);
    for(let i=0;i<n;i++){
      const t=i*Math.PI*2/n,r=w*(.91+.18*Math.sin(i*17.9+y));
      const p=[x+Math.sin(t)*r,y+Math.sin(5*t)*h*.16,z+Math.cos(t)*r*.78];
      ring.push(leaves.vertex(p,tone,.82+.14*Math.sin(i)));
      if(fine)for(let j=0;j<4;j++){
        const q=t+j*.31,s=.2+.13*j;
        leaves.leaf(p,[p[0]+s*Math.sin(q),p[1]+.5*Math.cos(6*i+j),p[2]+s*Math.cos(q)],.22,q,tone);
      }
    }
    for(let i=0;i<n;i++){
      const u=ring[i],v=ring[(i+1)%n];
      leaves.faces.push(top,u,v,base,v,u);
    }
  }
  if(pine){
    for(let i=0;i<6;i++)tuft(.16,3.1+i*1.35,0,2.55-i*.36,2.5,fine?13:7,.55+i*.12);
  }else{
    for(let i=0;i<8;i++){
      const t=i*2.4,r=2.9+.9*Math.cos(i*3.2),x=r*Math.sin(t),z=r*Math.cos(t);
      const y=4.5+i*.36+.31*Math.sin(i*19);
      const joint=[x*.73,y-1.19,z*.63],tip=[x,y,z];
      bark.stem(i<4?b:c,joint,.27,.15,wood,5);
      bark.stem(joint,tip,.16,.07,gold,4);
      tuft(x,y,z,2.36,1.38,fine?10:5,.59+i*.066);
      if(fine)for(let j=-1;j<=1;j++){
        const q=t+j*1.78,p=[x+1.66*Math.sin(q),y+.52*Math.cos(q),z+1.61*Math.cos(q)];
        bark.stem(joint,p,.094,.031,wood,4);
        tuft(...p,1.36,.78,8,.65+.46*rnd());
      }
    }
    tuft(.19,7.71,0,2.81,1.31,fine?12:6,1.13);
  }
  return {trunk:bark.finish(),crown:leaves.finish()};
}

export function meadowGeometry(flower){
  const s=surface(),white=new T.Color('white'),green=new T.Color('#579850');
  if(flower){
    s.stem([0,-.06,0],[.08,.82,0],.022,.012,green,3);
    for(let i=0;i<6;i++){
      const q=i*Math.PI/3;
      s.leaf([.08,.81,0],[.08+.19*Math.sin(q),.96,.19*Math.cos(q)],.09,-q,white);
    }
    s.stem([.08,.81,0],[.08,.95,0],.075,.035,new T.Color(1.8,1.3,.37),4);
  }else for(let i=0;i<7;i++){
    const q=i*2.4,x=.18*Math.sin(q),z=.18*Math.cos(q);
    s.leaf([x,-.11,z],[x*2.4,.57+.06*i,z*2.1],.094,-q,white);
  }
  return s.finish();
}
