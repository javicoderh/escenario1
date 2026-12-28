import * as T from 'three';
import {WIND_ISLET,WIND_PERCH,WIND_YAW,windPoint} from './forest-plan.js';
import {craft,seeded} from './forest-craft.js';
import {BROKEN_AT,heron,quill} from './forest-monuments.js';

const smooth=T.MathUtils.smoothstep;
const up=new T.Vector3(0,1,0),sea='#58d9d4',ivory='#fff7cb',gold='#ecac54';
const eye=new T.Vector3(1.5,6,-24.75),target=new T.Vector3(2.1,4.8,-47);
const imagePosition=new T.Vector3(0,0,-47),imageScale=new T.Vector3(-.9,.9,.9),turn=-.44;
const world=v=>v.clone().applyAxisAngle(up,WIND_YAW).add(new T.Vector3(WIND_ISLET.x,0,WIND_ISLET.z));
const feather=i=>new T.Vector3(...quill(-1,i)).multiply(imageScale).applyAxisAngle(up,turn).add(imagePosition);
// La montaña oculta A3. El agua muestra su imagen invertida sobre el mismo rumbo.
// El centro del ojo se obtiene cortando el rayo al borde roto con el plano de roca.
const fracture=feather(BROKEN_AT-.5);
const hole=eye.clone().lerp(fracture,(-30-eye.z)/(fracture.z-eye.z));
const rim=world(hole),edge=world(fracture),viewEye=world(eye),viewTarget=world(target);

function shore(root,solid){
  const k=craft(root,'Ojo de piedra del Viento'),r=seeded(501);
  const {x,y,z}=hole;
  const base=windPoint(x,-z);
  solid(base.x,-.65,base.z,2.46,y+1.85);
  for(let i=0;i<6;i++){
    const t=i/5;
    k.rock(i%2?'#414562':'#565875',x+.36-.34*t,y*t*.78,z,3.9-1.9*t,3.15-t,2.7-t,[.1,t,.2]);
  }
  const ring=a=>[x+.94*Math.cos(a),y+.86*Math.sin(a),z];
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    k.limb(i%3?'#5d617c':'#767996',ring(a),ring(b),.27+r()*.08);
    k.limb('#d8c296',[...ring(a).slice(0,2),z+.29],[...ring(b).slice(0,2),z+.29],.027);
    if(i%6===0)k.oval(gold,...ring(a),.26,.26,.85);
  }
  // Dos puntas de nácar dejan libre el eje del hueco.
  for(const s of [-1,1])k.limb(ivory,[x,y+s*.8,z],[x,y+s*.36,z],.1,true,'LIGHT');
  k.limb('#e4414b',[x+1.18,y,z],[x+1.5,y-2.4,z+.14],.042);
  k.oval(gold,x+1.5,y-2.4,z+.14,.2,.34,.2);
  k.oval('#30455b',0,3.145,-20,3.74,.067,3.74);
  k.limb(gold,[-.65,3.19,-18.9],[.65,3.19,-21.1],.034);
  for(let j=0;j<8;j++){
    const t=j/8;
    k.oval(j%2?ivory:sea,-.46+t,3.186,-19.24-t*1.57,1.02*Math.sin(.46+t*2.8),.035,.18,[0,.62,0]);
  }
  return k.finish();
}

