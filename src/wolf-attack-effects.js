import * as THREE from 'three';

const lanes=3, sections=32, lifetime=.36;

export function createWolfAttackEffects(){
  const group=new THREE.Group();
  group.name='Zarpazos y mordida del wargo';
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
  const slash=new THREE.Color('#117e9f');
  const material=new THREE.ShaderMaterial({
    uniforms:{ink:{value:slash.clone()},width:{value:.054}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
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
        vec3 edgeLight=mix(ink,vec3(.12,.94,.81),1.-smoothstep(.17,.73,d));
        vec3 core=mix(edgeLight,vec3(1.,.85,.41),1.-smoothstep(.035,.21,d));
        gl_FragColor=vec4(core,vEdge.y*(1.-smoothstep(.58,1.,d))*.96);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const ribbon=new THREE.Mesh(geometry,material);
  ribbon.name='Estela de zarpazo'; ribbon.frustumCulled=false; ribbon.visible=false; group.add(ribbon);
  const stampMaterial=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{age:{value:1},side:{value:1},ink:{value:slash.clone()}},
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv; uniform float age,side; uniform vec3 ink;
      void main(){
        vec2 p=(vUv-.5)*2.; float mark=0.;
        p.x*=side==0.?1.:side;
        float y=p.y;
        for(int i=-1;i<=1;i++){
          float s=float(i), u=y+s*.09;
          float w=.07*max(0.,1.-u*u*1.5);
          float d=abs(p.x-.22*y-.17*y*y-s*.29);
          mark=max(mark,(1.-smoothstep(w,w+.024,d))*(1.-smoothstep(.68,.86,abs(u))));
        }
        if(side==0.){
          float radius=length(p);
          float teeth=abs(abs(p.x)-.29)+abs(abs(p.y)-.18)*.43;
          mark=1.-smoothstep(.047,.087,teeth);
          mark=max(mark,.86*(1.-smoothstep(.012,.047,abs(radius-.44-.046*cos(atan(p.y,p.x+.00001)*8.)))));
        }
        float flash=(1.-smoothstep(0.,.40,length(p)))*(1.-smoothstep(0.,.30,age));
        float ring=(1.-smoothstep(.018,.06,abs(length(p)-(.12+age*.9))))*(1.-smoothstep(0.,.45,age));
        float alpha=max(mark,max(flash,ring*.6))*(1.-smoothstep(.30,1.,age));
        vec3 tone=side==0.?vec3(1.,.34,.058):vec3(.29,1.,.89);
        gl_FragColor=vec4(mix(mix(ink,tone,mark),vec3(1.,.9,.55),flash),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const stamp=new THREE.Mesh(new THREE.PlaneGeometry(1,1),stampMaterial);
  stamp.name='Contacto sobre el enemigo';stamp.visible=false;group.add(stamp);
  const localHit=new THREE.Vector3(),localNormal=new THREE.Vector3(),worldNormal=new THREE.Vector3();
  const tangent=new THREE.Vector3(),localSweep=new THREE.Vector3(),worldSweep=new THREE.Vector3(),right=new THREE.Vector3();
  const ribbonPoint=new THREE.Vector3();
  const basis=new THREE.Matrix4(),normalMatrix=new THREE.Matrix3();
  let head=-1,size=0,target=null,impactTime=-Infinity;
  return {group,
    begin(){
      size=0;head=-1;ribbon.visible=false;
    },
    trace(time,tips){
      if(head<0 || time>history[head].time){head=(head+1)%sections;size=Math.min(size+1,sections);}
      const row=history[head]; row.time=time;
      for(let i=0;i<lanes;i++)row.points[i].copy(tips[i]);
    },
    impact(time,enemy,point,normal,side){
      target=enemy;impactTime=time;
      target.worldToLocal(localHit.copy(point));
      localNormal.copy(normal).applyMatrix3(normalMatrix.setFromMatrix4(target.matrixWorld).transpose()).normalize();
      worldSweep.set(0,-1,0);
      if(size>1)worldSweep.subVectors(history[head].points[1],history[(head-1+sections)%sections].points[1]);
      localSweep.copy(worldSweep).transformDirection(basis.copy(target.matrixWorld).invert());
      stampMaterial.uniforms.side.value=side;
    },
    update(time){
      let n=0;
      for(;n<size;n++){
        const row=history[(head-n+sections)%sections], age=(time-row.time)/lifetime;
        if(age>=1)break;
        const other=history[(head-(n===0?Math.min(1,size-1):n-1)+sections)%sections];
        for(let i=0;i<lanes;i++){
          const index=(n*lanes+i)*2;
          // Las tres líneas nacen en las uñas y se abren al quedar atrás.
          const p=ribbonPoint.subVectors(row.points[i],row.points[1])
            .multiplyScalar(1+3*THREE.MathUtils.smoothstep(age,0,.48)).add(row.points[1]);
          tangent.subVectors(row.points[i],other.points[i]);
          if(n>0)tangent.negate();
          const strength=(1-age)*(n===0?.75:1);
          for(let side=0;side<2;side++){
            positions.setXYZ(index+side,p.x,p.y,p.z);tangents.setXYZ(index+side,tangent.x,tangent.y,tangent.z);
            edges.setXY(index+side,side?1:-1,strength);
          }
        }
      }
      size=n;ribbon.visible=n>=2;
      if(ribbon.visible){geometry.setDrawRange(0,(n-1)*lanes*6);positions.needsUpdate=tangents.needsUpdate=edges.needsUpdate=true;}
      const age=(time-impactTime)/.42;
      stamp.visible=target!==null && age<1;
      if(stamp.visible){
        target.localToWorld(stamp.position.copy(localHit));
        worldNormal.copy(localNormal).applyMatrix3(normalMatrix.getNormalMatrix(target.matrixWorld)).normalize();
        stamp.position.addScaledVector(worldNormal,.012);
        worldSweep.copy(localSweep).transformDirection(target.matrixWorld);
        worldSweep.addScaledVector(worldNormal,-worldSweep.dot(worldNormal));
        if(worldSweep.lengthSq()<.0001){
          worldSweep.set(0,1,0);
          if(Math.abs(worldNormal.y)>.95)worldSweep.set(1,0,0);
        }
        right.crossVectors(worldSweep,worldNormal).normalize();
        worldSweep.crossVectors(worldNormal,right).normalize();
        stamp.quaternion.setFromRotationMatrix(basis.makeBasis(right,worldSweep,worldNormal));
        stamp.scale.setScalar(stampMaterial.uniforms.side.value===0?.36:1.08+.34*Math.min(1,age*7));
        stampMaterial.uniforms.age.value=age;
      }else target=null;
    },
    clear(){head=-1;size=0;target=null;ribbon.visible=stamp.visible=false;},
    dispose(){group.removeFromParent();geometry.dispose();material.dispose();stamp.geometry.dispose();stampMaterial.dispose();},
  };
}
