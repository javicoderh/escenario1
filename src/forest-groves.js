import * as T from 'three';
import {FOREST,FOREST_SCALE as S,pathDistance,sites,CALDERA,MOON_TREE,SIRA_STONES,WIND_PERCH} from './forest-plan.js';
import {forestCenter} from './forest-population.js';
import {forestHeight,groveHeight,riverBank} from './forest-terrain.js';
import {craft,seeded} from './forest-craft.js';
import {treeGeometry,meadowGeometry} from './forest-botany.js';
import {forestShader} from './forest-shaders.js';

const vertexShader=forestShader('grove.vert'),fragmentShader=forestShader('grove.frag');
const pollenVertex=forestShader('wood-pollen.vert'),pollenFragment=forestShader('wood-pollen.frag');

const sitesToKeep=Object.values(sites);
const clearings=Array.from({length:8},(_,i)=>forestCenter('M'+(i+1)));
const distance=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
function nearSecret(x,z){
  if(distance(WIND_PERCH,x,z)<22)return true;
  if(x<SIRA_STONES[0].x-7||x>SIRA_STONES.at(-1).x+7)return false;
  for(let i=1;i<SIRA_STONES.length;i++){
    const a=SIRA_STONES[i-1],b=SIRA_STONES[i];
    if(x<a.x-7||x>b.x+7)continue;
    const t=Math.max(0,Math.min(1,(x-a.x)/(b.x-a.x)));
    if(Math.abs(z-a.z-t*(b.z-a.z))<7)return true;
  }
  return false;
}
const palette=['#de4158','#922244','#e65577','#c05590','#9c64bb','#6957a9','#457e78','#286760','#2d5659'];
const blooms=['#fe4463','#ff7984','#f482bc','#fff3d5','#ffcf51','#9292fa','#55bffa'];
function vacant(x,z,u,v,grass=false){
  const radius=grass?1.35:4;
  if(pathDistance(u,v)<radius||riverBank(u,v)<radius*.6)return false;
  if(sitesToKeep.some(p=>distance(p,x,z)<p.r+(grass?0:4)))return false;
  if(clearings.some(p=>distance(p,x,z)<(grass?14:26)))return false;
  if(Math.abs(u+124)<2&&Math.abs(v-76)<5)return false;
  return !(Math.abs(u)<10&&v< -21&&v> -39);
}
function plantMaterial(common,motion,grass=false){
  const material=new T.ShaderMaterial({fog:true,vertexColors:true,side:T.DoubleSide,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...common,motion:{value:motion}},
    defines:grass?{MEADOW:1}:{},vertexShader,fragmentShader});
  material.userData.translucency=motion?.79:0;
  return material;
}
function batch(parent,geometry,material,capacity,name){
  const mesh=new T.InstancedMesh(geometry,material,capacity);
  mesh.name=name;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.setColorAt(0,new T.Color());parent.add(mesh);
  return mesh;
}
function publish(mesh){
  mesh.visible=mesh.count>0;
  mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  mesh.boundingSphere=null;
}

