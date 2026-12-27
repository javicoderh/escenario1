import * as T from 'three';
import paint from './paint.glsl?raw';
import {strength} from './settings.js';
import {grainMap,surfaceProfile} from './grain.js';
import {OCEAN_GLSL} from '../ocean-waves.js';
import caustics from './caustics.glsl?raw';

const pigment=paint.replace('// FL_CAUSTICS',OCEAN_GLSL.replace('oceanSurface','flSwell')+caustics);

const declarations=`
uniform vec3 flSun;
uniform float flActive;
uniform float flInk;
varying vec3 flView;
varying vec3 flNormal;
varying vec3 flLocal;
varying vec3 flAxis;
`;
const capture=`
  flLocal=position;
  flAxis=normal;
  vec4 flPoint=vec4(position,1.);
  vec3 flDirection=normal;
  #ifdef USE_INSTANCING
    flPoint=instanceMatrix*flPoint;
    mat3 flAxes=mat3(instanceMatrix);
    flDirection=flAxes*(normal/max(vec3(.000001),vec3(dot(flAxes[0],flAxes[0]),dot(flAxes[1],flAxes[1]),dot(flAxes[2],flAxes[2]))));
  #endif
  flView=-(modelViewMatrix*flPoint).xyz;
  flNormal=normalMatrix*flDirection;
`;

// Las direcciones de autoría están en espacio de mundo salvo en los sombreadores
// que comparan directamente con la normal de cámara. Preservar ambas referencias.
function lightDirection(code){
  for(const tuple of ['-.46,.86,.31','.45,.86,-.55','-0.4, 1.0, 0.3']){
    const value='normalize(vec3('+tuple+'))';
    code=code.replaceAll(value,'mix('+value+',flSun,flActive)');
  }
  for(const tuple of ['-.41,.83,.39','-.48,.78,.39','-.42,.8,.41','-.4,.82,.48','-.36,.76,.51','-.46,.77,.45']){
    const value='normalize(vec3('+tuple+'))';
    code=code.replaceAll(value,'mix('+value+',mat3(viewMatrix)*flSun,flActive)');
  }
  return code;
}
const main=/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/;
function dress(shader,standard,ink){
  if(shader.vertexShader.includes('uniform float flInk;'))return;
  let v=shader.vertexShader,f=shader.fragmentShader;
  if(ink){
    v=v.replace(/\bgrosor\s*\*/g,'flInk*grosor*')
      .replace('float w=detalle.x*','float w=flInk*detalle.x*')
      .replace('normalize(transformedNormal).xy*width','normalize(transformedNormal).xy*width*flInk');
    shader.vertexShader='uniform float flInk;\n'+v;
    shader.fragmentShader='uniform float flInk;\n'+f.replace(main,m=>m+'\nif(flInk<.001)discard;\n');
    return;
  }
  const token=standard?'#include <opaque_fragment>':'#include <colorspace_fragment>';
  if(!f.includes(token)||!main.test(v))return;
  v=lightDirection(v).replace(main,m=>m+'\n'+capture);
  // Los discos de las hojas se curvan en el vértice. El relieve, la luz y
  // la profundidad deben usar la posición desplazada por la ola.
  if(v.includes('varying vec2 vLeaf;')){
    v=v.replace('vLight = clamp(',`flView=-(viewMatrix*world).xyz;
        flNormal=mat3(viewMatrix)*normalize(vec3(-water.y,1.,-water.z));
        vLight = clamp(`);
  }
  f=lightDirection(f)
    .replace('lotusInkMask * 0.94','clamp(lotusInkMask * 0.94 * flInk,0.,1.)')
    .replace('smoothstep(.27-aa,.27+aa,incidencia)','smoothstep(.27*flInk-aa,.27*flInk+aa,incidencia)');
  if(standard){
    const normals='#include <normal_fragment_maps>';
    if(!f.includes(normals))return;
    const roughness=f.includes('#include <roughnessmap_fragment>')?
      'roughnessFactor=clamp(roughnessFactor+flDetail.w,.045,1.);':'';
    f=f.replace(normals,normals+'\nvec4 flDetail=flReadGrain(vViewPosition);\n'+
      'if(flActive>.5&&flChannels.y>0.)normal=normalize(normal+flDetail.xyz);\n'+
      'if(flActive>.5&&flChannels.z>0.){'+roughness+'}\n');
  }
  const apply=standard?'outgoingLight=flPaint(outgoingLight,normal,vViewPosition);':
    'vec4 flDetail=flReadGrain(flView);gl_FragColor.rgb=flPaint(gl_FragColor.rgb,normalize(flNormal)+flDetail.xyz,flView);';
  shader.vertexShader=declarations+v;
  shader.fragmentShader=pigment+'\n'+f.replace(token,apply+'\n'+token);
}

