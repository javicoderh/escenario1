import * as THREE from 'three';
import { OCEAN_GLSL } from './ocean-waves.js';
import { MAX_WATER_LOTUSES } from './world-zones.js';

// Subdivided disks follow the actual wave surface, including under giant lotuses.
// All leaves share one draw call, independently of flower detail or energy.
export function createLilyPads() {
  const segments = 48, rings = 8, positions = [0, 0, 0], indices = [];
  const start = .16, arc = Math.PI * 2 - start * 2;
  for (let ring = 1; ring <= rings; ring++) {
    for (let i = 0; i <= segments; i++) {
      const angle = start + i / segments * arc;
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
      void main() {
        float radius = length(vLeaf) * 2.0;
        float angle = atan(vLeaf.y, vLeaf.x);
        float veins = 1.0 - smoothstep(0.008, 0.026, abs(sin(angle * 7.0)) * radius);
        float rim = smoothstep(0.89, 1.0, radius);
        vec3 color = mix(vec3(0.055, 0.16, 0.105), vec3(0.19, 0.34, 0.16), 1.0 - radius * 0.55);
        color += veins * vec3(0.055, 0.085, 0.025) * smoothstep(0.04, 0.2, radius);
        color = mix(color, vec3(0.10, 0.23, 0.12), rim);
        gl_FragColor = vec4(color * (0.65 + 0.35 * vLight), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, (MAX_WATER_LOTUSES + 1) * 3);
  mesh.name = 'Nenúfares sobre el oleaje';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  const dummy = new THREE.Object3D();
  const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  const yaw = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  return {
    mesh,
    update(lotuses, time) {
      material.uniforms.uTime.value = time;
      let index = 0;
      for (const item of lotuses.slice(0, MAX_WATER_LOTUSES + 1)) {
        if (!item.visible) continue;
        const angle = item.x * .17 + item.z * .11;
        for (let leaf = 0; leaf < 3; leaf++) {
          const direction = angle + leaf * 2.4;
          const offset = leaf ? item.diameter * .42 : 0;
          dummy.position.set(item.x + Math.cos(direction) * offset, item.y + .025 + leaf * .006, item.z + Math.sin(direction) * offset);
          dummy.quaternion.copy(yaw.setFromAxisAngle(up, direction)).multiply(flat);
          const size = item.diameter * (leaf ? .55 : .95);
          dummy.scale.set(size, size, 1);
          dummy.updateMatrix(); mesh.setMatrixAt(index++, dummy.matrix);
        }
      }
      mesh.count = index;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
