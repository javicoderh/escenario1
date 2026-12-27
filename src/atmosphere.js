import * as THREE from 'three';
import {FOREST} from './forest-plan.js';
import {grainMap} from './graphics/grain.js';
import {forestShader} from './forest-shaders.js';

const forestSkyShader=forestShader('forest-sky');

export const DAY_LENGTH = 480;
const presetPhase = { sunset: .49, moon: .74 };
// East and the tilted noon direction span the plane of the celestial orbit.
const east = new THREE.Vector3(.68, 0, .73).normalize();
const noon = new THREE.Vector3(east.z * .56, Math.sqrt(1 - .56 ** 2), -east.x * .56);

export function createAtmosphere(scene, initialMode = 'cycle') {
  const group = new THREE.Group();
  group.name = 'Cielo sobre el mar';
  let phase = presetPhase[initialMode] ?? .435;
  const light = { sunDirection: new THREE.Vector3(), moonDirection: new THREE.Vector3(),
    horizon: new THREE.Color(), sunColor: new THREE.Color(), night: 0, daylight: 0 };
  const night = { value: 0 };
  const time = { value: 0 };
  const forestSky={value:0},cloudField=grainMap();
  const coral=new THREE.Color('#ff9765'),silver=new THREE.Color('#c5d8ff');
  const azure=new THREE.Color('#325184'),moonAxis=new THREE.Vector3();
  light.moonColor=silver.clone();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false,
    uniforms: {
      uNight: night,
      uTime: time,
      forestSky,cloudField:{value:cloudField},
      uSunDirection: { value: light.sunDirection },
      uMoonDirection: { value: light.moonDirection },
      uMoon: { value: new THREE.Color('#e5eafa') },
      uHorizon: { value: new THREE.Color('#edb38d') },
      uMiddle: { value: new THREE.Color('#9c7c91') },
      uZenith: { value: new THREE.Color('#454361') },
      uSun: { value: light.sunColor },
      uNightHorizon: { value: new THREE.Color('#172a45') },
      uNightZenith: { value: new THREE.Color('#060c1c') },
    },
    vertexShader: /* glsl */`
      varying vec3 vSkyDirection;
      void main() {
        // A direction-only sky remains at infinity during kilometer-scale flight.
        vSkyDirection = mat3(modelMatrix) * position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * vSkyDirection, 1.0);
        // Keep the sky behind the scene, including the water's mirror camera.
        gl_Position = clip.xyww;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uNight;
      uniform float uTime;
      uniform vec3 uSunDirection;
      uniform vec3 uMoonDirection;
      uniform vec3 uMoon;
      uniform vec3 uHorizon;
      uniform vec3 uMiddle;
      uniform vec3 uZenith;
      uniform vec3 uSun;
      uniform vec3 uNightHorizon;
      uniform vec3 uNightZenith;
      varying vec3 vSkyDirection;

      ${forestSkyShader}
      float skyHash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      vec3 starField(vec2 skyUv, vec2 density, float seed) {
        vec2 grid = skyUv * density;
        vec2 cell = floor(grid);
        float chance = skyHash(cell + seed);
        vec2 center = vec2(skyHash(cell + 17.3 + seed), skyHash(cell + 49.1 + seed)) * 0.7 + 0.15;
        float distanceToStar = length(fract(grid) - center);
        // Filter by continuous sky coordinates. Local star distances jump at cell boundaries.
        vec2 dx=dFdx(skyUv), dy=dFdy(skyUv);
        dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5);
        float footprint=max(length(dx*density),length(dy*density));
        float aa=clamp(footprint,.035,.16);
        float point = 1.0 - smoothstep(0.012, 0.022 + aa * 0.7, distanceToStar);
        float glow = exp(-distanceToStar * distanceToStar * 70.0) * 0.12;
        float presence = step(0.963, chance) * (1.0-smoothstep(.25,.75,footprint));
        float twinkle = 0.88 + 0.12 * sin(uTime * (0.65 + chance) + chance * 90.0);
        vec3 tint = mix(vec3(0.60, 0.76, 1.0), vec3(1.0, 0.88, 0.73), skyHash(cell + 8.0));
        return tint * (point + glow) * presence * twinkle * (0.35 + skyHash(cell + 29.0) * 0.9);
      }

      void main() {
        vec3 direction = normalize(vSkyDirection);
        float height = max(direction.y, 0.0);
        vec3 dusk = mix(uHorizon, uMiddle, smoothstep(0.0, 0.36, height));
        dusk = mix(dusk, uZenith, smoothstep(0.22, 0.85, height));
        float sunFacing = dot(direction, uSunDirection);
        float glow = exp((sunFacing - 1.0) * 85.0);
        float halo = exp((sunFacing - 1.0) * 650.0);
        float disc = smoothstep(0.99957, 0.99982, sunFacing);
        dusk += uSun * (glow * 0.22 + halo * 0.35 + disc * 2.2) * smoothstep(-0.045, 0.025, uSunDirection.y);
        // Long, quiet wisps soften the sky without concealing the sunset.
        float streak = sin(direction.x * 27.0 + direction.z * 19.0 + sin(height * 40.0));
        float cloud = smoothstep(0.40, 0.88, streak) * smoothstep(0.06, 0.16, height)
          * (1.0 - smoothstep(0.22, 0.38, height));
        dusk = mix(dusk, uMiddle * 0.82, cloud * 0.12);
        vec3 midnight = mix(uNightHorizon, uNightZenith, smoothstep(0.0, 0.5, height));
        vec2 skyUv = vec2(atan(direction.z, direction.x) / 6.2831853 + 0.5,
          asin(clamp(direction.y, -1.0, 1.0)) / 3.1415927 + 0.5);
        float moonFacing = dot(direction, uMoonDirection);
        float moonGlow = exp((moonFacing - 1.0) * 260.0);
        vec3 stars = starField(skyUv, vec2(420.0, 210.0), 0.0)
          + starField(skyUv, vec2(185.0, 93.0), 53.0) * 0.65;
        midnight += stars * smoothstep(0.005, 0.09, direction.y) * (1.0 - moonGlow * 0.85);

        vec3 moonRight = normalize(cross(vec3(0.0, 1.0, 0.0), uMoonDirection));
        vec3 moonUp = normalize(cross(uMoonDirection, moonRight));
        vec2 moonUv = vec2(dot(direction, moonRight), dot(direction, moonUp)) / mix(.024,.228,forestSky);
        float moonRadius = length(moonUv);
        float moonAA = max(fwidth(moonRadius), 0.008);
        float moonDisc = (1.0 - smoothstep(1.0 - moonAA, 1.0 + moonAA, moonRadius)) * step(0.0, moonFacing);
        vec2 craterA = moonUv - vec2(-0.28, 0.22);
        vec2 craterB = moonUv - vec2(0.30, 0.04);
        vec2 craterC = moonUv - vec2(-0.10, -0.43);
        float maria = exp(-dot(craterA, craterA) * 13.0) * 0.23
          + exp(-dot(craterB, craterB) * 23.0) * 0.19
          + exp(-dot(craterC, craterC) * 34.0) * 0.14;
        float grain = sin(moonUv.x * 29.0 + sin(moonUv.y * 21.0)) * sin(moonUv.y * 37.0) * 0.018;
        float lunarShade = (0.82 + 0.18 * sqrt(max(0.0, 1.0 - moonRadius * moonRadius))) - maria + grain;
        midnight += uMoon * (moonGlow * 0.075 + exp((moonFacing - 1.0) * 1500.0) * 0.06);
        midnight = mix(midnight, uMoon * lunarShade * 1.35, moonDisc);
        midnight=valleySky(midnight,direction,moonUv,moonDisc,moonFacing);
        gl_FragColor = vec4(mix(dusk, midnight, uNight), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
  sky.name = 'Full moon and stars';
  sky.renderOrder = -1000;
  sky.frustumCulled = false;
  group.add(sky);

  // Warm grazing light plus a soft neutral fill keeps each petal's own hue.
  const sunlight = new THREE.DirectionalLight('#ffbf8b', 3.2);
  const moonlight = new THREE.DirectionalLight('#c5d8ff', 1.65);
  const fill = new THREE.DirectionalLight('#e5dce6', .95);
  fill.position.set(4, 5, 8);
  const hemisphere = new THREE.HemisphereLight('#c5bbd8', '#294343', 1.05);
  group.add(sunlight, moonlight, fill, hemisphere);
  scene.add(group);

  const duskFog = new THREE.Color('#cb9a84');
  const dayFog = new THREE.Color('#adcdd1');
  const nightFog = new THREE.Color('#172940');
  const duskSkyLight = new THREE.Color('#c5bbd8');
  const daySkyLight = new THREE.Color('#d9ebed');
  const nightSkyLight = new THREE.Color('#a9c2ec');
  const skyUniforms = sky.material.uniforms;
  const duskHorizon = skyUniforms.uHorizon.value.clone(), dayHorizon = new THREE.Color('#c0e1df');
  const duskMiddle = skyUniforms.uMiddle.value.clone(), dayMiddle = new THREE.Color('#83b9d2');
  const duskZenith = skyUniforms.uZenith.value.clone(), dayZenith = new THREE.Color('#437daa');
  const warmSun = new THREE.Color('#ffbd86'), highSun = new THREE.Color('#fff0ce');
  scene.fog = new THREE.FogExp2(duskFog, .00028);
  function update(mode, simulationDt, elapsed = 0, transitionDt = simulationDt,eye) {
    if (mode === 'cycle') phase += simulationDt / DAY_LENGTH;
    else {
      const target = presetPhase[mode] ?? phase;
      const delta = THREE.MathUtils.euclideanModulo(target - phase + .5, 1) - .5;
      phase += delta * -Math.expm1(-.48 * transitionDt);
    }
    phase = THREE.MathUtils.euclideanModulo(phase, 1);
    const angle = phase * Math.PI * 2;
    light.sunDirection.copy(east).multiplyScalar(Math.cos(angle)).addScaledVector(noon, Math.sin(angle));
    light.moonDirection.copy(light.sunDirection).negate();
    const altitude = light.sunDirection.y;
    const near=eye?1-THREE.MathUtils.smoothstep(Math.hypot(eye.x-FOREST.x,eye.z-FOREST.z),500,940):0;
    forestSky.value=near;
    if(near>0&&altitude<0){
      moonAxis.set(.08+Math.cos(angle)*.86,-altitude*.39,-1).normalize();
      light.moonDirection.lerp(moonAxis,near*THREE.MathUtils.smoothstep(-altitude,0,.43)).normalize();
    }
    light.moonColor.copy(silver).lerp(coral,near);
    moonlight.color.copy(light.moonColor);
    light.daylight = THREE.MathUtils.smoothstep(altitude, .035, .55);
    light.night = 1 - THREE.MathUtils.smoothstep(altitude, -.25, .065);
    night.value = light.night;
    time.value = elapsed;
    skyUniforms.uHorizon.value.copy(duskHorizon).lerp(dayHorizon, light.daylight);
    skyUniforms.uMiddle.value.copy(duskMiddle).lerp(dayMiddle, light.daylight);
    skyUniforms.uZenith.value.copy(duskZenith).lerp(dayZenith, light.daylight);
    light.horizon.copy(skyUniforms.uHorizon.value).lerp(skyUniforms.uNightHorizon.value, light.night);
    light.sunColor.copy(warmSun).lerp(highSun, light.daylight);
    sunlight.position.copy(light.sunDirection).multiplyScalar(30);
    moonlight.position.copy(light.moonDirection).multiplyScalar(30);
    sunlight.color.copy(light.sunColor);
    sunlight.intensity = THREE.MathUtils.smoothstep(altitude, -.075, .12) * (2.65 + .55 * light.daylight);
    moonlight.intensity = 1.65 * light.night * THREE.MathUtils.smoothstep(-altitude, -.03, .15);
    fill.intensity = THREE.MathUtils.lerp(.95, .48, night.value);
    hemisphere.intensity = THREE.MathUtils.lerp(1.05, .62, night.value);
    hemisphere.color.copy(duskSkyLight).lerp(daySkyLight, light.daylight).lerp(nightSkyLight, night.value);
    scene.fog.color.copy(duskFog).lerp(dayFog, light.daylight).lerp(nightFog, night.value);
    scene.fog.color.lerp(azure,.64*near*light.night);
    scene.fog.density = THREE.MathUtils.lerp(.00035, .00028, night.value)+.0015*near;
  }
  update(initialMode, 0);
  return {
    group, light,
    update,dispose(){cloudField.dispose();},
  };
}
