attribute float lado;
attribute vec3 siguiente;
attribute float ancho;
attribute float azul;
varying float tormenta;
varying float distancia;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vec2 d=(mat3(modelViewMatrix)*siguiente).xy;
  p.xy+=vec2(-d.y,d.x)/max(length(d),.0001)*lado*ancho;
  distancia=lado;
  tormenta=azul;
  gl_Position=projectionMatrix*p;
}
