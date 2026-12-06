import * as THREE from 'three';

const lanes=4, sections=20, lifetime=.22;

export function createWolfAttackEffects(){
  const group=new THREE.Group();
  group.name='Ataques del lobo espíritu';
  const history=Array.from({length:sections},()=>({time:-Infinity,points:Array.from({length:lanes},()=>new THREE.Vector3())}));
  const geometry=new THREE.BufferGeometry(), count=sections*lanes*2, indices=[];
  const positions=new THREE.Float32BufferAttribute(count*3,3).setUsage(THREE.DynamicDrawUsage);
  const tangents=new THREE.Float32BufferAttribute(count*3,3).setUsage(THREE.DynamicDrawUsage);
  const edges=new THREE.Float32BufferAttribute(count*2,2).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',positions); geometry.setAttribute('tangentLine',tangents); geometry.setAttribute('edge',edges);
  for(let s=0;s<sections-1;s++)for(let lane=0;lane<lanes;lane++){
    const a=(s*lanes+lane)*2,b=a+lanes*2; indices.push(a,b,a+1,b,b+1,a+1);
  }
  geometry.setIndex(indices);
  const slash=new THREE.Color('#4ae9dc'),bite=new THREE.Color('#ffb145');
  const material=new THREE.ShaderMaterial({
    uniforms:{ink:{value:slash.clone()},width:{value:.028}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`attribute vec3 tangentLine; attribute vec2 edge; uniform float width; varying vec2 vEdge;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vec2 t=(mat3(modelViewMatrix)*tangentLine).xy;
        vec2 n=length(t)>.0001?normalize(vec2(-t.y,t.x)):vec2(1.,0.);
        mv.xy+=n*edge.x*width*edge.y;
        vEdge=edge;gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`uniform vec3 ink; varying vec2 vEdge;
      void main(){
        float d=abs(vEdge.x);
        gl_FragColor=vec4(mix(ink,vec3(1.,.98,.87),1.-smoothstep(.08,.55,d)),vEdge.y*(1.-smoothstep(.58,1.,d))*.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const ribbon=new THREE.Mesh(geometry,material);
  ribbon.name='Estela de garra y colmillos'; ribbon.frustumCulled=false; ribbon.visible=false; group.add(ribbon);
  const stampMaterial=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{age:{value:1},kind:{value:0},ink:{value:slash.clone()}},
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv; uniform float age,kind; uniform vec3 ink;
      void main(){
        vec2 p=(vUv-.5)*2.; float mark=0.;
        if(kind<.5){
          float y=p.y+p.x*.38;
          for(int i=-1;i<=1;i++){
            float s=float(i), u=y+s*.09;
            float w=.085*max(0.,1.-u*u*1.5);
            float d=abs(p.x-.62*y-.17*y*y-s*.25);
            mark=max(mark,(1.-smoothstep(w,w+.024,d))*(1.-smoothstep(.68,.86,abs(u))));
          }
        }else if(kind<1.5){
          float x=abs(p.x), y=abs(p.y)+age*.10;
          float arc=abs(length(vec2(p.x*.95,y*1.45))-.63);
          float crescent=(1.-smoothstep(.028,.067,arc))*smoothstep(.08,.38,y);
          float tooth=1.-smoothstep(.045,.085,abs(x-(.39+.36*y)));
          mark=max(crescent,tooth*smoothstep(.10,.31,y)*(1.-smoothstep(.33,.45,y)));
        }else{
          float rays=pow(abs(cos(atan(p.y,p.x)*3.)),8.);
          mark=1.-smoothstep(.05,.14,abs(length(p)-(.12+.46*rays)*(1.-age*.5)));
        }
        float flash=(1.-smoothstep(0.,.32,length(p)))*(1.-smoothstep(0.,.43,age));
        float alpha=max(mark,flash)*(1.-smoothstep(.22,1.,age));
        gl_FragColor=vec4(mix(ink,vec3(1.,.96,.82),clamp(flash+mark*(1.-age)*.64,0.,1.)),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const stamp=new THREE.Mesh(new THREE.PlaneGeometry(1,1),stampMaterial);
  stamp.name='Contacto sobre el enemigo';stamp.visible=false;group.add(stamp);
  const localHit=new THREE.Vector3(),localNormal=new THREE.Vector3(),worldNormal=new THREE.Vector3();
  const front=new THREE.Vector3(0,0,1),tangent=new THREE.Vector3();
  let head=-1,size=0,activeLanes=0,target=null,impactTime=-Infinity;
  return {group,
    begin(pose){
      size=0;head=-1;ribbon.visible=false;
      activeLanes=pose==='arañazo'?3:pose==='mordida'?4:0;
      material.uniforms.ink.value.copy(activeLanes===3?slash:bite);
      material.uniforms.width.value=activeLanes===3?.032:.024;
    },
    trace(time,tips){
      if(!activeLanes)return;
      if(head<0 || time>history[head].time){head=(head+1)%sections;size=Math.min(size+1,sections);}
      const row=history[head]; row.time=time;
      for(let i=0;i<activeLanes;i++)row.points[i].copy(tips[i]);
    },
    impact(time,enemy,point,normal,pose){
      target=enemy;impactTime=time;
      target.worldToLocal(localHit.copy(point));
      localNormal.copy(normal).transformDirection(new THREE.Matrix4().copy(target.matrixWorld).invert());
      stampMaterial.uniforms.kind.value=pose==='arañazo'?0:pose==='mordida'?1:2;
      stampMaterial.uniforms.ink.value.copy(pose==='mordida'?bite:slash);
    },
    update(time){
      let n=0;
      for(;n<size;n++){
        const row=history[(head-n+sections)%sections], age=(time-row.time)/lifetime;
        if(age>=1)break;
        const other=history[(head-(n===0?Math.min(1,size-1):n-1)+sections)%sections];
        for(let i=0;i<lanes;i++){
          const index=(n*lanes+i)*2, p=row.points[i];
          tangent.subVectors(row.points[i],other.points[i]);
          if(n>0)tangent.negate();
          const strength=i<activeLanes?(1-age)*(n===0?.58:1):0;
          for(let side=0;side<2;side++){
            positions.setXYZ(index+side,p.x,p.y,p.z);tangents.setXYZ(index+side,tangent.x,tangent.y,tangent.z);
            edges.setXY(index+side,side?1:-1,strength);
          }
        }
      }
      size=n;ribbon.visible=n>=2;
      if(ribbon.visible){geometry.setDrawRange(0,(n-1)*lanes*6);positions.needsUpdate=tangents.needsUpdate=edges.needsUpdate=true;}
      const age=(time-impactTime)/.34;
      stamp.visible=target!==null && age<1;
      if(stamp.visible){
        target.localToWorld(stamp.position.copy(localHit));
        worldNormal.copy(localNormal).transformDirection(target.matrixWorld);
        stamp.position.addScaledVector(worldNormal,.045);
        stamp.quaternion.setFromUnitVectors(front,worldNormal);
        stamp.scale.setScalar(.62+.25*Math.min(1,age*5));
        stampMaterial.uniforms.age.value=age;
      }else target=null;
    },
    clear(){head=-1;size=0;target=null;ribbon.visible=stamp.visible=false;},
    dispose(){group.removeFromParent();geometry.dispose();material.dispose();stamp.geometry.dispose();stampMaterial.dispose();},
  };
}
