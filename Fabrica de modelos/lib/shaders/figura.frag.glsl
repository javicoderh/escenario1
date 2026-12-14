vec3 mirar=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
float incidencia=abs(dot(normal,mirar));
float iluminacion=dot(normal,normalize(vec3(-.41,.83,.39)));
vec3 superficie=outgoingLight*mix(vec3(.68,.64,.78),vec3(1.06,1.03,.99),smoothstep(-.16,.09,iluminacion));
float hebra=trazo.x*23.+.18*sin(trazo.y*6.+trazo.x*14.);
float filtro=1.-smoothstep(.22,.65,fwidth(hebra));
float canal=smoothstep(.3,.49,abs(fract(hebra)-.5));
float satinado=pow(max(0.,1.-abs(trazo.y-.42+.055*sin(12.*trazo.x))*6.),3.);
superficie*=1.-trazo.z*canal*.34*filtro;
superficie+=trazo.z*(.014+.22*satinado)*(.5+.5*cos(6.283*hebra))*filtro;
float aa=clamp(fwidth(incidencia),.014,.16);
superficie=mix(superficie*.24,superficie,smoothstep(.27-aa,.27+aa,incidencia));
outgoingLight=mix(superficie,diffuseColor.rgb*1.65,trazo.w);
#include <opaque_fragment>
