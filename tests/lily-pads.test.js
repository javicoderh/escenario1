import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLilyPads } from '../src/lily-pads.js';
import { disposeMeshes } from '../src/world-guides.js';

test('pads remain under empty and detailed flowers, respect visibility and keep the layer', () => {
  const pads = createLilyPads();
  const flowers = [
    { x: 10, y: 0, z: 20, diameter: 2, visible: true, energy: 0 },
    { x: 60, y: 15, z: 80, diameter: 20, visible: true, energy: 100 },
    { x: 90, y: 0, z: 50, diameter: 5, visible: false },
  ];
  try {
    pads.update(flowers, 4);
    assert.equal(pads.mesh.count, 6);
    const matrix = new THREE.Matrix4(), position = new THREE.Vector3();
    pads.mesh.getMatrixAt(0, matrix); position.setFromMatrixPosition(matrix);
    assert.ok(position.distanceTo(new THREE.Vector3(10,.025,20)) < 1e-6);
    pads.mesh.getMatrixAt(3, matrix); position.setFromMatrixPosition(matrix);
    assert.ok(Math.abs(position.y - 15.025) < 1e-6);
    assert.equal(pads.mesh.material.uniforms.uTime.value,4);
    pads.update(flowers.map(item=>({...item,visible:false})),4);
    assert.equal(pads.mesh.count,0);
    assert.ok([...pads.mesh.geometry.attributes.position.array].every(Number.isFinite));
  } finally { disposeMeshes(pads.mesh); }
});
