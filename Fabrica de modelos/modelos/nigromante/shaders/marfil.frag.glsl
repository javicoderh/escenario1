uniform float borde;
varying vec3 pigmento;
varying vec3 n;
void main(){
  float luz=dot(normalize(n),normalize(vec3(-.42,.8,.41)));
  vec3 base=pigmento*mix(vec3(.58,.36,.69),vec3(1.),smoothstep(-.1,-.045,luz));
  gl_FragColor=vec4(borde>0.?vec3(.001):base,1.);
  #include <colorspace_fragment>
}
