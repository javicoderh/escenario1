varying vec2 flUv;
void main(){
  flUv=uv;
  gl_Position=vec4(position.xy,0.,1.);
}
