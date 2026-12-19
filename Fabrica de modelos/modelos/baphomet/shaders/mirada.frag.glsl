varying vec2 lienzo;
varying float frente;
uniform float reloj, carga, apertura;

void main(){
  // Dos halos cortos y una raya afilada. El núcleo queda libre para la pupila.
  vec2 p=lienzo;
  p.y/=max(.07,apertura);
  float d=dot(p,p);
  float halo=exp(-4.7*d);
  float brillo=exp(-15.*dot(p*vec2(.77,1.45),p*vec2(.77,1.45)));
  float linea=exp(-abs(p.y)*38.-p.x*p.x*4.);
  float pulso=.87+.085*sin(4.*reloj)+.57*carga;
  float centro=smoothstep(.018,.105,abs(p.x));
  float energia=(.42*halo+.41*brillo+linea*(.18+.53*carga))*mix(.34,1.,centro);
  gl_FragColor=vec4(.002,1.,.83,energia*frente*apertura*pulso);
  #include <colorspace_fragment>
}