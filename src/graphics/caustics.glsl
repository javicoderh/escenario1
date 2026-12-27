uniform float flCaustics;
uniform float flWaterTime;

// Coordenadas mundiales incluso cuando la cámara es el reflejo del mar.
vec3 flWaterLight(vec3 eye,vec3 viewNormal){
  if(flCaustics<=0.)return vec3(0.);
  vec3 p=cameraPosition-eye*mat3(viewMatrix);
  if(p.y>.76||p.y< -14.||-eye.z>100.)return vec3(0.);
  vec3 wave=flSwell(p.xz,flWaterTime);
  float depth=wave.x-p.y;
  if(depth<=0.)return vec3(0.);
  vec3 n=viewNormal*mat3(viewMatrix);
  float incidence=max(0.,dot(n,flSun));
  vec2 q=p.xz+depth*(flSun.xz*.54+wave.yz*1.7);
  float t=flWaterTime;
  vec2 a=q*3.3+vec2(sin(q.y*2.4+t*1.1),cos(q.x*3.15-t*.96));
  vec2 b=mat2(.8,.6,-.6,.8)*q*4.2+wave.yz*12.;
  float filaments=abs(sin(a.x+t*.79)+cos(a.y-t*.91)+.63*sin(b.x+b.y+t*.4));
  float focus=1.-smoothstep(.045,.22+.052*depth,filaments);
  float light=smoothstep(.035,.23,depth)*exp(-.34*depth)*incidence;
  return flCaustics*flTint*vec3(.48,.89,.76)*focus*light*.92;
}
