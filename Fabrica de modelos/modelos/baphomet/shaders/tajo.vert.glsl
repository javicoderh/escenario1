varying vec2 trazo;
void main(){
  trazo=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}