function meadow(group,common){
  const blades=batch(group,meadowGeometry(false),plantMaterial(common,1,true),24012,'Pastos del valle');
  const petals=batch(group,meadowGeometry(true),plantMaterial(common,.88,true),5500,'Pradera de flores');
  blades.userData.grass=petals.userData.grass=true;
  let lastX,lastZ,lastRange;
  const tiles=new Map(),pose=new T.Object3D(),color=new T.Color();
  function populate(i,j){
    const rnd=seeded(Math.imul(i,21397)^Math.imul(j,68239)),entries=[];
    for(let n=0;n<348;n++){
      const x=(i+rnd())*12,z=(j+rnd())*12;
      const u=(x-FOREST.x)/S,v=(z-FOREST.z)/S;
      const y=forestHeight(x,z);
      if(y===null||y<1.1||!vacant(x,z,u,v,true))continue;
      const tuft=Math.sin(x*.34+Math.cos(z*.47))+Math.sin(z*.28+x*.21);
      const flower=tuft>.45&&rnd()<.47;
      const red=distance(CALDERA,x,z)<104;
      if(flower)color.set(blooms[Math.floor(rnd()*(red?3:blooms.length))]);
      else color.set(red?'#9b3647':tuft>0?'#7fba66':'#438f73').multiplyScalar(.61+rnd()*.73);
      pose.position.set(x,y-.035,z);pose.rotation.y=rnd()*6.28;
      const h=(flower?.68:.49)*(.6+rnd()*.82);
      if(distance(WIND_PERCH,x,z)<2.1)continue;
      if(z>SIRA_STONES[0].z-1.4&&z<SIRA_STONES.at(-1).z+1.4&&
        SIRA_STONES.some(p=>distance(p,x,z)<1.4))continue;
      pose.scale.set(h*1.28,h,h*1.28);pose.updateMatrix();
      entries.push({flower,matrix:pose.matrix.clone(),color:color.clone()});
    }
    return entries;
  }
  return (p,quality)=>{
    const range={low:25,medium:35,high:42}[quality]??35;
    const i=Math.floor(p.x/12),j=Math.floor(p.z/12);
    if(i===lastX&&j===lastZ&&lastRange===range)return;
    lastX=i;lastZ=j;lastRange=range;common.grassRange.value=range;
    const used=new Set();
    blades.count=petals.count=0;
    if(distance(FOREST,p.x,p.z)<615){
      const span=Math.ceil(range/12);
      for(let a=i-span;a<=i+span;a++)for(let b=j-span;b<=j+span;b++){
        if(Math.hypot(a-i,b-j)*12>range+14)continue;
        const key=a*10000+b;
        used.add(key);
        if(!tiles.has(key))tiles.set(key,populate(a,b));
        for(const item of tiles.get(key)){
          const mesh=item.flower?petals:blades;
          if(mesh.count>=mesh.instanceMatrix.count)continue;
          mesh.setColorAt(mesh.count,item.color);mesh.setMatrixAt(mesh.count++,item.matrix);
        }
      }
    }
    for(const key of tiles.keys())if(!used.has(key))tiles.delete(key);
    publish(blades);publish(petals);
  };
}

function canopyDrift(group,common,trees,rnd){
  const pos=[],seeds=[],colors=[];
  for(const tree of trees){
    if(tree.pine)continue;
    const h=tree.matrix.elements[5];
    for(let i=0;i<16;i++){
      pos.push(tree.x+(rnd()-.5)*8*h,tree.y+(4.65+rnd()*2)*h,tree.z+(rnd()-.5)*8*h);
      seeds.push(rnd(),rnd(),rnd());
      colors.push(.56+tree.color.r,.14+tree.color.g,.19+tree.color.b);
    }
  }
  const geometry=new T.BufferGeometry();
  for(const [name,list] of Object.entries({position:pos,color:colors,seed:seeds}))
    geometry.setAttribute(name,new T.Float32BufferAttribute(list,3));
  const points=new T.Points(geometry,new T.ShaderMaterial({vertexShader:pollenVertex,
    fragmentShader:pollenFragment,uniforms:common,vertexColors:true,transparent:true,depthWrite:false}));
  points.name='Pétalos y luciérnagas';
  group.add(points);
  return points;
}

