import { BufferGeometry, Float32BufferAttribute, MathUtils, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { supportHeight } from './shaman-feet.js';

// Una sola malla transparente para la penumbra del cuerpo y las dos huellas.
// Sigue el relieve y queda fuera de la jerarquía de selección del personaje.
export function createShamanShadow(actor) {
  const points = [actor, actor.getObjectByName('FootL'), actor.getObjectByName('FootR')];
  const geometry = new BufferGeometry(), indices = [];
  const sides = 16, rings = 4, count = sides * rings + 1;
  const positions = new Float32BufferAttribute(new Float32Array(points.length*count*3),3);
  const colors = new Float32BufferAttribute(new Float32Array(points.length*count*4),4);
  const radial = [];
  for(let j=0;j<count;j++) {
    const radius = Math.ceil(j/sides)/rings, angle = (j-1)*2*Math.PI/sides;
    radial.push([radius*Math.cos(angle),radius*Math.sin(angle),(1-radius*radius)**2]);
    if(!j)continue;
    for(let i=0;i<points.length;i++) {
      const index=i*count+j, next=j%sides?index+1:index+1-sides;
      if(j<=sides)indices.push(i*count,next,index);
      else indices.push(index-sides,next,index,index-sides,next-sides,next);
    }
  }
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',colors);
  geometry.setIndex(indices);
  const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0x181323,vertexColors:true,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  mesh.name='Sombra de contacto';
  mesh.visible=false;
  mesh.frustumCulled=false;
  mesh.userData.noContact=true;
  mesh.raycast=()=>{};
  const center=new Vector3();
  function update(enabled) {
    const base=enabled ? supportHeight(actor.position.x,actor.position.z) : null;
    mesh.visible=base!==null && actor.position.y-base<3.2;
    if(!mesh.visible)return;
    // El GLB del dragón puede terminar de cargar después de crear la escena.
    points[1]??=actor.getObjectByName('FootL');
    points[2]??=actor.getObjectByName('FootR');
    if(!points[1]||!points[2]){mesh.visible=false;return;}
    const yaw=2*Math.atan2(actor.quaternion.y,actor.quaternion.w);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    points.forEach((bone,i)=>{
      if(i)bone.localToWorld(center.set(0,-.163,-.065));
      else center.copy(actor.position);
      const floor=supportHeight(center.x,center.z)??base;
      const height=Math.max(0,center.y-floor);
      const alpha=(i ? .48 : .32)*(1-MathUtils.smoothstep(height,0,i ? .40 : 3.2));
      const width=i ? .15 : .55+height*.09, depth=i ? .25 : .42+height*.08;
      for(let j=0;j<count;j++) {
        const [u,v,opacity]=radial[j], index=i*count+j;
        const x=center.x+u*width*c+v*depth*s, z=center.z-u*width*s+v*depth*c;
        const y=supportHeight(x,z);
        const supported=y!==null && Math.abs(y-floor)<.32;
        positions.setXYZ(index,x,(supported?y:floor)+.008,z);
        colors.setXYZW(index,1,1,1,supported?alpha*opacity:0);
      }
    });
    positions.needsUpdate=colors.needsUpdate=true;
  }
  return {mesh,update};
}
