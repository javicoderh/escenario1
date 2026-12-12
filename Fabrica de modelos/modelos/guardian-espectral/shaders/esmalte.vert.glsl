varying vec3 n, vista;
varying float tipo;
attribute float acabado;
void main() {
  tipo = acabado;
  n = normalMatrix * normal;
  vec4 mv = modelViewMatrix * vec4(position,1.);
  vista = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
