varying vec2 plano;
void main(){
  plano=position.xz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
