uniform float flMist;
uniform float flTime;
uniform float flNight;
uniform vec3 flHaze;
uniform vec2 flForest;
uniform int flSteps;

// Marchar hasta la primera superficie visible. La luz de cada muestra se
// consulta en el mismo mapa ortográfico usado por la sombra de contacto.
vec3 flAir(vec3 color,vec3 world){
  vec3 eye=flCamera[3].xyz;
  vec3 segment=world-eye;
  float d=length(segment);
  if(flMist<=0.||d<=2.||eye.y<0.)return color;
  vec3 ray=segment/max(d,.001);
  float span=min(115.,d)-2.;
  float stride=span/float(flSteps);
  float phase=.24+.76*pow(max(dot(ray,flSun),0.),6.);
  float forest=1.-smoothstep(105.,165.,distance(eye.xz,flForest));
  float jitter=fract(52.982*fract(dot(floor(gl_FragCoord.xy*.5),vec2(.06711,.00584))));
  float optical=0.,beam=0.;
  for(int i=0;i<12;i++){
    if(i>=flSteps)break;
    float t=2.+(float(i)+.26+.48*jitter)*stride;
    vec3 p=eye+ray*t;
    float layer=1.-smoothstep(2.,24.+forest*21.,p.y);
    float mass=.62+.2*sin(p.x*.14+p.z*.077-flTime*.087)+.18*sin(p.z*.24+p.y*.28+flTime*.14);
    float density=(.00061+(.0017+.0035*forest)*layer*mass)*smoothstep(.5,9.,t);
    density*=smoothstep(-.12,1.35,p.y);
    float exposed=1.;
    if(flShadowStrength>0.){
      vec3 q=(flLightMatrix*vec4(p,1.)).xyz*.5+.5;
      float edge=max(abs(q.x-.5),abs(q.y-.5));
      if(edge<.5&&q.z>0.&&q.z<1.){
        float block=step(texture2D(flShadow,q.xy).r+.00032,q.z);
        exposed-=block*(1.-smoothstep(.39,.5,edge));
      }
    }
    optical+=density*stride;
    beam+=density*stride*exposed;
  }
  float a=1.-exp(-optical*flMist);
  vec3 atmosphere=flHaze*.78+flTint*phase*(1.-flNight*.79)*beam/max(.0001,optical);
  return mix(color,atmosphere,a);
}
