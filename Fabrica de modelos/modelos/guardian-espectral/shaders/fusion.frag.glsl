uniform float tiempo;
uniform float expansion;
varying vec2 superficie;
varying vec3 vista;
varying vec3 normalVista;
varying vec2 planoAro;

void main() {
  float a = superficie.x, h = superficie.y;
  float t = tiempo*3.12;
  float borde = 1. - clamp(dot(normalize(normalVista),normalize(vista)),0.,1.);
  float curva = a + .09*sin(5.*h-t) + .04*sin(9.*h-t*1.45+2.*a);
  float llama = .5 + .5*sin(7.*curva - t*.36 + 1.2*sin(3.*h-t));
  float pulso = .5 + .5*cos(6.*h-t+2.*a);
  float trazo = borde + .35*llama*llama + .15*pulso;
  float aa = clamp(fwidth(trazo)*.7,.018,.16);
  float jade = smoothstep(.70-aa,.70+aa,trazo);
  float luz = smoothstep(.94-aa,.94+aa,trazo);
  float halo = exp(-6.*abs(trazo-.74));
  float punta = 1. - smoothstep(.93,1.42,h+.21*(1.-llama));
  float base = smoothstep(-1.,-.76,h);
  // Destellos romboidales suben entre las lenguas de fuego.
  vec2 celda = vec2(17.*a/6.2831853, 2.3*h-tiempo*1.43+sin(5.*a));
  vec2 d = abs(fract(celda)-.5);
  float ascua = (1.-smoothstep(.07,.16,d.x+1.55*d.y))*pulso;
  #ifdef AURA_ARMA
    // La luz corre desde el aro hasta el pomo. El centro se mantiene transparente.
    float distancia = abs(h-1.08);
    float frente = expansion*2.32;
    float destello = .54*(1.-smoothstep(.0,.19,abs(distancia-frente)));
    base=smoothstep(-1.07,-.92,h);
    punta = (1.-smoothstep(1.34,1.57,h))*smoothstep(distancia-.14,distancia+.02,frente);
  #else
    float destello = (1.-expansion)*.85;
  #endif
  #ifdef AURA_IGNEA
    vec3 color = mix(vec3(.74,.018,.104),vec3(1.,.124,.105),jade);
    color = mix(color,vec3(1.,.78,.46),min(1.,.75*luz+ascua+destello));
  #else
    vec3 color = mix(vec3(.01,.69,.39),vec3(.07,.97,.68),jade);
    color = mix(color,vec3(.68,1.,.87),min(1.,.85*luz+ascua+destello));
  #endif
  float opacidad = .055 + .13*halo + .31*jade + .30*luz + .8*ascua + destello;
  #ifdef AURA_IGNEA
    opacidad=1.42*opacidad+.21*halo+.15*llama;
  #endif
  #ifdef AURA_ARMA
    float ventana=smoothstep(.123,.177,length(planoAro));
    opacidad = (opacidad*1.55 + .17*llama + .14*halo)*ventana*(.22+.78*smoothstep(.025,.35,borde));
  #endif
  opacidad *= base*punta*smoothstep(0.,.16,expansion)*(.91+.09*sin(t));
  gl_FragColor = sRGBTransferEOTF(vec4(color,min(1.,opacidad)));
  #include <colorspace_fragment>
}
