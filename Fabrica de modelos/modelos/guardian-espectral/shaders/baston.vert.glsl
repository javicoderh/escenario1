attribute float acabado;
varying float tipo;
varying vec3 punto, vista, n;
void main() {
  tipo = acabado;
  punto = position;
  n = normalMatrix * normal;
  vec4 mv = modelViewMatrix * vec4(position,1.);
  vista = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
