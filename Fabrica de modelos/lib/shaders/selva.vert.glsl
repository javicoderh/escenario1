varying vec3 colorBase;
varying vec3 normalVista;
varying vec3 ojo;
varying vec2 pigmento;
varying float altura;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  colorBase=color.rgb;
  pigmento=uv;
  normalVista=normalMatrix*normal;
  ojo=-p.xyz;
  altura=(modelMatrix*vec4(position,1.)).y;
  gl_Position=projectionMatrix*p;
}
