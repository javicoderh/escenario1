varying vec3 colorBase;
varying vec3 normalVista;
varying vec3 ojo;
varying vec2 pigmento;
varying float altura;
uniform float herida;
uniform float carga;
uniform float nivel;

void main(){
  vec3 n=normalize(normalVista);
  if(!gl_FrontFacing)n=-n;
  vec3 v=normalize(ojo);
  vec3 l=mat3(viewMatrix)*normalize(vec3(.45,.86,-.55));
  float sol=dot(n,l);
  float canto=pow(1.-clamp(dot(n,v),0.,1.),2.);
  float veta=sin(113.*pigmento.x+3.*sin(7.*pigmento.y));
  float reflejo=dot(n,normalize(l+v));
  vec3 sombra=mix(vec3(.30,.24,.39),vec3(.65,.69,.78),step(-.17,sol));
  vec3 c=colorBase*mix(sombra,vec3(1.08,1.02,.96),step(.48,sol));
  float alfa=1.;
  #ifdef FIBRA
    c*=.96+.09*veta;
    c+=.067*canto;
    // Rosetas abiertas de la pantera sobre el pigmento índigo.
    if(colorBase.b>colorBase.r*1.65&&colorBase.b>colorBase.g*1.6){
      vec2 uv=pigmento*vec2(8.,4.);
      uv.x+=.44*sin(uv.y*3.14);
      vec2 q=fract(uv)-.5;
      float a=atan(q.y,q.x);
      float d=abs(length(q)-.31-.048*sin(4.*a+floor(uv.x)));
      c*=1.-.73*(1.-smoothstep(.052,.108,d))*smoothstep(-1.,-.58,cos(a+floor(uv.y)));
    }
  #else
    c+=vec3(1.,.91,.74)*(.11*step(.89,reflejo)+.42*step(.975,reflejo)+.08*canto);
  #endif
  #ifdef OJO
    c=max(c,colorBase*.86);
    c+=step(.986,reflejo)*.32;
  #endif
  #ifdef AMBAR
    float grieta=abs(fract(5.*pigmento.x+2.1*pigmento.y+.12*veta)-.5);
    c+=vec3(1.,.51,.035)*(.12+.37*carga+.51*(1.-smoothstep(.015,.043,grieta)));
  #endif
  #ifdef FAROL
    c=mix(c,vec3(1.5,.81,.065)+.21*canto,carga);
  #endif
  #ifdef SACO
    float borde=altura-nivel;
    c=mix(c,vec3(.02,.39,.47),.76*step(borde,0.));
    c+=vec3(.58,.98,1.)*(1.-smoothstep(.002,.011,abs(borde)));
    alfa=.57+.26*canto+.14*step(borde,0.);
  #endif
  #ifdef VITRAL
    c+=colorBase*(.46+.85*carga)+vec3(.18,.041,.08)*canto;
    alfa=.65+.25*canto;
  #endif
  c=mix(c,vec3(1.,.8,.55),herida*.64);
  gl_FragColor=vec4(c,alfa);
  #include <colorspace_fragment>
}
