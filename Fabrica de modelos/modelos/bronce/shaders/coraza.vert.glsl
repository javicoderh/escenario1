varying vec3 base;
varying vec3 normalVista;
varying vec3 vista;
varying vec3 local;
varying float sol;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  base=color.rgb;
  local=position;
  normalVista=normalMatrix*normal;
  vista=-p.xyz;
  sol=dot(normalize(normalVista),mat3(viewMatrix)*normalize(vec3(.45,.86,-.55)));
  gl_Position=projectionMatrix*p;
}
