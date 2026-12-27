varying vec2 plano;
uniform float deriva;
varying float inclinacion;
void main() {
  vec4 mv = modelViewMatrix * vec4(position,1.);
  vec3 arriba = normalize(modelViewMatrix[1].xyz);
  vec3 eje = isOrthographic ? vec3(0,0,1) : normalize(-modelViewMatrix[3].xyz);
  vec3 lado = cross(arriba,eje);
  lado = dot(lado,lado)<.00001 ? vec3(1,0,0) : normalize(lado);
  inclinacion=deriva*dot(normalize(modelViewMatrix[0].xyz),lado);
  vec3 d = mat3(modelViewMatrix)*position / length(modelViewMatrix[1].xyz);
  if(!isOrthographic) d *= length(modelViewMatrix[3].xyz)/max(.0001,-dot(mv.xyz,eje));
  plano = vec2(dot(d,lado),dot(d,cross(eje,lado)));
  gl_Position = projectionMatrix * mv;
}
