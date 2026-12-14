uniform float ancho;
varying vec3 tono;
varying vec3 n;
void main(){
  float luz=dot(normalize(n),normalize(vec3(-.4,.82,.48)));
  vec3 colorBase=tono*mix(vec3(.53,.34,.52),vec3(1.16),smoothstep(-.08,.04,luz));
  gl_FragColor=vec4(ancho>0.?vec3(.0006):colorBase,1.);
  #include <colorspace_fragment>
}
