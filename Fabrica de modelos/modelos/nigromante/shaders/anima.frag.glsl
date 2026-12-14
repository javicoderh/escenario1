varying vec3 pigmento;
varying float distancia;
varying float pulso;
void main(){
  float brillo=smoothstep(.43,.49,pulso);
  vec3 tinta=pigmento*(.85+.32*brillo)+vec3(.076,.008,.11)*pulso;
  float densidad=(.76+.22*brillo)*(1.-smoothstep(.71,1.04,distancia));
  gl_FragColor=vec4(tinta,densidad);
  #include <colorspace_fragment>
}
