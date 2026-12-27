// El plano de autoría conserva sus coordenadas. Escalar la unión de los 19
// discos por √10 multiplica por diez su área, incluidas las intersecciones.
export const FOREST_SCALE=Math.sqrt(10);
export const FOREST={id:'zone-1-island-bosque',x:690,z:-1710,name:'Bosque de los dioses olvidados'};
export const forestPoint=(u,v)=>({x:FOREST.x+u*FOREST_SCALE,z:FOREST.z+v*FOREST_SCALE});
export const THUMB_DOCK={id:'zone-1-dock-pulgar',...forestPoint(-124,76),name:'Embarcadero del Pulgar'};
export const THUMB_MOORING={x:THUMB_DOCK.x,y:0,z:THUMB_DOCK.z+15};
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

export function forestHeight(x,z){
  const u=(x-FOREST.x)/FOREST_SCALE,v=(z-FOREST.z)/FOREST_SCALE;
  if(Math.abs(u)>150||Math.abs(v)>140)return null;
  let inland=-Infinity;
  for(const p of FOREST_COAST)inland=Math.max(inland,p.diameter*.5-Math.hypot(x-p.x,z-p.z));
  if(inland<0)return null;
  const peak=(a,b,width)=>Math.exp(-((u-a)**2+(v-b)**2)/(width*width));
  const rim=Math.min(1,Math.max(0,(Math.hypot(u,v+14)-29)/14));
  const height=11.85+rim*(Math.sin(.12*u)*Math.cos(.09*v)*1.5+
    26*peak(-36,-95,34)+27*peak(50,-84,32)+9*peak(57,-17,28)+
    4*peak(-86,-29,31)-9.5*peak(-105,65,39)-7*peak(-72,92,24));
  const t=Math.min(1,inland/24);
  return .15+height*t*t*(3-2*t);
}

export function forestGround(x,z){
  const land=forestHeight(x,z);
  if(Math.abs(x-THUMB_DOCK.x)<=2.5 && Math.abs(z-THUMB_DOCK.z)<=7.5)
    return Math.max(1.25,land??0);
  return land;
}

export function atForestMooring(position){
  return position.y===0 && Math.hypot(position.x-THUMB_DOCK.x,position.z-THUMB_DOCK.z)<=19;
}

// Una partida antigua puede haberse cerrado en la isla o en su amarre.
// Evitar mover a quien simplemente navegaba por la zona de la antigua costa.
export function restoreForestLocation(saved,arrived){
  const loc=saved.location;
  if(saved.forestVersion===2||!loc?.player?.position)return loc;
  const [x,,z]=loc.player.position;
  const boat=loc.vessel??loc.player;
  const [bx,by,bz]=boat.position??[];
  const docked=by===0&&Math.hypot(bx-176,bz+644)<20;
  const next=forestPoint(x-300,z+720);
  const onLand=loc.vessel&&loc.grounded&&forestHeight(next.x,next.z)!==null;
  if(!onLand&&!(arrived&&docked))return loc;
  const anchored={...boat,position:[THUMB_MOORING.x,0,THUMB_MOORING.z]};
  if(!loc.vessel)return {...loc,player:anchored};
  const player=onLand||Math.hypot(x-176,z+644)<30?
    {...loc.player,position:[THUMB_DOCK.x,1.25,THUMB_DOCK.z]}:loc.player;
  return {...loc,player,vessel:anchored};
}
