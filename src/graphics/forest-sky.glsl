uniform sampler2D cloudField;
uniform float forestSky;
float vapor(vec2 uv){
  return texture2D(cloudField,uv).a;
}

// Volumen bajo de estratos. Las muestras se desplazan por la altura del
// rayo y la luz de la luna tiñe el borde que mira hacia el disco.
vec3 valleySky(vec3 sky,vec3 ray,vec2 lunar,float disc,float facing){
  if(forestSky<.001||ray.y<-.04)return sky;
  float r=length(lunar);
  float glow=exp(-2.6*max(0.,r-1.))*smoothstep(.25,.88,facing);
  vec3 coral=vec3(1.,.235,.105);
  vec3 color=sky+coral*(.28*glow+.11*pow(max(facing,0.),8.));
  if(disc>.0){
    vec2 uv=lunar*.39+vec2(.19,.62);
    float plains=vapor(uv+.075*vapor(uv*2.31));
    float ash=vapor(uv*3.8+plains*.052);
    float edge=pow(clamp(r,0.,1.),5.);
    float relief=.2+.58*plains+.22*ash+.17*lunar.x+.19*edge;
    vec3 crust=mix(vec3(.67,.089,.082),vec3(1.56,.41,.19),smoothstep(.35,.68,relief));
    crust=mix(crust,vec3(2.19,1.31,.69),smoothstep(.68,.96,relief));
    crust+=vec3(.19,.14,.08)*smoothstep(.57,.68,ash);
    color=mix(color,crust,disc);
  }
  float band=(1.-smoothstep(.21,.54,ray.y))*smoothstep(-.025,.095,ray.y);
  if(band>.001){
    vec2 uv=ray.xz/(.18+ray.y)*.39+vec2(uTime*.0019,.017);
    float density=0.,sunward=0.;
    for(int i=0;i<5;i++){
      float f=float(i)*.25;
      vec2 q=uv+ray.xz*f*.17;
      float base=vapor(q);
      float total=base*.68+vapor(q*2.86-.11*base)*.32;
      float a=.53*smoothstep(.48,.72,total-.22*abs(f-.5));
      sunward+=(1.-density)*a*max(0.,base-vapor(q+uMoonDirection.xz*.035));
      density+=a*(1.-density);
    }
    vec3 clouds=mix(vec3(.024,.077,.177),vec3(.12,.24,.46),sunward*4.);
    clouds+=vec3(1.,.29,.19)*glow*(.4+2.*sunward);
    color=mix(color,clouds,band*density*(1.-.8*disc));
  }
  return mix(sky,color,forestSky);
}
