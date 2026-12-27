varying vec2 flUv;
uniform sampler2D flScene;
uniform sampler2D flDepth;
uniform sampler2D flShadow;
uniform mat4 flInverseProjection;
uniform mat4 flCamera;
uniform mat4 flLightMatrix;
uniform vec3 flSun;
uniform vec3 flTint;
uniform vec2 flPixel;
uniform float flTexel;
uniform float flShadowStrength;
uniform float flAces;
uniform sampler2D flHalo;
uniform float flGlow;
uniform float flAo;
uniform int flSamples;

// Suavizar las diagonales del destino lineal sin ensanchar líneas rectas
// ni difuminar trazos finos que tienen el mismo color a ambos lados.
float flLuma(vec2 offset){
  vec3 c=texture2D(flScene,flUv+offset*flPixel).rgb;
  return dot(min(c,vec3(1.)),vec3(.2126,.7152,.0722));
}
vec4 flContour(vec4 source){
  if(flSamples<8)return source;
  vec2 gradient=vec2(flLuma(vec2(1.,0.))-flLuma(vec2(-1.,0.)),
                     flLuma(vec2(0.,1.))-flLuma(vec2(0.,-1.)));
  float amount=smoothstep(.09,.38,min(abs(gradient.x),abs(gradient.y)));
  if(amount<=0.)return source;
  vec2 stepAlong=normalize(vec2(gradient.y,-gradient.x))*.68*flPixel;
  vec4 neighbors=texture2D(flScene,flUv-stepAlong)+texture2D(flScene,flUv+stepAlong);
  return mix(source,.5*neighbors,.58*amount);
}

vec3 viewPoint(vec2 uv,float depth){
  vec4 p=flInverseProjection*vec4(uv*2.-1.,depth*2.-1.,1.);
  return p.xyz/max(p.w,.000001);
}

float covered(vec3 world){
  vec3 p=(flLightMatrix*vec4(world,1.)).xyz*.5+.5;
  float fade=1.-smoothstep(.4,.496,max(abs(p.x-.5),abs(p.y-.5)));
  if(fade<=0.||p.z<=0.||p.z>=1.)return 0.;
  float bias=.00013+flTexel*.12;
  vec2 offset=vec2(flTexel*.84,0.);
  float s=2.*step(texture2D(flShadow,p.xy).r+bias,p.z);
  s+=step(texture2D(flShadow,p.xy+offset.xy).r+bias,p.z);
  s+=step(texture2D(flShadow,p.xy-offset.xy).r+bias,p.z);
  s+=step(texture2D(flShadow,p.xy+offset.yx).r+bias,p.z);
  s+=step(texture2D(flShadow,p.xy-offset.yx).r+bias,p.z);
  return fade*s/6.;
}

// Solo cuentan superficies próximas por encima del plano del receptor.
// Limitar la separación en metros evita halos del horizonte sobre una silueta.
float ambientContact(vec3 view,vec3 normalView){
  float radius=clamp(.56/(-view.z*flInverseProjection[1][1]),flPixel.y*3.,flPixel.y*24.);
  vec2 arm=vec2(.97,.243);
  float sum=0.;
  for(int i=0;i<12;i++){
    if(i>=flSamples)break;
    float u=(float(i)+.55)/float(flSamples);
    vec2 uv=flUv+arm*vec2(flPixel.x/flPixel.y,1.)*radius*sqrt(u);
    arm=mat2(-.7374,.6755,-.6755,-.7374)*arm;
    vec3 delta=viewPoint(uv,texture2D(flDepth,uv).x)-view;
    float d=length(delta);
    float facing=max(dot(delta,normalView)-max(.014,-view.z*.00044),0.)/max(d,.001);
    sum+=facing*(1.-smoothstep(.12,1.4,d));
  }
  return clamp(sum*3.4/float(flSamples),0.,.76);
}

// FL_AIR
void main(){
  vec4 source=flContour(texture2D(flScene,flUv));
  float depth=texture2D(flDepth,flUv).x;
  vec3 view=viewPoint(flUv,depth);
  vec3 world=(flCamera*vec4(view,1.)).xyz;
  vec3 plane=cross(dFdx(world),dFdy(world));
  vec3 N=plane*inversesqrt(max(1e-16,dot(plane,plane)));
  vec3 c=max(source.rgb,vec3(0.));
  if(depth<1.){
    if(flAo>0.&&view.z> -70.){
      vec3 localNormal=transpose(mat3(flCamera))*N;
      float ao=ambientContact(view,localNormal)*(1.-smoothstep(38.,70.,-view.z));
      c*=vec3(1.)-vec3(.79,.87,.66)*ao*flAo;
    }
    if(flShadowStrength>0.){
      float facing=max(dot(N,flSun),0.);
      float shade=covered(world+N*(.023+.048*(1.-facing)));
      c*=mix(vec3(1.),vec3(.43,.5,.66),flShadowStrength*shade*smoothstep(.02,.38,facing));
    }
  }
  c=flAir(c,world);
  if(flGlow>0.){
    vec3 halo=texture2D(flHalo,flUv).rgb;
    c+=flGlow*.53*halo/(vec3(1.)+c);
  }
  gl_FragColor=vec4(c,source.a);
  #include <tonemapping_fragment>
  gl_FragColor.rgb=mix(c,gl_FragColor.rgb,flAces);
  #include <colorspace_fragment>
}
