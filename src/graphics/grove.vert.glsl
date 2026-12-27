uniform float clock;
uniform vec2 wind;
uniform float motion;
varying vec3 dye;
varying vec3 surfaceN;
varying vec3 place;
varying float tip;
#include <common>
#include <fog_pars_vertex>
void main(){
  vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
  float gust=sin(dot(world.xz,vec2(.38,.15))-clock*2.)+.48*sin(dot(world.xz,vec2(.73,-.26))-clock*3.81);
  float amount=motion*clamp(position.y,0.,1.);
  world.xz+=wind*(.012+.018*gust)*amount;
  world.y+=.023*amount*gust;
  place=world.xyz;
  surfaceN=normalize(mat3(modelMatrix*instanceMatrix)*normal);
  dye=instanceColor*color.rgb;
  tip=clamp(position.y,0.,1.);
  vec4 mvPosition=viewMatrix*world;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}
