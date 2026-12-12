varying vec3 punto, vista, n;
void main() {
  punto = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vista = -mv.xyz;
  n = normalMatrix * normal;
  gl_Position = projectionMatrix * mv;
}
