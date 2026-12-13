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
  color = mix(color,borde,tinta(frente-.25));

  gl_FragColor = sRGBTransferEOTF(vec4(color, 1.0));
  #include <colorspace_fragment>
}
