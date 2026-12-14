uniform float tiempo;
uniform float expansion;
uniform vec3 pecho;
varying vec2 superficie;
varying vec3 vista;
varying vec3 normalVista;
varying vec2 planoAro;

void main() {
  vec3 p = position;
  float a = uv.x*6.2831853;
  #ifdef AURA_ARMA
    float h = p.y+1.08;
  #else
    float h = p.y;
  #endif
  float onda = sin(5.*a + 6.*h - tiempo*3.12);
  float cresta = .5 + .5*sin(9.*a - 3.*h + tiempo*2.1 + onda);
  #ifdef AURA_ARMA
    p.xz *= 1. + .16*onda + .23*cresta + .1*sin(tiempo*3.12);
    p.y += smoothstep(.92,1.5,h)*(.14*cresta*cresta + .038*onda);
  #else
    p.xz *= 1. + .044*onda + .048*cresta + .035*sin(tiempo*3.12);
    p.z *= .83;
    p.y += smoothstep(.62,1.34,h)*(.22*cresta*cresta + .055*onda);
    // La parte alta acompaña la inclinación del torso. La primera onda nace en el pecho.
    #ifdef AURA_IGNEA
      p.xz *= .72 + .28*expansion;
      p.y = -1. + (p.y+1.)*expansion;
    #else
      p += (pecho-vec3(0.,.517,0.))*smoothstep(-.14,.57,h);
      p = mix(pecho,p,.34 + .66*expansion + .09*sin(expansion*3.14159));
    #endif
  #endif
  vec4 mv = modelViewMatrix * vec4(p,1.);
  planoAro=p.xy;
  vista = -mv.xyz;
  normalVista = normalMatrix * (normal*vec3(1.,1.,1.205));
  superficie = vec2(a,h);
  gl_Position = projectionMatrix * mv;
}
