import { PointsMaterial } from 'three';

// Dust and spray fade at the camera and have soft edges at every viewing distance.
export function createSoftPointsMaterial(parameters) {
  const material = new PointsMaterial({ ...parameters, transparent: true, depthWrite: false });
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying float particleVisibility;\n' + shader.vertexShader.replace(
      '#include <logdepthbuf_vertex>',
      `particleVisibility = smoothstep(.18, .85, -mvPosition.z) * min(gl_PointSize, 1.0);
       gl_PointSize = clamp(gl_PointSize, 1.0, 20.0);
       #include <logdepthbuf_vertex>`
    );
    shader.fragmentShader = 'varying float particleVisibility;\n' + shader.fragmentShader.replace(
      '#include <map_particle_fragment>',
      `#include <map_particle_fragment>
       float radius = length(gl_PointCoord * 2.0 - 1.0);
       diffuseColor.a *= particleVisibility * (1.0 - smoothstep(.12, 1.0, radius));`
    );
  };
  return material;
}
