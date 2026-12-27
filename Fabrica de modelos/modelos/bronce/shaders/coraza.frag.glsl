varying vec3 base;
varying vec3 normalVista;
varying vec3 vista;
varying vec3 local;
varying float sol;
uniform float campana;
uniform float herida;
uniform float resonancia;

float ruido(vec3 p){
  vec3 a=floor(p),b=fract(p);
  b=b*b*(3.-2.*b);
  vec4 v=dot(a,vec3(1.,57.,117.))+vec4(0.,1.,57.,58.);
  vec4 c=mix(fract(sin(v)*43758.55),fract(sin(v+117.)*43758.55),b.z);
  return mix(mix(c.x,c.y,b.x),mix(c.z,c.w,b.x),b.y);
}
void main(){
  vec3 n=normalize(normalVista),v=normalize(vista);
  float cobre=step(base.b,base.g*.83)*step(base.g,base.r*.82);
  float oxido=0.;
  if(campana>.5 && base.r>.13){
    float veta=.72*ruido(local*13.)+.28*ruido(local*56.);
    oxido=smoothstep(.60,.65,veta);
  }
  vec3 pigmento=mix(base,vec3(.032,.265,.209),oxido);
  vec3 luz=sol<-.19?vec3(.30,.17,.37):sol<.39?vec3(.71,.54,.77):vec3(1.13,1.02,1.09);
  vec3 c=pigmento*luz;
  float brillo=dot(n,normalize(v+normalize(vec3(-.36,.76,.51))));
  float borde=1.-max(0.,dot(n,v));
  float laca=(1.-oxido)*step(.06,max(base.r,base.b));
  c+=laca*(mix(vec3(.72,.64,1.),vec3(1.,.74,.32),cobre)*
     (.19*step(.926,brillo)+.62*step(.982,brillo))+.115*step(.78,borde)*step(.0,sol));
  c+=campana*resonancia*vec3(1.,.49,.08)*(.29+.74*borde);
  c=mix(c,vec3(1.,.84,.69),.55*herida);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}
