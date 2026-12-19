varying vec3 pigmento;
varying vec3 n;
varying vec2 st;
void main(){
  pigmento=color.rgb;
  st=uv;
  n=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(mecer(position),1.);
}
