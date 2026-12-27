import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import vertexShader from './fullscreen.vert.glsl?raw';
import fragmentShader from './glow.frag.glsl?raw';

// Extraer antes de ACES. Filtrar horizontal y verticalmente en dos destinos
// pequeños conserva el núcleo de las señales sobre la imagen original.
export function emissiveGlow(renderer,target,hdr){
  const create=()=>new T.WebGLRenderTarget(1,1,{type:target.texture.type,depthBuffer:false});
  const horizontal=create(),vertical=create();
  const u={flSource:{value:null},flPass:{value:0},flStep:{value:new T.Vector2()},flHdr:{value:Number(hdr)}};
  const filter=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false});
  const quad=new FullScreenQuad(filter);
  function draw(divisor){
    const w=Math.ceil(target.width/divisor),h=Math.ceil(target.height/divisor);
    horizontal.setSize(w,h);vertical.setSize(w,h);
    const radius=Math.max(1,target.height/(220*divisor));
    u.flSource.value=target.texture;u.flPass.value=0;
    u.flStep.value.set(1/w*radius,0);
    renderer.setRenderTarget(horizontal);
    quad.render(renderer);
    u.flSource.value=horizontal.texture;u.flPass.value=1;
    u.flStep.value.set(0,1/h*radius);
    renderer.setRenderTarget(vertical);
    quad.render(renderer);
  }
  return {texture:vertical.texture,draw,dispose(){
    horizontal.dispose();vertical.dispose();quad.dispose();filter.dispose();
  }};
}
