varying vec2 vUv;
attribute float apoyo;
varying float vApoyo;
void main(){
  vApoyo=apoyo;
  vUv=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
