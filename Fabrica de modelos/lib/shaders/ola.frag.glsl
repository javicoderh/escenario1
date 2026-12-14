uniform float opacidad;
varying vec3 pigmento;
void main(){
  gl_FragColor=vec4(pigmento,opacidad);
  #include <colorspace_fragment>
}
