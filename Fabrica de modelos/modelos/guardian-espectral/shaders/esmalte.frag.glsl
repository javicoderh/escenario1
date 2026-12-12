varying vec3 n, vista;
varying float tipo;
void main() {
  vec3 N = normalize(n);
  float luz = dot(N,vec3(-.32,.70,.635));
  float brillo = dot(N,normalize(normalize(vista)+vec3(-.32,.70,.635)));
  vec3 color = mix(vec3(.46,.595,.79),vec3(.61,.717,.88),smoothstep(-.7,.1,luz));
  color = mix(color,vec3(.895,.932,1.),smoothstep(.075,.14,luz));
  color = mix(color,vec3(1.),.8*smoothstep(.91,.985,brillo));
  if(tipo>.5) {
    color = mix(vec3(.54,.49,.4),vec3(1.,.97,.852),smoothstep(-.33,-.17,luz));
  }
  if(tipo>1.5) {
    color = mix(vec3(.49,.32,.068),vec3(.995,.807,.25),smoothstep(-.32,.4,luz));
    color += vec3(.23,.26,.5)*smoothstep(.84,.965,brillo);
  }
  gl_FragColor = sRGBTransferEOTF(vec4(color, 1.0));
  #include <colorspace_fragment>
}
