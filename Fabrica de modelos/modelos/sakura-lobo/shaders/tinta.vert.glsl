uniform float grosor;
uniform vec2 punta;
void main(){
  vec4 p=modelViewMatrix*vec4(mecer(position),1.);
  vec3 n=normalize(normalMatrix*normal);
  float escala=length(modelViewMatrix[0].xyz);
  float tinta=grosor*escala;
  p.xy+=n.xy*tinta;
  p.z-=tinta*.84;
  gl_Position=projectionMatrix*p;
}
