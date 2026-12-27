import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {graphicsSettings,profiles,strength} from './settings.js';
import {localShadows} from './shadows.js';
import {surfaceStyles} from './surfaces.js';
import {emissiveGlow} from './glow.js';
import vertexShader from './fullscreen.vert.glsl?raw';
import fragmentShader from './finish.frag.glsl?raw';
import mist from './mist.glsl?raw';
import {FOREST} from '../forest.js';

export function createGraphics(renderer,scene,camera,light,pond){
  const shadow=localShadows(renderer,scene),styles=surfaceStyles();
  const size=new T.Vector2(),sun=new T.Vector3(),tint=new T.Color(),moon=new T.Color('#a2bbee');
  const defaults=graphicsSettings();
  const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const target=new T.WebGLRenderTarget(1,1,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1),
  });
  target.texture.name='Escena lineal';
  const glow=emissiveGlow(renderer,target,hdr);
  const u={
    flScene:{value:target.texture},flDepth:{value:target.depthTexture},
    flShadow:{value:shadow.map.depthTexture},flLightMatrix:{value:shadow.matrix},
    flInverseProjection:{value:camera.projectionMatrixInverse},flCamera:{value:camera.matrixWorld},
    flSun:{value:sun},flTint:{value:tint},flPixel:{value:new T.Vector2()},
    flTexel:{value:1},flShadowStrength:{value:0},flAces:{value:1},
    flAo:{value:0},flSamples:{value:8},
    flHalo:{value:glow.texture},flGlow:{value:0},
    flMist:{value:0},flTime:{value:0},flNight:{value:0},flSteps:{value:4},
    flHaze:{value:scene.fog.color},flForest:{value:new T.Vector2(FOREST.x,FOREST.z)},
  };
  const finish=new T.ShaderMaterial({uniforms:u,vertexShader,
    fragmentShader:fragmentShader.replace('// FL_AIR',mist),depthWrite:false,depthTest:false});
  const screen=new FullScreenQuad(finish);
  let previous=null;
  function invalidate(){shadow.invalidate();pond.invalidate();}
  function draw(settings=defaults,time,focus){
    const now=performance.now(),profile=profiles[settings.quality];
    if(settings!==previous){
      pond.configure(settings.active?{
        mirror:profile.mirror,hz:profile.mirrorHz,reflection:strength(settings,'reflection'),
        rim:strength(settings,'fresnel'),clarity:strength(settings,'caustics'),
        detail:['noise','normals','roughness'].map(id=>strength(settings,id)),
      }:undefined);
      invalidate();previous=settings;
    }
    const night=light.sunDirection.y<0;
    sun.copy(night?light.moonDirection:light.sunDirection).normalize();
    tint.copy(night?moon:light.sunColor);
    styles.update(settings,sun,tint,time,light.night);
    if(!settings.active){
      renderer.render(scene,camera);
      return;
    }
    renderer.getDrawingBufferSize(size);
    if(!size.x||!size.y)return;
    target.setSize(size.x,size.y);
    u.flPixel.value.set(1/size.x,1/size.y);
    u.flShadowStrength.value=strength(settings,'shadows')*T.MathUtils.smoothstep(sun.y,0,.18)*(night?.54:1);
    u.flAces.value=strength(settings,'aces');
    u.flAo.value=strength(settings,'ao');
    u.flSamples.value=profile.aoSamples;
    u.flGlow.value=strength(settings,'glow');
    u.flSteps.value=profile.fogSteps;
    u.flTime.value=time;
    u.flNight.value=light.night;
    u.flMist.value=strength(settings,'mist');
    const refresh=u.flShadowStrength.value>0&&shadow.due(now,profile);
    scene.traverseVisible(mesh=>{
      if(styles.visit(mesh)&&refresh)shadow.include(mesh);
    });
    if(refresh)shadow.draw(now,profile,camera,sun,focus);
    u.flTexel.value=1/profile.shadowSize;
    const output=renderer.getRenderTarget();
    try{
      // Three guarda el color lineal en el destino intermedio. El pase final
      // aplica ACES una vez, incluso si el material ya tiene su propio brillo.
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      if(u.flGlow.value>0)glow.draw(profile.glowDivisor);
    }finally{renderer.setRenderTarget(output);}
    screen.render(renderer);
  }
  return {draw,invalidate,dispose(){
    target.dispose();shadow.dispose();styles.dispose();glow.dispose();finish.dispose();screen.dispose();
  }};
}
