varying vec3 direccion;
varying vec3 mirada;
varying float energia;
void main(){
  float borde=pow(1.-abs(dot(normalize(mirada),normalize(direccion))),2.);
  vec3 humo=mix(vec3(.12,.025,.31),vec3(.12,1.,.66),energia);
  gl_FragColor=vec4(humo+vec3(.44,.9,1.)*borde,.31+.49*borde+.16*energia);
  #include <colorspace_fragment>
}
