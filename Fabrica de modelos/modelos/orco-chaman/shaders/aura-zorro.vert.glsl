attribute vec4 luz;
uniform float pulso;
uniform float apertura;
varying vec2 plano;
varying vec2 brillo;

void main(){
  vec4 centro=modelViewMatrix*vec4(position,1.);
  plano=uv;
  float radio=luz.x*length(modelViewMatrix[0].xyz);
  centro.xy+=plano*radio*(.7+.3*pulso);
  // Al plegarse las colas sus luces coinciden. Reducir sólo esas contribuciones.
  brillo=vec2(luz.y*pulso*mix(1.,apertura,luz.w),luz.z);
  gl_Position=projectionMatrix*centro;
}
