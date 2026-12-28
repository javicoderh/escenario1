import * as T from 'three';
import {crearModelo as iria} from '../Fabrica de modelos/modelos/iria/modelo.mjs';
import {crearModelo as cala} from '../Fabrica de modelos/modelos/cala/modelo.mjs';
import {crearModelo as nilo} from '../Fabrica de modelos/modelos/nilo/modelo.mjs';
import {crearModelo as sarak} from '../Fabrica de modelos/modelos/sarak/modelo.mjs';
import {BRIDGE,CALDERA,forestPoint,PALM,sites} from './forest-plan.js';
import {forestGround} from './forest.js';
import {stations,doorSite,finished,needed,pedalPosition,releasedSarak,threadOrder} from './forest-quests.js';
import {craft} from './forest-craft.js';
import {disposeMeshes} from './world-guides.js';
import {createTaleScenery} from './forest-tale-visual.js';
import {createFootprintTrail} from './forest-footprints-visual.js';

const gold='#ffc66a',jade='#51ffe0',ink='#30213b',silk='#db3e4d',wood='#965137';
const floor=p=>forestGround(p.x,p.z)??0;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const shift=(p,x,z)=>({x:p.x+x,z:p.z+z});

function altar(root,name,p){
  const k=craft(root,name);
  k.group.position.set(p.x,floor(p),p.z);
  return k;
}

// Solo se reconstruyen los utensilios al avanzar una interacción.
function props(group,view,book){
  const {stage,job,id}=view,done=job.parts;
  const place=stage.place??[null,'pier','table','dam','pool','shop','doors','mosaic','loom','oar'][id];
  const k=altar(group,place,stage.kind==='doors'?view.point:stations[place]);
  if(place==='pier'){
    for(let i=0;i<4;i++){
      const s=i%2?-1:1,z=-3+6*Math.floor(i/2);
      const loose=job.step>0||done.includes(i);
      k.limb(loose?wood:gold,[s*2.39,.83,z],[s*.66,loose?.04:.51,-1],.041);
      k.oval(loose?jade:gold,s*2.21,.92,z,.32,.32,.32,null,'LIGHT');
    }
    if(job.step>=2){
      k.rock('#d8c8a8',0,.32,-1,1.52,.88,1.1);
      k.box(ink,.07,.69,-.86,.11,.18,.63,[0,.3,0]);
    }
  }
  if(place==='table'&&id===2){
    if(job.step===2){
      for(const s of [-1,1])k.limb(wood,[s*.54,.56,-2.16],[s*.54,1.45,-2.16],.043);
      k.limb(gold,[-.54,1.45,-2.16],[.54,1.45,-2.16],.043);
      k.oval(ink,0,.59,-1.45,.55,.032,.37);
    }
    if(job.step===1){
      const drops=craft(group,'Gotas de sopa');
      const path=[shift(stations.table,0,4),forestPoint(-93,60),forestPoint(-80,52),forestPoint(-87,39),forestPoint(-82,31)];
      for(let n=1;n<path.length;n++){
        const a=path[n-1],b=path[n],steps=Math.ceil(distance(a,b)/3);
        for(let i=0;i<steps;i++){
          const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps;
          drops.oval(gold,x,(forestGround(x,z)??0)+.09,z,.22,.13,.31,null,'LIGHT');
        }
      }
      drops.finish();
    }
  }
  if(stage.kind==='doors'){
    for(let i=0;i<3;i++){
      const door=altar(group,'Sello de la puerta '+(i+1),doorSite(i));
      const open=i<job.door;
      for(const s of [-1,1]){
        door.box(wood,s*2.57,2.14,0,.59,4.26,.14);
        door.box(open?jade:gold,s*2.25,2.14,.09,.09,4.14,.12,null,'LIGHT');
        if(!open)door.limb(gold,[s*2.25,.15,0],[-s*2.25,4.14,0],.033,false,'LIGHT');
      }
      door.finish();
    }
  }
  if(place==='dam'||stage.kind==='doors'){
    for(let i=0;i<3;i++){
      const armed=place==='doors'?stage.kind==='doors'&&done.includes(i):stage.kind==='sequence'&&done.includes(i);
      k.box(armed?jade:gold,(i-1)*1.4,.049,-1.5,1.1,.086,.73,null,armed?'LIGHT':'STONE');
      if(i===1)k.box(ink,0,.1,-1.5,.091,.032,.77);
    }
  }
  if(place==='pool'){
    // Las pistas quedan encima de la lámina reflectante del estanque.
    k.group.position.y=Math.max(k.group.position.y,sites.T2.y+.14);
    for(const s of [-1,1]){
      const a=stage.kind==='mirrors'?(done[s<0?0:1]??0)*Math.PI/2:s<0?Math.PI/2:-Math.PI/2;
      k.limb(gold,[s*2.9,0,-1],[s*2.9,1.18,-1],.07);
      k.oval(gold,s*2.9,1.36,-1,1.31,2.18,.16,[0,a,0]);
      k.oval(jade,s*2.9,1.36,-1,1.19,2,.18,[0,a,0],'LIGHT');
      k.box(ink,s*1.9,.072,-1,1.78,.033,.098);
      k.limb(jade,[s*2.9,.113,-1],[s*2.9+2.9*Math.sin(a),.113,-1+2.9*Math.cos(a)],.034,false,'LIGHT');
    }
    if(stage.kind==='talk'){
      k.oval(ink,0,.085,-1,.55,.047,.61);
      for(let i=-2;i<=2;i++)k.oval(ink,i*.109,.082,-1.34,.074,.037,.59-.056*Math.abs(i));
    }
  }
  if(place==='wing'||place==='shop'){
    for(let i=0;i<3;i++){
      k.oval(gold,0,.49+i*.61,-1,1.5,.22,.16,[0,0,.18]);
      if(i<done.length||place==='shop'&&job.step===3)k.limb(silk,[0,.19+i*.61,-.89],[0,.79+i*.61,-.89],.045);
    }
  }
  if(place==='mosaic'){
    for(let i=0;i<9;i++){
      const p=pedalPosition(i),x=p.x-stations.mosaic.x,z=p.z-stations.mosaic.z;
      const color=stage.kind==='pedals'&&done.includes(i)?jade:gold;
      k.box(ink,x,.035,z,1.33,.071,1.33);
      if(i===4){
        k.box(silk,x,.087,z,.106,.044,1.1);
        k.oval(silk,x,.086,z-.33,.36,.052,.5);
      }else{
        k.oval(color,x,.087,z,.91,.051,.85,null,'LIGHT');
        k.oval(ink,x,.115,z,.75,.022,.69);
      }
    }
  }
  if(place==='loom'||place==='palm'){
    for(const x of [-2,2])k.box(wood,x,1.61,-1.6,.18,3.45,.18);
    for(const h of [.47,3.1])k.box(gold,0,h,-1.6,4.4,.18,.18);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.444,tied=stage.kind==='loom'&&done.includes(i);
      const color=tied?jade:job.thread&&threadOrder[done.length]===i?gold:silk;
      k.limb(color,[x,3.09,-1.6],[x,.49,-1.6],.032,false,'LIGHT');
      k.oval(color,x,.39,-1.55,.318,.31,.22);
    }
  }
  if(finished(book,7)&&id===8){
    const root=altar(group,'Boca de la raíz',stations.mosaic);
    for(const s of [-1,1])root.limb(jade,[1.54*s,0,-2],[s,2.11,-2],.13,false,'LIGHT');
    root.finish();
  }
  k.finish();
}

