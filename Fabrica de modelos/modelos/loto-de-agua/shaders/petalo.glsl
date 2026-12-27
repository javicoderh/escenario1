// Warm ivory in every pose. Only the light intensity follows the charge.
float u=vMapUv.x, t=vMapUv.y;
float v=sin(u*28.+sin(t*7.+lotusStrokePhase)*1.1);
float stroke=.036*v+.027*sin(u*54.+t*3.+lotusStrokePhase);
float lit=dot(normalize(nonPerturbedNormal), normalize(vec3(-.46,.77,.45)));
float tone=clamp(.12+.65*t+.14*lit+.035*lotusStrokePhase+stroke,0.,1.);
float band=.18+.28*smoothstep(.18,.205,tone)+.28*smoothstep(.45,.48,tone)+.26*smoothstep(.74,.77,tone);
vec3 ivory=mix(vec3(.70,.29,.143),vec3(1.,.935,.83),smoothstep(.0,.84,tone)*.58+band*.42);
float paper=dot(texture2D(map,vMapUv).rgb,vec3(.3,.54,.16));
outgoingLight=ivory*(.88+.14*paper+.12*lotusGlow)+.07*min(outgoingLight,vec3(1.));
