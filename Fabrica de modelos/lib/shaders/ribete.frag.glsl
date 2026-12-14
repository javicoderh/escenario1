vec3 haciaCamara = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
float incidencia = abs(dot(normal,haciaCamara));
float suavidad = clamp(.67*fwidth(incidencia),.018,.13);
float iluminado = smoothstep(.465-suavidad,.465+suavidad,incidencia);
outgoingLight = mix(vec3(.011,.007,.017),outgoingLight,iluminado);
#include <opaque_fragment>
