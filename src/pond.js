import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { LOTUS_SCALE } from './lotus-scale.js';
import { OCEAN_GLSL } from './ocean-waves.js';
import { createOceanGeometry } from './ocean-geometry.js';

export const WATER_LEVEL = 0;

// A seamless height tile. RG encodes its slope and B the height of each ripple.
function createRippleTexture() {
  const size = 128, heights = new Float32Array(size * size);
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = 2 * Math.PI * x / size, v = 2 * Math.PI * y / size;
    const bend = .83 * Math.sin(2*v + Math.sin(u)) + .51 * Math.sin(3*u - v);
    heights[y*size+x] = .46*Math.sin(3*u+2*v+bend) + .30*Math.sin(7*u+3*v+.9*Math.sin(2*u-3*v))
      + .17*Math.sin(13*u-4*v+1.4*bend) + .07*Math.sin(21*u+2*v-.5*Math.sin(3*v));
  }
  const encode = value => Math.round(255 * THREE.MathUtils.clamp(.5 + .5*value, 0, 1));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y*size+x;
    pixels[4*i] = encode(1.5 * (heights[y*size+(x+1)%size] - heights[y*size+(x+size-1)%size]));
    pixels[4*i+1] = encode(1.5 * (heights[((y+1)%size)*size+x] - heights[((y+size-1)%size)*size+x]));
    pixels[4*i+2] = encode(heights[i]); pixels[4*i+3] = 255;
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true; texture.needsUpdate = true;
  return texture;
}

