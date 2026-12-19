varying vec2 trazo;
uniform float intensidad, impulso, tiempo, onda, frio;

// Tinta, franjas de fuego y filos de luz en las UV de la trayectoria.
float corte(float x,float limite){
  float aa=clamp(.7*fwidth(x),.003,.04);
  return smoothstep(limite-aa,limite+aa,x);
}
float hilo(float x,float r){
  return 1.-corte(abs(x),r);
}
void main(){
  float u=trazo.x;
  float v=trazo.y;
  float flujo=u-tiempo*.49;
  float curva=sin(flujo*16.+1.1*sin(24.*flujo));
  float rizos=sin(41.*flujo+1.6*curva+5.*v);
  float ola=.57*curva+.29*rizos+.14*sin(94.*flujo+3.*rizos);
  float cola=mix(1.-smoothstep(.36,1.,u),1.,onda);
  float ancho=mix((.3+.7*smoothstep(.0,.18,u))*cola,1.,onda);
  float filo=.751+ola*.012;
  float z=(filo-v)/max(.035,ancho);
  float llama=.435+.16*ola+.115*sin(24.*flujo+6.*z+curva*1.8);
  float mancha=corte(z,-.061)*(1.-corte(z,llama));
  float tinta=corte(z,-.09)*(1.-corte(z,llama+.032));
  vec3 color=vec3(.035,.006,.018);
  vec3 fuego=mix(vec3(.78,.024,.006),vec3(1.,.22,.008),1.-corte(z,llama*.68));
  fuego=mix(fuego,vec3(1.,.66,.06),1.-corte(z,.18+.032*ola));
  fuego=mix(fuego,vec3(1.,1.,.81),1.-corte(z,.062+.017*rizos));
  float vena=hilo(z-.243-.058*curva,.012+.006*rizos)*corte(sin(13.*u-9.*tiempo),-.5);
  color=mix(color,mix(fuego,vec3(1.,.89,.39),vena),mancha);
  // Dos pinceladas exteriores. Los espacios entre trazos quedan transparentes.
  float chispa=sin(19.*flujo+1.2*curva);
  float azul=hilo(v-filo-.109-.027*curva,(.016+.009*chispa)*frio);
  float fino=hilo(v-filo-.18-.031*rizos,.009)*corte(chispa,-.36);
  float ascua=hilo(z-llama-.092-.034*rizos,.017)*corte(rizos,-.53);
  color=mix(color,vec3(1.,.39,.025),ascua);
  color=mix(color,vec3(.013,1.,.86),azul);
  color=mix(color,vec3(.88,1.,1.),fino);
  float opacidad=max(max(tinta,ascua),max(azul,fino));
  float resplandor=exp(-abs(filo-v)*12.)*(.53+.33*impulso);
  color+=vec3(.9,.32,.028)*resplandor;
  float puntas=mix(smoothstep(0.,.036,u)*cola,1.,onda);
  float alfa=intensidad*puntas*max(opacidad,resplandor);
  if(alfa<.005)discard;
  gl_FragColor=vec4(color,alfa);
  #include <colorspace_fragment>
}