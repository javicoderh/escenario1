uniform vec3 tono;
uniform float fase;
uniform float retirada;
varying vec3 pigmento;
varying float avance;

void main(){
  // Conservar el blanco de los rizos y el fondo azul, incluso en pleno sol.
  float espuma = smoothstep(.45, .9, pigmento.r);
  float reflejo = smoothstep(.4, .9, pigmento.g) * (1. - espuma);
  float pulso = 1. - smoothstep(.0, .16, abs(avance - 3.4 * (fase - .29)));
  vec3 agua = mix(pigmento, tono, reflejo);
  agua += pulso * (.06 + .37 * reflejo) * (1. - espuma) * tono;
  float entrada = smoothstep(.2667, .35, fase);
  float cola = smoothstep(retirada * 1.35 - .30, retirada * 1.35, avance);
  gl_FragColor = vec4(agua, entrada * cola * (1. - retirada) * (.93 + .07 * espuma));
  #include <colorspace_fragment>
}
