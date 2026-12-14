import * as THREE from 'three';

// Una cinta de sección triangular sigue posiciones reales en el mundo.
// El historial se reinicia cuando se reutiliza una instancia de la reserva.
export function createWake(group,color,width){
  const count=14,history=Array.from({length:count},()=>new THREE.Vector3());
  const g=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(count*9,3);
  const rgb=[],index=[];
  for(let j=0;j<count;j++)for(let k=0;k<3;k++){
    const i=j*3+k,n=j*3+(k+1)%3;
    const fade=(1-j/(count-1))**2;
    rgb.push(fade,fade,fade);
    if(j)index.push(i-3,n-3,i,n-3,n,i);
  }
  g.setAttribute('position',p);g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.setIndex(index);
  const mat=new THREE.MeshBasicMaterial({color,vertexColors:true,side:THREE.DoubleSide,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,forceSinglePass:true});
  const mesh=new THREE.Mesh(g,mat);mesh.name='Estela de energía';mesh.visible=false;mesh.frustumCulled=false;
  mesh.userData.noContact=true;group.add(mesh);
  const axis=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),x=new THREE.Vector3(),y=new THREE.Vector3(),point=new THREE.Vector3();
  let last=-Infinity;
  return {reset(){mesh.visible=false;last=-Infinity;},
    push(pos,t,opacity){
      if(t-last>.12||history[0].distanceToSquared(pos)>10){
        for(const h of history)h.copy(pos);
      }else if(t-last<.012)return;
      last=t;
      for(let j=count-1;j>0;j--)history[j].copy(history[j-1]);
      history[0].copy(pos);
      mat.opacity=opacity;mesh.visible=true;
      for(let j=0;j<count;j++){
        axis.subVectors(history[Math.max(0,j-1)],history[Math.min(count-1,j+1)]).normalize();
        if(axis.lengthSq()<.001)axis.set(0,0,1);
        x.crossVectors(up,axis);
        if(x.lengthSq()<.001)x.set(1,0,0);
        x.normalize();y.crossVectors(axis,x);
        const r=width*(1-j/count);
        for(let k=0;k<3;k++){
          const a=k*Math.PI*2/3+j*.17+t*5;
          point.copy(history[j]).addScaledVector(x,r*Math.cos(a)).addScaledVector(y,r*Math.sin(a));
          p.setXYZ(j*3+k,point.x,point.y,point.z);
        }
      }
      p.needsUpdate=true;
    }};
}
