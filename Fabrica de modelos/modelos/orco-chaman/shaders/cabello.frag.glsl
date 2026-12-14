varying vec4 fibra;

// El grosor se desvanece al quedar por debajo de un píxel. Filtrar antes
// de repetir la fase evita que las rayas parpadeen a distancia de juego.
float pincel(float fase,float ancho){
  float pixel=fwidth(fase);
  float aa=clamp(.56*pixel,.009,.19);
  float d=abs(fract(fase+.5)-.5);
  return (1.-smoothstep(ancho-aa,ancho+aa,d))*(1.-smoothstep(.26,.68,pixel));
}

vec3 pintarPelo(vec3 base,float incidencia){
  float t=fibra.z;
  float a=atan(fibra.x,fibra.y+1.e-6);
  float pelo=step(.5,fibra.w);
  float onda=sin(5.*a+4.6*t)+.47*sin(9.*a-6.3*t);
  float fase=a*fibra.w/6.2831853+.135*onda+.07*sin(8.*t+2.*a);
  // Trazo principal ahusado y filamentos más cortos entre luces de plata.
  float corte=.5+.5*sin(7.2*t+7.*a+onda);
  float punta=smoothstep(0.,.14,t)*(1.-smoothstep(.84,1.,t));
  float grueso=pincel(fase,.035+.076*corte);
  float fino=pincel(2.*fase+.38+.12*sin(5.*t-3.*a),.031);
  float reflejo=pincel(fase-.16,.053+.028*corte);
  float seda=.5+.5*cos(13.*t-3.*a+.5*onda);
  float sombra=(.26+.48*corte)*grueso+.31*fino*(1.-corte);
  vec3 tinta=vec3(.026,.016,.038);
  vec3 hebras=mix(base,tinta,sombra*(.43+.57*punta));
  hebras+=vec3(.21,.205,.24)*reflejo*(.32+.68*seda)*punta;

  // Filete oscuro en la silueta y un borde interior de plata en relieve.
  float aa=clamp(.67*fwidth(incidencia),.018,.13);
  float umbral=mix(.465,.34+.037*onda,pelo);
  float borde=smoothstep(umbral-aa,umbral+aa,incidencia);
  float plata=1.-smoothstep(.025,.14,abs(incidencia-umbral-.12));
  hebras+=vec3(.124,.113,.148)*plata*(.36+.64*seda);
  return mix(mix(vec3(.011,.007,.017),tinta,pelo),mix(base,hebras,pelo),borde);
}
