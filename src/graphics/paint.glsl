uniform vec3 flSun;
uniform vec3 flTint;
uniform float flActive;
uniform float flEdge;
uniform float flBands;
uniform float flInk;
uniform float flScatter;
uniform float flThin;
varying vec3 flView;
varying vec3 flNormal;
varying vec3 flLocal;
varying vec3 flAxis;
uniform sampler2D flGrain;
uniform vec3 flChannels;
uniform vec4 flSurface;
float flPigment=1.;
float flGloss=0.;

// Proyección triplanar en reposo para que el detalle viaje con la pieza.
// Las derivadas de la posición deformada trasladan el relieve al espacio de vista.
vec4 flReadGrain(vec3 view){
  if(flActive<.5||dot(flChannels,vec3(1.))==0.)return vec4(0.);
  vec3 p=flLocal*flSurface.x;
  vec3 w=flAxis*flAxis;w*=w;w/=max(dot(w,vec3(1.)),.00001);
  vec4 a=texture2D(flGrain,p.yz);
  vec4 b=texture2D(flGrain,p.zx);
  vec4 c=texture2D(flGrain,p.xy);
  vec4 texel=a*w.x+b*w.y+c*w.z;
  float fade=(1.-smoothstep(.014,.17,length(fwidth(p))))*(1.-smoothstep(18.,80.,view.z));
  flPigment+=flChannels.x*flSurface.w*(texel.a-.5)*fade;
  float shift=flChannels.z*(texel.b-.435)*.68*fade;
  flGloss=flChannels.z*(1.-clamp(flSurface.z+shift,.04,1.));
  vec3 slope=vec3(0.,a.rg-.5)*w.x+vec3(b.g-.5,0.,b.r-.5)*w.y+vec3(c.rg-.5,0.)*w.z;
  vec3 dx=dFdx(p),dy=dFdy(p);
  vec2 screen=vec2(dot(slope,dx),dot(slope,dy))/max(vec2(length(dx),length(dy)),vec2(.00001));
  vec3 bump=vec3(screen,0.)*flChannels.y*flSurface.y*fade;
  return vec4(bump,shift);
}

// FL_CAUSTICS
vec3 flPaint(vec3 paint,vec3 eyeNormal,vec3 eye){
  if(flActive<.5)return paint;
  vec3 N=normalize(eyeNormal),V=normalize(eye),L=mat3(viewMatrix)*flSun;
  float facing=abs(dot(N,V));
  float lit=dot(N,L);
  float aa=clamp(fwidth(lit),.02,.15);
  float penumbra=smoothstep(-.18-aa,-.18+aa,lit);
  float day=smoothstep(.48-aa,.48+aa,lit);
  vec3 bands=mix(vec3(.62,.56,.76),vec3(.9,.89,.98),penumbra)+day*vec3(.19,.16,.09);
  float edge=pow(1.-clamp(facing,0.,1.),3.);
  float pigment=smoothstep(.009,.085,max(paint.r,max(paint.g,paint.b)));
  vec3 c=paint*flPigment*mix(vec3(1.),bands,.54*flBands);
  float spec=dot(N,normalize(V+L));
  float threshold=mix(.915,.993,flGloss);
  c+=flTint*flGloss*.17*smoothstep(threshold-.013,threshold,spec)*pigment;
  c*=mix(vec3(1.),flTint,.26);
  if(flThin*flScatter>0.){
    vec3 front=dot(N,V)<0.?-N:N;
    float back=smoothstep(-.22,.95,-dot(front,L));
    float through=pow(max(0.,dot(-V,L)),3.);
    float wrap=back*(.24+.76*through)*mix(1.,.59,facing);
    vec3 dye=sqrt(clamp(paint,vec3(0.),vec3(1.)))*vec3(1.13,.78,.59);
    c+=flTint*dye*flThin*flScatter*wrap*pigment;
  }
  float rim=mix(1.25,.48,flSurface.z)*mix(1.,.78,flThin);
  c+=flEdge*flTint*edge*rim*(.085+.32*smoothstep(-.42,.45,lit))*pigment;
  c+=flWaterLight(eye,N)*pigment;
  return max(c,vec3(0.));
}
