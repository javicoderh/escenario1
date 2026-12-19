uniform vec3 tono;
uniform float fase;
varying vec2 recorrido;

void main(){
  float u = recorrido.x;
  float v = recorrido.y;
  float onda = .022 * sin(23. * u - 38. * fase) + .013 * sin(44. * u + 18. * fase);
  float centro = .22 + onda;
  float borde = abs(v - centro) / (.03 + .20 * u);
  float filo = 1. - smoothstep(.56, 1., borde);
  float hilo = 1. - smoothstep(.01, .047, abs(v - .57 + .21 * u - onda));
  float cuerpo = 1. - smoothstep(.12, .65 + .33 * u, v);
  float espuma = 1. - smoothstep(.05, .32, borde);
  vec3 agua = mix(vec3(.011, .09, .27), tono, .28 + .68 * filo);
  vec3 color = mix(agua, vec3(1.), .87 * espuma + .64 * hilo);
  float alfa = (.37 * cuerpo + .51 * filo + .57 * hilo) * smoothstep(0., .89, u);
  gl_FragColor = vec4(color, alfa * (1. - smoothstep(.68, .84, fase)));
  #include <colorspace_fragment>
}
