uniform float tiempo;
uniform float radio;
uniform float expansion;
uniform float raquis;
varying vec3 vista;
varying vec3 normalVista;
varying vec3 local;
varying float avance;

void main(){
  float luz=1.-abs(dot(normalize(vista),normalize(normalVista)));
  float t=tiempo*3.12;
  float frente=expansion*1.24-avance;
  float pulso=.5+.5*sin(t-16.*avance+2.3*local.y);
  float onda=sin(23.*local.x+6.*local.z+2.*sin(26.*local.y-t));
  float lengua=.5+.5*sin(37.*local.y-1.68*t+1.52*onda);
  float filo=smoothstep(.54,.94,luz+.21*lengua);
  float destello=1.-smoothstep(0.,.105,abs(frente));
  vec3 color=mix(vec3(.86,.014,.103),vec3(1.,.14,.065),.29+.51*pulso+.2*lengua);
  color=mix(color,vec3(1.,.85,.54),min(1.,.88*filo+.24*pow(lengua,5.)+destello+raquis*(.62+.34*pulso)));
  float tinta=radio>0. ? .86+.07*pulso+.07*filo : .69+.15*pulso+.16*filo;
  float opacidad=tinta*smoothstep(-.08,.04,frente)*smoothstep(0.,.12,expansion);
  gl_FragColor=sRGBTransferEOTF(vec4(color,opacidad));
  #include <colorspace_fragment>
}
