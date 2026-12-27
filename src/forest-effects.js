import * as T from 'three';
import {groundHeight} from './island.js';
import {materialAviso} from '../Fabrica de modelos/lib/fauna-bosque.mjs';
import {disposeMeshes} from './world-guides.js';

// Proyectar el anuncio en la misma ladera que determina los apoyos.
export function groundMark(group,size){
  const u={radio:{value:1},medio:{value:0},arco:{value:0},fase:{value:0},forma:{value:0}};
  const resolution=Math.max(5,Math.ceil(size*3.5));
  const plane=new T.PlaneGeometry(2*size,2*size,resolution,resolution);
  plane.rotateX(-Math.PI/2);
  const m=materialAviso({uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false});
  m.forceSinglePass=true;
  const zone=new T.Mesh(plane,m);
  group.add(zone);zone.visible=false;zone.renderOrder=2;zone.frustumCulled=false;
  let moved=true;
  return {
    set(p,yaw,radius,shape,phase,width=0,angle=0){
      zone.visible=true;
      u.radio.value=radius;u.medio.value=width*.5;u.arco.value=angle*.5;
      u.fase.value=T.MathUtils.clamp(phase,0,1);u.forma.value=shape;
      if(!moved&&zone.position.x===p.x&&zone.position.z===p.z&&zone.rotation.y===yaw)return;
      moved=false;
      zone.position.set(p.x,0,p.z);zone.rotation.y=yaw;
      const pos=plane.attributes.position,c=Math.cos(yaw),s=Math.sin(yaw);
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),z=pos.getZ(i);
        pos.setY(i,(groundHeight(p.x+c*x+s*z,p.z-s*x+c*z)??0)+.043);
      }
      pos.needsUpdate=true;
    },
    hide(){zone.visible=false;},
    dispose(){zone.removeFromParent();plane.dispose();m.dispose();},
  };
}

export function missile(group,spit){
  const mesh=new T.Group(),geo=new T.IcosahedronGeometry(1,1);
  const pearl=new T.MeshBasicMaterial({color:spit?0x71e4ea:0xffda69,toneMapped:false});
  const trace=new T.MeshBasicMaterial({color:spit?0x27859e:0xff6983,transparent:true,opacity:.65,depthWrite:false});
  group.add(mesh);
  for(let i=0;i<5;i++){
    const part=new T.Mesh(geo,i?trace:pearl),r=(spit?.3:.075)*(1-i*.17);
    part.position.z=-i*.19;part.scale.set(r,r,spit?r:.44-i*.05);
    mesh.add(part);
  }
  return mesh;
}

export function flare(group,p,magic){
  const sparks=new T.Group();
  const brush=new T.OctahedronGeometry(1),paint=new T.MeshBasicMaterial({color:0xfffbea,toneMapped:false});
  group.add(sparks);sparks.position.copy(p);
  for(let i=0;i<9;i++){
    const piece=new T.Mesh(brush,paint);
    piece.rotation.z=i*2.4;
    piece.rotation.y=i*1.75;
    sparks.add(piece);
  }
  let age=0;
  return dt=>{
    age+=dt;
    if(age>=.22){sparks.removeFromParent();disposeMeshes(sparks);return false;}
    if(age>.08)paint.color.setHex(magic?0x64fff5:0xff823e);
    const u=age/.22;
    for(const [i,piece] of sparks.children.entries()){
      piece.scale.set(.046*(1-u),.31*(1-u),.036*(1-u));
      piece.position.set(.54*u*Math.cos(i*2.4),u*(.93*(i%3)-.59)-u*u*.45,.52*u*Math.sin(i*2.4));
    }
    return true;
  };
}