export function createGroves(group,solid){
  const rnd=seeded(27149),trees=[],stamp=new T.Object3D();
  const common={clock:{value:0},wind:{value:new T.Vector2()},dayRay:{value:new T.Vector3()},
    tint:{value:new T.Color()},night:{value:0},grassRange:{value:35}};
  const stone=craft(group,'Estratos y peñascos');
  function tree(x,z,y,h,color,pine){
    stamp.position.set(x,y,z);stamp.rotation.set(0,rnd()*6.28,0);stamp.scale.setScalar(h);
    if(nearSecret(x,z))return;
    stamp.updateMatrix();
    trees.push({x,z,y,pine,matrix:stamp.matrix.clone(),color:new T.Color(color)});
    solid(x,y-.45,z,1.31*h,4.75*h);
    solid.ceiling(x,z,10*h,10*h,y+(pine?13:10)*h);
  }
  // Distribución estable de bosques, claros y afloramientos entre rutas.
  for(let i=-23;i<=23;i++)for(let j=-22;j<=22;j++){
    const x=FOREST.x+20*(i+rnd()*.78),z=FOREST.z+20*(j+rnd()*.78);
    const u=(x-FOREST.x)/S,v=(z-FOREST.z)/S,y=groveHeight(x,z);
    if(y===null||y<.6||!vacant(x,z,u,v)||distance(MOON_TREE,x,z)<32)continue;
    const r=distance(CALDERA,x,z),ridge=y>22,red=r<130,meadow=v>39;
    const grove=Math.sin(.093*u+.32*v)+Math.sin(.167*v-.05*u);
    const steep=Math.abs((groveHeight(x+2,z)??0)-y)>.94;
    if(steep||rnd()<.14){
      // Consumir la misma serie aleatoria aunque se deje libre el paso.
      const high=(steep?5:1.4)+rnd()*(ridge?6:2.5),clear=nearSecret(x,z);
      for(let n=0;n<4;n++){
        const dx=x+(rnd()-.5)*5,dz=z+(rnd()-.5)*5,w=(2+rnd()*4);
        const height=high*(1.1+rnd()),angle=rnd()*3;
        if(!clear)stone.rock(red?'#463241':ridge?'#495271':'#52626a',dx,y,dz,w,height,w*.91,[.2,angle,.26]);
      }
      if(!clear)solid(x,y-1,z,5,high+1);
      continue;
    }
    if(!red&&rnd()>(meadow?.24:.66)+grove*.16)continue;
    const pine=!red&&ridge&&rnd()<.7;
    const tone=red?Math.floor(rnd()*3):pine?7:Math.floor(Math.min(8,Math.max(0,4+grove*2+rnd()*3-1)));
    const h=Math.min(.8+rnd()*(meadow?.88:1.19),(54-y)/(pine?13:10));
    tree(x,z,y,h,palette[tone],pine);
  }
  tree(MOON_TREE.x,MOON_TREE.z,forestHeight(MOON_TREE.x,MOON_TREE.z),1.48,'#cb2947',false);
  // Las copas enmarcan la fachada y dejan libre la línea central del patio.
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const x=CALDERA.x+side*(35+4*rnd()),z=CALDERA.z-48+i*17;
    tree(x,z,forestHeight(x,z),1.52+rnd()*.64,palette[i%3],false);
  }
  stone.finish();
  const drift=canopyDrift(group,common,trees,rnd);
  const bark=plantMaterial(common,0),leaves=plantMaterial(common,1.7);
  const sets=[];
  for(const pine of [false,true])for(const fine of [false,true]){
    const geom=treeGeometry(fine,pine);
    const capacity=trees.filter(o=>o.pine===pine).length||1;
    const trunk=batch(group,geom.trunk,bark,capacity,'Troncos y raíces');
    const crown=batch(group,geom.crown,leaves,capacity,'Copas del bosque');
    sets.push({trunk,crown,pine,fine});
  }
  const field=meadow(group,common),white=new T.Color(),last=new T.Vector3(Infinity,0,0);
  let quality;
  return (camera,time,light,wind,settings)=>{
    common.clock.value=time;common.wind.value.set(wind.x,wind.z);
    common.dayRay.value.copy(light.sunDirection.y<0?light.moonDirection:light.sunDirection);
    common.tint.value.copy(light.sunDirection.y<0?light.moonColor:light.sunColor);
    common.night.value=light.night;
    const p=camera.position,level=settings?.quality??'medium';
    drift.visible=distance(FOREST,p.x,p.z)<665;
    field(p,level);
    if(quality===level&&last.distanceToSquared(p)<100)return;
    quality=level;last.copy(p);
    const limit={low:55,medium:85,high:115}[level];
    for(const {trunk,crown,pine,fine} of sets){
      trunk.count=crown.count=0;
      for(const tree of trees){
        if(tree.pine!==pine)continue;
        const d=Math.hypot(tree.x-p.x,tree.z-p.z,tree.y-p.y);
        if((d<limit)!==fine)continue;
        trunk.setMatrixAt(trunk.count,tree.matrix);trunk.setColorAt(trunk.count++,white);
        crown.setMatrixAt(crown.count,tree.matrix);crown.setColorAt(crown.count++,tree.color);
      }
      publish(trunk);publish(crown);
    }
  };
}
