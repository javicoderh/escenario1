import * as THREE from 'three';
import { createLivingLotus } from './lotus.js';
import { lotusVariety } from './lotus-variety.js';
import { LOTUS_REFERENCE_DIAMETER, PAD_HEIGHT } from './lotus-scale.js';
import { MAX_WATER_LOTUSES } from './world-zones.js';
import { disposeMeshes } from './world-guides.js';
import { sampleOcean } from './ocean-waves.js';
import { corolasLejanas } from '../Fabrica de modelos/modelos/loto-de-agua/distancia.mjs';
import { createLilyPads } from './lily-pads.js';

export const MAX_DETAILED_LOTUSES = 3;

export function selectDetailedLotuses(lotuses, position, previous = [], budget = MAX_DETAILED_LOTUSES, inView = () => true) {
  const retained = new Set(previous);
  return lotuses.filter(item => item.visible && inView(item)).map(item => {
    const distance = Math.hypot(item.x-position.x, item.y-position.y, item.z-position.z);
    const range = Math.min(90, Math.max(24, item.diameter*5));
    return { item, distance, range, score: distance / Math.sqrt(item.diameter) * (retained.has(item.id) ? .8 : 1) };
  }).filter(entry => entry.distance < entry.range + (retained.has(entry.item.id) ? 10 : 0))
    .sort((a,b) => a.score-b.score).slice(0, Math.max(0, Math.min(MAX_DETAILED_LOTUSES,budget))).map(entry => entry.item);
}

