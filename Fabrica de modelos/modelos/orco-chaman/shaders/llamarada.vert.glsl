uniform float tiempo;
uniform float expansion;
uniform vec3 origen;
uniform float radio;
attribute vec3 eje;
attribute vec2 datos;
varying vec2 plano;
varying float fase;
varying float intensidad;

void main(){
  vec4 centro=modelViewMatrix*vec4(position,1.);
  vec3 direccion=mat3(modelViewMatrix)*eje;
  float escala=length(modelViewMatrix[0].xyz);
  float avance=radio>0. ? length((modelMatrix*vec4(position,1.)).xyz-origen)/radio
                        : length(position-vec3(0.,-.1,-.067))/.19;
  float frente=expansion*1.24-avance;
  intensidad=smoothstep(.0,.17,frente);
  fase=datos.y;
  plano=uv;
  vec2 arriba=length(direccion.xy)>.00001 ? normalize(direccion.xy) : vec2(0.,1.);
  vec2 lado=vec2(arriba.y,-arriba.x);
  float largo=max(length(direccion.xy),.44*length(direccion));
  float latido=1.+.105*sin(6.4*tiempo+fase)+.064*sin(9.2*tiempo-fase);
  centro.xy+=lado*uv.x*datos.x*escala + arriba*uv.y*largo*latido*(.4+.6*intensidad);
  centro.z+=direccion.z*uv.y*intensidad;
  gl_Position=projectionMatrix*centro;
}
