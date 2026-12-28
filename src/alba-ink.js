import * as THREE from 'three';

// Mismo sol y tres escalones de luz del sakura. La normal de cada instancia
// se corrige antes de pasar a espacio de mundo, incluso en tallos muy finos.
const vertexShader=`
  #include <common>
  #include <fog_pars_vertex>
  uniform vec3 base;
  varying vec3 pigment, worldNormal;
  varying vec2 st;
  void main(){
    pigment=base;
    #ifdef USE_INSTANCING_COLOR
      pigment*=instanceColor;
    #endif
    #ifdef USE_COLOR
      pigment*=color.rgb;
    #endif
    st=uv;
    #include <beginnormal_vertex>
    #include <defaultnormal_vertex>
    worldNormal=inverseTransformDirection(transformedNormal,viewMatrix);
    #include <begin_vertex>
    #include <project_vertex>
    #ifdef INK
      float width=min(.027,-mvPosition.z*.0018);
      mvPosition.xy-=normalize(transformedNormal).xy*width;
      mvPosition.z-=width;
      gl_Position=projectionMatrix*mvPosition;
    #endif
    #include <fog_vertex>
  }`;

const fragmentShader=`
  #include <common>
  #include <fog_pars_fragment>
  varying vec3 pigment, worldNormal;
  varying vec2 st;
  void main(){
    float sun=dot(normalize(worldNormal),normalize(vec3(-.46,.86,.31)));
    float light=.54+.31*smoothstep(-.18,-.12,sun)+.29*smoothstep(.48,.55,sun);
    vec3 paint=pigment*light;
    #ifdef TIMBER
      float grain=st.x*6.+sin(st.y*9.+st.x*5.)*.21;
      float line=abs(fract(grain)-.5);
      paint*=1.-.34*(1.-smoothstep(.01,.05+fwidth(grain),line))*(1.-smoothstep(.08,.38,fwidth(grain)));
    #endif
    #ifdef BRONZE
      float rim=1.-smoothstep(.009,.019,min(abs(st.y-.10),abs(st.y-.77)));
      paint+=vec3(.58,.32,.11)*rim;
    #endif
    #ifdef INK
      paint=vec3(.019,.008,.026);
    #endif
    #ifdef SEA_MIRAGE
      float edge=1.-clamp(abs(normalize(worldNormal).y),0.,1.);
      gl_FragColor=vec4(paint+vec3(.04,.18,.21)*edge*edge*edge,.82);
    #else
      gl_FragColor=vec4(paint,1.);
    #endif
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function albaPaint(style,base='#ffffff'){
  return new THREE.ShaderMaterial({
    vertexShader,fragmentShader,fog:true,defines:{[style]:1},
    uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),base:{value:new THREE.Color(base)}},
    vertexColors:style==='EARTH',side:style==='INK'?THREE.BackSide:THREE.FrontSide,
    depthWrite:style!=='INK',
  });
}

export function traceInk(mesh,ink){
  const outline=mesh.isInstancedMesh?new THREE.InstancedMesh(mesh.geometry,ink,mesh.count):new THREE.Mesh(mesh.geometry,ink);
  if(mesh.isInstancedMesh)outline.instanceMatrix=mesh.instanceMatrix;
  outline.renderOrder=1;
  mesh.add(outline);
}
