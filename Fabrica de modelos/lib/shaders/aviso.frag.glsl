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
  if(forma==2||forma==7||forma==8)borde=min(min(-plano.y,radio+plano.y),medio-abs(plano.x));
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
  if(forma==7||forma==8){
    float front=abs(-plano.y-fase*radio);
    float froth=1.-smoothstep(.09,.52,front+.06*sin(19.*plano.x));
    c=mix(vec3(.015,.49,.81),vec3(.81,1.,1.),max(froth,filo*.73));
    alpha=forma==8?.12+.61*filo+.79*froth:.09+.54*filo+.25*fase;
  }
  if(forma==9){
    vec2 q=vec2(fract(ang*3.183+fase)-.5,borde*3.-.64);
    float hoja=1.-smoothstep(.31,.44,abs(q.x)+.43*abs(q.y));
    c=mix(vec3(.28,.64,.09),vec3(1.),hoja);
    alpha=.13+.51*filo+.84*hoja;
  }
  if(forma==10){
    c=vec3(.085,.027,.073);
    alpha=.8*(1.-smoothstep(.23,1.,d/radio));
  }
  if(forma==11){
    c=mix(vec3(.76,.05,.31),vec3(1.,.88,.52),fase);
    alpha=.13+.54*filo+.27*fase;
  }
  gl_FragColor=vec4(c,alpha);
  #include <colorspace_fragment>
}
