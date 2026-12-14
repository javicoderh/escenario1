uniform float tiempo;
uniform float fuerza;
uniform vec3 color;
uniform float puntas;
varying vec2 xy;
float linea(float d,float ancho){return 1.-smoothstep(ancho,ancho+max(.002,fwidth(d)),abs(d));}
void main(){
  float r=length(xy);
  float a=atan(xy.y,xy.x+.000001)+tiempo*.9;
  float sector=6.2831853/puntas;
  float ang=mod(a+sector*.5,sector)-sector*.5;
  vec2 q=vec2(cos(ang),sin(ang))*r;
  float b=abs(q.x-.65)*.73+abs(q.y)*1.73;
  float rombos=linea(b-.153,.009);
  float marca=linea(r-.79,.007)+.43*linea(r-.825,.004);
  marca+=linea(r-.528,.009)*smoothstep(-.5,.22,cos(a*puntas*2.));
  marca+=linea(r-.38-.08*sin(a*puntas-tiempo*3.),.007);
  float halo=.39*exp(-15.*abs(r-.64))+.57*exp(-5.*r);
  float f=(marca+rombos+halo)*fuerza;
  gl_FragColor=vec4(color+vec3(.25*marca),min(1.,f));
  #include <colorspace_fragment>
}
