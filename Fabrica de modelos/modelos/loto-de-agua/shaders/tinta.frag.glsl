varying vec3 pigmento;
varying vec3 normalVista;
varying vec3 vista;
uniform float luz;
void main(){
  vec3 n=normalize(normalVista);
  float rim=abs(dot(n,normalize(vista)));
  float l=dot(n,normalize(vec3(-.48,.78,.39)));
  float gold=step(pigmento.g,pigmento.r);
  float bands=.46+.24*smoothstep(-.28,-.19,l)+.35*smoothstep(.29,.35,l);
  vec3 col=pigmento*(bands+.38*luz*gold)+vec3(1.,.76,.29)*gold*smoothstep(.84,.91,l)*.37;
  col=mix(vec3(.035,.013,.018),col,smoothstep(.07,.24,rim));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}
