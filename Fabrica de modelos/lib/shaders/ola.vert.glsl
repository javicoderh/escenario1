uniform vec3 camino[16];
uniform float ancho;
varying vec3 pigmento;
void main(){
  float t=clamp(position.x,0.,1.)*15.;
  int i=min(14,int(t));
  vec3 a=camino[i],b=camino[i+1];
  vec3 antes=camino[max(0,i-1)],despues=camino[min(15,i+2)];
  vec4 p=modelViewMatrix*vec4(mix(a,b,t-float(i)),1.);
  vec2 d=(mat3(modelViewMatrix)*mix(b-antes,despues-a,t-float(i))).xy;
  vec2 normal=length(d)>.00001?normalize(vec2(-d.y,d.x)):vec2(0.,1.);
  p.xy+=normal*ancho*(position.y-.074*position.x);
  p.z+=position.z*abs(ancho);
  pigmento=color.rgb;
  gl_Position=projectionMatrix*p;
}