// One flower draw + one halo draw for the entire map. A fixed pool supplies
// nearby animated models; sailing never accumulates skeletons or point lights.
export function createLotusField(renderer, textureCache) {
  const group = new THREE.Group(); group.name = 'Instanced water lotuses';
  const capacity=MAX_WATER_LOTUSES+1; // incluye el loto de origen
  const distant=corolasLejanas(capacity);
  const {mesh:flowers,charge}=distant;
  flowers.instanceMatrix.setUsage(THREE.DynamicDrawUsage); flowers.frustumCulled=false; flowers.count=0; group.add(flowers);
  const haloGeometry = new THREE.PlaneGeometry(1,1);
  const powers = new THREE.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(THREE.DynamicDrawUsage);
  haloGeometry.setAttribute('aPower',powers);
  const halos = new THREE.InstancedMesh(haloGeometry,new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, toneMapped:false,
    vertexShader:`attribute float aPower; varying vec2 vUv; varying float vPower; varying vec3 vColor;
      void main(){vUv=uv; vPower=aPower; vColor=instanceColor; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec2 vUv; varying float vPower; varying vec3 vColor;
      void main(){float r=length(vUv*2.0-1.0); float alpha=exp(-r*r*5.0)*(1.0-smoothstep(.7,1.0,r));
        gl_FragColor=vec4(vColor,alpha*vPower*.3);
        #include <colorspace_fragment>
      }`,
  }),capacity);
  halos.instanceMatrix.setUsage(THREE.DynamicDrawUsage); halos.frustumCulled=false; halos.count=0; group.add(halos);
  const pads = createLilyPads(); group.add(pads.mesh);
  const pool=Array.from({length:MAX_DETAILED_LOTUSES},()=>({ flower:null, palette:null, group:new THREE.Group(), id:null }));
  pool.forEach(slot=>group.add(slot.group));
  let varieties=[];
  const dummy=new THREE.Object3D();
  const frustum=new THREE.Frustum(), matrix=new THREE.Matrix4(), sphere=new THREE.Sphere();
  const water = {}, up = new THREE.Vector3(0, 1, 0), waterNormal = new THREE.Vector3();
  const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  function floatOnWater(object, item, time) {
    if (item.y === 0) sampleOcean(item.x, item.z, time, water);
    else { water.height = water.slopeX = water.slopeZ = 0; }
    object.position.set(item.x, item.y + water.height + PAD_HEIGHT, item.z);
    waterNormal.set(-water.slopeX, 1, -water.slopeZ).normalize();
    object.quaternion.setFromUnitVectors(up, waterNormal);
  }
  let lastModels=-Infinity,lastBuild=-Infinity,lastPose=-Infinity,layout=null,selected=[],assignments=[];
  function disposeSlot(slot) {
    if (!slot.flower) return;
    slot.flower.dispose(); disposeMeshes(slot.flower.group); slot.group.remove(slot.flower.group); slot.flower=null; slot.id=null; slot.posedId=null;
  }
  return {
    group,
    get detailedCount(){return pool.filter(slot=>slot.group.visible && slot.flower).length;},
    update(lotuses,camera,time,now,budget=MAX_DETAILED_LOTUSES,heroId=null) {
      const changed=layout!==lotuses; layout=lotuses;
      if(changed){
        varieties=lotuses.slice(0,capacity).map((item,i)=>{
          const v=lotusVariety(item.palette,item.id);
          distant.setVariety(i,v);
          halos.setColorAt(i,v.petal);
          return v;
        });
        if(halos.instanceColor)halos.instanceColor.needsUpdate=true;
      }
      if (changed || now-lastModels>=200) {
        camera.updateMatrixWorld(); matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); frustum.setFromProjectionMatrix(matrix);
        selected=selectDetailedLotuses(lotuses,camera.position,assignments.map(slot=>slot.id),budget,item=>{
          sphere.center.set(item.x,item.y,item.z); sphere.radius=item.diameter; return item.id !== 'water-lotus' && frustum.intersectsSphere(sphere);
        });
        lastModels=now;
      }
      const used=new Set(); assignments=[];
      for(const item of selected) {
        let slot=pool.find(entry=>!used.has(entry) && entry.id===item.id && entry.palette===item.palette)
          ??pool.find(entry=>!used.has(entry) && entry.flower && entry.palette===item.palette);
        if(!slot) {
          if(now-lastBuild<200) continue;
          const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
          if(!textureCache.ready(item.palette,anisotropy)) {
            textureCache.warmOne(item.palette,anisotropy); lastBuild=now; continue;
          }
          slot=pool.find(entry=>!used.has(entry)); if(!slot) continue;
          disposeSlot(slot);
          slot.flower=createLivingLotus(item.palette,renderer,1,{powerControlled:true,detail:'medium',pointLight:false,textureCache});
          slot.palette=item.palette; slot.group.add(slot.flower.group); lastBuild=now;
        }
        used.add(slot); slot.id=item.id; slot.item=item; assignments.push(slot);
      }
      pool.forEach(slot=>{slot.group.visible=used.has(slot);});
      // El apoyo sigue exactamente el reloj de las olas. Solo el esqueleto se limita a 30 Hz.
      const pose=changed || now-lastPose>=1000/30;
      for(const slot of assignments) {
        const item=slot.item,power=item.energy/item.capacity;
        floatOnWater(slot.group,item,time);
        slot.group.scale.setScalar(item.diameter/LOTUS_REFERENCE_DIAMETER);
        if(pose || slot.posedId!==item.id){
          const restored=item.energyRole==='taker' && power>=1-1e-8;
          slot.flower.update(time,power,item.energyRole==='giver'||restored ? power : 0,restored,item.id);
          slot.posedId=item.id;
        }
      }
      if(pose)lastPose=now;
      pads.update(lotuses,time,changed);
      const detailed=new Set(assignments.map(slot=>slot.id));
      flowers.count=halos.count=varieties.length;
      for(let i=0;i<flowers.count;i++) {
        const item=lotuses[i],power=item.energy/item.capacity, visible=item.visible && item.id!==heroId && !detailed.has(item.id);
        const restored=item.energyRole==='taker' && power>=1-1e-8;
        floatOnWater(dummy,item,time);
        dummy.rotateY(varieties[i].angle);
        dummy.scale.setScalar(visible?item.diameter:0);
        dummy.updateMatrix(); flowers.setMatrixAt(i,dummy.matrix);
        charge.setX(i,power);
        dummy.quaternion.multiply(flat);
        dummy.position.y+=.02; dummy.scale.setScalar(visible?item.diameter*1.5:0);
        dummy.updateMatrix(); halos.setMatrixAt(i,dummy.matrix);
        powers.setX(i,visible && (item.energyRole==='giver'||restored)?power*(restored?2.4:1):0);
      }
      distant.update(time,changed);
      halos.instanceMatrix.needsUpdate=powers.needsUpdate=true;
    },
    dispose(){pool.forEach(disposeSlot); disposeMeshes(group); group.clear();},
  };
}
