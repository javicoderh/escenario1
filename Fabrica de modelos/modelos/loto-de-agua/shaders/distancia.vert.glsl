uniform float tiempo, diametro, baseFlor;
uniform vec2 brisa;
attribute float carga;
attribute vec3 medio, abierto, variedad, rubor;
attribute vec4 detalle;
varying vec3 pigmento;
void main(){
  float capa=detalle.w, t=detalle.z;
  float c=clamp(carga+carga*(1.-carga)*(.16-.16*max(capa,0.)),0.,1.);
  float a=smoothstep(0.,.5,c), b=smoothstep(.5,1.,c);
  vec3 p=mix(mix(position,medio,a),abierto,b);
  pigmento=color.rgb;
  if(capa>=0.){
    vec2 eje=vec2(sin(detalle.x),cos(detalle.x)), lado=vec2(eje.y,-eje.x);
    vec2 viento=vec2(dot(brisa,instanceMatrix[0].xz),dot(brisa,instanceMatrix[2].xz))
      /max(.00001,length(instanceMatrix[0].xyz));
    vec2 fuerza=vec2(dot(viento,eje),dot(viento,lado));
    float fase=tiempo*2.36+detalle.y+variedad.z;
    float pulso=(.058*sin(fase)+.021*sin(2.1*fase))*min(1.,length(viento)/4.);
    vec2 flexion=(vec2(.0051,.0046)*fuerza*abs(fuerza)+pulso*vec2(1.,.72))
      *(.12+.88*c)*(.86+.14*sin(detalle.y))*(1.-capa*.17)*t*t;
    p.xz+=lado*(dot(p.xz,lado)*(variedad.x-1.)*a+flexion.y)+eje*flexion.x*(1.-b);
    p.y+=b*((abierto.y-baseFlor-.085*capa)*(variedad.y-1.)-flexion.x);
    pigmento*=mix(instanceColor,rubor,.6*smoothstep(.54,1.,t));
  }
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p/diametro,1.);
}
