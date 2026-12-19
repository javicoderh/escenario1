uniform float tiempo;
uniform bool aire;
attribute vec4 origen;
attribute vec4 variacion;
varying float borde;
varying float tono;
mat2 giro(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  vec3 p=origen.xyz;
  float seed=variacion.x*6.283185,vel=variacion.y;
  float t=tiempo;
  vec2 forma=giro(seed)*position.xy*origen.w;
  vec3 ala=vec3(forma.x,position.z*.013,forma.y);
  if(aire){
    float ciclo=fract(variacion.x+t*(.7+vel*.98)/max(p.y,2.));
    float edad=ciclo*p.y;
    float viento=t*1.26+.31*p.z+.14*p.x;
    float fase=seed+edad*(1.28+vel);
    float amplitud=smoothstep(0.,1.2,edad);
    p.x+=.21*sin(viento)+amplitud*(1.1*sin(fase)+.47*sin(3.1*t+seed))+.18*edad;
    p.z+=amplitud*(cos(fase*.91)+.74*sin(t*.62+seed+.46*edad));
    p.y-=edad-.22*sin(fase*1.8);
    ala.xy=giro(seed+t*(2.+3.*vel))*ala.xy;
    ala.yz=giro(fase+sin(viento))*ala.yz;
    ala*=smoothstep(0.,.045,ciclo)*(1.-smoothstep(.86,.995,ciclo));
  }else ala.y+=dot(forma,variacion.zw);
  tono=vel;
  borde=position.z;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p+ala,1.);
}
