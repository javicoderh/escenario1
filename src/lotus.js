import * as THREE from 'three';
import { createLotusMagic } from './lotus-magic.js';
import {lotusVariety} from './lotus-variety.js';
import { corolas, brisaLocal, posarPetalo, CENTRO } from '../Fabrica de modelos/modelos/loto-de-agua/cuerpo.mjs';
import { montarCentro, shaderLoto } from '../Fabrica de modelos/modelos/loto-de-agua/modelo.mjs';
export { createPetalGeometry } from '../Fabrica de modelos/modelos/loto-de-agua/cuerpo.mjs';

// Color stays deliberately limited; the silhouette and light are smoothly 3D.
const COLORS = {
  sakura: ['#591c50', '#ac365f', '#df6688', '#f6a0a4', '#ffd3b5', '#fff1da'],
  ember: ['#650917', '#990e22', '#cc1828', '#ed2a22', '#ff692b', '#ffd15a'],
  moon: ['#30255e', '#6653a0', '#aa80c9', '#d1abe7', '#b5d9e8', '#f2e7ff'],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;

function noise(x, y, seed) {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

export function addInkOutline(material, palette, variant = 0, { petalEdges = true, veins = true } = {}) {
  const ink = new THREE.Color(palette === 'moon' ? '#231c35' : '#301c28');
  const glint = new THREE.Color(palette === 'moon' ? '#e1eaff' : '#ffe4bc');
  // Paint the border in the existing draw call, so it follows the skinned mesh
  // without a second shell, extra triangles or a full-screen outline pass.
  material.onBeforeCompile = shader => {
    shader.uniforms.lotusSaturation = material.userData.saturation || { value: 1 };
    if (material.userData.glow) {
      shader.uniforms.lotusGlow = material.userData.glow;
      shader.uniforms.lotusPetal=material.userData.petal;
      shader.uniforms.lotusBlush=material.userData.blush;
      shader.fragmentShader = 'uniform float lotusGlow; uniform vec3 lotusPetal, lotusBlush;\n'+shader.fragmentShader;
    }
    shader.uniforms.lotusInk = { value: ink };
    shader.uniforms.lotusGlint = { value: glint };
    shader.uniforms.lotusStrokePhase = { value: variant * .73 };
    shader.uniforms.lotusPetalEdges = { value: petalEdges ? 1 : 0 };
    shader.uniforms.lotusVeins = { value: veins ? 1 : 0 };
    shader.fragmentShader = 'uniform float lotusSaturation;\nuniform vec3 lotusInk;\nuniform vec3 lotusGlint;\nuniform float lotusStrokePhase;\nuniform float lotusPetalEdges;\nuniform float lotusVeins;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      ${material.userData.glow ? shaderLoto('petalo') : ''}
      vec2 lotusUV = vMapUv;
      float lotusStroke = 0.013 + 0.004 * sin(lotusUV.y * 24.0 + lotusUV.x * 7.0)
        + 0.002 * sin(lotusUV.y * 61.0);
      float lotusEdge = min(lotusUV.x, 1.0 - lotusUV.x);
      float lotusAA = max(fwidth(lotusEdge), 0.001);
      float lotusBorder = 1.0 - smoothstep(lotusStroke - lotusAA, lotusStroke + lotusAA, lotusEdge);
      float lotusTipAA = max(fwidth(lotusUV.y), 0.001);
      float lotusTip = smoothstep(0.981 - lotusTipAA, 0.981 + lotusTipAA, lotusUV.y);
      float lotusFacing = abs(dot(normalize(nonPerturbedNormal), normalize(vViewPosition)));
      float lotusSilhouette = 1.0 - smoothstep(0.07, 0.22, lotusFacing);
      float lotusInkMask = max(max(lotusBorder, lotusTip) * lotusPetalEdges, lotusSilhouette * 0.88);
      // Fine painted highlights follow the veins and sit just inside the ink.
      float lotusLineAA = max(fwidth(lotusUV.x), 0.0007);
      float lotusVeinDistance = abs(lotusUV.x - 0.5 - sin(lotusUV.y * 9.0 + lotusStrokePhase) * 0.011);
      float lotusVein = 1.0 - smoothstep(0.0015, 0.003 + lotusLineAA, lotusVeinDistance);
      float lotusSideDistance = abs(abs(lotusUV.x - 0.5)
        - (0.20 + sin(lotusUV.y * 4.7 + lotusStrokePhase) * 0.045));
      float lotusSideLine = 1.0 - smoothstep(0.001, 0.003 + lotusLineAA, lotusSideDistance);
      float lotusEdgeDistance = abs(lotusEdge - 0.034 - sin(lotusUV.y * 17.0 + lotusStrokePhase) * 0.005);
      float lotusEdgeLine = 1.0 - smoothstep(0.001, 0.003 + lotusLineAA, lotusEdgeDistance);
      float lotusLineFade = smoothstep(0.15, 0.32, lotusUV.y) * (1.0 - smoothstep(0.86, 0.97, lotusUV.y));
      float lotusBrokenStroke = smoothstep(0.05, 0.65, sin(lotusUV.y * 12.0 + lotusStrokePhase));
      float lotusHighlights = (lotusVein * 0.22 + lotusSideLine * lotusBrokenStroke * 0.40
        + lotusEdgeLine * smoothstep(0.25, 0.65, lotusUV.y) * 0.55) * lotusLineFade;
      outgoingLight += lotusGlint * lotusHighlights * (0.65 + 0.35 * lotusFacing) * lotusVeins;
      outgoingLight = mix(outgoingLight, lotusInk, lotusInkMask * 0.94);
      ${material.userData.glow ? '' : 'outgoingLight = mix(vec3(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722))), outgoingLight, lotusSaturation);'}
      outgoingLight = max(outgoingLight, vec3(0.0));
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => material.userData.glow ? 'lotus-variety-v2' : 'lotus-brush-outline-glints-v2';
  return material;
}

export function petalMaps(palette, variant, anisotropy) {
  const width = 192, height = 384;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  const relief = document.createElement('canvas');
  relief.width = width; relief.height = height;
  const reliefCtx = relief.getContext('2d');
  const colorData = ctx.createImageData(width, height);
  const bumpData = reliefCtx.createImageData(width, height);
  const colors = COLORS[palette].map(hex => new THREE.Color(hex));
  const color = new THREE.Color();

  for (let y = 0; y < height; y++) {
    const t = 1 - y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1), s = u * 2 - 1;
      const midrib = s - Math.sin(t * 9 + variant * .7) * .025;
      const grain = noise(Math.floor(x / 2), Math.floor(y / 2), variant);
      const clouds = Math.sin(s * 8 + t * 11 + variant) * Math.sin(t * 17 - s * 5 + variant * 1.9);
      const flames = Math.sin(s * 21 + Math.sin(t * 11 + variant) * 1.5 + t * 5);
      const centralVein = Math.exp(-midrib * midrib * 3500);
      const branch = Math.pow(Math.max(0, Math.cos((t - Math.abs(s) * .23 + Math.sin(t * 13) * .008) * 125)), 22);
      const filaments = Math.pow(Math.max(0, Math.sin(s * 130 + t * 20 + Math.sin(t * 17))), 12);
      const edge = smooth(Math.abs(s),.68,1);
      // Wide color ribbons, a darker root, peach/lilac edges and ivory tips.
      let tone = .17 + t * .59 + clouds * .075 + flames * .035;
      tone += edge * .10 + smooth(t,.80,1) * .10;
      tone += centralVein * .08 - branch * .045 + filaments * .014;
      tone += (variant - 2.5) * .023 + (grain - .5) * .018;
      const dither = (BAYER[(x % 4) + (y % 4) * 4] / 16 - .5) / 30;
      const stepped = Math.round(clamp(tone + dither, 0, .999) * 28) / 28;
      const index = clamp(stepped * (colors.length - 1), 0, colors.length - 1.001);
      const low = Math.floor(index);
      color.copy(colors[low]).lerp(colors[low + 1], index - low).convertLinearToSRGB();
      const offset = (y * width + x) * 4;
      colorData.data[offset] = Math.round(clamp(color.r, 0, 1) * 255);
      colorData.data[offset + 1] = Math.round(clamp(color.g, 0, 1) * 255);
      colorData.data[offset + 2] = Math.round(clamp(color.b, 0, 1) * 255);
      colorData.data[offset + 3] = 255;
      const bump = Math.round(130 + centralVein * 48 + branch * 21 + filaments * 11 + (grain - .5) * 6);
      bumpData.data[offset] = bumpData.data[offset + 1] = bumpData.data[offset + 2] = bump;
      bumpData.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0); reliefCtx.putImageData(bumpData, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = anisotropy;
  const bumpMap = new THREE.CanvasTexture(relief);
  bumpMap.anisotropy = anisotropy;
  return { map, bumpMap };
}

// Owned by one scene: repeated flowers and sail materials reuse the same
// procedural pixels and GPU textures until that scene is disposed.
export function createLotusTextureCache() {
  const entries = new Map();
  return {
    ready(palette, anisotropy) {
      return Array.from({ length: 6 }, (_, variant) => `${palette}:${variant}:${anisotropy}`).every(key => entries.has(key));
    },
    warmOne(palette, anisotropy) {
      for (let variant = 0; variant < 6; variant++) {
        const key = `${palette}:${variant}:${anisotropy}`;
        if (!entries.has(key)) { entries.set(key, petalMaps(palette, variant, anisotropy)); break; }
      }
    },
    get(palette, variant, anisotropy) {
      const key = `${palette}:${variant}:${anisotropy}`;
      if (!entries.has(key)) entries.set(key, petalMaps(palette, variant, anisotropy));
      return entries.get(key);
    },
    get size() { return entries.size; },
    dispose() {
      entries.forEach(({ map, bumpMap }) => { map.dispose(); bumpMap.dispose(); });
      entries.clear();
    },
  };
}

export function createLivingLotus(palette, renderer, worldScale = 1, { powerControlled = false, detail = 'high', pointLight = true, textureCache, electric = true } = {}) {
  const group = new THREE.Group();
  group.name = 'Flamming Lotus';
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures = [], materials = [];
  for (let variant = 0; variant < 6; variant++) {
    const { map, bumpMap } = textureCache ? textureCache.get(palette, variant, anisotropy) : petalMaps(palette, variant, anisotropy);
    if (!textureCache) textures.push(map, bumpMap);
    const Material = detail === 'high' ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    materials.push(addInkOutline(new Material({
      map, bumpMap, bumpScale: .022, vertexColors: true,
      roughness: .53, metalness: 0,
      ...(detail === 'high' ? { sheen: .65, sheenRoughness: .7, sheenColor: new THREE.Color(COLORS[palette][4]) } : {}),
      emissive: new THREE.Color(COLORS[palette][2]), emissiveMap: map, emissiveIntensity: .055,
      side: THREE.FrontSide,
    }), palette, variant));
  }
  const glow={value:0}, saturation={value:1};
  let variety=lotusVariety(palette,'water-lotus');
  const petal={value:variety.petal},blush={value:variety.tip};
  for (const m of materials) Object.assign(m.userData,{glow,saturation,petal,blush});
  const petals=corolas(materials,detail);
  const crown=new THREE.Group();
  group.add(crown);
  for(const p of petals)crown.add(p.pivot);
  const center=montarCentro(crown);
  const heartLight=new THREE.PointLight(COLORS[palette][3],0,4*worldScale,2);
  heartLight.position.y=CENTRO;
  if(pointLight)crown.add(heartLight);
  const magic=createLotusMagic(COLORS[palette],{detail,electric});
  group.add(magic.group);
  const sample=brisaLocal(crown);
  const wind={};
  let previousTime=null,lastId;
  return {
    group,
    setSaturation(value){ saturation.value=value; },
    update(time,bloom,energy=1,restored=false,id='water-lotus'){
      const c=clamp(bloom,0,1);
      const power=powerControlled ? clamp(energy,0,1) : 1;
      const dt=previousTime===null || lastId!==id ? -1 : time-previousTime;
      if(lastId!==id){
        variety=lotusVariety(palette,id);
        petal.value=variety.petal;blush.value=variety.tip;
        crown.rotation.y=variety.angle;
        heartLight.color.copy(variety.petal);
      }
      lastId=id;previousTime=time;
      glow.value=power*(restored?2.4:1);
      for(const material of materials)material.emissiveIntensity=.055*glow.value;
      const local=sample(time);
      wind.strength=Math.hypot(local.x,local.z)/8;
      wind.direction=Math.atan2(local.x,local.z)+variety.angle;
      for(const p of petals)posarPetalo(p,c,time,dt,local,variety);
      center.update(c,glow.value);
      heartLight.intensity=glow.value*18*worldScale**2;
      magic.update(time,c,wind,power,restored?2.4:1);
    },
    dispose(){
      center.dispose();
      textures.forEach(texture=>texture.dispose());
      petals.forEach(p=>p.mesh.skeleton.dispose());
    }
  };
}
