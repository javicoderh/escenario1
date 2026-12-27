import {bellFrameBlocks} from './bell-frame.js';
import {sakuraBlocks} from './sakura-lobo.js';
import {groundHeight} from './island.js';
import {forestBarriers} from './forest-solids.js';

// Solo cuentan los actores vivos. El botín en el suelo no ocupa un punto de apoyo.
export function revive(enemy,home,occupants,maxRadius=Infinity){
  const radius=enemy.radius??.6;
  const actors=[...occupants].filter(other=>other&&other!==enemy&&!(other.hp<=0));
  function place(x,z){
    if(Math.hypot(x-home.x,z-home.z)>maxRadius)return false;
    const y=groundHeight(x,z);
    if(y===null||sakuraBlocks(x,y,z,radius)||bellFrameBlocks({x,y,z},radius,2*radius)||actors.some(other=>Math.abs((other.y??y)-y)<3&&
      Math.hypot(other.x-x,other.z-z)<radius+(other.radius??.55)))return false;
    const p={x,y:y+.75,z};
    if(z<-1230&&forestBarriers(p,p,radius).some(({box})=>box.distanceToPoint(p)<radius))return false;
    Object.assign(enemy,{x,y,z,hp:enemy.maxHp,motion:null});
    for(const key of ['death','graveCurse','spectralMark','dragonStun','dragonSlow','dragonSlows','stunLock','exposed'])delete enemy[key];
    return true;
  }
  if(place(home.x,home.z))return true;
  for(let ring=1;ring<=4;ring++){
    const distance=ring*(radius+.65);
    for(let i=0;i<12*ring;i++){
      const a=i*Math.PI/(6*ring);
      if(place(home.x+distance*Math.cos(a),home.z+distance*Math.sin(a)))return true;
    }
  }
  return false;
}
