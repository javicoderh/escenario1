varying vec2 plano;
uniform vec2 rumbo;
uniform float ancho;
uniform float alcance;
uniform float carga;
uniform float radio;
uniform float tiempo;
uniform int gesto;

void main(){
  float d=length(plano);
  float x=dot(plano,vec2(-rumbo.y,rumbo.x));
  float z=dot(plano,rumbo);
  float angulo=atan(x,z+.00001);
  vec3 dorado=vec3(1.,.48,.08);
  vec3 c=dorado;
  float borde;
  float opacidad;
  if(gesto==3){
    float t=(radio-d)/ancho;
    if(t<0.||t>1.||abs(angulo)<alcance)discard;
    float cresta=.35+.13*sin(angulo*17.+tiempo*6.)+.07*cos(angulo*41.-tiempo*8.);
    float espuma=1.-smoothstep(.04,.17,abs(t-cresta));
    float luz=step(.91,sin(t*18.85));
    vec3 agua=mix(vec3(.01,.28,.46),vec3(.53,.95,1.),espuma);
    c=mix(agua,dorado,step(.48,t));
    c=mix(c,vec3(1.,.94,.72),max(luz,.8*espuma));
    opacidad=.91*(1.-smoothstep(.82,1.,t));
  }else{
    if(gesto==0)borde=min(alcance-d,(ancho-abs(angulo))*d);
    else if(gesto==1)borde=min(min(z,alcance-z),ancho-abs(x));
    else{
      if(abs(angulo)<ancho)discard;
      borde=min(alcance-d,(abs(angulo)-ancho)*d);
      c=mix(vec3(.01,.62,.74),dorado,step(.8,sin(4.*d-8.*tiempo)));
    }
    if(borde<0.)discard;
    float orilla=1.-smoothstep(.04,.12,borde);
    float linea=1.-smoothstep(.02,.094,abs((gesto==1?z:d)-carga*alcance));
    opacidad=.12+.19*carga+.54*max(linea,orilla);
    c=mix(c,vec3(1.,.96,.61),orilla*.55+linea*.45);
  }
  gl_FragColor=vec4(c,opacidad);
  #include <colorspace_fragment>
}
