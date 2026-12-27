import * as THREE from 'three';
import { alturaAbierta, alturaMedia } from './cuerpo.mjs';

// Shared mesh with corresponding vertices for the three shapes, even at the horizon.
export function corolasLejanas(max) {
  const bud=[],cup=[],open=[],rgb=[],faces=[];
  const put=(p,r,h,a,w)=>p.push((Math.sin(a)*r+Math.cos(a)*w)/6.72,h/6.72,(Math.cos(a)*r-Math.sin(a)*w)/6.72);
  for(let layer=0;layer<2;layer++)for(let i=0;i<8;i++){
    const angle=(i+layer*.5)*Math.PI/4;
    for(let j=0;j<=5;j++){
      const t=j/5,arch=Math.sin(t*Math.PI),w=.009+arch**.7;
      for(let k=-1;k<=1;k++){
        const id=bud.length/3,root=.18*(1-t);
        put(bud,root+arch*(.83-layer*.23),1.23+(2.98+.17*layer)*t,angle,k*w*.46);
        put(cup,root+t*(1.85-layer*.55)+.48*arch,1.23+alturaMedia(t,layer*1.55)+arch*.19*k*k,angle,k*w*.78);
        put(open,.18+t*(3.16-layer*1.03),1.23+alturaAbierta(t,layer*1.55)+arch*.29*k*k,angle,k*w);
        const light=.51+.4*t+.09*layer;
        rgb.push(light,light,light);
        if(j&&k>-1)faces.push(id-4,id-3,id,id-4,id,id-1);
      }
    }
  }
  // A short green stem and the golden seed head keep the distant bloom
  // attached to the same waterline as the articulated model.
  for(let ring=0;ring<2;ring++)for(let i=0;i<=10;i++){
    const a=i*Math.PI/5;
    for(let end=0;end<=1;end++){
      const id=rgb.length/3;
      if(ring===0) {
        for(const target of [bud,cup,open])put(target,.126,end*1.28,a,0);
        rgb.push(.075,.25,.039);
      } else {
        put(bud,end*.22,1.65,a,0);
        put(cup,end*.42,1.85,a,0);
        put(open,end*.61,2.05,a,0);
        rgb.push(1,.55,.04);
      }
      if(i&&end)faces.push(id-3,id-2,id,id-3,id,id-1);
    }
  }
  const g=new THREE.BufferGeometry();
  for (const [name,list] of Object.entries({position:bud,medio:cup,abierto:open,color:rgb})){
    g.setAttribute(name,new THREE.Float32BufferAttribute(list,3));
  }
  g.setIndex(faces);
  const charge=new THREE.InstancedBufferAttribute(new Float32Array(max),1).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('carga',charge);
  const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,toneMapped:false});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 medio, abierto; attribute float carga;\n'+shader.vertexShader
      .replace('#include <color_vertex>', '#include <color_vertex>\nif (color.g!=color.r) vColor.rgb=color.rgb;')
      .replace('#include <begin_vertex>',
        'vec3 transformed=mix(mix(position,medio,smoothstep(0.,.5,carga)),abierto,smoothstep(.5,1.,carga));');
  };
  return {mesh:new THREE.InstancedMesh(g,mat,max),charge};
}
