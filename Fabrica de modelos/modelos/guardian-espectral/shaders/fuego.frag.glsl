uniform float tiempo;
uniform float impulso;
varying float inclinacion;
varying vec2 plano;
void main(){
  // La base permanece sobre la esfera. Sólo se rezagan las puntas.
  float y = plano.y, r = length(plano);
  float x = abs(plano.x-.14*inclinacion*smoothstep(.32,1.48,y));
  float fase = tiempo*3.12 + sign(plano.x)*1.27;
  float onda = sin(8.*y-fase);
  float lado = x + .056*onda + .022*sin(14.*y-fase*1.5);
  float borde = 1.059+.022*onda+.029*sin(12.*x-fase);
  float llama = borde-r;
  // Dos lenguas desiguales nacen en cada flanco y se estrechan al subir.
  float alto = 1.384+.132*sin(fase)+.09*impulso;
  float a = (y+.49)/(alto+.49);
  float b = (y+.88)/(1.59+.145*cos(fase));
  float mayor = .28*(1.-a*a)*smoothstep(0.,.38,a)
    - abs(lado-.902-.078*sin(7.*a-fase*.5));
  float menor = .153*(1.-b*b)*smoothstep(0.,.33,b)
    - abs(lado-.42-.966*smoothstep(0.,.82,b)-.07*sin(9.*b-fase));
  llama = max(llama,max(min(mayor,y+.49),min(menor,y+.88)));
  float u = max(0.,(-y-.83)/.89);
  float cola = plano.x-.136*sin(6.48*u+.4*sin(tiempo*3.12))-.21*inclinacion*u;
  float punta = .286*(1.-u)*(1.-u*.52)-abs(cola);
  llama = max(llama,min(punta,-y-.83));
  float suavidad = clamp(fwidth(plano.y)*.72,.005,.085);
  float cuerpo = smoothstep(-suavidad,suavidad,llama);
  float nucleo = smoothstep(.069-suavidad,.069+suavidad,llama+.027*onda);
  float halo = exp(-16.*abs(llama))*(1.-smoothstep(1.705,1.84,r));
  vec3 color = mix(vec3(.01,.806,1.),vec3(.39,1.,.99),nucleo);
  color = mix(color,vec3(.7,1.,.94),.36*impulso*nucleo);
  color = mix(color,vec3(.93,1.,1.),1.-smoothstep(1.01,1.053,r));
  gl_FragColor = sRGBTransferEOTF(vec4(color,mix(.4*halo,1.,cuerpo)));
  #include <colorspace_fragment>
}
