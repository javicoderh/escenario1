import * as THREE from 'three';

const LIFETIME=.36, SAMPLE_RATE=45, COUNT=Math.ceil(LIFETIME*SAMPLE_RATE)+2;

export function createWingTrail(classId = 'archer') {
  // Each cross-section records two points on each membrane in world space.
  const samples=Array.from({length:COUNT},()=>({time:0,points:Array.from({length:4},()=>new THREE.Vector3())}));
  const geometry=new THREE.BufferGeometry();
  const positions=new THREE.Float32BufferAttribute(COUNT*4*3,3).setUsage(THREE.DynamicDrawUsage);
  const uv=new THREE.Float32BufferAttribute(COUNT*4*2,2).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',positions);geometry.setAttribute('uv',uv);
  const indices=[];
  for(let i=0;i<COUNT-1;i++)for(const side of [0,2]){
    const a=4*i+side;
    indices.push(a,a+1,a+4,a+1,a+5,a+4);
  }
  geometry.setIndex(indices);
  const material=new THREE.ShaderMaterial({
    uniforms:{fire:{value:0}},
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    vertexShader:`varying vec2 inkUv;
      void main(){ inkUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 inkUv;
      uniform float fire;
      void main(){
        float age=inkUv.y, across=inkUv.x;
        float center=.44+.045*sin(age*12.);
        float width=mix(.45,.09,age)+fire*(.115+.037*sin(age*29.));
        float brush=1.-smoothstep(.05,1.,abs(across-center)/width);
        float glint=1.-smoothstep(.02,.15,abs(across-center+.05));
        float grain=.86+.14*sin(across*80.+age*8.);
        vec3 pigment=mix(${classId==='dragon'?'vec3(.06,.62,.65),vec3(1.,.85,.22)':classId==='shaman'?'vec3(.01,.46,.41),vec3(.56,1.,.83)':classId==='necromancer'?'vec3(.30,.12,.46),vec3(.49,1.,.77)':'vec3(.78,.12,.23),vec3(1.,.68,.34)'},glint*(1.-age));
        pigment=mix(pigment,mix(vec3(1.,.003,.014),vec3(1.,.66,.21),glint*(1.-age)),fire);
        gl_FragColor=vec4(pigment,brush*grain*pow(1.-age,mix(1.6,.94,fire))*(.50+.50*fire));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Estela de las alas de Náyade';mesh.visible=false;mesh.frustumCulled=false;
  const previous=new THREE.Vector3();
  let head=0, size=0, lastTick=-1;
  return {mesh,
    update(time, character, emitting, visible,fire=0) {
      material.uniforms.fire.value=fire;
      if(!visible || (size && previous.distanceToSquared(character.group.position)>9)) {
        size=0;lastTick=-1;
      }
      if(emitting && visible) {
        const tick=Math.floor(time*SAMPLE_RATE);
        if(tick!==lastTick){head=(head+1)%COUNT;size=Math.min(COUNT,size+1);lastTick=tick;}
        samples[head].time=time;
        character.sampleWingEdges(samples[head].points);
        previous.copy(character.group.position);
      }
      let count=0;
      for(;count<size;count++){
        const sample=samples[(head-count+COUNT)%COUNT], age=(time-sample.time)/LIFETIME;
        if(age>=1)break;
        for(let j=0;j<4;j++){
          const p=sample.points[j], index=4*count+j;
          positions.setXYZ(index,p.x,p.y,p.z);uv.setXY(index,j%2,age);
        }
      }
      size=count;mesh.visible=count>=2;
      if(mesh.visible){
        geometry.setDrawRange(0,(count-1)*12);
        positions.needsUpdate=uv.needsUpdate=true;
      }
    },
  };
}
