import * as THREE from 'three';
import {SAKURA_SPOT} from './sakura-route.js';

// Flores pequeñas al borde del asiento. El mismo material del árbol da el
// pliegue, el borde ciruela y el centro de polen a cada uno de los pétalos.
function blossomBed(material){
  const positions=[],colors=[],uv=[],indices=[];
  const palette=[0xffaec6,0xffdae5,0xf780a4,0xffb3c2,0xffe4e1].map(c=>new THREE.Color(c));
  const center=new THREE.Vector3(),normal=new THREE.Vector3(),along=new THREE.Vector3();
  const across=new THREE.Vector3(),p=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  const noise=i=>(.61803398875*i)%1;
  for(let i=0;i<148;i++){
    const a=i*2.399963,side=Math.sin(a),front=Math.cos(a);
    const r=.42+.79*noise(7*i+12),size=.145+.145*noise(i*13);
    const rim=THREE.MathUtils.smoothstep(r,.63,1.16);
    const height=.24+.13*noise(i*31)+rim*(.49-.43*front);
    center.set(r*side,height,r*front);
    normal.set(.45*side,.78-.34*rim,.55+.32*front).normalize();
    along.crossVectors(normal,up).normalize().applyAxisAngle(normal,a);
    const color=palette[i%palette.length];
    for(let j=0;j<5;j++){
      along.applyAxisAngle(normal,Math.PI*.4);
      across.crossVectors(along,normal);
      const base=positions.length/3;
      for(const [x,y,z,u] of [[0,.51,.13,0],[0,0,0,0],[.38,.47,.15,1],[.36,.86,.27,1],
        [.14,1,.32,1],[0,.87,.26,1],[-.14,1,.32,1],[-.36,.86,.27,1],[-.38,.47,.15,1]]){
        p.copy(center).addScaledVector(along,size*y).addScaledVector(across,size*x).addScaledVector(normal,size*z);
        positions.push(...p.toArray());colors.push(color.r,color.g,color.b);uv.push(u,y);
      }
      for(let k=1;k<=8;k++)indices.push(base,base+k,base+k%8+1);
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [name,values,n] of [['position',positions,3],['color',colors,3],['uv',uv,2]]){
    g.setAttribute(name,new THREE.Float32BufferAttribute(values,n));
  }
  g.setIndex(indices);g.computeVertexNormals();
  const bed=new THREE.Mesh(g,material);
  bed.name='Flores del lomo';
  return bed;
}

// El asiento tiene una abertura fija entre racimos. Desplazar cada flor
// completa hacia el borde más cercano sin modificar sus pétalos ni la madera.
function frameSeat(mesh,seat){
  const {geometry}=mesh,points=geometry.attributes.position;
  const flowerSize=1+5*11; // Centro y cinco pétalos de sakura-lobo/cuerpo.mjs.
  const bounds=new THREE.Box3(),p=new THREE.Vector3();
  for(let i=0;i+flowerSize<=points.count;i+=flowerSize){
    bounds.makeEmpty();
    for(let j=i;j<i+flowerSize;j++){
      p.fromBufferAttribute(points,j).sub(seat);
      // El lobo está girado 90° y la cámara del asiento mira al frente.
      bounds.expandByPoint(p.set(p.z,p.y+.23*p.x,-p.x));
    }
    const {min,max}=bounds;
    if(max.z<0||min.z>4.95)continue;
    const left=max.x+.69,right=.69-min.x,up=1.67-min.y,down=max.y-.34;
    const d=Math.min(left,right,up,down);
    if(d<=0)continue;
    const dy=d===up?d:d===down?-d:0;
    const dz=dy?0:d===left?-d:d;
    for(let j=i;j<i+flowerSize;j++){
      points.setY(j,points.getY(j)+dy);
      points.setZ(j,points.getZ(j)+dz);
    }
  }
  points.needsUpdate=true;
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

export function prepareSakuraSpot(model){
  const tree=model.grupo,parts=[];
  tree.updateWorldMatrix(true,true);
  const seat=tree.worldToLocal(SAKURA_SPOT.position.clone());
  frameSeat(model.rig['Pétalos'],seat);
  const bed=blossomBed(model.rig['Pétalos'].material);
  bed.position.copy(seat);
  bed.rotation.y=-tree.rotation.y;
  tree.add(bed);
  tree.traverse(o=>{
    if(o.isMesh&&!o.userData.noContact)parts.push(o);
  });
  return {parts};
}
