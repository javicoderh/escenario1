uniform float tiempo;
varying vec2 plano;
varying float fase;
varying float intensidad;

void main(){
  float h=plano.y;
  float t=tiempo*5.7+fase;
  float u=clamp(h,0.,1.);
  float onda=sin(h*7.-t)+.37*sin(h*15.-t*1.47);
  float x=abs(plano.x-(.044+.174*u)*onda);
  float radio=.39*(1.-smoothstep(.1,1.,u))*(1.+.20*sin(t-11.*h));
  float aa=clamp(fwidth(x),.018,.14);
  float nucleo=1.-smoothstep(radio*.3,radio*.3+aa,x);
  float fuego=1.-smoothstep(radio,radio+aa,x);
  float halo=exp(-4.2*x*x)*(1.-smoothstep(.56,1.,abs(plano.x)));
  float caida=smoothstep(-.68,.02,h)*(1.-smoothstep(.57,1.12,h));
  float brillo=.81+.19*sin(t*.57+3.*h);
  // Brasas desprendidas de la cresta, con un ritmo distinto en cada pluma.
  float ciclo=fract(tiempo*1.4+fase);
  vec2 distancia=vec2(x,2.*(h-.54-.6*ciclo));
  float chispa=(1.-smoothstep(.02,.092,length(distancia)))*sin(3.14159*ciclo);
  vec3 color=mix(vec3(1.,.024,.095),vec3(1.,.16,.042),fuego);
  color=mix(color,vec3(1.,.77,.36),max(chispa,nucleo*.8));
  float alpha=caida*brillo*(.36*halo+.39*fuego+.2*nucleo)+chispa;
  gl_FragColor=sRGBTransferEOTF(vec4(color,min(1.,alpha)*intensidad));
  #include <colorspace_fragment>
}
