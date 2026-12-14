varying vec2 plano;
varying vec2 brillo;

void main(){
  float d=dot(plano,plano);
  float halo=exp(-4.6*d)*(1.-smoothstep(.55,1.,d));
  float nucleo=exp(-14.*d);
  vec3 color=mix(vec3(1.,.047,.104),vec3(1.,.69,.31),brillo.y*(.38+.62*nucleo));
  gl_FragColor=sRGBTransferEOTF(vec4(color,brillo.x*halo));
  #include <colorspace_fragment>
}
