varying vec2 vUv;
varying float vApoyo;
uniform float fase;
void main(){
  float a=vUv.x*6.2831853;
  float borde=.60+.09*sin(19.*a-8.*fase)+.042*sin(53.*a+15.*fase);
  float cresta=1.-smoothstep(.025,.16,abs(vUv.y-borde));
  float vetas=pow(max(0.,sin(37.*a+5.*vUv.y+sin(13.*a))),7.);
  vec3 base=mix(vec3(.015,.42,.38),vec3(1.,.44,.03),vUv.y);
  vec3 c=mix(base,vec3(1.,.93,.53),cresta);
  float alfa=(.28+.72*cresta+.53*vetas)*smoothstep(0.,.34,vUv.y)*(1.-smoothstep(.77,1.,vUv.y));
  gl_FragColor=vec4(c,alfa*vApoyo*(1.-smoothstep(.78,1.,fase)));
  #include <colorspace_fragment>
}
