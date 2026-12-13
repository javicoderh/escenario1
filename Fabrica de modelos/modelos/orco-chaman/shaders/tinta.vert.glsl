uniform float grosor;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vec3 n=normalize(normalMatrix*normal);
  float escala=length(modelViewMatrix[0].xyz);
  float tinta=grosor*escala;
  p.xy+=n.xy*tinta;
  // Apartar la cara posterior evita cubrir iris, dedos y joyas al girar.
  p.z-=tinta*.84;
  gl_Position=projectionMatrix*p;
}
