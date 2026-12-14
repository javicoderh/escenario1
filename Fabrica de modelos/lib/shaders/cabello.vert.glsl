// Para un mechón tubular propio, U recorre la sección y V sigue el largo.
varying vec4 fibra;
void orientarPelo(){
  float a=uv.x*6.2831853;
  fibra=vec4(sin(a),cos(a),uv.y,16.);
}
