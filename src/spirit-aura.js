import * as THREE from 'three';

const LAYERS=7;
const LEVELS_PER_LAYER=4;
const up=new THREE.Vector3(0,1,0);

// El mismo perfil de luz envuelve los segmentos de la pose y a los aliados.
// Solo se dibuja la cara lejana de cada volumen. La profundidad del personaje
// oculta el centro de la luz, dejando el degradado por fuera de la silueta.
export function createSpiritAura(character, maxAllies) {
  const links=[
    ['Hips','Chest',.24],['Chest','Head',.18],['Head','Head',.19],
  ];
  for(const side of ['L','R']) {
    links.push(['UpperArm'+side,'Forearm'+side,.105],['Forearm'+side,'Hand'+side,.093],
      ['Thigh'+side,'Shin'+side,.154],['Shin'+side,'Foot'+side,.091]);
  }
  const bones=new Map();
  for(const [a,b] of links) for(const name of [a,b]) {
    if(!bones.has(name)) bones.set(name,{joint:character.group.getObjectByName(name),point:new THREE.Vector3()});
  }
  const segments=links.map(([a,b,r])=>[bones.get(a).point,bones.get(b).point,r]);
  const capacity=(segments.length+maxAllies)*LAYERS;
  const geometry=new THREE.SphereGeometry(1,16,12);
  const layerIndex=new THREE.InstancedBufferAttribute(new Float32Array(capacity),1);
  layerIndex.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('layerIndex',layerIndex);
  const opacity=new Float32Array(LAYERS);
  const material=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.BackSide, toneMapped:false,
    uniforms:{opacityByLayer:{value:opacity},time:{value:0}},
    vertexShader:`
      attribute float layerIndex;
      uniform float opacityByLayer[7];
      uniform float time;
      varying vec3 viewNormal;
      varying vec3 toEye;
      varying float intensity;
      void main(){
        mat3 basis=mat3(instanceMatrix);
        vec3 lengths=vec3(length(basis[0]),length(basis[1]),length(basis[2]));
        vec3 n=normalize(basis*(normal/(lengths*lengths)));
        vec4 p=instanceMatrix*vec4(position,1.);
        float wave=sin(2.25*time-3.4*position.y-.48*layerIndex);
        p.xyz+=n*(.008+.0015*layerIndex)*wave;
        vec4 view=modelViewMatrix*p;
        viewNormal=normalMatrix*n;
        toEye=-view.xyz;
        intensity=opacityByLayer[int(layerIndex)]/(1.+.96*layerIndex);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 viewNormal;
      varying vec3 toEye;
      varying float intensity;
      void main(){
        float facing=abs(dot(normalize(viewNormal),normalize(toEye)));
        float glow=smoothstep(0.,1.,facing)*facing;
        gl_FragColor=vec4(vec3(1.),glow*intensity);
      }`,
  });
  const mesh=new THREE.InstancedMesh(geometry,material,capacity);
  mesh.name='Spirit · luz blanca';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled=false;
  mesh.visible=false;
  mesh.count=0;
  mesh.userData.noContact=true;
  const pose=new THREE.Object3D(), axis=new THREE.Vector3();
  const lower=new THREE.Vector3(),upper=new THREE.Vector3();
  let progress;

  function surround(a,b,radius,layers) {
    pose.position.lerpVectors(a,b,.5);
    const length=axis.subVectors(b,a).length();
    if(length>.0001) pose.quaternion.setFromUnitVectors(up,axis.multiplyScalar(1/length));
    else pose.quaternion.identity();
    for(let i=0;i<layers;i++) {
      const spread=.106+.074*i;
      pose.scale.set(radius+spread,length*.5+radius+spread,radius+spread);
      pose.updateMatrix();
      layerIndex.setX(mesh.count,i);
      mesh.setMatrixAt(mesh.count++,pose.matrix);
    }
  }

  return {mesh,update(time,dt,level,visible,skeletons,pet){
    const target=THREE.MathUtils.clamp(level,0,LAYERS*LEVELS_PER_LAYER);
    // Al recuperar una partida se muestra directamente el nivel aprendido.
    // Cada ascenso en vivo enciende su cuarto de capa en 400 ms.
    if(progress===undefined || !visible || target===0) progress=target;
    else progress=THREE.MathUtils.clamp(target,progress-dt*2.5,progress+dt*2.5);
    mesh.visible=visible && target>0;
    mesh.count=0;
    if(!mesh.visible) {
      opacity.fill(0);
      return;
    }
    material.uniforms.time.value=time;
    const layers=Math.ceil(progress/LEVELS_PER_LAYER);
    for(let i=0;i<LAYERS;i++) opacity[i]=THREE.MathUtils.clamp(progress/LEVELS_PER_LAYER-i,0,1);
    for(const [name,bone] of bones){
      bone.joint??=character.group.getObjectByName(name);
      if(!bone.joint){mesh.visible=false;return;}
      bone.joint.getWorldPosition(bone.point);
    }
    for(const [a,b,radius] of segments) surround(a,b,radius,layers);
    if(skeletons) for(const p of skeletons.positions) {
      lower.copy(p).y+=.33;
      upper.copy(p).y+=1.41;
      surround(lower,upper,.29,layers);
    }
    if(pet.alive && pet.group.visible) {
      pet.group.getWorldPosition(lower);
      lower.y+=.43;
      upper.copy(lower).y+=.34;
      surround(lower,upper,.45,layers);
    }
    mesh.instanceMatrix.needsUpdate=true;
    layerIndex.needsUpdate=true;
  }};
}
