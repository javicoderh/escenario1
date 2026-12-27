varying vec2 flUv;
uniform sampler2D flSource;
uniform vec2 flStep;
uniform float flHdr;
uniform int flPass;

vec3 flSample(float shift){
  vec3 c=max(texture2D(flSource,flUv+flStep*shift).rgb,vec3(0.));
  if(flPass==1)return c;
  float peak=max(c.r,max(c.g,c.b));
  float chroma=peak-min(c.r,min(c.g,c.b));
  // Favorecer señales de color. Las nubes claras tienen poca saturación.
  float knee=mix(.73,1.05,flHdr);
  float brightness=peak+min(.32,chroma*.42);
  float mask=smoothstep(knee,knee+mix(.26,.55,flHdr),brightness);
  return min(c,vec3(3.))*mask;
}

void main(){
  vec3 glow=.227027*flSample(0.);
  glow+=.316216*(flSample(1.384615)+flSample(-1.384615));
  glow+=.070270*(flSample(3.230769)+flSample(-3.230769));
  gl_FragColor=vec4(glow,1.);
}
