varying vec3 pigmento;
varying float avance;

void main(){
  pigmento = color.rgb;
  avance = clamp((position.x + 1.07) / 1.19, 0., 1.);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
