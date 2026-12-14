uniform float reloj;
varying vec3 direccion;
varying vec3 mirada;
varying float energia;
void main(){
  float cola=smoothstep(-.08,1.,-position.z);
  float a=atan(position.y,position.x+.0001);
  float llama=sin(a*7.+cola*3.-reloj*5.);
  vec3 p=position;
  p.xy*=.132*(1.+.095*llama-.56*cola);
  p.z=.13*position.z-cola*(.4+.09*llama);
  p.x+=.078*cola*sin(7.*cola-reloj*8.);
  p.y+=.067*cola*cos(8.*cola-reloj*6.);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  direccion=normalMatrix*normal;
  mirada=-mv.xyz;
  energia=(1.-cola)*(.78+.2*llama);
  gl_Position=projectionMatrix*mv;
}
