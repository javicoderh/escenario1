uniform float clock, night;
uniform vec3 moon;
varying vec3 channel;
varying vec2 bank;
void main(){
  vec3 view=normalize(cameraPosition-channel);
  vec2 p=channel.xz;
  float current=p.y*4.1-clock*3.4;
  float ripples=sin(current+.8*sin(p.x*2.3))+sin(current*1.8+.35*sin(p.x*5.));
  float streak=sin(p.x*13.+2.*sin(p.y*.81-clock*2.))+sin(p.x*3.8+current);
  float rim=pow(1.-abs(view.y),3.);
  float glint=pow(max(dot(reflect(-view,vec3(0.,1.,0.)),moon),0.),10.);
  vec3 blue=mix(vec3(.025,.38,.42),vec3(.017,.093,.24),night);
  vec3 c=mix(blue,vec3(.24,.67,.66),.27*bank.x+.36*rim);
  c+=smoothstep(1.12,1.7,ripples)*vec3(.36,.65,.82)*(.35+rim);
  c+=night*glint*vec3(1.2,.39,.18)*smoothstep(-.5,1.,ripples);
  float foam=smoothstep(.76,.99,bank.x+.044*ripples);
  foam=max(foam,bank.y*(.62+.19*streak));
  c=mix(c,vec3(.73,.96,1.)*(1.-.35*night),clamp(foam,0.,1.));
  gl_FragColor=vec4(c,.84+.15*foam);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
