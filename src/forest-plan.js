// El plano de autoría conserva sus coordenadas. Escalar la unión de los 19
// discos por √10 multiplica por diez su área, incluidas las intersecciones.
export const FOREST_SCALE=Math.sqrt(10);
export const FOREST={id:'zone-1-island-bosque',x:690,z:-1710,name:'Bosque de los dioses olvidados'};
export const forestPoint=(u,v)=>({x:FOREST.x+u*FOREST_SCALE,z:FOREST.z+v*FOREST_SCALE});
export const THUMB_DOCK={id:'zone-1-dock-pulgar',...forestPoint(-124,76),name:'Embarcadero del Pulgar'};
export const THUMB_MOORING={x:THUMB_DOCK.x,y:0,z:THUMB_DOCK.z+15};
export const NEEDLE=forestPoint(139,-75);
export const SHOAL_START=forestPoint(125,-53);
function sandbar(name,start,end){
  const dx=end.x-start.x,dz=end.z-start.z,length=Math.hypot(dx,dz),width=5.6;
  return {name,length,width,angle:Math.atan2(dx,dz),
    point:t=>({x:start.x+dx*t,z:start.z+dz*t}),
    covers(x,z){
      const a=x-start.x,b=z-start.z,d=a*dx+b*dz;
      return d>=0&&d<=length*length&&Math.abs(a*dz-b*dx)<width*.5*length;
    },
  };
}
export const NEEDLE_PASS=sandbar('Bajío de la Aguja',SHOAL_START,NEEDLE);
const southPass=sandbar('Paso del Bajío',forestPoint(-48,110),forestPoint(-24.65,117));
export const LOW_PASSES=[NEEDLE_PASS,southPass];
// Ocho reflejos. La última losa queda sobre arena plana, justo al llegar al islote.
export const SIRA_STONES=[forestPoint(-80,104),forestPoint(-72,106),forestPoint(-64,108),
  forestPoint(-56,109),...[0,.24,.48,.72,.96].map(southPass.point)];
export const FOREST_CONTENT=[FOREST,THUMB_DOCK].map((place,i)=>({
  ...place,zoneId:1,type:i?'dock':'island',reveal:'zone',available:true,y:0,
  discoveryRadius:i?36:154,visitRadius:i?19:85,
}));

// Coordenadas locales. Los tres últimos volúmenes son Viento, Aguja y Bajío.
export const FOREST_COAST=[
  [-103,50,34],[-76,77,45],[-42,61,41],[-72,27,39],
  [-90,-30,41],[-51,-49,55],[-35,-91,33],[-8,-115,23],
  [0,-18,67],[39,-70,49],[71,-38,51],[91,24,49],
  [112,-42,24],[124,15,22],[83,64,33],[57,21,37],
  [-100,-109,10],[139,-75,9],[-18,119,8],
].map(([x,z,r])=>({...forestPoint(x,z),y:0,diameter:2*r*FOREST_SCALE}));
export const FOREST_OBSTACLES=[...FOREST_COAST,...Array.from({length:6},(_,i)=>({
  x:THUMB_DOCK.x,z:THUMB_DOCK.z-6+i*2.4,y:0,diameter:5,
}))].map((p,i)=>({...p,id:'forest-shore-'+i,visible:true}));

