varying vec3 vColor, vNormal, vView, vLocal;
varying vec2 vUV;
uniform float reloj, carga, herida, usarLamina;
uniform int tejido;
uniform sampler2D lamina;

float grano(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float ruido(vec2 p){
  vec2 a=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grano(a),grano(a+vec2(1,0)),f.x),
             mix(grano(a+vec2(0,1)),grano(a+1.),f.x),f.y);
}
float banda(float x,float umbral){
  float aa=max(.026,fwidth(x)*.66);
  return smoothstep(umbral-aa,umbral+aa,x);
}
void main(){
  vec3 n=normalize(vNormal),v=normalize(vView);
  vec3 sol=normalize(mat3(viewMatrix)*vec3(.54,.78,-.44));
  vec3 medio=normalize(sol+v);
  float borde=pow(1.-abs(dot(n,v)),3.);
  float luz=dot(n,sol);
  float brillo=max(0.,dot(n,medio));
  vec3 pigmento=vColor;
  float especular=0.;
  float u=vUV.x,t=vUV.y;
  float detalle=1.-smoothstep(.003,.045,fwidth(u));
  float veta=ruido(vec2(u*91.,t*6.));
  if(tejido==0){
    // Veta de pelaje de la vista grande. La UV se repliega sin repetir el contorno.
    vec2 pliegue=abs(fract(vUV*vec2(3.,.5))-.5)*2.;
    float pelo=texture2D(lamina,vec2(.83,.67)+pliegue*vec2(.054,.078)).r;
    float curva=u+.027*sin(6.*t+vLocal.y*7.)+.006*(veta-.5);
    float hebra=ruido(vec2(curva*185.,t*7.));
    float surco=ruido(vec2(curva*43.,t*3.));
    pigmento*=mix(1.,clamp(.58+3.8*pelo,.66,1.49),usarLamina*.62*detalle);
    pigmento*=1.+detalle*(.56*(hebra-.5)+.42*(surco-.5))+.21*(veta-.5);
    luz+=detalle*(hebra-.5)*.26;
    especular=.066*pow(brillo,10.)*surco;
  }else if(tejido==1){
    pigmento*=.75+.31*veta+.13*cos(31.416*u);
    especular=.16*banda(brillo,.914)+.11*pow(brillo,27.);
  }else if(tejido==2){
    vec2 celda=vec2(83.*u,23.*t);
    float golpe=ruido(celda)+.35*ruido(celda*2.4);
    luz+=.43*(golpe-.56)*detalle;
    especular=.38*banda(brillo,.84)+.61*banda(brillo,.965)+.22*borde;
    pigmento*=.68+.58*golpe;
  }else if(tejido==3){
    float trama=sin(298.*u)*sin(197.*t);
    pigmento*=.86+.26*veta+.095*trama*detalle;
  }else if(tejido==4){
    pigmento*=.69+.41*veta+.16*sin(137.*u+5.*veta);
  }else if(tejido==5){
    especular=.24*banda(brillo,.89)+.16*borde;
    pigmento*=.75+.47*ruido(vUV*vec2(42.,87.));
    pigmento+=vec3(.74,.07,.002)*pow(1.-abs(2.*fract(u+.5)-1.),5.)*carga;
  }
  vec3 sombra=mix(vec3(.39,.25,.34),vec3(.81,.64,.62),banda(luz,-.24));
  vec3 cel=mix(sombra,vec3(1.17,1.035,.97),banda(luz,.23));
  cel+=.26*banda(luz,.76);
  vec3 rgb=pigmento*cel+especular*vec3(1.,.58,.27);
  rgb+=borde*vec3(.34,.108,.046)*(.38+.62*banda(luz,-.36));
  rgb+=vec3(.33,.042,.004)*herida;
  if(tejido==9){
    // Ascuas reúne los dos ojos y el sello frontal. Sólo los iris son fríos.
    if(vLocal.y<.065){
      float luzOjo=.93+.07*sin(reloj*4.)+carga*.38;
      vec3 iris=mix(vec3(.002,.97,.77),vec3(.64,1.,.96),smoothstep(.15,.7,vColor.r));
      rgb=iris*luzOjo;
    }else{
      rgb=vColor*(1.34+carga*2.2+.16*sin(reloj*9.));
    }
  }else if(tejido==6){
    rgb=vColor*(1.34+carga*2.2+.16*sin(reloj*9.));
  }else if(tejido==7){
    float calor=1.-smoothstep(.14,.96,t+.13*veta+.09*sin(8.*reloj));
    rgb=mix(vec3(1.,.029,.002),vColor+vec3(.42,.31,.015),calor);
    rgb+=vec3(.52,.28,.13)*(calor*calor+carga);
  }
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
}