// Keep shared model materials intact when several creatures use the same atlas.
export function highlightCreature(root) {
  const originals = new Map(), highlights = new Map();
  function highlight(material) {
    if (!material.isMeshStandardMaterial) return material;
    if (highlights.has(material)) return highlights.get(material);
    const copy = material.clone();
    copy.customProgramCacheKey = () => material.customProgramCacheKey() + '-hover-rim';
    copy.onBeforeCompile = (shader, renderer) => {
      material.onBeforeCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
        outgoingLight += vec3(0.58, 0.82, 0.65) * (0.065 + 0.85 * rim);
        #include <opaque_fragment>`);
    };
    highlights.set(material, copy);
    return copy;
  }
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    originals.set(mesh, mesh.material);
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(highlight) : highlight(mesh.material);
  });
  return () => {
    for (const [mesh, material] of originals) mesh.material = material;
    for (const copy of highlights.values()) copy.dispose();
  };
}
