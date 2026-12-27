uniform float clock;
attribute float rapids;
varying vec3 channel;
varying vec2 bank;
void main(){
  vec3 p=position;
  p.y+=.034*sin(clock*2.9-p.z*1.83+sin(p.x*1.48));
  channel=p;
  bank=vec2(abs(uv.x*2.-1.),rapids);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
