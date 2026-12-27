varying float distancia;
varying float tormenta;
void main(){
  float x=abs(distancia);
  vec3 color=mix(vec3(1.,1.,.91),vec3(1.,.68,.048),smoothstep(.04,.27,x));
  color=mix(color,vec3(.01,.48,1.),smoothstep(.28,.57,x));
  float opacidad=(1.-smoothstep(.32,1.,x))*(1.-.55*smoothstep(.19,.51,x));
  // Centro blanco incandescente, transición celeste y halo azul eléctrico.
  vec3 rayo=mix(vec3(1.),vec3(.013,.39,1.),smoothstep(.075,.235,x));
  rayo=mix(rayo,vec3(.001,.032,1.),smoothstep(.23,.52,x));
  float halo=(1.-smoothstep(.28,1.,x))*(1.-.26*smoothstep(.12,.47,x));
  gl_FragColor=vec4(mix(color,rayo,tormenta),mix(opacidad,halo,tormenta));
  #include <colorspace_fragment>
}
