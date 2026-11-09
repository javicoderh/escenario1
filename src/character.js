import * as THREE from 'three';
import { createLivingLotus, addInkOutline, createLotusTextureCache } from './lotus.js';
import { createElectricRibbon } from './electric-ribbon.js';

export const WING_BODY_RATIO = 1.25;
export const CHARACTER_HOVER_CLEARANCE = 1.1;

function featherGeometry(length, width, curve = .08) {
  const positions=[],uvs=[],indices=[];
  for(let i=0;i<=20;i++) {
    const u=i/20, taper=Math.pow(Math.sin(Math.PI*u),.65)*(1-.28*u);
    for(let j=0;j<=6;j++) {
      const v=j/6, edge=(v-.5)*2;
      positions.push(u*length,Math.sin(u*Math.PI)*curve+(1-edge*edge)*.022*taper,edge*width*taper + u*u*.055);
      // Petal textures use cross-width U and root-to-tip V.
      uvs.push(v,u);
      if(i<20&&j<6){const k=i*7+j;indices.push(k,k+7,k+1,k+1,k+7,k+8);}
    }
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}

// A periodic stroke drives shoulders, wrists and delayed feathers in simulation time.
export function wingPose(time, speed=0) {
  const phase=time*3.6;
  return {stroke:Math.sin(phase)+.18*Math.sin(phase*2),wrist:Math.sin(phase-.65),tip:Math.sin(phase-1.05),glide:THREE.MathUtils.clamp(speed/12,0,1)};
}

export function createCharacter(renderer, textureCache) {
  const ownsCache=!textureCache;
  textureCache ||= createLotusTextureCache();
  const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  function silk(variant,{petal=false,bright=false}={}) {
    const {map,bumpMap}=textureCache.get('moon',variant,anisotropy);
    const material=addInkOutline(new THREE.MeshPhysicalMaterial({
      map,bumpMap,bumpScale:petal?.022:.009,color:'#ffffff',roughness:.53,metalness:0,
      sheen:.65,sheenRoughness:.7,sheenColor:'#f6c9ff',
      emissive:'#aa80c9',emissiveMap:map,emissiveIntensity:petal?.24:.10,
      side:petal?THREE.DoubleSide:THREE.FrontSide,
    }),'moon',variant,{petalEdges:petal,veins:petal});
    material.userData.characterSilk=true;material.userData.bright=bright;
    return material;
  }
  const group=new THREE.Group();group.name='Náyade — tigre lunar alado';
  group.userData={entityId:'player',entityType:'character',wingBodyRatio:WING_BODY_RATIO};
  const body=new THREE.Group();body.name='Anatomía del tigre';group.add(body);
  const fur=silk(2);
  const compileSilk=fur.onBeforeCompile;
  fur.onBeforeCompile=shader=>{
    compileSilk(shader);
    shader.vertexShader='attribute vec3 furCoord; varying vec3 vFur;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFur=furCoord;');
    shader.fragmentShader='varying vec3 vFur;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float band = abs(sin(vFur.z*21.0 + vFur.y*6.0 + sin(vFur.y*14.0 + vFur.z*5.0)*0.8 + sin(vFur.x*16.0)*0.35));
      float aa=max(fwidth(band),0.015);
      float stripe = (1.0-smoothstep(0.24-aa,0.24+aa,band))*smoothstep(0.07,0.23,abs(vFur.x));
      diffuseColor.rgb=mix(diffuseColor.rgb,lotusInk,stripe*.90);
      float edgeGlint=(1.0-smoothstep(.018,.045+aa,abs(band-.30)))*smoothstep(.12,.22,abs(vFur.x));
      diffuseColor.rgb+=lotusGlint*edgeGlint*.07;`);
  };
  fur.customProgramCacheKey=()=> 'lotus-silk-tiger-ink-v1';
  const ivory=silk(5,{bright:true});
  const charcoal=new THREE.MeshStandardMaterial({color:'#231c35',roughness:.53});
  const pink=silk(3);
  const silver=silk(4,{bright:true});
  const eyeMaterial=new THREE.MeshStandardMaterial({color:'#80b9ca',emissive:'#60cadd',emissiveIntensity:.55,roughness:.18});
  const whiskerMaterial=new THREE.LineBasicMaterial({color:'#bacedd',transparent:true,opacity:.65});
  function ellipsoid(parent,position,scale,material=fur,patternOffset=position) {
    const geometry=new THREE.SphereGeometry(1,28,20);geometry.scale(...scale);
    const p=geometry.attributes.position,coords=[];
    for(let i=0;i<p.count;i++)coords.push(p.getX(i)+patternOffset[0],p.getY(i)+patternOffset[1],p.getZ(i)+patternOffset[2]);
    geometry.setAttribute('furCoord',new THREE.Float32BufferAttribute(coords,3));
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,material.userData.bright?.82+uv.getY(i)*.15:THREE.MathUtils.clamp(.3+coords[i*3+1]*.39,.25,.87));
    const mesh=new THREE.Mesh(geometry,material);mesh.position.set(...position);parent.add(mesh);return mesh;
  }
  function tube(parent,points,radius,material) {
    const geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,radius,6,false);
    const mesh=new THREE.Mesh(geometry,material);parent.add(mesh);return mesh;
  }
  // Ribcage, tucked abdomen and powerful shoulder/hip masses form one silhouette.
  const profile=new THREE.CatmullRomCurve3([
    new THREE.Vector3(.015,.025,1.0),new THREE.Vector3(.18,.23,.97),new THREE.Vector3(.27,.31,.88),
    new THREE.Vector3(.27,.28,.82),new THREE.Vector3(.22,.22,.81),new THREE.Vector3(.26,.26,.79),
    new THREE.Vector3(.21,.21,.79),new THREE.Vector3(.005,.01,.80)]);
  const skin=[],skinIndices=[],skinUV=[];
  for(let ring=0;ring<=64;ring++){
    const u=ring/64,p=profile.getPoint(u),z=-.73+u*1.43;
    for(let j=0;j<=36;j++){
      const a=j/36*Math.PI*2;skin.push(Math.sin(a)*p.x,p.z+Math.cos(a)*p.y,z);
      skinUV.push(j/36,.3+(p.z+Math.cos(a)*p.y)*.39);
      if(ring<64&&j<36){const k=ring*37+j;skinIndices.push(k,k+37,k+1,k+1,k+37,k+38);}
    }
  }
  const skinGeometry=new THREE.BufferGeometry();skinGeometry.setAttribute('position',new THREE.Float32BufferAttribute(skin,3));
  skinGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(skinUV,2));
  skinGeometry.setAttribute('furCoord',new THREE.Float32BufferAttribute(skin,3));skinGeometry.setIndex(skinIndices);skinGeometry.computeVertexNormals();body.add(new THREE.Mesh(skinGeometry,fur));
  const head=new THREE.Group();head.position.set(0,1.06,-.75);body.add(head);
  ellipsoid(head,[0,0,0],[.205,.20,.235],fur,[0,1.06,-.75]);
  ellipsoid(head,[0,-.12,-.19],[.135,.075,.15],ivory);
  for(const sign of [-1,1]) {
    ellipsoid(head,[sign*.073,-.065,-.205],[.083,.062,.11],ivory);
    const eye=ellipsoid(head,[sign*.142,.04,-.165],[.044,.022,.026],eyeMaterial);eye.rotation.z=-sign*.22;
    ellipsoid(head,[sign*.142,.04,-.19],[.006,.019,.007],charcoal);
    const brow=ellipsoid(head,[sign*.147,.072,-.143],[.076,.024,.049],fur,[sign*.152,1.15,-.90]);brow.rotation.z=-sign*.2;
    const ear=new THREE.Group();ear.position.set(sign*.175,.145,.025);ear.rotation.z=-sign*.32;head.add(ear);
    ellipsoid(ear,[0,.03,0],[.068,.073,.045],fur,[sign*.22,1.3,-.70]);
    ellipsoid(ear,[0,.035,-.036],[.044,.047,.013],pink);
    const fang=new THREE.Mesh(new THREE.ConeGeometry(.027,.14,12),ivory);fang.rotation.z=Math.PI;fang.position.set(sign*.12,-.16,-.225);head.add(fang);
    const cheek=ellipsoid(head,[sign*.178,-.055,.015],[.075,.11,.13],fur,[sign*.2,1.,-.72]);cheek.rotation.z=sign*.35;
    for(let i=0;i<3;i++) {
      const points=[new THREE.Vector3(sign*.11,-.09,-.285),new THREE.Vector3(sign*.26,-.08+i*.026,-.30),new THREE.Vector3(sign*.39,-.12+i*.045,-.27)];
      head.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),whiskerMaterial));
    }
  }
  ellipsoid(head,[0,-.035,-.306],[.058,.036,.025],charcoal);
  tube(head,[[0,-.055,-.32],[0,-.11,-.305],[.07,-.13,-.28]],.006,charcoal);
  tube(head,[[0,-.11,-.305],[-.07,-.13,-.28]],.006,charcoal);
  const legs=[];
  for(const rear of [false,true])for(const sign of [-1,1]) {
    const z=rear?.41:-.42;
    const hip=new THREE.Group();hip.position.set(sign*.205,.76,z);body.add(hip);
    ellipsoid(hip,[0,-.10,0],[rear?.145:.12,.25,.16],fur,[sign*.205,.62,z]);
    const knee=new THREE.Group();knee.position.set(0,-.33,rear?.09:0);hip.add(knee);
    ellipsoid(knee,[0,-.13,0],[.075,.20,.078],fur,[sign*.205,.29,z]);
    const paw=new THREE.Group();paw.position.set(0,-.28,-.04);knee.add(paw);
    ellipsoid(paw,[0,0,-.015],[.085,.068,.12],ivory);
    for(let toe=0;toe<3;toe++)ellipsoid(paw,[(toe-1)*.048,-.025,-.09],[.032,.038,.048],ivory);
    legs.push({hip,knee,paw,rear,sign});
  }
  body.updateMatrixWorld(true);
  const bodyBounds=new THREE.Box3().setFromObject(body),bodyLength=bodyBounds.max.z-bodyBounds.min.z;
  const tailRoot=new THREE.Group();tailRoot.position.set(0,.83,.58);body.add(tailRoot);
  const tailGeometry=new THREE.BufferGeometry(),tailVertices=new Float32Array(33*13*3),tailCoords=[],tailIndices=[],tailUV=[];
  for(let i=0;i<=32;i++)for(let j=0;j<=12;j++){
    tailCoords.push(.2,.75,.6+i/32);
    tailUV.push(j/12,.45+i/32*.32);
    if(i<32&&j<12){const k=i*13+j;tailIndices.push(k,k+1,k+13,k+1,k+14,k+13);}
  }
  tailGeometry.setAttribute('position',new THREE.BufferAttribute(tailVertices,3).setUsage(THREE.DynamicDrawUsage));
  tailGeometry.setAttribute('furCoord',new THREE.Float32BufferAttribute(tailCoords,3));tailGeometry.setIndex(tailIndices);
  tailGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(tailUV,2));
  const tailMesh=new THREE.Mesh(tailGeometry,fur);tailMesh.frustumCulled=false;tailRoot.add(tailMesh);
  const wingMaterial=silk(1,{petal:true});
  const wingRig=new THREE.Group();wingRig.name='Alas articuladas · 1:1,25';body.add(wingRig);
  const wings=[];
  for(const sign of [-1,1]) {
    const mirror=new THREE.Group();mirror.scale.x=sign;wingRig.add(mirror);
    const shoulder=new THREE.Group();shoulder.position.set(.19,.97,-.25);mirror.add(shoulder);
    ellipsoid(shoulder,[.22,0,.025],[.27,.065,.15],ivory);
    const elbow=new THREE.Group();elbow.position.set(.40,0,.02);shoulder.add(elbow);
    ellipsoid(elbow,[.20,0,.02],[.25,.045,.11],ivory);
    const wrist=new THREE.Group();wrist.position.set(.37,0,-.01);elbow.add(wrist);
    const feathers=[];
    for(let i=0;i<10;i++) {
      const pivot=new THREE.Group();pivot.position.set(.02*i,0,.065*i);pivot.rotation.y=.20-i*.16;wrist.add(pivot);
      pivot.add(new THREE.Mesh(featherGeometry(.65+Math.sin(i/10*Math.PI)*.20,.10,.055),wingMaterial));
      feathers.push({pivot,base:pivot.rotation.y,index:i,primary:true});
    }
    for(let i=0;i<9;i++) {
      const pivot=new THREE.Group();pivot.position.set(.07*i,-.01,.06);pivot.rotation.y=-1.35;shoulder.add(pivot);
      pivot.add(new THREE.Mesh(featherGeometry(.55+i*.02,.08,.04),wingMaterial));
      feathers.push({pivot,base:pivot.rotation.y,index:i,primary:false});
    }
    for(let layer=0;layer<2;layer++)for(let i=0;i<9;i++) {
      const feather=new THREE.Mesh(featherGeometry(.22+layer*.055,.05,.03),wingMaterial);
      feather.position.set(.055*i,.035+layer*.017,.035+layer*.08);feather.rotation.y=-.88;shoulder.add(feather);
    }
    tube(shoulder,[[0,.04,0],[.22,.06,-.08],[.42,.03,-.05]],.013,silver);
    wings.push({shoulder,elbow,wrist,feathers});
  }
  wingRig.updateMatrixWorld(true);
  const wingBounds=new THREE.Box3().setFromObject(wingRig);
  const wingScale=bodyLength*WING_BODY_RATIO/(wingBounds.max.x-wingBounds.min.x);
  wingRig.scale.setScalar(wingScale);wingRig.position.y=.97*(1-wingScale);
  group.userData.bodyLength=bodyLength;group.userData.wingSpan=bodyLength*WING_BODY_RATIO;
  const back=new THREE.Group();back.position.set(0,1.075,.03);body.add(back);
  const lotus=createLivingLotus('moon',renderer,1,{detail:'medium',pointLight:false,powerControlled:true,textureCache});
  lotus.group.scale.setScalar(.10);back.add(lotus.group);
  const lightning=createElectricRibbon(4,16,{width:.005,halo:.024});body.add(lightning.group);
  const points=Array.from({length:17},()=>new THREE.Vector3());
  let blend=null,lastTime=null,lastHeading=0,bank=0;
  return {group,
    update(t,{seated=false,speed=0,heading=0,grounded=false,running=false}={}) {
      const dt=lastTime===null?0:Math.max(0,Math.min(.1,t-lastTime));lastTime=t;
      const target=seated||grounded?0:1;
      blend=blend===null?target:THREE.MathUtils.damp(blend,target,5,dt);
      const pose=wingPose(t,speed),amplitude=.56-pose.glide*.16;
      const turn=Math.atan2(Math.sin(heading-lastHeading),Math.cos(heading-lastHeading));lastHeading=heading;
      const desiredBank=dt>0?THREE.MathUtils.clamp(turn/dt*.11,-.16,.16):bank;
      bank=THREE.MathUtils.damp(bank,desiredBank,3,dt);
      body.position.y=THREE.MathUtils.lerp(seated?-.33:0,.025*Math.sin(t*3.6-1),blend);
      body.rotation.x=blend*(-.035-pose.glide*.055+Math.sin(t*3.6)*.012);body.rotation.z=blend*bank;
      head.rotation.x=-body.rotation.x*.6;head.rotation.y=Math.sin(t*.48)*.035;
      for(const {hip,knee,paw,rear,sign} of legs) {
        hip.rotation.x=THREE.MathUtils.lerp(rear?-1.2:-.2,rear?.35:-.24,blend);
        knee.rotation.x=THREE.MathUtils.lerp(rear?1.8:-1.65,rear?-.85:-.55,blend);
        paw.rotation.x=THREE.MathUtils.lerp(.15,.24,blend);
        if(grounded&&!seated){const gait=Math.sin(t*(running?11:7)+(rear?Math.PI:0)+(sign>0?Math.PI:0))*Math.min(speed/5,.65);hip.rotation.x=gait;knee.rotation.x=Math.max(0,-gait)*.65;paw.rotation.x=-gait*.25;}
      }
      tailRoot.rotation.x=THREE.MathUtils.lerp(.55,-.15,blend);
      for(let i=0;i<=32;i++)for(let j=0;j<=12;j++){
        const u=i/32,a=j/12*Math.PI*2,r=.046*(1-.85*u),index=(i*13+j)*3;
        tailVertices[index]=Math.sin(t*1.4-u*2.2)*.13*u+Math.cos(a)*r;
        tailVertices[index+1]=-.08*u+Math.sin(t*.9-u*2)*.12*u+Math.sin(a)*r;
        tailVertices[index+2]=u;
      }
      tailGeometry.attributes.position.needsUpdate=true;tailGeometry.computeVertexNormals();
      for(const {shoulder,elbow,wrist,feathers} of wings) {
        shoulder.rotation.z=blend*(.13+pose.stroke*amplitude);
        shoulder.rotation.y=THREE.MathUtils.lerp(-1.20,-.06+pose.wrist*.05,blend);
        elbow.rotation.y=THREE.MathUtils.lerp(2.25,.12+pose.wrist*.16,blend);elbow.rotation.z=blend*pose.wrist*.14;
        wrist.rotation.y=THREE.MathUtils.lerp(-.9,-.08+pose.tip*.20,blend);wrist.rotation.z=blend*pose.tip*.19;
        for(const {pivot,base,index,primary} of feathers) {
          pivot.rotation.y=base+blend*Math.sin(t*3.6-1.05-index*.07)*.035;
          pivot.rotation.z=blend*Math.sin(t*3.6-1.15-index*.09)*(primary?.13:.055);
        }
      }
      lotus.setSaturation(1);lotus.update(t,.82,1);
      for(let arc=0;arc<4;arc++) {
        const angle=arc*Math.PI/2;
        for(let i=0;i<17;i++) {const u=i/16,r=.08+u*.22;points[i].set(Math.cos(angle)*r+Math.sin(t*14+i*2.4)*.015*Math.sin(u*Math.PI),1.1+Math.sin(u*Math.PI)*.13,.03+Math.sin(angle)*r);}
        lightning.setPath(arc,points);
      }
      lightning.update(t,.6,1);
    },
    getLinkPosition(target){return back.localToWorld(target.set(0,.08,0));},
    dispose(){lotus.dispose();if(ownsCache)textureCache.dispose();},
  };
}
