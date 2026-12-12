varying vec3 punto, vista, n;
// Suavizar sólo el borde de cada pincelada a la escala de la pantalla.
float tinta(float d) {
  float ancho = clamp(.55*fwidth(d), .002, .075);
  return 1.-smoothstep(-ancho, ancho, d);
}
void main() {
  vec3 p = normalize(punto);
  vec3 N = normalize(n);
  float frente = dot(N, normalize(vista));
  float luz = frente + .18*N.y - .085*N.x;
  vec3 color = mix(vec3(.29,.75,.87),vec3(.56,.89,.97),frente);
  color = mix(color,vec3(.754,.949,1.)+.031*p.y, smoothstep(.284,.309,luz));
  float reflejo = length((N.xy-vec2(-.23,.395))*vec2(1.,1.16));
  color = mix(color,vec3(1.),.9*(1.-smoothstep(.04,.106,reflejo)));
  vec3 borde = mix(vec3(.53,1.,1.),vec3(.04,.09,.16),smoothstep(-.23,.36,p.y));
  color = mix(color,borde,tinta(frente-.142));

  // Coordenadas de la esfera en su propio espacio. La expresión gira con ella.
  float x = abs(p.x), y = p.y, u = x-.14;
  float arriba = -.234 + .99*u - .46*u*u;
  float abajo = -.234 + .31*u + .39*u*u + .115*smoothstep(.525,.67,u);
  float ojo = (length((vec2(x,y)-vec2(.445,-.077))*vec2(1.17,1.))-.27);
  vec3 negro = vec3(.045,.041,.066);
  vec3 oro = mix(vec3(1.,.958,.57),vec3(1.,.795,.165),smoothstep(-.33,.07,y));
  oro = mix(oro,vec3(.48,.335,.07),tinta(abajo-.075-y)*.86);
  float pupila = (length((vec2(x,y)-vec2(.405,-.098))*vec2(2.7,1.))-.135)*.42;
  oro = mix(oro,vec3(.14,.085,.03),tinta(pupila));
  oro = mix(oro,vec3(1.,1.,.9),tinta(length(vec2(x-.425,y+.168))-.019)*.83);
  vec3 cara = mix(color,negro,tinta(max(ojo,y-abajo)));
  cara = mix(cara,oro,tinta(max(ojo+.016,y-abajo)));
  float ceja = max(max(y-arriba,abajo-y),max(-u,u-.67));
  cara = mix(cara,negro,tinta(ceja));
  float sonrisa = -.649 - .016*sin(x*9.) + .12*pow(x*1.9,5.);
  cara = mix(cara,negro,tinta(max(abs(y-sonrisa)-.011,x-.525)));
  color = mix(color,cara,1.-step(0.,p.z));
  gl_FragColor = sRGBTransferEOTF(vec4(color, 1.0));
  #include <colorspace_fragment>
}
