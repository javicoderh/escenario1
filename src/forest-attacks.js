// Las ventanas se miden desde el primer fotograma del aviso. En los
// ataques de contacto el alcance se mide desde el borde del cuerpo.
const deg=Math.PI/180;
export const forestAttacks={
  topetazo:{name:'Topetazo',type:'physical',damage:[44],times:[.4],duration:1,angle:65*deg,reach:1.6,power:.95},
  mecha:{name:'Mecha encendida',type:'physical',damage:[74],times:[.9],duration:2.75,lock:.45,
    length:6,width:1.4,speed:8,cooldown:6,power:1.47},
  tijera:{name:'Tijera',type:'physical',damage:[32,37],times:[.36,.68],duration:1.16,angle:85*deg,reach:2.2,power:.81},
  tallo:{name:'Corte de tallo',type:'physical',damage:[91],times:[.85],duration:1.9,length:4,width:1.2,
    height:2.6,takeoff:.4,cooldown:7,power:1.35},
  escupitajo:{name:'Escupitajo',type:'magic',damage:[60],times:[.55],duration:1.25,length:13,
    speed:10,radius:.3,muzzle:'Boca',power:.69},
  desborde:{name:'Desborde',type:'physical',damage:[111],times:[1.15],duration:2.45,length:7,
    radius:3.2,takeoff:.55,cooldown:8,power:1.55},
  aguja:{name:'Aguja de luz',type:'magic',damage:[67],times:[.52],duration:1.1,length:15,
    speed:13,radius:.2,muzzle:'Emisor',power:.71},
  roseton:{name:'Rosetón',type:'magic',damage:[48,48],times:[1.1,1.75],duration:3.95,radius:6,
    angle:45*deg,cooldown:7,power:.85},
  vuelco:{name:'Vuelco',duration:2.6,times:[]},
  desgarro:{name:'Desgarro',type:'physical',damage:[78],times:[.38],duration:.88,angle:100*deg,reach:2.3,
    power:1.16,blade:['BaseD1','TobilloD1'],stride:1.1,height:.71},
  musgo:{name:'Salto de musgo',type:'physical',damage:[132],times:[.95],duration:2.1,length:9,radius:2,
    takeoff:.45,lock:.45,cooldown:8,power:1.56},
  testuz:{name:'Testuz',type:'physical',damage:[92],times:[.52],duration:1.17,angle:125*deg,reach:2.7,
    power:1.28,blade:['Cabeza','PuntaD','PuntaI'],stride:.8,height:1.16},
  cauce:{name:'Cauce doble',type:'magic',damage:[112],times:[1.05],duration:2.3,length:12,width:1.6,
    speed:9,cooldown:8,power:1.12,lanes:2},
  martillo:{name:'Martillo de esclusa',type:'physical',damage:[124],times:[.75],duration:1.7,box:true,
    length:3.6,width:2,power:1.65,tool:'Impacto'},
  rueda:{name:'Rueda libre',type:'physical',damage:[160],times:[1.3],duration:3.95,angle:270*deg,
    length:4.4,swing:.85,cooldown:10,power:1.85},
  palas:{name:'Pala gemela',type:'physical',damage:[55,62],times:[.4,.7],duration:1.24,box:true,
    length:2.4,width:1.3,power:.87,tool:'DienteD'},
  muda:{name:'Piel vacía',type:'magic',damage:[143],times:[1.4],duration:2.6,length:5,radius:3.6,cooldown:9,power:1.52},
  cornada:{name:'Cornada de arrastre',type:'physical',damage:[84],times:[.55],duration:1.37,angle:135*deg,reach:3.2,
    blade:['Cabeza','PuntaD','PuntaI'],stride:.66,height:1.11,power:1.43},
  dique:{name:'Abrir el dique',type:'physical',damage:[145],times:[1.35],duration:4.35,
    lock:.86,length:15,width:3.4,speed:10,cooldown:9,power:1.99},
  chorro:{name:'Chorro del cuerno',type:'magic',damage:[92],times:[.95],duration:2.05,
    length:22,radius:.7,speed:14,cooldown:6,muzzle:'PuntaD',power:1.16},
  choque:{name:'Yugo expuesto',times:[],duration:3},
  asta:{name:'Aguja de asta',type:'physical',damage:[102],times:[.5],duration:1.25,box:true,
    length:4.2,width:1.6,height:1.78,tool:'PuntaD',power:1.32},
  afluente:{name:'Salto del afluente',type:'physical',damage:[158],times:[1.15],duration:2.6,
    takeoff:.4,length:11,radius:3.4,cooldown:8,power:1.83},
  brazos:{name:'Seis brazos de agua',type:'magic',damage:[126],times:[1.4],duration:3,
    length:16,width:1.8,speed:11,lanes:6,cooldown:10,power:1.33},
  gota:{name:'Gota al cielo',type:'magic',damage:[99],times:[.9],duration:1.7,
    length:26,speed:15,radius:.45,muzzle:'Semilla',cooldown:6,power:1.18},
};
export const repertoire={
  M1:['topetazo','mecha'],M2:['tijera','tallo'],M3:['escupitajo','desborde'],M4:['aguja','roseton'],
  M5:['desgarro','musgo'],M6:['testuz','cauce'],
  M7:['martillo','rueda'],M8:['palas','muda'],
  J1:['cornada','dique','chorro'],
  J2:['asta','afluente','brazos','gota'],
};
export const mud={radius:1.8,duration:3,multiplier:.8};
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const yaw=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
export const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));

// Entrada de una esfera que se desplaza contra la altura real del receptor.
// Devolver la fracción permite ordenar un cuerpo y un obstáculo en un paso.
export function firstContact(a,b,r,p,pet){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,x=a.x-p.x,z=a.z-p.z;
  const span=dx*dx+dz*dz,along=x*dx+z*dz,c=x*x+z*z-(r+(p===pet?.58:.38))**2;
  let lo=0,hi=1;
  if(span<1e-9){
    if(c>0)return Infinity;
  }else{
    const det=along*along-span*c;
    if(det<0)return Infinity;
    const root=Math.sqrt(det);
    lo=Math.max(lo,(-along-root)/span);
    hi=Math.min(hi,(-along+root)/span);
  }
  const bottom=p.y-r,top=p.y+(p===pet?1.32:1.92)+r;
  if(Math.abs(dy)<1e-8){
    if(a.y<bottom||a.y>top)return Infinity;
  }else{
    const u=(bottom-a.y)/dy,v=(top-a.y)/dy;
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  }
  return lo<=hi?lo:Infinity;
}
