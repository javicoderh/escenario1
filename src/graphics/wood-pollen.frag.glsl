varying vec3 dye;
varying float glow,angle,opacity;
void main(){
  vec2 uv=gl_PointCoord*2.-1.;
  vec2 p=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*uv;
  float petal=1.-smoothstep(.75,1.,length(p*vec2(1.44+.58*sin(angle*.81),1.)));
  float star=exp(-dot(p,p)*5.)+.3*exp(-dot(p,p)*1.8);
  gl_FragColor=vec4(dye,mix(petal,star,glow)*opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