function mirage(parent){
  const group=new T.Group();
  group.name='La Garza en la bruma';parent.add(group);
  const bird=craft(group,'Reflejo de la Garza que Cose el Río');
  heron(bird,{x:0,y:0,z:0});
  const body=bird.finish();
  body.position.copy(imagePosition);body.rotation.y=turn;body.scale.copy(imageScale);
  for(const mesh of body.children){
    const mat=mesh.material;
    mat.uniforms.base.value.setRGB(1.05,1.6,1.96);
    mat.transparent=true;
    mat.defines.SEA_MIRAGE=1;
  }
  const foam=craft(group,'Remeras de espuma');
  const tip=feather(14);
  for(let i=BROKEN_AT;i<15;i++){
    const p=feather(i).sub(fracture);
    const rot=[i*.09,-.29+turn,.37];
    foam.oval(i%2?'#bfffff':'#7ddfef',p.x,p.y,p.z,1.12,.68,(5.2-i*.22)*.9,rot,'LIGHT');
    foam.oval('#fff8dd',p.x,p.y+.11,p.z+.06,.51,.79,(5.2-i*.22)*.82,rot,'LIGHT');
  }
  const wing=foam.finish();wing.position.copy(fracture);
  const spray=new T.InstancedMesh(new T.SphereGeometry(.5,6,4),
    new T.MeshBasicMaterial({transparent:true,opacity:.91,depthWrite:false}),124);
  spray.name='Salpicaduras del ala';spray.frustumCulled=false;
  const pose=new T.Object3D(),colors=[sea,'#f2faff','#9aecff'].map(c=>new T.Color(c));
  for(let i=0;i<spray.count;i++)spray.setColorAt(i,colors[i%3]);
  group.add(spray);
  return (visible,time,progress)=>{
    group.visible=visible;
    if(!visible)return;
    const water=smooth(progress,.1,.95);
    wing.visible=water>0;
    wing.scale.set(water,Math.sqrt(water),1);
    for(let i=0;i<spray.count;i++){
      const t=(time*.51+i*.618)%1,a=i*2.4+time*.68;
      if(i<42){
        const r=1.4+2*t;
        pose.position.set(Math.cos(a)*r,.17+.24*Math.sin(t*Math.PI),-47+Math.sin(a)*r);
        pose.scale.set(.74,.09,.22);pose.rotation.set(0,-a,0);
      }else{
        const crest=(.2+.8*water)*tip.y;
        pose.position.lerpVectors(tip,fracture,t*t);
        pose.position.x+=Math.sin(t*Math.PI)*1.56+Math.cos(a)*(.18+.64*(1-t));
        pose.position.y=.18+crest*(1-(1-t)**2)+Math.sin(a)*.26;
        pose.position.z+=Math.sin(a)*.42;
        const size=.063+.18*(1-t);
        pose.scale.set(size,size*(1.7-t),size);pose.rotation.set(0,0,-.54+1.03*t);
      }
      pose.updateMatrix();spray.setMatrixAt(i,pose.matrix);
    }
    spray.instanceMatrix.needsUpdate=true;
  };
}

export function createWindVista(parent,solid){
  const root=new T.Group();
  root.position.set(WIND_ISLET.x,0,WIND_ISLET.z);root.rotation.y=WIND_YAW;
  root.name='Islote del Viento';parent.add(root);
  const arch=shore(root,solid);
  const a=new T.Vector3(),b=new T.Vector3();
  let show,hold=0,inFrame=false;
  function canSee(p,camera){
    if(!p||(p.x-WIND_PERCH.x)**2+(p.z-WIND_PERCH.z)**2>4.2**2)return false;
    a.copy(edge).project(camera);b.copy(rim).project(camera);
    return a.z>0&&a.z<1&&b.z>0&&b.z<a.z&&Math.abs(a.x)<.97&&Math.abs(a.y)<.97;
  }
  return {
    get inFrame(){return inFrame;},
    get progress(){return hold;},
    assist(p,camera,sailing){
      if(!canSee(p,camera))return;
      sailing.frameVista(viewEye,viewTarget);
    },
    update(unlocked,done,p,viewer,camera,time,dt){
      arch.visible=!!viewer&&(viewer.x-WIND_PERCH.x)**2+(viewer.z-WIND_PERCH.z)**2<180**2;
      const nearby=unlocked&&arch.visible&&(viewer.x-WIND_PERCH.x)**2+(viewer.z-WIND_PERCH.z)**2<38**2;
      inFrame=nearby&&canSee(p,camera);
      // Separación como fracción de la altura de pantalla, independiente del formato.
      const aligned=inFrame&&Math.abs(b.x)<1&&Math.abs(b.y)<1&&
        Math.hypot((a.x-b.x)*camera.aspect,a.y-b.y)<.052;
      if(!aligned)hold=0;
      else hold=Math.min(1,hold+dt/1.55);
      if(nearby&&!show)show=mirage(root);
      show?.(nearby,time,done?1:hold);
      return !done&&hold===1;
    },
  };
}
