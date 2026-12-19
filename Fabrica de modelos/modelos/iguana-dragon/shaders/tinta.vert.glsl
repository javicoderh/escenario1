uniform float grosor;
uniform vec2 punta;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vec3 n=normalize(normalMatrix*normal);
  float escala=length(modelViewMatrix[0].xyz);
  float tinta=grosor*escala;
  // Afinar el contorno donde se estrechan la coleta y la barba recogida.
  if(punta.y>0.)tinta*=1.-.71*smoothstep(punta.x,punta.y,-position.y);
  p.xy+=n.xy*tinta;
  // Apartar la cara posterior evita cubrir iris, dedos y joyas al girar.
  p.z-=tinta*.84;
  gl_Position=projectionMatrix*p;
}
