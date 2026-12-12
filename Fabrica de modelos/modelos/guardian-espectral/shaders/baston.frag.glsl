varying float tipo;
varying vec3 punto, vista, n;

float linea(float d, float ancho) {
  float aa = clamp(.5*fwidth(d),.012,.40);
  return 1.-smoothstep(ancho-aa,ancho+aa,d);
}

void main() {
  vec3 N = normalize(n), V = normalize(vista);
  float frente = max(0.,dot(N,V));
  vec3 sol = vec3(-.32,.70,.635);
  float luz = dot(N,sol);
  float brillo = smoothstep(.86,.99,dot(N,normalize(V+sol)));
  vec3 tinta = vec3(.045,.065,.105);
  vec3 color;
  if (tipo < .5) {
    color = mix(vec3(.53,.30,.056),vec3(.99,.78,.285),smoothstep(-.30,.23,luz));
    color = mix(color,vec3(1.,.995,.85),brillo);
  } else if (tipo < 1.5) {
    // Volutas turquesas grabadas en ambas caras del esmalte oscuro.
    float giro = atan(punto.x,-punto.z);
    float f = (punto.y-.067)*53.4;
    float onda = .51*sin(f+.39*sin(f))+.13*sin(2.*f);
    float d = abs(sin(giro-onda));
    float rizo = length(vec2(sin(giro)+.14,2.*sin(.5*(f-3.5))));
    d = min(d,abs(rizo-.27)+.10*smoothstep(.1,.4,sin(giro)));
    color = mix(vec3(.012,.052,.104),vec3(.032,.26,.26),frente);
    color += vec3(.02,.46,.43)*exp(-4.5*d);
    color = mix(color,vec3(.03,1.,.95),linea(d,.163));
    color = mix(color,vec3(.8,1.,1.),.85*linea(d,.054));
  } else if (tipo < 2.5) {
    // Cuero rojo trenzado sobre el cilindro, sin una costura en el dorso.
    float giro = atan(punto.x,-punto.z);
    vec2 trama = abs(sin(vec2(1.,-1.)*giro+(punto.y-.06)*97.));
    float d = min(trama.x,trama.y);
    color = mix(vec3(.29,.06,.16),vec3(.76,.245,.345),frente*(.47+.53*d));
    color = mix(color,vec3(.14,.034,.097),linea(d,.13));
  } else if (tipo < 3.5) {
    color = mix(vec3(.04,.58,.92),vec3(.40,.93,1.),smoothstep(-.28,.18,luz));
    color = mix(color,vec3(.96,1.,1.),smoothstep(.43,.55,luz)+.16*brillo);
  } else {
    vec2 p = punto.xy/.113;
    float r = length(p);
    float rombo = abs(abs(p.x)*1.55+abs(p.y)-.55);
    color = mix(vec3(.015,.18,.20),vec3(.115,.62,.51),smoothstep(-.4,.6,luz));
    color = mix(color,vec3(.47,.91,.77),.76*linea(min(rombo,abs(r-.85)),.023));
    color += vec3(.35,.31,.18)*brillo;
  }
  color = mix(tinta,color,smoothstep(.055,.19,frente));
  gl_FragColor = sRGBTransferEOTF(vec4(color,1.));
  #include <colorspace_fragment>
}