export function createForestStory(scene,gate){
  const root=new T.Group(),details=new T.Group();
  root.name='El noveno remo';root.add(details);scene.add(root);
  const models=new Map();
  const build={iria,cala,nilo,sarak};
  const updateTales=createTaleScenery(root);
  const footprints=createFootprintTrail(root);
  let key='',wasBound=false,lifted=null;
  function figure(name,p,hero,time,pause=false){
    if(distance(hero,p)>72)return;
    if(!models.has(name)){
      const model=build[name]();
      models.set(name,model);
      model.listo.catch(error=>console.error('Modelo de '+name,error));
      root.add(model.grupo);
    }
    const m=models.get(name),o=m.grupo;
    o.visible=true;
    o.position.set(p.x,floor(p),p.z);
    o.rotation.y=Math.atan2(p.x-hero.x,p.z-hero.z);
    if(name!=='sarak')m.posar(pause?'escucha':'reposo',time%4/4,{delta:0,tiempo:time,estado:{pausa:pause?1:0}});
    return m;
  }
  const gateKit=altar(root,'Cierre de la Costura',BRIDGE);
  for(const h of [.57,1.18])gateKit.box(wood,0,h,0,.19,.24,4.6);
  for(const z of [-1.84,0,1.84])gateKit.box(gold,0,.815,z,.26,1.53,.18);
  const bridge=gateKit.finish();
  const ropeKit=altar(root,'Cabo azafrán',PALM);
  const end=floor(stations.palm)-PALM.y+.15;
  ropeKit.limb(gold,[0,.08,.24],[0,.08,1.5],.063);
  ropeKit.limb(gold,[0,.08,1.5],[0,end,3.66],.063);
  for(let i=1;i<=6;i++)ropeKit.oval(gold,0,.08+(end-.08)*i/7,1.5+2.16*i/7,.24,.22,.22);
  const rope=ropeKit.finish();
  const marks=Array.from({length:10},()=>{
    const group=new T.Group();
    const mat=new T.MeshBasicMaterial({color:gold,side:T.DoubleSide,transparent:true,opacity:.88,depthWrite:false});
    const halo=new T.Mesh(new T.RingGeometry(.88,1,44),mat);
    halo.rotation.x=-Math.PI/2;
    const arrow=new T.Mesh(new T.OctahedronGeometry(.185),mat);
    group.add(halo,arrow);root.add(group);
    return {group,arrow,halo};
  });
  const ritual=altar(root,'Las ocho voces',stations.oar);
  ritual.oval('#268b9c',0,.031,0,5.19,.136,5.19);
  ritual.limb('#e98954',[0,.1,-1.44],[0,1.84,-9.15],.042,false,'LIGHT');
  const basin=ritual.finish();
  const lights=Array.from({length:8},(_,i)=>{
    const a=(i+.5)*Math.PI/4;
    const flame=new T.Mesh(new T.OctahedronGeometry(.161),new T.MeshBasicMaterial({color:0xffb141}));
    flame.position.set(2.34*Math.sin(a),.42,2.34*Math.cos(a));
    basin.add(flame);return flame;
  });
  const wave=new T.Mesh(new T.RingGeometry(.946,1,60),new T.MeshBasicMaterial({color:0x92fff4,side:T.DoubleSide}));
  wave.rotation.x=-Math.PI/2;wave.position.y=.113;basin.add(wave);
  function update(hero,book,v,targets,time,beat,elapsed,viewer,night,salute){
    gate.disabled=finished(book,3);
    bridge.visible=!gate.disabled;
    rope.visible=finished(book,1);
    root.visible=!!viewer&&viewer.z<-1230;
    if(!root.visible)return;
    if(finished(book,'S1')&&!rope.userData.dyed){
      rope.userData.dyed=true;
      for(const mesh of rope.children){
        for(let i=0;i<mesh.count;i++)mesh.setColorAt(i,new T.Color('#ff8b21'));
        mesh.instanceColor.needsUpdate=true;
      }
    }
    updateTales(book,time,viewer,night,salute);
    footprints.update(book,time,viewer);
    hero??=viewer;
    const {id,stage,job,point}=v;
    const next=[v.key,job.parts.join(','),job.door,job.thread].join('/');
    if(key!==next){
      key=next;disposeMeshes(details);details.clear();
      props(details,v,book);
    }
    for(const m of models.values())m.grupo.visible=false;
    let index=0;
    function mark(p,h,r){
      if(index>=marks.length||distance(p,hero)>84)return;
      const {group,arrow,halo}=marks[index++];
      group.visible=true;group.position.set(p.x,floor(p)+.14,p.z);
      halo.scale.setScalar(r+.052*Math.sin(4*time));
      arrow.position.y=h+.11*Math.sin(3*time);
      arrow.rotation.y=time*1.7;arrow.scale.y=1.74;
    }
    if(stage.kind==='hunt'){
      for(const e of targets.values())if(e.hp>0&&needed(stage,job,e))
        mark(e,e.y-floor(e)+e.centerY*1.8+1.08,e.radius+.43);
    }else if(stage.kind!=='won')mark(point,stage.kind==='guardian'?id===9?10:5:2.3,stage.kind==='guardian'?2.24:1.24);
    for(;index<marks.length;index++)marks[index].group.visible=false;

    const npc=(name,p,side=1)=>figure(name,shift(p,1.39*side,-.46),hero,time,
      id===9?beat===8:v.near&&distance(p,point)<4);
    if(id===1)npc('iria',stations.pier);
    if(id===2||id>3&&id<8)npc('cala',stations.table);
    if(id===3)npc('cala',stations.dam);
    if(id===4||v.other===4)npc('iria',stations.bridge);
    if(id===5||v.other===5)npc('nilo',stations.shop);
    if(id===6)npc('iria',stage.kind==='focus'?shift(stations.rest,-.39,0):stage.kind==='doors'?point:stations.doors);
    if(id===7){npc('nilo',stations.mosaic);npc('iria',stations.mosaic,-1);}
    if(id===8){
      npc('iria',stage.place==='south'?stations.south:stations.palm,-1);
      npc('cala',stations.south);
    }
    if(id===9&&job.step<2)npc('iria',stations.oar);
    if(id==='S2')npc('nilo',stations.shop);
    if(id==='S3')npc('iria',stations.tusk,-1);
    if(id==='S1'||id==='S4'||id===9&&job.step>=2)npc('cala',stations.table);
    if(id==='S4'||id===9&&job.step>=2||finished(book,'S4')&&distance(hero,stations.table)<48){
      const m=npc('iria',stations.table,-1);
      if(m&&salute<3)m.posar('saludo',salute/3,{delta:0,tiempo:time});
    }
    const bound=finished(book,8)&&!releasedSarak(book);
    if(wasBound&&!bound)lifted=time;
    wasBound=bound;
    basin.visible=bound;
    if(bound){
      wave.visible=beat!==null&&beat<8;
      wave.scale.setScalar(.22+2.28*(elapsed%1));
      lights.forEach((lamp,i)=>{lamp.visible=beat===null||i>=beat;lamp.scale.y=1.6+.34*Math.sin(5*time+i);});
    }
    if(bound||lifted!==null&&time-lifted<3){
      const m=figure('sarak',shift(CALDERA,0,24),hero,time);
      if(m){
        m.grupo.rotation.y=Math.PI;
        m.posar(bound?'reposo':'liberacion',bound?time%4/4:(time-lifted)/3,
          {tiempo:time,delta:0,estado:{voz:beat??0}});
      }
    }
  }
  return {update,dispose(){
    gate.disabled=true;
    footprints.dispose();
    for(const model of models.values()){model.grupo.removeFromParent();model.liberar();}
    root.removeFromParent();disposeMeshes(root);
  }};
}
