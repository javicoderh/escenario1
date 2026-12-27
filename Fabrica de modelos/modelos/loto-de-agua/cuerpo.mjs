import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sampleSeaWind } from '../../../src/ocean-waves.js';

const TAU = Math.PI * 2;
const mix = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;
export const base = .24;
export const CENTRO = base+.82;
/** A closed, cupped petal with rounded edges, a fine tip and smooth skinning. */
export function createPetalGeometry({ length, width, phase, segments = 18, rows = 96, columns = 24 }) {
  const positions = [], uvs = [], indices = [], skinIndices = [], weights = [], colors = [];
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const envelope = Math.pow(Math.max(0, Math.sin(Math.PI * t)), .69);
    const halfWidth = .004 + width * envelope * (1 - .22 * t);
    const thickness = .0015 + .046 * envelope * (1 - .64 * t);
    const cup = .32 * envelope * (1 - .19 * t);
    const bonePosition = t * segments;
    const bone = Math.min(Math.floor(bonePosition), segments - 1);
    const weight = bonePosition - bone;
    for (let col = 0; col <= columns; col++) {
      const angle = col / columns * TAU;
      const s = Math.cos(angle), side = Math.sin(angle);
      const unevenEdge = 1 + .045 * Math.sin(t * 19 + phase + s * 2) * envelope;
      positions.push(
        s * halfWidth * unevenEdge,
        side * thickness + s * s * cup + .012 * Math.sin(t * 25 + s * 5 + phase) * s * s * envelope,
        t * length,
      );
      uvs.push((s + 1) / 2, t);
      skinIndices.push(bone, bone + 1, 0, 0);
      weights.push(1 - weight, weight, 0, 0);
      const shade = side < 0 ? .80 : 1;
      colors.push(shade, shade * (side < 0 ? .96 : 1), shade);
    }
  }
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const a = row * (columns + 1) + col, b = a + columns + 1;
    indices.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const end = rows * (columns + 1);
  for (let col = 1; col < columns - 1; col++) {
    indices.push(0, col + 1, col, end, end + col, end + col + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Weld the normal of the duplicated seam, preventing a visible longitudinal line.
  const normal = geometry.attributes.normal, n = new THREE.Vector3();
  for (let row = 0; row <= rows; row++) {
    const a = row * (columns + 1), b = a + columns;
    n.set(normal.getX(a) + normal.getX(b), normal.getY(a) + normal.getY(b), normal.getZ(a) + normal.getZ(b)).normalize();
    normal.setXYZ(a, n.x, n.y, n.z); normal.setXYZ(b, n.x, n.y, n.z);
  }
  return geometry;
}

function makePetal(config, material) {
  const segments = config.segments ?? 18;
  const geometry = createPetalGeometry({ ...config, segments });
  const mesh = new THREE.SkinnedMesh(geometry, material);
  const bones = [];
  for (let i = 0; i <= segments; i++) {
    const bone = new THREE.Bone();
    bone.position.z = i === 0 ? 0 : config.length / segments;
    if (i) bones[i - 1].add(bone);
    bones.push(bone);
  }
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  // Posed bounds vary continuously; skip the small rest-pose bounding sphere.
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  const pivot = new THREE.Group();
  pivot.rotation.y = config.angle;
  pivot.position.set(Math.sin(config.angle) * config.radius, config.height, Math.cos(config.angle) * config.radius);
  pivot.add(mesh);
  return { ...config, mesh, pivot, bones, flex:0, speed:0, sway:0, lateral:0 };
}

// Positive slope and curvature from the shallow base to the lifted tip.
// Share this profile with the distant mesh to avoid reversing the cup at LOD changes.
export function alturaAbierta(t,layer,ripple=0) {
  const t2=t*t;
  return (.10+.20*layer)*t + (.47+.37*layer+ripple)*t2 + (.29+.06*layer)*t2*t2*t2;
}

export function alturaMedia(t,layer,ripple=0) {
  return (1.96+layer*.29+ripple*2)*t - .42*t*(1-t);
}

// Radial and vertical coordinates relative to the calyx. The three profiles
// share each petal's attachment and preserve a closed seam at the bud's tip.
export function profile(p, t, a, b, out) {
  const { layer, phase, length } = p;
  const arch = Math.sin(Math.PI*t), ripple = Math.sin(phase)*.07;
  const budR = (.95-layer*.19)*arch*(1.08-.38*t) - p.radius*t;
  const budY = (2.96 + layer*.09 + ripple)*t;
  const cupR = (1.66 - layer*.49 + ripple)*t + (.42 + .04*layer)*arch;
  const cupY = alturaMedia(t,layer,ripple);
  const openR = length*t;
  const openY = alturaAbierta(t,layer,ripple);
  const tip = t*t;
  out.set((p.sway + .052*Math.sin(phase)*a)*tip,
    mix(mix(budY,cupY,a),openY*(p.curl??1),b) - p.flex*tip*b,
    mix(mix(budR,cupR,a),openR,b) + p.flex*tip*(1-b));
}

export function* disenoCorolas() {
  let index=0;
  for (let layer=0;layer<3;layer++) {
    const count=[9,9,7][layer];
    for(let i=0;i<count;i++){
      const phase=++index*2.39996;
      yield {
        layer, phase, angle:i*TAU/count+[.04,.38,.14][layer]+.03*Math.sin(phase),
        radius:.18+layer*.045, height:base+layer*.085,
        length:[3.12,2.44,1.61][layer]+.06*Math.sin(phase),
        width:[1.12,1.03,.91][layer],
      };
    }
  }
}

export function corolas(materials,detail='high') {
  const petals=[];
  for (const design of disenoCorolas()) {
    const p=makePetal({
      ...design, ...(detail==='high'?{rows:68,columns:20}:{rows:22,columns:10,segments:8}),
    },materials[petals.length%materials.length]);
    p.mesh.name='Pétalo '+(petals.length+1);
    p.pivot.name='Inserción '+(petals.length+1);
    petals.push(p);
  }
  return petals;
}

// Drag is proportional to signed wind speed squared. Each lamina is a
// damped cantilever. Successive bone frames follow its bent center line.
const here=new THREE.Vector3(),next=new THREE.Vector3(),delta=new THREE.Vector3();
const orientation=new THREE.Quaternion(),inverse=new THREE.Quaternion(),rotation=new THREE.Euler();
export function posarPetalo(p,charge,time,dt,wind,variety) {
  const {bones,layer,phase,angle}=p;
  const c=THREE.MathUtils.clamp(charge + charge*(1-charge)*(.16-layer*.16),0,1);
  const a=smooth(c,0,.5), b=smooth(c,.5,1);
  const sa=Math.sin(angle),ca=Math.cos(angle);
  const along=wind.x*sa+wind.z*ca, cross=wind.x*ca-wind.z*sa;
  const breeze=time*2.36+phase+(variety?.phase??0);
  const drag=(.12+.88*c)*(.86+.14*Math.sin(phase))*(1-layer*.17);
  const omega=6.4+layer*1.3+.7*Math.cos(phase);
  const flutter=(.058*Math.sin(breeze)+.021*Math.sin(2.1*breeze))*Math.min(1,Math.hypot(wind.x,wind.z)/4);
  const bend=drag*(.0051*along*Math.abs(along)+flutter);
  const twist=drag*(.0046*cross*Math.abs(cross)+flutter*.72);
  if(dt<0 || dt>.35){p.flex=p.speed=p.sway=p.lateral=0;}
  for(let rest=Math.min(dt,.2);rest>0;){
    const h=Math.min(rest,1/90);rest-=h;
    p.speed+=(omega*omega*(bend-p.flex)-1.15*omega*p.speed)*h;
    p.lateral+=(omega*omega*(twist-p.sway)-1.05*omega*p.lateral)*h;
    p.flex+=h*p.speed;p.sway+=h*p.lateral;
  }
  p.pivot.scale.x=mix(mix(.46,.77,a),1,b)*(1+((variety?.width??1)-1)*a);
  p.curl=variety?.curl??1;
  const n=bones.length-1;
  inverse.identity();
  for(let i=0;i<=n;i++){
    const t=i/n;
    profile(p,t,a,b,here);
    profile(p,t+.001,a,b,next);
    delta.subVectors(next,here);
    const pitch=-Math.atan2(delta.y,delta.z);
    rotation.set(pitch,Math.atan2(delta.x,Math.hypot(delta.y,delta.z)),
      (.08*Math.sin(phase)*c+p.sway+.56*flutter*drag*Math.sin(breeze-2.1*t))*t*t,'XYZ');
    orientation.setFromEuler(rotation);
    const bone=bones[i];
    if(i>0){
      profile(p,(i-1)/n,a,b,next);
      bone.position.subVectors(here,next).applyQuaternion(inverse);
    }
    bone.quaternion.multiplyQuaternions(inverse,orientation);
    inverse.copy(orientation).invert();
  }
}

export function brisaLocal(group) {
  const wind={},inv=new THREE.Quaternion(),local=new THREE.Vector3();
  return time=>{
    sampleSeaWind(time,wind);
    group.getWorldQuaternion(inv).invert();
    local.set(wind.x,0,wind.z).applyQuaternion(inv);
    return local;
  };
}

// Bake repeated stamens, seeds and sepals into one surface per attachment.
export function construirCentro() {
  const parts=[];
  function add(g,color) {
    const tint=new THREE.Color(color),colors=[];
    for(let i=0;i<g.attributes.position.count;i++)colors.push(tint.r,tint.g,tint.b);
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    parts.push(g);
  }
  function surface(name) {
    const obj=new THREE.Mesh(mergeGeometries(parts),new THREE.MeshStandardMaterial({vertexColors:true}));
    obj.name=name;
    for(const g of parts)g.dispose();
    parts.length=0;
    return obj;
  }
  function ball(x,y,z,w,h,color) {
    add(new THREE.SphereGeometry(1,9,6).scale(w,h,w).translate(x,y,z),color);
  }
  ball(0,.21,0,.27,.21,0x6e9b30);
  for(let j=0;j<8;j++){
    const a=TAU*j/8;
    const g=new THREE.SphereGeometry(1,12,9);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const t=pos.getY(i)*.5+.5;
      pos.setXYZ(i,pos.getX(i)*.285*(1.24-t),.10+t*.84,
        .15+.81*t+pos.getZ(i)*.105+.085*Math.sin(Math.PI*t));
    }
    g.computeVertexNormals();
    add(g.rotateY(a),j%2?0x80ac36:0x699627);
  }
  const sepals=surface('Sépalos');
  add(new THREE.CylinderGeometry(.48,.205,.46,40).translate(0,.57,0),0xe69a22);
  add(new THREE.TorusGeometry(.463,.026,6,44).rotateX(Math.PI/2).translate(0,.80,0),0xffdd61);
  for(let i=0;i<9;i++){
    const a=TAU*i/8,r=i?.308:0,x=Math.sin(a)*r,z=Math.cos(a)*r;
    ball(x,.803,z,.079,.025,0x9b4c15);
    ball(x,.822,z,.048,.016,0xeb9c19);
  }
  for(let i=0;i<60;i++){
    const a=i*2.39996,r=.50+(i%5)*.051,h=.58+.17*Math.sin(a*4)**2+(1-(i%5)/5)*.17;
    const x=Math.sin(a),z=Math.cos(a);
    const axis=new THREE.Vector3(x*(r-.20),h-.15,z*(r-.20));
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.clone().normalize());
    add(new THREE.CylinderGeometry(.015,.029,axis.length(),5).applyQuaternion(q)
      .translate(x*(r+.20)/2,(h+.15)/2,z*(r+.20)/2),0xffc844);
    ball(x*r,h,z*r,.039,.061,i%3?0xffcc43:0xffe885);
  }
  const disk=surface('Receptáculo de oro');
  disk.position.y=base;
  return [sepals,disk];
}
