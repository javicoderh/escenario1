import {FOREST,FOREST_COAST,FOREST_SCALE,SITES,MOON_TREE,WIND_PERCH} from './forest-plan.js';

const {sin,cos,exp,abs,max,min,sqrt}=Math;
export function ramp(a,b,x){
  const u=max(0,min(1,(x-a)/(b-a)));
  return u*u*(3-2*u);
}
const mix=(a,b,t)=>a+(b-a)*t;
const terraces=Object.values(SITES);
export function coastDistance(x,z){
  let d=-Infinity;
  for(const c of FOREST_COAST){
    const r=c.diameter*.5;
    if(abs(x-c.x)>r-d||abs(z-c.z)>r-d)continue;
    d=max(d,r-sqrt((x-c.x)**2+(z-c.z)**2));
  }
  return d;
}

// Los cauces se describen por secciones transversales. La anchura está en
// metros y el perfil de caída se comparte con la espuma y el lecho.
export const rivers=[{east:false,from:-68,to:85},{east:true,from:-91,to:80}];
export function riverSection(river,v){
  const {east,from,to}=river;
  if(v<from||v>to)return null;
  const bell=(p,w)=>exp(-(((v-p)/w)**2));
  const u=east?68+10*ramp(-8,35,v)+4*sin(v*.092)+2*cos(v*.23):
    -57+12*ramp(-40,20,v)+4*sin((v-23)*.116)+2*sin((v-23)*.26);
  const width=east?4.5+1.4*cos(v*.34)+11*bell(-19,10)+6*bell(-37,5)+6*bell(44,7):
    4.1+1.1*sin(v*.21)+9*bell(-26,8)+7*bell(73,8);
  const y=east?30.8-5.5*ramp(-78,-49,v)-5*ramp(-48,-47.2,v)-2.1*ramp(-46,-27,v)
    -3.3*ramp(-10,17,v)-5.6*ramp(33,33.68,v)-3.8*ramp(36,78,v):
    18.6-4.9*ramp(-63,-45,v)-2.6*ramp(-21,-20.42,v)-2.3*ramp(-17,17,v)-5.1*ramp(30,77,v);
  const taper=ramp(0,6,min(v-from,to-v));
  return {u,y,width:width*taper,fall:east?max(bell(-47.6,1.55),bell(33.45,1.7)):bell(-20.7,1.3)};
}
export function riverBank(u,v){
  const section=riverSection(rivers[Number(u>0)],v);
  return section?abs(u-section.u)*FOREST_SCALE-section.width:Infinity;
}

function relief(x,z,inside=coastDistance(x,z)){
  if(inside<0)return max(-3,inside*.45);
  const u=(x-FOREST.x)/FOREST_SCALE,v=(z-FOREST.z)/FOREST_SCALE;
  const peak=(a,b,width)=>exp(-((u-a)**2+(v-b)**2)/(width*width));
  const fault=sin(.18*u+.43*sin(v*.14))*cos(.154*v-.04*u);
  const ridge=sin(.043*u+v*.063)+cos(.092*u-v*.055);
  let h=10.3+ridge*1.85+fault*1.63+sin(u*.51+v*.3)*cos(v*.43)*.47
    +25*peak(-36,-95,40)+27*peak(45,-85,45)+9*peak(57,-17,38)
    +6*peak(-88,-23,31)-7*peak(-107,67,40)-4*peak(-54,93,31)
    +5*peak(102,20,22)+8*peak(-10,-113,18)+15*peak(139,-75,11);
  const ring=sqrt(u*u+(v+14)**2);
  h+=9*exp(-(((ring-21-1.4*ridge)/4.9)**2))*ramp(5,14,abs(u)+max(0,-v-16));
  h+=.45*sin(h*1.4)*ramp(8,30,h);
  const hill=((x-MOON_TREE.x)**2+(z-MOON_TREE.z)**2)/529;
  if(hill<9)h+=4.3*exp(-hill);
  // Huella horizontal de cada explanada con una transición blanda al relieve.
  for(const [a,b,y,r] of terraces){
    if(abs(u-a)*FOREST_SCALE>r+19||abs(v-b)*FOREST_SCALE>r+19)continue;
    const d=sqrt((u-a)**2+(v-b)**2)*FOREST_SCALE;
    h=mix(y,h,ramp(r,r+19,d));
  }
  if(abs(u+45)<9&&abs(v-23)<6)h=mix(h,10.25,1-ramp(2.1,6,abs(v-23)));
  // Terraza norte de la caldera y eje de la escalinata ceremonial.
  const north=-(v+14)*FOREST_SCALE;
  if(north>28&&north<89&&abs(u)<11){
    const grade=max(0,min(1,(north-32)/14.5));
    const cut=(1-ramp(16,33,abs(u)*FOREST_SCALE))*(1-ramp(69,89,north));
    h=mix(h,12+grade*5.4,cut);
  }
  if(abs(u)>31){
    const stream=riverSection(rivers[Number(u>0)],v);
    if(stream){
      const gap=abs(u-stream.u)*FOREST_SCALE-stream.width;
      const bed=stream.y-.49+.6*ramp(-2,1.1,gap);
      h=mix(bed,h,ramp(0,12,gap));
    }
  }
  const beach=1-ramp(0,29,inside);
  return .18+max(.9,h-.18)*(1-beach)+.81*ramp(0,9,inside)*beach;
}
function shore(x,z){
  const inside=coastDistance(x,z),natural=relief(x,z,inside);
  // Una lengua de roca baja para mirar desde tierra, con caída suave hacia el mar.
  const shelf=(x-WIND_PERCH.x)**2+(z-WIND_PERCH.z)**2;
  if(shelf<22**2)return mix(natural,3.15,(1-ramp(13,22,sqrt(shelf)))*ramp(0,6,inside));
  return natural;
}

// Malla de 2 m. La misma diagonal que PlaneGeometry para el apoyo de pies,
// la inclinación de monstruos, el desembarco y el aterrizaje en vuelo.
export const HALF_X=480,HALF_Z=448,TILE=64;
const stride=HALF_X+1;
const heights=new Float32Array(stride*(HALF_Z+1)).fill(NaN);
export function terrainVertex(x,z){
  const i=((z-FOREST.z+HALF_Z)/2)*stride+(x-FOREST.x+HALF_X)/2;
  if(Number.isNaN(heights[i]))heights[i]=shore(x,z);
  return heights[i];
}
function sampleHeight(x,z,vertex){
  const dx=x-FOREST.x,dz=z-FOREST.z;
  if(abs(dx)>=HALF_X||abs(dz)>=HALF_Z||coastDistance(x,z)<0)return null;
  const a=FOREST.x+2*Math.floor(dx/2),b=FOREST.z+2*Math.floor(dz/2);
  const s=(x-a)/2,t=(z-b)/2,h1=vertex(a+2,b),h2=vertex(a,b+2);
  const h=s+t<=1?(1-s-t)*vertex(a,b)+s*h1+t*h2:
    (s+t-1)*vertex(a+2,b+2)+(1-t)*h1+(1-s)*h2;
  return max(.12,h);
}
export const forestHeight=(x,z)=>sampleHeight(x,z,terrainVertex);
// La distribución aleatoria de árboles usa el relieve anterior al recorte
// del mirador. Así una variación de pendiente aquí no mueve el resto del bosque.
const originalVertex=(x,z)=>Math.fround(relief(x,z));
export function groveHeight(x,z){
  return (x-WIND_PERCH.x)**2+(z-WIND_PERCH.z)**2<25**2?
    sampleHeight(x,z,originalVertex):forestHeight(x,z);
}
