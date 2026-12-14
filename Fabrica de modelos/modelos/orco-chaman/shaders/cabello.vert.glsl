// Coordenadas locales del mechón. Interpolar el radio antes de calcular el
// ángulo evita una costura en la parte posterior al girar la cabeza.
varying vec4 fibra;

void orientarPelo(){
  vec3 p=position;
  #ifdef COLETA
    // El arco sale por arriba del aro, gira hacia la espalda y cae en punta.
    // La normal de cada uno de los siete tubos identifica su sección, incluso
    // en las vistas de perfil. El oro del aro queda fuera de la máscara.
    float a=atan(p.z+.026,p.y+.185);
    float t=clamp((a-.14)/2.45,0.,1.);
    vec2 radio=vec2(normal.x,1.65*dot(normal.yz,vec2(cos(a),sin(a))));
    fibra=vec4(radio,t,color.b>.64 ? 13. : 0.);
  #elif defined(BARBA_CENTRAL)
    // El centro de las secciones avanza hacia la anilla bajo el mentón.
    float t=clamp((-p.y-.04167)/.125,0.,1.);
    float centro=-.0625-.0125*(1.-smoothstep(0.,.33,t))-.029*smoothstep(.34,1.06,t);
    fibra=vec4(p.x,(centro-p.z)*1.48,t,32.);
  #else
    // Sólo blanco y plata bajo los pómulos. Marfil, piel, oro y cejas
    // comparten esta geometría y conservan la tinta normal del personaje.
    bool pelo=p.y<-.01 && color.b>.64 && color.r>.59;
    if(!pelo){
      fibra=vec4(0.,1.,0.,0.);
    }else if(p.y<-.183){
      float t=clamp((-p.y-.186)/.074,0.,1.);
      fibra=vec4(p.x,-.095-.022*t-p.z,t,15.);
    }else if(p.z<-.11){
      // El bigote se abre a ambos lados y baja hacia los colmillos.
      float t=clamp(abs(p.x)/.057,0.,1.);
      float a=(p.y+.025+.021*t*t)*68.;
      fibra=vec4(sin(a),cos(a),t,19.);
    }else{
      float t=clamp((-p.y-.024)/.14,0.,1.);
      float a=(abs(p.x)+.028*t*t)*27.;
      fibra=vec4(sin(a),cos(a),t,21.);
    }
  #endif
}
