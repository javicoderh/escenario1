#include <common>
#include <skinning_pars_vertex>
attribute vec3 detalle;
void main(){
  vec3 transformed=position;
  vec3 objectNormal=normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec4 p=modelViewMatrix*vec4(transformed,1.);
  vec3 n=normalize(normalMatrix*objectNormal);
  float w=detalle.x*length(modelViewMatrix[0].xyz);
  float distancia=isOrthographic?1.:max(0.,-p.z);
  w*=1.+.46*smoothstep(2.,8.,distancia)*smoothstep(.002,.007,detalle.x);
  p.xy+=w*n.xy;
  p.z-=w*.82;
  gl_Position=projectionMatrix*p;
}