export function createPond() {
  const resolution = 256;
  let reflectionHz=15;
  const surface = new Reflector(createOceanGeometry(), {
    textureWidth: resolution, textureHeight: resolution,
    multisample: 0, clipBias: .003, color: '#397568',
    shader: {
      name: 'Soft jade water',
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        {
          color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
          uWorldReflection: { value: new THREE.Matrix4() },
          uTime: { value: 0 }, uNight: { value: 0 },
          uRipples: { value: null }, uDrift: { value: new THREE.Vector2() }, uWindSpeed: { value: 0 },
          uLotusPosition: { value: new THREE.Vector2() }, uLotusVisible: { value: 0 },
          uLotusScale: { value: LOTUS_SCALE },
          uTexel: { value: new THREE.Vector2(1 / resolution, 1 / resolution) },
          uMirror: {value:1},uRim: {value:1},uShallows: {value:0},
          uWaterDetail: {value:new THREE.Vector3(1,1,1)},
          uDeep: { value: new THREE.Color('#173f3e') },
          uShallow: { value: new THREE.Color('#649b8b') },
          uSky: { value: new THREE.Color('#dbb09b') },
          uSun: { value: new THREE.Color('#ffd19a') },
          uSunDirection: { value: new THREE.Vector3() },
          uMoonDirection: { value: new THREE.Vector3() },
          uMoon: { value: new THREE.Color('#bed7f6') },
        },
      ]),
      vertexShader: /* glsl */`
        uniform mat4 uWorldReflection;
        uniform float uTime;
        varying vec4 vReflection;
        varying vec3 vWaterPosition;
        #include <common>
        #include <fog_pars_vertex>
        ${OCEAN_GLSL}
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          worldPosition.y += oceanSurface(worldPosition.xz, uTime).x;
          vWaterPosition = worldPosition.xyz;
          vReflection = uWorldReflection * worldPosition;
          vec4 mvPosition = viewMatrix * worldPosition;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse;
        uniform vec3 color;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uSky;
        uniform vec3 uSun;
        uniform vec3 uSunDirection;
        uniform vec3 uMoonDirection;
        uniform vec3 uMoon;
        uniform vec2 uTexel;
        uniform float uMirror;
        uniform float uRim;
        uniform float uShallows;
        uniform vec3 uWaterDetail;
        uniform float uTime;
        uniform float uNight;
        uniform sampler2D uRipples;
        uniform vec2 uDrift;
        uniform float uWindSpeed;
        uniform vec2 uLotusPosition;
        uniform float uLotusVisible;
        uniform float uLotusScale;
        varying vec4 vReflection;
        varying vec3 vWaterPosition;
        #include <common>
        #include <fog_pars_fragment>
        ${OCEAN_GLSL}

        vec3 waterNormal(vec2 p, vec2 swellSlope, out float rippleHeight) {
          mat2 crossWind = mat2(.8,-.6,.6,.8);
          vec3 broad = texture2D(uRipples, crossWind * (p-uDrift*.58) / 15.8).rgb * 2.0 - 1.0;
          vec3 fine = texture2D(uRipples, (p-uDrift) / 5.7 + broad.rg*.043).rgb * 2.0 - 1.0;
          float footprint = max(length(dFdx(p)),length(dFdy(p)));
          float detail = 1.0 - smoothstep(.10,1.6,footprint);
          float strength = .75 + .45 * smoothstep(2.0,7.0,uWindSpeed);
          vec2 slope = swellSlope + uWaterDetail.y * strength * (.125 * (broad.rg * crossWind) + .093 * fine.rg * detail);
          rippleHeight = .60*broad.b + .40*fine.b*detail;
          vec2 local = (p - uLotusPosition) / uLotusScale;
          float radius = length(local);
          float phase = radius * 9.0 - uTime * 1.35;
          float rippleSlope = (9.0 * cos(phase) - 0.65 * sin(phase)) * 0.006 * exp(-radius * 0.65);
          slope += local / max(radius, 0.001) * rippleSlope * uLotusVisible;
          return normalize(vec3(-slope.x, 1.0, -slope.y));
        }

        vec4 softReflection(vec2 uv, vec2 spread) {
          // A small Gaussian kernel softens the real reflection, including magic.
          vec4 reflected = texture2D(tDiffuse, uv) * 0.36;
          reflected += texture2D(tDiffuse, uv + vec2(spread.x, 0.0)) * 0.16;
          reflected += texture2D(tDiffuse, uv - vec2(spread.x, 0.0)) * 0.16;
          reflected += texture2D(tDiffuse, uv + vec2(0.0, spread.y)) * 0.16;
          reflected += texture2D(tDiffuse, uv - vec2(0.0, spread.y)) * 0.16;
          return reflected;
        }

        void main() {
          vec2 p = vWaterPosition.xz;
          vec2 local = (p - uLotusPosition) / uLotusScale;
          float radius = length(local);
          vec3 swell = oceanSurface(p, uTime);
          float rippleHeight;
          vec3 normal = waterNormal(p, swell.yz, rippleHeight);
          vec3 viewDirection = normalize(cameraPosition - vWaterPosition);
          float facing = clamp(dot(normal, viewDirection), 0.0, 1.0);
          float fresnel = 0.035 + uRim * 0.965 * pow(1.0 - facing, 5.0);
          float patches = sin(p.x * 0.63 + sin(p.y * 0.41)) * sin(p.y * 0.55 - uTime * 0.09);
          vec3 base = mix(uDeep, color, 0.55 + uWaterDetail.x*(patches * 0.10 + rippleHeight * .14));
          base = mix(base, uShallow, exp(-radius * 0.23) * 0.18);
          base *= mix(vec3(1.12, 0.94, 0.88), vec3(0.80, 0.88, 1.0), uNight);
          vec3 skyTint = mix(uSky, uMoon * 0.44, uNight);
          base += skyTint * fresnel * 0.13;
          base *= mix(1.0, 0.43, uNight);
          // Broad painted bands make passing crests legible in moonlight.
          base *= 0.88 + 0.24 * smoothstep(-0.55, 0.55, swell.x);

          vec2 reflectionUV = vReflection.xy / max(vReflection.w, 0.0001);
          reflectionUV += normal.xz * (0.013 + fresnel * 0.008);
          vec2 border=min(reflectionUV,1.0-reflectionUV);
          float mirrorCoverage=smoothstep(.01,.05,min(border.x,border.y))
            * smoothstep(.02,.18,vReflection.w) * smoothstep(0.0,.16,cameraPosition.y);
          reflectionUV = clamp(reflectionUV, uTexel * 5.0, vec2(1.0) - uTexel * 5.0);
          vec2 blur = uTexel * vec2(1.2, 1.8) * (1.3 + facing * 1.2)*mix(.1,1.,uWaterDetail.z);
          vec4 reflected = vec4(0.);
          if(uMirror>0.)reflected=softReflection(reflectionUV, blur);
          float luminance = dot(reflected.rgb, vec3(0.2126, 0.7152, 0.0722));
          reflected.rgb = mix(reflected.rgb, vec3(luminance), 0.12);
          float reflectionStrength = (.36 + fresnel * .34) * mirrorCoverage * uMirror;
          // Composite over the pond so the transparent sky does not turn black.
          vec3 water = base * (1.0 - clamp(reflected.a, 0.0, 1.0) * reflectionStrength)
            + reflected.rgb * reflectionStrength;

          vec3 sunHalf = viewDirection + uSunDirection;
          vec3 moonHalf = viewDirection + uMoonDirection;
          float sunFacing = max(dot(normal, sunHalf / max(length(sunHalf),.001)), 0.0);
          float moonFacing = max(dot(normal, moonHalf / max(length(moonHalf),.001)), 0.0);
          water += uSun * (pow(sunFacing,145.0)*.49 + pow(sunFacing,22.0)*.05)
            * smoothstep(-.025,.085,uSunDirection.y);
          water += uMoon * (pow(moonFacing,160.0)*.34 + pow(moonFacing,24.0)*.04)
            * uNight * smoothstep(-.025,.085,uMoonDirection.y);
          float ripples = pow(max(0.0, sin(radius * 9.0 - uTime * 1.35)), 18.0);
          water += skyTint * ripples * exp(-radius * 0.52) * 0.025 * uLotusVisible;
          float crest = smoothstep(.24,.66,swell.x);
          float spindrift = crest * smoothstep(.26,.71,rippleHeight) * smoothstep(2.2,6.8,uWindSpeed);
          vec3 foam = mix(vec3(.65,.84,.77),vec3(.24,.39,.46),uNight);
          water = mix(water,foam,spindrift*.38);
          float contact = exp(-dot(local, local) * 5.5) * 0.30 * uLotusVisible;
          water *= 1.0 - contact;
          float nearby=1.-smoothstep(6.,35.,length(cameraPosition-vWaterPosition));
          float clarity=uShallows*nearby*facing*facing;
          gl_FragColor = vec4(water, 1.0-.32*clarity);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `,
    },
  });
  surface.name = 'Mar de fondo — oleaje compartido';
  const ripples = createRippleTexture();
  surface.material.uniforms.uRipples.value = ripples;
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = WATER_LEVEL;
  surface.material.fog = true;
  surface.renderOrder = -1;
  surface.frustumCulled = false;
  // Looking upward from the submerged levels sees the underside of the sea.
  const underside = new THREE.Mesh(surface.geometry, new THREE.MeshBasicMaterial({
    color: '#153c49', side: THREE.BackSide, fog: true,
  }));
  underside.material.onBeforeCompile = shader => {
    shader.uniforms.uTime = surface.material.uniforms.uTime;
    shader.vertexShader = `uniform float uTime;\n${OCEAN_GLSL}\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = position;
      vec3 waterWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      transformed.z += oceanSurface(waterWorld.xz, uTime).x;
    `);
  };
  underside.material.customProgramCacheKey = () => 'ocean-underside-v1';
  underside.frustumCulled = false;
  surface.add(underside);

  // The main scene remains uncapped; the blurred reflection needs fewer updates.
  // Movement also respects the cap: a following camera otherwise doubles the
  // render workload on every frame, including all skeletons and transparent FX.
  const reflect = surface.onBeforeRender;
  const cameraWorld = new THREE.Matrix4(), cameraProjection = new THREE.Matrix4();
  const inverseSurface = new THREE.Matrix4();
  const lastSunDirection = new THREE.Vector3();
  let lastReflection = -Infinity, dirty = true, lastTime = -1, lastNight = -1;
  surface.onBeforeRender = function(renderer, scene, camera) {
    if(camera.userData.inlandMirror)return;
    if(surface.material.uniforms.uMirror.value<=0)return;
    if (camera.matrixWorld.elements[13] <= WATER_LEVEL) {
      dirty = true; lastReflection = -Infinity;
      return;
    }
    const now = performance.now();
    const moved = !cameraWorld.equals(camera.matrixWorld) || !cameraProjection.equals(camera.projectionMatrix);
    const uniforms = surface.material.uniforms;
    const lightingChanged = Math.abs(uniforms.uNight.value - lastNight) > .008
      || lastSunDirection.distanceToSquared(uniforms.uSunDirection.value) > .000025;
    const animationChanged = uniforms.uTime.value !== lastTime;
    if (now - lastReflection < 1000 / reflectionHz) return;
    if (!dirty && !moved && !lightingChanged && !animationChanged) return;
    reflect.call(this, renderer, scene, camera);
    // World-space projection stays aligned when the dense mesh follows the camera.
    inverseSurface.copy(surface.matrixWorld).invert();
    uniforms.uWorldReflection.value.copy(uniforms.textureMatrix.value).multiply(inverseSurface);
    cameraWorld.copy(camera.matrixWorld); cameraProjection.copy(camera.projectionMatrix);
    lastReflection = now; lastTime = uniforms.uTime.value; lastNight = uniforms.uNight.value;
    lastSunDirection.copy(uniforms.uSunDirection.value);
    dirty = false;
  };

  return {
    surface,
    configure({mirror=resolution,hz=15,reflection=1,rim=1,clarity=0,detail=[1,1,1]}={}){
      const uniforms=surface.material.uniforms,target=surface.getRenderTarget();
      if(target.width!==mirror){
        target.setSize(mirror,mirror);
        uniforms.uTexel.value.setScalar(1/mirror);
      }
      reflectionHz=hz;
      uniforms.uMirror.value=reflection;
      uniforms.uRim.value=rim;
      uniforms.uWaterDetail.value.fromArray(detail);
      uniforms.uShallows.value=clarity;
      // El fondo opaco recibe las cáusticas antes del mar. Conservar la
      // escritura de profundidad para ocultar efectos detrás de la superficie.
      const translucent=clarity>0;
      if(surface.material.transparent!==translucent){
        surface.material.transparent=translucent;surface.material.needsUpdate=true;
      }
      dirty=true;lastReflection=-Infinity;
    },
    update(time, light, wind, dt, bloom, lotus, camera) {
      const uniforms = surface.material.uniforms;
      uniforms.uTime.value = time;
      if (camera) surface.position.set(camera.position.x, WATER_LEVEL, camera.position.z);
      uniforms.uNight.value = light.night;
      uniforms.uSky.value.copy(light.horizon);
      uniforms.uSun.value.copy(light.sunColor);
      uniforms.uSunDirection.value.copy(light.sunDirection);
      uniforms.uMoonDirection.value.copy(light.moonDirection);
      if(light.moonColor)uniforms.uMoon.value.copy(light.moonColor);
      uniforms.uWindSpeed.value = Math.hypot(wind.x, wind.z);
      uniforms.uDrift.value.x += wind.x * dt * .16;
      uniforms.uDrift.value.y += wind.z * dt * .16;
      if (lotus) {
        if (uniforms.uLotusPosition.value.x !== lotus.x || uniforms.uLotusPosition.value.y !== lotus.z
          || uniforms.uLotusVisible.value !== Number(lotus.visible && lotus.y === 0)) dirty = true;
        uniforms.uLotusPosition.value.set(lotus.x, lotus.z);
        uniforms.uLotusVisible.value = Number(lotus.visible && lotus.y === 0);
      }
      if (Math.abs((surface.userData.bloom ?? -1) - bloom) > .002) dirty = true;
      surface.userData.bloom = bloom;
    },
    invalidate() { dirty = true; lastReflection = -Infinity; },
    dispose() {
      ripples.dispose();
      surface.getRenderTarget().dispose();
      // The scene owner disposes the surface's geometry and material.
    },
  };
}
