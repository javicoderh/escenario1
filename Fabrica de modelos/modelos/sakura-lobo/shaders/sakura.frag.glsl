varying vec3 pigmento;
varying vec3 n;
varying vec2 st;
uniform bool flores;
void main(){
  vec3 N=normalize(n);
  float sol=dot(N,normalize(vec3(-.46,.86,.31)));
  float luz=.54+.31*smoothstep(-.18,-.12,sol)+.29*smoothstep(.48,.55,sol);
  vec3 tono=pigmento*luz;
  if(flores){
    // Gradiente carmín en la inserción y filete ciruela en el borde lobulado.
    float borde=smoothstep(.84,.98,st.x);
    tono*=mix(vec3(.76,.32,.51),vec3(1.16,1.11,1.06),smoothstep(.11,.79,st.y));
    tono+=vec3(.17,.095,.075)*smoothstep(.71,.76,st.y);
    tono=mix(tono,vec3(.12,.021,.063),borde*.84);
    if(st.x<.64 && st.y<.16)tono=vec3(1.,.53,.085);
  }else{
    // La coordenada longitudinal sigue la curva de cada rama incluso al bifurcar.
    float y=st.y,x=st.x+.12*sin(y*2.6+st.x*2.)+.07*sin(y*5.-st.x*1.4);
    vec2 q=vec2(fract(x*.5)-.5,fract(y*.36)-.5);
    float nudo=exp(-dot(q,q)*32.);
    x+=q.x*nudo*2.;
    float ancho=max(.013,fwidth(x));
    float surco=1.-smoothstep(.039,.053+ancho,abs(fract(x)-.5));
    float hebra=sin(38.*x+sin(y*8.)+3.*sin(x*6.28));
    float cerca=1.-smoothstep(.033,.23,ancho);
    tono*=1.+.095*hebra*cerca+.14*sin(x*6.283);
    tono+=vec3(.145,.073,.038)*smoothstep(.39,.415,fract(x))*(1.-smoothstep(.42,.46,fract(x)))*cerca;
    tono=mix(tono,vec3(.033,.012,.023),surco*cerca*.93);
    tono*=1.-.43*nudo;
  }
  gl_FragColor=vec4(tono,1.);
  #include <colorspace_fragment>
}
