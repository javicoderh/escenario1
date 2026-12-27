uniform vec3 flSun;
uniform vec3 flTint;
uniform float flActive;
uniform float flEdge;
uniform float flBands;
uniform float flInk;
varying vec3 flView;
varying vec3 flNormal;
varying vec3 flLocal;

vec3 flPaint(vec3 paint,vec3 eyeNormal,vec3 eye){
  if(flActive<.5)return paint;
  vec3 N=normalize(eyeNormal),V=normalize(eye),L=mat3(viewMatrix)*flSun;
  float facing=abs(dot(N,V));
  float lit=dot(N,L);
  float aa=clamp(fwidth(lit),.02,.15);
  float penumbra=smoothstep(-.18-aa,-.18+aa,lit);
  float day=smoothstep(.48-aa,.48+aa,lit);
  vec3 bands=mix(vec3(.62,.56,.76),vec3(.9,.89,.98),penumbra)+day*vec3(.19,.16,.09);
  float edge=pow(1.-clamp(facing,0.,1.),3.);
  float pigment=smoothstep(.009,.085,max(paint.r,max(paint.g,paint.b)));
  vec3 c=paint*mix(vec3(1.),bands,.54*flBands);
  c*=mix(vec3(1.),flTint,.26);
  c+=flEdge*flTint*edge*(.085+.32*smoothstep(-.42,.45,lit))*pigment;
  return max(c,vec3(0.));
}
