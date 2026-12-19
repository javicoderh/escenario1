import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ISLAND, terrainHeight} from './island.js';

// Dos piezas sólidas. La base queda clavada y el poste cede sobre el pasador.
// Las mismas caras visibles sirven para elegir el blanco y golpear con el bastón.
function timber(name, build) {
  const parts=[];
  function add(shape,color,x,y,z,rx=0,ry=0,rz=0){
    const g=shape.index?shape.toNonIndexed():shape;
    if(shape!==g)shape.dispose();
    g.deleteAttribute('uv');
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const paint=new THREE.Color(color), n=g.attributes.position.count;
    const rgb=new Float32Array(3*n);
    for(let i=0;i<n;i++)paint.toArray(rgb,3*i);
    g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    parts.push(g);
  }
  build((w,h,d,...args)=>add(new THREE.BoxGeometry(w,h,d),...args),
    (r,h,...args)=>add(new THREE.CylinderGeometry(r,r,h,16),...args));
  const mesh=new THREE.Mesh(mergeGeometries(parts),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,flatShading:true}));
  for(const part of parts)part.dispose();
  mesh.name=name;
  return mesh;
}

export function createTrainingDummy(register) {
  const group=new THREE.Group();
  group.name='Muñeco de madera';
  group.position.set(ISLAND.x,terrainHeight(ISLAND.x,ISLAND.z),ISLAND.z);
  const wood=0xac6035, light=0xe19b53, dark=0x553024, rope=0xe5bc7b;
  const iron=0x24313d, red=0xbc3033, gold=0xefaf44, jade=0x117875;
  const side=Math.PI/2;
  const base=timber('Soporte de roble',(box,log)=>{
    log(.63,.19,dark,0,.04,0);
    log(.59,.07,wood,0,.16,0);
    log(.45,.14,iron,0,.23,0);
    log(.46,.032,gold,0,.278,0);
    for(const s of [-1,1]){
      box(.15,.56,.21,wood,s*.32,.33,0,0,0,s*.56);
      log(.084,.08,gold,s*.275,.44,.106,side);
    }
  });
  const post=timber('Poste de práctica',(box,log)=>{
    log(.175,1.64,dark,0,.78,0);
    log(.315,.84,wood,0,.84,0);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(.15,.76,.035,[0xb8703e,0xc58248,wood][i%3],.31*Math.sin(a),.84,.31*Math.cos(a),0,a);
    }
    log(.112,2.04,light,0,1.15,0,0,0,side);
    for(const level of [.48,1.24])log(.344,.09,dark,0,level,0);
    for(const s of [-1,1]){
      log(.127,.32,dark,s*.75,1.15,0,0,0,side);
      for(let i=0;i<5;i++)log(.136,.045,rope,s*(.64+i*.054),1.15,0,0,0,side);
      log(.142,.07,iron,s*.955,1.15,0,0,0,side);
      log(.147,.025,gold,s*.93,1.15,0,0,0,side);
      // Diana pintada en ambas caras, con el pasador de latón en el centro.
      for(const [i,tint] of [dark,rope,red,rope,red,gold].entries()){
        log(.337-i*.055,i===0 ? .085 : .018,tint,0,.87,s*(i===0 ? .336 : .372+i*.014),side);
      }
      for(const level of [.48,1.24]){
        log(.348,.026,gold,0,level+s*.033,0);
      }
    }
    for(let i=0;i<4;i++)log(.202,.04,rope,0,.23+i*.05,0);
    log(.218,.41,light,0,1.57,0);
    log(.223,.075,red,0,1.71,0);
    log(.225,.018,gold,0,1.75,0);
    log(.241,.10,jade,0,1.34,0);
    box(.106,.106,.045,gold,0,1.34,.24,0,0,Math.PI/4);
    for(const s of [-1,1])box(.132,.037,.048,dark,s*.091,1.565,.197,0,s*.36,s*.32);
    box(.14,.45,.045,jade,-.286,1.21,.135,.25,0,-.68);
    box(.127,.31,.045,jade,-.308,1.37,.11,.21,0,-1.22);
  });
  post.position.y=.29;
  group.add(base,post);
  group.visible=false;
  let unregister, age=0, hits=0, total=0, lastGesture=null;
  const angular=new THREE.Vector2(), tilt=new THREE.Vector2();
  const target={
    training:true,hp:Infinity,maxHp:Infinity,xp:0,armor:0,resistance:0,
    radius:.36,centerY:1.16,mass:90,
    x:group.position.x,y:group.position.y,z:group.position.z,
    onHit(damage,remaining,impact,secondary){
      total+=damage;
      age=0;
      // La posesión añade daño mágico al mismo contacto físico.
      if(secondary)return;
      hits++;
      lastGesture=impact?.gesture;
      const v=impact?.direction;
      const force=.85+1.6*(impact?.strength??.25);
      angular.x+=force*(v?.z??-1);
      angular.y-=force*(v?.x??.15);
      if(v && Math.abs(v.y)>.8)angular.x-=.7;
      angular.clampLength(0,3);
    },
  };
  return {group,
    get summary(){return {hits,damage:Math.round(total),lastGesture};},
    update(visible,dt){
      if(visible!==group.visible){
        group.visible=visible;
        if(visible)unregister=register(group,target);
        else {
          unregister?.();unregister=null;
          angular.set(0,0);tilt.set(0,0);
          post.rotation.set(0,0,0);post.material.emissiveIntensity=0;
          hits=total=0;lastGesture=null;
        }
      }
      if(!visible || dt<=0 || !hits)return;
      age+=dt;
      if(age>2.25){hits=total=0;lastGesture=null;}
      // Solución amortiguada en cada eje, incluso a bajas tasas de cuadros.
      const c=Math.cos(17*dt),s=Math.sin(17*dt),decay=Math.exp(-7*dt);
      for(const key of ['x','y']){
        const a=tilt[key],b=(angular[key]+7*a)/17;
        tilt[key]=decay*(a*c+b*s);
        angular[key]=decay*17*(b*c-a*s)-7*tilt[key];
      }
      post.rotation.set(tilt.x,0,tilt.y);
      post.material.emissive.setHex(0xff9943);
      post.material.emissiveIntensity=hits ? .65*(1-THREE.MathUtils.smoothstep(age,0,.14)) : 0;
    },
    dispose(){unregister?.();},
  };
}
