import * as T from 'three';
import {craft,seeded} from './forest-craft.js';
import {NEEDLE,NEEDLE_PASS,LOW_PASSES,sites} from './forest-plan.js';
import {forestHeight} from './forest.js';
import {finished,stations,defeatedBoss} from './forest-quests.js';
import {buoy} from './forest-stories.js';

const gold='#f8bc55',lacquer='#913433',sea='#52ddd1',wood='#5d3540',sand='#f0c580';
const seatX=i=>(i-3.5)*.74;
function kit(root,label,p,h){
  const k=craft(root,label);
  k.group.position.set(p.x,h??p.y,p.z);
  return k;
}
function passage(root,pass){
  const k=craft(root,pass.name),r=seeded(352);
  const a=pass.angle,p=pass.point(.5);
  k.box(sand,p.x,.24,p.z,pass.width,1.6,pass.length,[0,a,0]);
  for(let i=0;i<62;i++){
    const q=pass.point((i+.5)/62);
    for(const sign of [-1,1]){
      const d=sign*(2.54+r()*.41);
      k.rock(i%3?sand:'#ca9568',q.x+Math.cos(a)*d,.46,q.z-Math.sin(a)*d,1.3+r(),1.27,2.46,[0,a,0]);
    }
    if(pass===NEEDLE_PASS&&i%3===0)k.oval('#fff2b9',q.x,1.055,q.z,.62,.04,1.2,[0,a,0]);
  }
  return k.finish();
}
function post(root){
  const k=kit(root,'Buzón de la Aguja',NEEDLE,forestHeight(NEEDLE.x,NEEDLE.z));
  k.rock('#645577',0,.66,0,1.32,1.81,1.19);
  k.box(lacquer,0,1.48,0,1.02,.7,.78);
  k.box(wood,0,1.49,.399,.71,.115,.044);
  k.box(gold,0,1.88,0,1.28,.13,.99);
  for(let i=0;i<3;i++)k.oval('#fff5d6',.12*i,2.17+.14*i,0,.67,.13,.24,[0,0,i*.42]);
  k.finish();
  const b=kit(root,'Boya de entrega',buoy,0);
  b.oval(lacquer,0,.08,0,1.95,1.42,1.95);
  b.limb(wood,[0,0,0],[0,2.6,0],.064);
  b.oval(gold,0,2.46,0,.62,.67,.62,null,'LIGHT');
  return b.finish();
}
function fig(root){
  const k=kit(root,'Higuera de Iria',sites.A1),r=seeded(47);
  k.limb(wood,[15,-.62,9],[14,3.4,9],.52);
  for(let i=0;i<8;i++){
    const a=i*2.4,x=14+Math.cos(a)*(2.6-i*.14),y=4+i*.44,z=9+Math.sin(a)*2;
    k.limb(wood,[14,2.61+i*.12,9],[x,y,z],.185);
    for(let n=0;n<24;n++){
      const b=6.28*r(),d=1.8*r();
      k.oval(n%3?'#ffeede':'#c4deef',x+d*Math.cos(b),y+1.2*r(),z+d*Math.sin(b),
        .88,.29,.64,[r(),b,.22-r()*.63]);
    }
  }
  return k.finish();
}
function table(root){
  const base=sites.E2,build=label=>kit(root,label,base,base.y+.58);
  const wedges=Array.from({length:4},(_,i)=>{
    const k=build('Cuña '+(i+1)),x=(i%2?1:-1)*2.75,z=(i<2?-1:1)*.44;
    k.box(gold,x,.08,z,.51,.13,.35,[0,0,.085]);
    k.box(gold,x,.465,z,.33,.09,.32);
    return k.finish();
  });
  const mark=build('La barca de Iria');
  for(const s of [-1,1])mark.limb(gold,[0,.583,.48],[s*.63,.584,.26],.019);
  mark.limb(wood,[-.27,.585,.43],[.24,.585,.11],.025);
  const engraving=mark.finish();
  const dish=build('Noveno plato');
  dish.oval('#153256',0,.56,.79,1.08,.09,.89);
  dish.oval(gold,0,.627,.79,.74,.11,.73);
  dish.oval('#faf3cf',0,.672,.79,.67,.09,.66);
  dish.oval('#efa541',0,.718,.79,.52,.035,.5);
  dish.box(wood,0,.505,.76,1.24,.11,.96);
  const ninth=dish.finish();
  const threads=Array.from({length:8},(_,i)=>{
    const k=build('Hilo del cuenco '+(i+1)),x=seatX(i);
    const tint=['#abadff','#9ee657','#ed8dcd',gold,sea,'#eadcc5','#fc636d','#a5d6ff'][i];
    k.limb(tint,[x,.687,-.19],[x,1.58,-.7],.021,false,'LIGHT');
    k.oval(tint,x,1.69,-.7,.23,.31,.23,null,'LIGHT');
    return k.finish();
  });
  return (s,timeSinceSalute)=>{
    const legs=s.jobs.S1,lamps=s.jobs.S4;
    wedges.forEach((o,i)=>{o.visible=legs.step>=2||legs.parts.includes(i);});
    engraving.visible=legs.step>=2;
    ninth.visible=defeatedBoss(s);
    threads.forEach((o,i)=>{
      o.visible=(lamps.step>=2||lamps.parts.includes(i)||finished(s,8)&&s.tracked!=='S4')&&
        (timeSinceSalute>4||timeSinceSalute*2<i+1);
    });
  };
}
function eye(root){
  const a=sites.A2,k=kit(root,'El ojo lleno',a);
  k.oval(sea,.86,2.77,3.08,.32,.22,.18,null,'LIGHT');
  k.limb(sea,[.32,3.22,3.25],[.86,2.77,3.08],.06,false,'LIGHT');
  const wet=k.finish();
  const gutters=Array.from({length:3},(_,i)=>{
    const path=kit(root,'Surco '+(i+1),a),x=(i-1)*.31;
    path.limb(sea,[x,4.17,2.06],[x,3.18,3.26],.064,false,'LIGHT');
    return path.finish();
  });
  const drops=new T.InstancedMesh(new T.BoxGeometry(.019,.26,.019),
    new T.MeshBasicMaterial({color:'#a6f8ff'}),96);
  drops.position.set(a.x,a.y,a.z+4);
  drops.frustumCulled=false;root.add(drops);
  const matrix=new T.Matrix4();
  return (job,time,p)=>{
    gutters.forEach((g,i)=>{g.visible=job.step>=2||job.parts.includes(i);});
    wet.visible=job.step>=3;
    drops.visible=wet.visible&&Math.hypot(p.x-a.x,p.z-a.z)<38;
    if(!drops.visible)return;
    for(let i=0;i<drops.count;i++){
      const v=(i*.618+time*.86)%1;
      drops.setMatrixAt(i,matrix.makeTranslation(4.2*Math.cos(i*7.11)+v*.22,6*(1-v),3*Math.sin(i*5.37)));
    }
    drops.instanceMatrix.needsUpdate=true;
  };
}

// Los cambios de la isla persisten aunque se siga un encargo diferente.
export function createTaleScenery(root){
  const updateTable=table(root),updateEye=eye(root),boatPost=post(root);
  const eyes=kit(root,'La Barquera despierta',sites.A1);
  for(const s of [-1,1]){
    const x=20.61+s*1.23,y=7.82-s*.56;
    eyes.oval('#fff0b3',x,y,5.76,1.53,.57,.49,[0,0,-.33],'LIGHT');
    eyes.oval('#256863',x,y,5.99,.31,.46,.19,[0,0,-.33]);
  }
  const awake=eyes.finish();
  let road,tree;
  return (s,time,p,night,salute)=>{
    if(s.lowTide&&!road){
      road=new T.Group();root.add(road);
      for(const pass of LOW_PASSES)passage(road,pass);
    }
    if(road)road.visible=s.lowTide;
    if(s.ending==='share'&&!tree)tree=fig(root);
    awake.visible=s.ending==='stay'&&night>.47;
    boatPost.position.y=.23*Math.sin(time*2.4);
    updateEye(s.jobs.S3,time,p);
    updateTable(s,salute);
  };
}