// Coeficientes de transmisión artística por superficie. Las máscaras de color
// preservan las vetas, nervaduras y zonas de tinta incluso a contraluz.
function translucency(m,mesh){
  if(m.userData.translucency!==undefined)return m.userData.translucency;
  const d=m.defines??{};
  if(d.VITRAL)return .91;
  if(d.SACO)return .6;
  if(d.AMBAR)return .36;
  if(m.uniforms?.flores?.value||m.userData.glow)return .92;
  if(m.uniforms?.apertura||m.vertexShader?.includes('vLeaf'))return .76;
  if(mesh.isSkinnedMesh&&m.bumpMap)return .58;
  if(mesh.isSkinnedMesh||/piel|oreja|hocico|membrana|pétalo/i.test(mesh.name))return .28;
  return 0;
}

export function surfaceStyles(shadow){
  const seen=new WeakMap();
  const decorated=new Map();
  const grain=grainMap();
  const uniforms={flSun:{value:new T.Vector3()},flTint:{value:new T.Color()},
    flGrain:{value:grain},flChannels:{value:new T.Vector3()},flScatter:{value:0},
    flCaustics:{value:0},flWaterTime:{value:0},
    flSunDepth:{value:shadow.map.depthTexture},flSunProjection:{value:shadow.matrix},flSunShade:{value:0},
    flActive:{value:1},flInk:{value:1},flEdge:{value:0},flBands:{value:0}};
  function prepare(m,mesh){
    if(!m)return false;
    if(seen.has(m))return seen.get(m);
    const ink=m.isShaderMaterial&&(m.uniforms.grosor!==undefined||m.defines?.INK!==undefined||m.name==='tinta');
    const standard=m.isMeshStandardMaterial||m.isMeshPhongMaterial;
    const surface=m.isShaderMaterial&&!m.isRawShaderMaterial&&m.depthTest&&
      (m.depthWrite||m.name==='selva')&&m.blending===T.NormalBlending&&
      m.fragmentShader.includes('#include <colorspace_fragment>');
    // La superficie de la hoja se curva en GPU. El disco de reposo estaría bajo la ola.
    const solid=!ink&&m.depthWrite&&m.depthTest&&!m.transparent&&m.visible&&m.side!==T.BackSide&&
      !m.vertexShader?.includes('varying vec2 vLeaf;');
    seen.set(m,solid);
    if(!(standard||ink||surface))return solid;
    const previous=m.onBeforeCompile,originalKey=m.customProgramCacheKey,baseKey=m.customProgramCacheKey();
    const local={...uniforms,flSurface:{value:surfaceProfile(m)},flThin:{value:translucency(m,mesh)}};
    m.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      // Three comparte los uniformes de cada material entre los programas
      // en caché. Conservar las referencias al alternar Original y Experimental.
      shader.uniforms={...shader.uniforms,...local};
      if(uniforms.flActive.value)dress(shader,standard,ink);
    };
    m.customProgramCacheKey=()=>uniforms.flActive.value?baseKey+'-fl-paint-'+(ink?'ink':'surface'):baseKey;
    function release(){
      m.removeEventListener('dispose',release);
      m.onBeforeCompile=previous;
      m.customProgramCacheKey=originalKey;
      seen.delete(m);
      decorated.delete(m);
    }
    decorated.set(m,release);
    m.addEventListener('dispose',release);
    m.needsUpdate=true;
    return solid;
  }
  return {
    dispose(){for(const release of decorated.values())release();grain.dispose();},
    update(settings,sun,tint,time,night,studio){
      if(uniforms.flActive.value!==Number(settings.active)){
        uniforms.flActive.value=Number(settings.active);
        for(const m of decorated.keys())m.needsUpdate=true;
      }
      uniforms.flInk.value=settings.active?strength(settings,'ink'):1;
      uniforms.flEdge.value=strength(settings,'fresnel');
      uniforms.flBands.value=strength(settings,'cel');
      uniforms.flScatter.value=strength(settings,'scatter');
      uniforms.flWaterTime.value=time;
      uniforms.flCaustics.value=studio?0:strength(settings,'caustics')*(1-.87*night)*T.MathUtils.smoothstep(sun.y,.02,.29);
      uniforms.flSunShade.value=strength(settings,'shadows')*T.MathUtils.smoothstep(sun.y,0,.18);
      uniforms.flChannels.value.set(strength(settings,'noise'),strength(settings,'normals'),strength(settings,'roughness'));
      uniforms.flSun.value.copy(sun);
      uniforms.flTint.value.copy(tint);
    },
    visit(mesh){
      if(!mesh.isMesh||mesh.isReflector||!mesh.geometry.attributes.normal||mesh.userData.grass)return false;
      if(!Array.isArray(mesh.material))return prepare(mesh.material,mesh);
      let solid=false;
      for(const m of mesh.material)solid=prepare(m,mesh)||solid;
      return solid;
    }
  };
}
