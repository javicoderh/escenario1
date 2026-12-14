varying vec2 xy;
void main(){
  xy=uv*2.-1.;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
