// Conservar el pigmento elegido, los nervios de la textura y las bandas de tinta.
float u=vMapUv.x, t=vMapUv.y;
float v=sin(u*28.+sin(t*7.+lotusStrokePhase)*1.1);
float stroke=.036*v+.027*sin(u*54.+t*3.+lotusStrokePhase);
float lit=dot(normalize(nonPerturbedNormal), normalize(vec3(-.46,.77,.45)));
float tone=clamp(.12+.65*t+.14*lit+.035*lotusStrokePhase+stroke,0.,1.);
float band=.18+.28*smoothstep(.18,.205,tone)+.28*smoothstep(.45,.48,tone)+.26*smoothstep(.74,.77,tone);
vec3 paper=texture2D(map,vMapUv).rgb;
vec3 dye=mix(lotusPetal*.28,lotusPetal,band);
dye=mix(dye,lotusBlush,.64*smoothstep(.57,1.,tone));
vec3 silk=mix(dye,paper,.23)*(.79+.22*band+.12*lotusGlow);
float lotusLuma=dot(silk,vec3(.2126,.7152,.0722));
outgoingLight=mix(vec3(lotusLuma),silk,.52+.48*lotusSaturation)+.13*min(outgoingLight,vec3(1.));
