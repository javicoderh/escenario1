uniform float ancho;
varying vec3 tono;
varying vec3 n;
void main(){
  n=normalize(normalMatrix*normal);
  tono=color.rgb;
  vec4 p=modelViewMatrix*vec4(position,1.);
  p.xy+=ancho*n.xy*length(modelViewMatrix[0].xyz);
  p.z-=ancho*.75;
  gl_Position=projectionMatrix*p;
}
