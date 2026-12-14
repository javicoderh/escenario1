uniform vec3 origen;
uniform float radio;
varying vec3 vista;
varying vec3 normalVista;
varying vec3 local;
varying float avance;

void main(){
  vec3 p=position+.0008*normal;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  normalVista=normalMatrix*normal;
  vista=-mv.xyz;
  local=position;
  avance=radio>0. ? length((modelMatrix*vec4(position,1.)).xyz-origen)/radio
                  : length(position-vec3(0.,-.1,-.067))/.19;
  gl_Position=projectionMatrix*mv;
}
