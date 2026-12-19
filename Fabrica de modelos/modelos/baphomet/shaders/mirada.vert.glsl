varying vec2 lienzo;
varying float frente;
uniform float carga;
uniform float apertura;

void main(){
  lienzo=uv*2.-1.;
  vec4 p=modelViewMatrix*vec4(position,1.);
  frente=smoothstep(.02,.55,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
  gl_Position=projectionMatrix*p;
}