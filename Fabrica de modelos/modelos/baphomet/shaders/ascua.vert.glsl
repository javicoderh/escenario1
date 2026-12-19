varying vec3 vColor, vNormal, vView, vLocal;
varying vec2 vUV;
uniform float reloj;
uniform int tejido;

void main(){
  vec3 p=position;
  if(tejido==7){
    float t=uv.y*uv.y;
    p.x+=t*(.04*sin(12.*p.y-reloj*6.)+.019*sin(reloj*10.+p.z*8.));
    p.z+=.025*t*cos(15.*p.y-reloj*7.);
  }
  vec4 vista=modelViewMatrix*vec4(p,1.);
  vUV=uv;
  vLocal=p;
  vView=-vista.xyz;
  vNormal=normalMatrix*normal;
  vColor=color.rgb;
  gl_Position=projectionMatrix*vista;
}