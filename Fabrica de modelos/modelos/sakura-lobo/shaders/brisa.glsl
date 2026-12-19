uniform float tiempo;
vec3 mecer(vec3 p){
  float t=tiempo;
  float peso=max(smoothstep(13.5,21.,p.y),smoothstep(10.,22.,p.z));
  peso=max(peso,smoothstep(3.6,8.5,abs(p.x))*smoothstep(6.,11.,p.y));
  float onda=sin(1.26*t+.31*p.z+.14*p.x)+.36*sin(2.09*t-.39*p.x+.21*p.y);
  float rafaga=.76+.24*sin(t*.53+.18*p.z);
  return p+peso*rafaga*vec3(.29*onda,.105*sin(t*1.56+p.x*.54),.16*onda);
}
