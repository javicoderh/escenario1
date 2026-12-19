varying float borde;
varying float tono;
void main(){
  vec3 c=mix(vec3(.94,.095,.23),vec3(1.,.71,.77),tono);
  c=mix(c,vec3(.24,.026,.097),smoothstep(.78,.99,borde));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}
