varying float distancia;
void main(){
  float x=abs(distancia);
  vec3 color=mix(vec3(1.,1.,.91),vec3(1.,.68,.048),smoothstep(.04,.27,x));
  color=mix(color,vec3(.01,.48,1.),smoothstep(.28,.57,x));
  gl_FragColor=vec4(color,(1.-smoothstep(.32,1.,x))*(1.-.55*smoothstep(.19,.51,x)));
  #include <colorspace_fragment>
}
