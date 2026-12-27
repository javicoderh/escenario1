uniform float clock,night;
uniform vec2 wind;
attribute vec3 seed;
varying vec3 dye;
varying float glow,angle,opacity;
void main(){
  float t=fract(seed.x+clock*(.075+.052*seed.y));
  glow=step(.72,seed.z);
  vec3 p=position;
  angle=clock*(1.55+seed.x)+seed.y*38.;
  p.xz+=wind*t*(1.-glow*.89)+vec2(sin(angle),cos(angle*.73))*.57;
  p.y+=mix(1.4-8.5*t,-5.+sin(angle*.46),glow);
  vec4 view=modelViewMatrix*vec4(p,1.);
  float fade=(1.-smoothstep(32.,79.,-view.z))*smoothstep(1.,4.,-view.z);
  opacity=fade*smoothstep(0.,.14,t)*(1.-smoothstep(.79,1.,t));
  dye=mix(color.rgb,vec3(1.8,1.3,.38)*(.8+.35*sin(angle*2.)),glow);
  opacity*=mix(.89,.19+.81*night,glow);
  gl_Position=projectionMatrix*view;
  gl_PointSize=clamp((113.+155.*glow)/max(1.,-view.z),1.,25.);
}
