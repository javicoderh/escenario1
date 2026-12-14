uniform float reloj;
varying vec3 pigmento;
varying float distancia;
varying float pulso;
void main(){
  vec3 p=position;
  distancia=max(0.,-p.z);
  float cola=smoothstep(.015,.87,distancia);
  float fase=distancia*12.-reloj*10.;
  pulso=.5+.5*sin(fase+p.y*23.);
  p.xy*=1.+.094*sin(15.*p.y+fase);
  p.x+=cola*(.071*sin(fase)+.028*sin(2.1*fase));
  p.y+=cola*(.046*cos(1.3*fase)+.068*distancia);
  p.z-=.053*cola*cos(fase);
  pigmento=color.rgb;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
