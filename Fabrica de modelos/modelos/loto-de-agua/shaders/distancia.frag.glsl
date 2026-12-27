varying vec3 pigmento;
void main(){
  gl_FragColor=vec4(pigmento,1.);
  #include <colorspace_fragment>
}
