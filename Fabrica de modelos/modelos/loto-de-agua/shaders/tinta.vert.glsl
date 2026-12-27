varying vec3 pigmento;
varying vec3 normalVista;
varying vec3 vista;
uniform float apertura;
void main(){
  vec3 p=position;
  // Green sepals bend down out of the open corolla.
  float green=step(color.r,color.g);
  p.y-=green*apertura*.72*smoothstep(1.18,1.96,p.y);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vista=-mv.xyz;
  normalVista=normalMatrix*normal;
  pigmento=color.rgb;
  gl_Position=projectionMatrix*mv;
}
