varying vec2 plano;
uniform float radio;
uniform float medio;
uniform float arco;
uniform float fase;
uniform int forma;
void main(){
  float d=length(plano);
  float ang=atan(plano.x,-plano.y+.00001);
  float borde=radio-d;
  if(forma==1)borde=min(borde,(arco-abs(ang))*d);
  if(forma==2)borde=min(min(-plano.y,radio+plano.y),medio-abs(plano.x));
  if(forma==3)borde=min(borde,(arco-abs(mod(ang+.785398,1.570796)-.785398))*d);
  if(forma==4)borde=min(.35-abs(plano.y),medio-abs(plano.x));
  if(borde<0.)discard;
  float u=forma==2?plano.y*3.2:forma==4?plano.x*3.2:ang*radio*2.35;
  float diente=.035+.13*(1.-abs(2.*fract(u)-1.));
  float filo=1.-smoothstep(diente,diente+.03,borde);
  float pulso=1.-smoothstep(.035,.135,abs((forma==2?-plano.y:d)-fase*radio));
  vec3 c=mix(vec3(1.,.076,.017),vec3(1.,.8,.31),.65*filo+.32*pulso);
  float alpha=.11+.16*fase+.52*filo+.19*pulso;
  if(forma==5){c=vec3(.26,.105,.048)+.09*sin(plano.x*12.+sin(plano.y*9.));alpha=.66+.24*filo;}
  if(forma==6){c=vec3(1.,.5,.04);alpha=pow(max(0.,1.-d/radio),1.7)*fase*.87;}
  gl_FragColor=vec4(c,alpha);
  #include <colorspace_fragment>
}
