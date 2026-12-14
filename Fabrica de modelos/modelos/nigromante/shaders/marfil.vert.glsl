uniform float borde;
varying vec3 pigmento;
varying vec3 n;
void main(){
  n=normalize(normalMatrix*normal);
  pigmento=color.rgb;
  vec4 p=modelViewMatrix*vec4(position,1.);
  p.xy+=n.xy*borde*length(modelViewMatrix[0].xyz);
  gl_Position=projectionMatrix*p;
}