// Las distancias de los patios, edificios y plantas siempre se expresan en metros.
export const CALDERA=forestPoint(0,-14);
export const MOON_TREE=forestPoint(-95,100);
export const BRIDGE=forestPoint(-45,23);
export const SHRINES=[
  ['Lluvia Guardada',16,11,2,'#277469'],['Cristal Llovido',13,16,2,'#405684'],
  ['Astas Huecas',22,14,2,'#397061'],['Última Barca',18,18,3,'#343043'],
];
export const SITES={
  T1:[-77,-41,14,15],T2:[55,-25,18.8,15],T3:[27,-83,31,18],T4:[-36,-95,33,18],
  E2:[-101,63,4.1,12],E4:[92,51,9.9,10],
  A1:[-77,98,5.3,26],A2:[-92,-36,14,8],A3:[86,49,10,7],A4:[50,-94,36,13],
  J1:[-77,-34,14,18],J2:[27,-75,31,20],J3:[0,-14,12,32],
};
export const sites=Object.fromEntries(Object.entries(SITES).map(([name,[u,v,y,r]])=>[name,{...forestPoint(u,v),y,r}]));
export const WIND_ISLET=FOREST_COAST[16];
export const WIND_YAW=Math.atan2(WIND_ISLET.x-sites.A3.x,WIND_ISLET.z-sites.A3.z);
// Eje local de la ensenada. La garza queda al frente, en dirección -Z.
export function windPoint(side,forward){
  const c=Math.cos(WIND_YAW),s=Math.sin(WIND_YAW);
  return {x:WIND_ISLET.x+c*side-s*forward,z:WIND_ISLET.z-s*side-c*forward};
}
export const WIND_PERCH=windPoint(0,20);
export const PALM={x:sites.A1.x-16.4,y:sites.A1.y+3.06,z:sites.A1.z+9,w:3.4,d:2.8};
export const floors=SHRINES.map(([,w,d],i)=>({...sites['T'+(i+1)],w,d,h:.36}));
floors.push({...sites.E2,w:13,d:9,h:.58},{...sites.E4,w:9,d:6,h:.33});
FOREST_CONTENT.push(...SHRINES.map(([name],i)=>({
  ...sites['T'+(i+1)],y:0,id:'zone-1-temple-'+(i+1),type:'temple',name,
  zoneId:1,reveal:'zone',available:true,visitRadius:13,
})),{...CALDERA,y:0,id:'zone-1-temple-caldera',name:'Patio de la Caldera',
  type:'temple',zoneId:1,reveal:'zone',available:true,visitRadius:29});
export const paths=[
  [[-124,76],[-119,70],[-105,67],[-93,60],[-80,52],[-87,39],[-82,31],[-96,9],[-91,-13],[-97,-24],[-77,-34],[-77,-41]],
  [[-101,64],[-87,82],[-77,96],[-61,82],[-68,62],[-52,43],[-55,23],[-35,23],[-11,18],[0,1],[0,-14]],
  [[-82,31],[-68,19],[-55,23]],
  [[-77,-41],[-69,-60],[-53,-74],[-36,-85],[-36,-95]],
  [[-36,-95],[-22,-83],[-29,-61],[-22,-38],[-20,-16],[-12,-5],[0,-5]],
  [[0,-14],[18,-8],[32,-18],[46,-10],[57,-17],[55,-25],[38,-42],[46,-58],[27,-75],[27,-83]],
  [[27,-75],[47,-80],[50,-94]],
  [[57,-17],[65,4],[69,24],[88,35],[92,51],[81,61],[54,48],[38,25],[9,8],[0,1]],
];
const lines=paths.flatMap(route=>route.slice(1).map(([a,b],i)=>{
  const [x,z]=route[i],dx=a-x,dz=b-z;
  return {x,z,dx,dz,minX:Math.min(x,a)-3,maxX:Math.max(x,a)+3,minZ:Math.min(z,b)-3,maxZ:Math.max(z,b)+3};
}));
export function pathDistance(u,v){
  let gap=9;
  for(const l of lines){
    if(u<l.minX||u>l.maxX||v<l.minZ||v>l.maxZ)continue;
    const a=u-l.x,b=v-l.z;
    const t=Math.max(0,Math.min(1,(a*l.dx+b*l.dz)/(l.dx*l.dx+l.dz*l.dz)));
    gap=Math.min(gap,(a-t*l.dx)**2+(b-t*l.dz)**2);
  }
  return Math.sqrt(gap)*FOREST_SCALE;
}
