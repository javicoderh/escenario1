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

export function prepareSakuraSpot(model){
  const tree=model.grupo,parts=[],materials=new Set();
  const focus={value:new THREE.Vector3()},opening={value:0};
  tree.updateWorldMatrix(true,true);
  const bed=blossomBed(model.rig['Pétalos'].material);
  bed.position.copy(tree.worldToLocal(SAKURA_SPOT.position.clone()));
  bed.rotation.y=-tree.rotation.y;
  tree.add(bed);
  tree.traverse(o=>{
    if(!o.isMesh)return;
    if(!o.userData.noContact)parts.push(o);
    materials.add(o.material);
  });
  // El contorno es una segunda piel negra dibujada por el reverso. En una
  // rama recortada su cara opuesta quedaría expuesta dentro de la abertura.
  for(const m of materials){
    m.uniforms.spotCenter=focus;
    m.uniforms.spotRadius=opening;
    m.uniforms.spotInk={value:m.side===THREE.BackSide};
    m.vertexShader='varying vec3 spotWorld;\n'+m.vertexShader.replace('void main(){',
      'void main(){ spotWorld=(modelMatrix*vec4(mecer(position),1.)).xyz;');
    m.fragmentShader=`varying vec3 spotWorld;
      uniform vec3 spotCenter;
      uniform float spotRadius;
      uniform bool spotInk;
      `+m.fragmentShader.replace('void main(){',`void main(){
        if(spotRadius>0.){
          vec3 axis=normalize(cameraPosition-spotCenter);
          vec3 rel=spotWorld-spotCenter;
          float depth=dot(rel,axis);
          float radius=length(rel-axis*depth);
          if(spotInk && radius<spotRadius+.15) discard;
          float floorY=spotRadius>.9 ? -1.04 : -.55;
          if(depth>.18 && radius<spotRadius && rel.y>floorY) discard;
        }`);
    m.needsUpdate=true;
  }
  return {parts,update(actor,route){
    if(!route||route.mode==='approach'){opening.value=0;return;}
    focus.value.copy(actor);
    focus.value.y+=route.spot?.97:1.02;
    opening.value=route.spot?.79:1.17;
  }};
}
