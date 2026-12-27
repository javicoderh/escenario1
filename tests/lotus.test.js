import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLivingLotus, createPetalGeometry } from '../src/lotus.js';
import { LOTUS_DIAMETER, LOTUS_SCALE } from '../src/lotus-scale.js';
import { disposeMeshes } from '../src/world-guides.js';

test('petal surface has finite normals and continuous edges', () => {
  const geometry = createPetalGeometry({ length: 3.8, width: .55, phase: 1.4 });
  const { position, normal, skinWeight, skinIndex } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const point = new THREE.Vector3().fromBufferAttribute(position, i);
    const n = new THREE.Vector3().fromBufferAttribute(normal, i);
    assert.ok(point.toArray().every(Number.isFinite));
    assert.ok(Math.abs(n.length() - 1) < .0001, `normal ${i} is normalized`);
    assert.ok(Math.abs(skinWeight.getX(i) + skinWeight.getY(i) - 1) < .0001);
    assert.ok(skinIndex.getY(i) <= 18);
  }
  for (let row = 0; row <= 96; row++) {
    const first = row * 25, last = first + 24;
    assert.ok(new THREE.Vector3().fromBufferAttribute(position, first).distanceTo(new THREE.Vector3().fromBufferAttribute(position, last)) < 1e-7);
    assert.ok(new THREE.Vector3().fromBufferAttribute(normal, first).distanceTo(new THREE.Vector3().fromBufferAttribute(normal, last)) < 1e-7);
  }
  geometry.dispose();
});

