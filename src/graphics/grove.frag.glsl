uniform vec3 dayRay;
uniform vec3 tint;
uniform float night, grassRange;
varying vec3 dye;
varying vec3 surfaceN;
varying vec3 place;
varying float tip;
#include <common>
#include <fog_pars_fragment>
void main(){
  vec3 n=normalize(surfaceN);
  vec3 eye=normalize(cameraPosition-place);
  float lit=dot(n,dayRay);
  float edge=pow(max(0.,1.-abs(dot(n,eye))),3.);
  float level=.46+.32*smoothstep(-.14,-.075,lit)+.32*smoothstep(.48,.55,lit);
  vec3 paint=dye*level*mix(vec3(.92,.9,1.12),vec3(1.18,1.04,.98),tip);
  paint*=mix(vec3(1.),vec3(.43,.5,.84),night);
  paint+=tint*sqrt(max(dye,vec3(0.)))*edge*smoothstep(-.3,.74,lit)*.26;
  #ifdef MEADOW
    float fade=1.-smoothstep(.72,1.,distance(cameraPosition,place)/grassRange);
    if(fade<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
    paint*=.6+.55*tip;
  #endif
  gl_FragColor=vec4(paint,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
