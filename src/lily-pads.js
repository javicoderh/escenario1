import * as THREE from 'three';
import { OCEAN_GLSL } from './ocean-waves.js';
import { PAD_HEIGHT } from './lotus-scale.js';
import { MAX_WATER_LOTUSES } from './world-zones.js';

// Subdivided disks follow the actual wave surface, including under giant lotuses.
// All leaves share one draw call, independently of flower detail or energy.
export function createLilyPads() {
  const segments = 48, rings = 8, positions = [0, 0, 0], indices = [];
  const tau=Math.PI*2;
  for (let ring = 1; ring <= rings; ring++) {
    for (let i = 0; i <= segments; i++) {
      const gap=.16*THREE.MathUtils.smoothstep(ring/rings,.58,1);
      const angle = gap + i / segments * (tau-gap*2);
      const radius = ring / rings * .5 * (1 + .025 * Math.sin(angle * 7));
      positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    }
  }
  for (let i = 0; i < segments; i++) indices.push(0, 1 + i, 2 + i);
  for (let ring = 1; ring < rings; ring++) {
    const inner = 1 + (ring - 1) * (segments + 1), outer = inner + segments + 1;
    for (let i = 0; i < segments; i++) {
      indices.push(inner+i, outer+i, outer+i+1, inner+i, outer+i+1, inner+i+1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      uniform float uTime;
      varying vec2 vLeaf;
      varying float vLight;
      ${OCEAN_GLSL}
      void main() {
        vLeaf = position.xy;
        vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vec3 water = oceanSurface(world.xz, uTime);
        // The instance stores the level and a small waterline clearance.
        if (world.y < 0.1 && world.y > -0.1) world.y += water.x;
        vLight = clamp(dot(normalize(vec3(-water.y, 1.0, -water.z)), normalize(vec3(-0.4, 1.0, 0.3))), 0.0, 1.0);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      varying vec2 vLeaf;
      varying float vLight;
      vec3 dew(vec3 leaf,vec2 p,float r){
        vec2 q=p/r;
        float d=length(q);
        float aa=max(fwidth(d),.025);
        float edge=1.-smoothstep(1.-aa,1.+aa,d);
        float shadow=1.-smoothstep(.68,1.25,length(q-vec2(.15,-.21)));
        vec3 water=mix(leaf*.57,vec3(.52,.93,.61),smoothstep(.01,.91,-q.y));
        water+=vec3(.65,.87,.69)*smoothstep(.77,.97,d);
        water+=vec3(1.)*(1.-smoothstep(.09,.24,length(q-vec2(-.37,.44))));
        return mix(leaf*(1.-shadow*.52),water,edge);
      }
      void main() {
        vec2 p=vLeaf*2.;
        float radius=length(p);
        float angle=atan(p.y,p.x);
        float t=radius/(1.+.025*sin(angle*7.));
        float vein=abs(sin(angle*7.+.05*sin(t*5.)))*t;
        float band=sin(angle*14.+sin(t*6.)*.45)*.07+sin(27.*p.x+4.*cos(8.*p.y))*.025;
        float k=clamp(.18+t*.72+band+.11*p.x,0.,1.);
        vec3 col=mix(vec3(.006,.066,.047),vec3(.018,.25,.067),k);
        col+=vec3(.092,.126,.002)*smoothstep(.72,.76,k);
        col+=vec3(.18,.19,.025)*(1.-smoothstep(.006,.025+fwidth(vein),vein))*smoothstep(.035,.18,t);
        float notch=abs(angle)-.16*smoothstep(.58,1.,t);
        float border=min(1.-t,t>.58?notch:1.);
        col=mix(vec3(.42,.65,.085),col,smoothstep(.012,.035,border));
        col=mix(vec3(.008,.021,.006),col,smoothstep(.003,.013,border));
        col*=.65+.35*vLight;
        col=dew(col,p-vec2(-.13,-.58),.084);
        col=dew(col,p-vec2(.46,.48),.046);
        col=dew(col,p-vec2(.52,.59),.037);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, MAX_WATER_LOTUSES + 1);
  mesh.name = 'Nenúfares sobre el oleaje';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  const dummy = new THREE.Object3D();
  const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  const yaw = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  return {
    mesh,
    update(lotuses, time, changed=true) {
      material.uniforms.uTime.value = time;
      if(!changed)return;
      let index = 0;
      for (const item of lotuses.slice(0, MAX_WATER_LOTUSES + 1)) {
        if (!item.visible) continue;
        const angle = item.x * .17 + item.z * .11;
        dummy.position.set(item.x,item.y+PAD_HEIGHT,item.z);
        dummy.quaternion.copy(yaw.setFromAxisAngle(up,angle)).multiply(flat);
        const size=item.diameter*.95;
        dummy.scale.set(size,size,1);
        dummy.updateMatrix(); mesh.setMatrixAt(index++,dummy.matrix);
      }
      mesh.count = index;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