// Only the texture canvas is stubbed; geometry, skeletons and skinning use Three.js.
function textureCanvas() {
  const context = {
    createImageData: (width, height) => ({ data: new Uint8ClampedArray(width * height * 4) }),
    putImageData() {}, fillRect() {},
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  return { getContext: () => context };
}

test('energy controls continuous aura opacity, saturation and light in both directions', () => {
  const previous = globalThis.document;
  globalThis.document = { createElement: textureCanvas };
  const lotus = createLivingLotus('ember', { capabilities: { getMaxAnisotropy: () => 1 } }, 1, { powerControlled:true });
  try {
    for (const power of [1,.5,0,.25,.75,1]) {
      lotus.setSaturation(power); lotus.update(0,.85,power);
      assert.equal(lotus.group.position.y,0,'flower rests at the waterline supplied by its parent');
      const uniforms=[], petals=[], lights=[];
      lotus.group.traverse(object => {
        if(object.material?.uniforms?.uPower) uniforms.push(object.material.uniforms.uPower.value);
        if(object.material?.userData?.saturation) petals.push(object.material);
        if(object.isPointLight) lights.push(object);
      });
      assert.equal(uniforms.length,4); // aura, halo, esporas y corazón del Gran Loto
      assert.ok(uniforms.every(value => value === power));
      assert.ok(petals.every(material => material.userData.saturation.value === power));
      assert.equal(lights[0].intensity,power*18);
      const shader={uniforms:{},fragmentShader:'#include <opaque_fragment>'};
      petals[0].onBeforeCompile(shader);
      assert.equal(shader.uniforms.lotusSaturation.value,power);
      assert.equal(shader.uniforms.lotusGlow.value,power);
      assert.ok(shader.fragmentShader.includes('outgoingLight=ivory'));
      if(power===0) {
        const magic=lotus.group.children.find(object=>object.name==='Nen aura and living spores');
        assert.equal(magic.visible,false);
      }
    }
    // La flor actual conserva el anclaje y se flexiona con el viento incluso a cero carga.
    const crown=lotus.group.children[0];
    lotus.update(2,0,0);lotus.group.updateMatrixWorld(true);
    const transform=lotus.group.matrixWorld.clone(),closed=crown.children[0].scale.x;
    const tilt=crown.quaternion.clone();
    lotus.update(20,0,0);lotus.group.updateMatrixWorld(true);
    assert.ok(tilt.angleTo(crown.quaternion)>0);
    assert.equal(crown.children[0].scale.x,closed);
    lotus.update(21,.5,.5);
    const partial=crown.children[0].scale.x;
    lotus.update(21.1,1,1);lotus.group.updateMatrixWorld(true);
    assert.ok(partial>closed && partial<crown.children[0].scale.x);
    assert.ok(lotus.group.matrixWorld.equals(transform));
    lotus.update(22,.85,1,true);
    lotus.group.traverse(object=>{
      if(object.material?.uniforms?.uPower) assert.equal(object.material.uniforms.uPower.value,2.4,'restored receivers have a stronger aura');
    });
  } finally {
    lotus.dispose();disposeMeshes(lotus.group);
    if(previous === undefined) delete globalThis.document; else globalThis.document=previous;
  }
});

test('all petals deform independently and remain stable through bloom extremes', () => {
  const oldDocument = globalThis.document;
  globalThis.document = { createElement: textureCanvas };
  const lotus = createLivingLotus('sakura', { capabilities: { getMaxAnisotropy: () => 1 } });
  const meshes = [];
  lotus.group.traverse(object => { if (object.isSkinnedMesh) meshes.push(object); });
  function pose(time, bloom) {
    lotus.update(time, bloom);
    lotus.group.updateMatrixWorld(true);
    meshes.forEach(mesh => mesh.skeleton.update());
  }
  function tips() {
    return meshes.map(mesh => mesh.getVertexPosition(mesh.geometry.attributes.position.count - 13, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
  }
  try {
    assert.equal(meshes.length, 25);
    pose(0, .85); const first = tips();
    // El rig descarta la inercia tras una interrupción superior a 350 ms.
    for(let frame=1;frame<=90;frame++)pose(frame/60,.85);
    const next=tips();
    const velocities = next.map((tip, i) => tip.clone().sub(first[i]));
    assert.ok(velocities.every(velocity => velocity.length() > .008));
    // Las 25 inserciones responden individualmente, incluidas las coronas interiores.
    for(const [i,v] of velocities.entries())for(const other of velocities.slice(i+1))
      assert.ok(v.distanceTo(other)>1e-5);
    // Repeating the same time must not move the flower (pause behavior).
    pose(1.5, .85);
    tips().forEach((tip, i) => assert.ok(tip.distanceTo(next[i]) < 1e-8));
    for (const bloom of [0, .5, 1]) for (const time of [0, 3, 9, 24]) {
      pose(time, bloom);
      for (const mesh of meshes) {
        const bounds = new THREE.Box3();
        for (let i = 0; i < mesh.geometry.attributes.position.count; i += 9) {
          const vertex = mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
          assert.ok(vertex.toArray().every(Number.isFinite));
          assert.ok(vertex.length() < 5.5, 'skinned surface stays in the camera envelope');
          bounds.expandByPoint(vertex);
        }
        assert.ok(bounds.getSize(new THREE.Vector3()).length() > 1, 'petal never collapses');
        assert.ok(bounds.min.y > -.18, 'petals stay above the pond');
      }
    }
    // Check the actual skinned petal vertices, not just the scale constant.
    const anchor = new THREE.Group();
    anchor.position.set(150, -15, 80);
    anchor.scale.setScalar(LOTUS_SCALE);
    anchor.add(lotus.group);
    pose(0, 1); anchor.updateMatrixWorld(true);
    const vertex = new THREE.Vector3(); let radius = 0;
    for (const mesh of meshes) {
      mesh.skeleton.update();
      for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
        mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld).sub(anchor.position);
        radius = Math.max(radius, Math.hypot(vertex.x, vertex.z));
      }
    }
    assert.ok(Math.abs(radius * 2 - LOTUS_DIAMETER) < 1e-6, 'open flower reference diameter is 2 meters');
    assert.equal(LOTUS_DIAMETER, 2);
    pose(3, .5);
    assert.deepEqual(anchor.position.toArray(), [150, -15, 80], 'animation preserves the world coordinate');
  } finally {
    lotus.dispose();
    const geometries = new Set(), materials = new Set();
    lotus.group.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) materials.add(object.material);
    });
    geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose());
    if (oldDocument === undefined) delete globalThis.document;
    else globalThis.document = oldDocument;
  }
});
