import * as THREE from 'three';
import {ALBA,ALBA_ENDINGS,albaLevel} from './alba.js';
import {HUNTING_ZONES,ISLAND,terrainHeight} from './island.js';
import {RITUAL_RADIUS,VESTIGES} from './island-story.js';
import {createSoftPointsMaterial} from './soft-points.js';
import {albaPaint,traceInk} from './alba-ink.js';

const ease=THREE.MathUtils.smoothstep;
const road=new THREE.Color('#dcb880'),sand=new THREE.Color('#d8bd8c'),grass=new THREE.Color('#63836c');
const palette=ALBA.map(stage=>new THREE.Color(stage.ground));
const trails=[
  [[0,78],[1,53],[20,46],[42,39],[52,21],[58,1],[51,-21],[39,-43],[18,-52],[-5,-59],
    [-27,-51],[-48,-37],[-54,-15],[-56,5],[-44,23],[-33,40]],
  [[42,39],[22,17],[1,10],[-13,0],[-35,3],[-56,5]],
  [[1,53],[7,28],[1,10],[-19,24],[-33,40]],
];
const segments=trails.flatMap(path=>path.slice(1).map(([x,z],i)=>{
  const [a,b]=path[i],dx=x-a,dz=z-b;
  return {a,b,dx,dz,len:dx*dx+dz*dz};
}));

function trailDistance(x,z){
  let distance=Infinity;
  for(const {a,b,dx,dz,len} of segments){
    const u=THREE.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/len,0,1);
    distance=Math.min(distance,(x-a-dx*u)**2+(z-b-dz*u)**2);
  }
  return Math.sqrt(distance);
}

export function albaGround(x,z){
  const dx=x-ISLAND.x,dz=z-ISLAND.z;
  const noise=Math.sin(.53*dx+.22*dz)*Math.cos(.43*dz-.16*dx);
  const color=sand.clone().lerp(grass,ease(ISLAND.radius-Math.hypot(dx,dz),3,16));
  HUNTING_ZONES.forEach((q,i)=>{
    const edge=Math.hypot(q.x-x,q.z-z)-q.radius+noise*2;
    if(edge<8)color.lerp(palette[i],.88*(1-ease(edge,-5,8)));
  });
  const path=trailDistance(dx,dz)+.38*noise;
  return color.lerp(road,.72*(1-ease(path,.65,2.6))).multiplyScalar(.96+.09*noise);
}

function signpost(group,zone,i){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=112;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#102a31da';ctx.beginPath();ctx.roundRect(4,4,504,104,22);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle=ALBA[i].light;ctx.font='bold 24px sans-serif';
  ctx.fillText('0'+(i+1)+'    ·    NIVEL '+albaLevel(i)+' – '+albaLevel(i+1),256,40);
  ctx.fillStyle='#fff7dc';ctx.font='bold 32px sans-serif';ctx.fillText(zone.name,256,83,472);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Sprite(new THREE.SpriteMaterial({map,depthWrite:false}));
  const {x,z}=zone;
  sign.position.set(x,terrainHeight(x,z)+(i===7?7:5.7),z);
  sign.scale.set(7.2,1.575,1);group.add(sign);
  return sign;
}

// Instanciar por geometría permite salpicar los bordes sin un dibujo por brizna.
export function createLandmarks(group){
  const batches={stone:[],timber:[],needle:[],crown:[],crystal:[]};
  const shapes={stone:new THREE.DodecahedronGeometry(.5),timber:new THREE.BoxGeometry(),
    needle:new THREE.ConeGeometry(.5,1,6),crown:new THREE.IcosahedronGeometry(.5,1),
    crystal:new THREE.OctahedronGeometry(.5)};
  const object=new THREE.Object3D();
  function place(kind,x,y,z,w,h,d,color,roll=0,turn=0){
    object.position.set(x,y,z);object.rotation.set(0,turn,roll,'YXZ');object.scale.set(w,h,d);object.updateMatrix();
    batches[kind].push({matrix:object.matrix.clone(),color:new THREE.Color(color)});
  }

  const signs=[],motes=[],hues=[];
  for(const [i,zone] of HUNTING_ZONES.entries()){
    signs.push(signpost(group,zone,i));
    const {id,light}=ALBA[i],tint=new THREE.Color(light);
    const angle=Math.atan2(zone.z-ISLAND.z,zone.x-ISLAND.x);
    for(let j=0;j<38;j++){
      const a=angle+j*2.39996,r=zone.radius+1.8+2*Math.sin(4.4*j+i);
      const x=zone.x+Math.cos(a)*r,z=zone.z+Math.sin(a)*r;
      const y=terrainHeight(x,z),s=.72+.36*(1+Math.sin(2.1*j+i));
      if(y===null || trailDistance(x-ISLAND.x,z-ISLAND.z)<3 ||
        VESTIGES.some(p=>Math.hypot(x-p.x,z-p.z)<5))continue;
      if(id==='wolf'||id==='wood'){
        const h=(id==='wolf'?4.6:2.6)*s;
        place('timber',x,y+h*.35,z,.36,h*.86,.36,'#624551',.05);
        if(id==='wolf'){
          for(let k=0;k<5;k++){
            const a=2.4*k+j,w=h*(.66-.058*k);
            place('crown',x+Math.cos(a)*.6,y+h*(.68+.105*k),z+Math.sin(a)*.62,
              w,.44*h,w*.87,['#204b53','#326362','#3c7967','#56936a','#82af6c'][k],.27*Math.sin(a),a);
          }
        }else{
          place('crown',x,y+h*.83,z,3.4*s,2.5*s,3.5*s,'#759346',.2,j);
          place('crown',x+.7,y+h,z+.55,2*s,1.5*s,2*s,'#a0b954',0,j);
          place('crown',x-.8,y+h*.96,z-.25,2.1*s,1.25*s,1.9*s,'#cada73',-.2,j);
        }
      }else if(id==='sand'){
        for(let k=0;k<3;k++)place('stone',x,y+(.25+k*.78)*s,z,(3-k*.6)*s,1.45*s,(2.4-k*.38)*s,
          ['#98594a','#ce8758','#eaaf67'][k],.09*j,j*.15);
      }else if(id==='obsidian'||id==='lunar'){
        const h=(id==='obsidian'?3.6:2.2)*s;
        place('crystal',x,y+h*.32,z,1.15*s,h,1.15*s,j%4?(id==='lunar'?'#7975b1':'#423356'):light,.3*Math.sin(j),j);
      }else{
        for(let k=-1;k<2;k++){
          const h=(id==='jade'?1.6:.8)*s;
          place('needle',x+k*.26,y+h*.39,z,.25,h,.25,id==='jade'?'#438f77':'#809746',-.3*k);
          place('crystal',x+k*.47,y+h*.84,z,.26,.42,.26,light,.21*k);
        }
      }
    }
    for(let j=0;j<(id==='wood'?76:30);j++){
      const a=2.39996*j+i,r=Math.sqrt((j*.618)%1)*zone.radius;
      const x=zone.x+Math.cos(a)*r,z=zone.z+Math.sin(a)*r;
      motes.push(x,terrainHeight(x,z)+.55+(j%6)*.32,z);
      hues.push(tint.r,tint.g,tint.b);
    }
  }

  // Costillas de la quilla en la playa y campanario de basalto en el mirador.
  for(let j=0;j<7;j++)for(const side of [-1,1]){
    const x=ISLAND.x+9+j*1.3,z=ISLAND.z+67+side*1.5,h=2.4-.12*(j-3)**2;
    place('timber',x,terrainHeight(x,z)+h*.4,z,.31,h,.38,'#835340',side*.48,Math.PI/2);
  }
  const {x,z}=HUNTING_ZONES[7],bellX=x-9,bellZ=z+8,base=terrainHeight(bellX,bellZ);
  for(const side of [-1,1]){
    place('timber',bellX+side*2.6,base+2.85,bellZ,.78,7.8,.84,'#4d394b',side*.04);
    place('timber',bellX+side*2.5,base+6,bellZ,1.02,.42,1.02,'#d59654');
  }
  place('timber',bellX,base+6.65,bellZ,8,.62,1.15,'#623849');
  // Alero curvo y borlas. El bronce comparte la tinta ciruela del bosque.
  for(let i=-9;i<=9;i++){
    const u=i/9,h=base+7.08+.54*u**4;
    place('timber',bellX+i*.5,h,bellZ,.56,.34,2.4,'#344255',.43*u**3);
    place('timber',bellX+i*.5,h-.19,bellZ,.55,.11,2.46,'#e7a15d',.43*u**3);
  }
  for(const side of [-1,1])for(let k=0;k<3;k++){
    const x=bellX+side*(3.3+.4*k),y=base+5.97-.22*k;
    place('timber',x,y+.46,bellZ,.048,1.38,.048,'#edd197');
    place('crystal',x,y-.4,bellZ,.25,.65,.25,'#e44553');
  }
  const profile=[[1.17,-.96],[1.28,-1.1],[1.37,-1.04],[1.35,-.91],[1.13,-.83],
    [.94,-.45],[.85,.55],[.77,.81],[.49,1.02],[.2,1.07],[.15,1.23],[0,1.27]];
  const bell=new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),32),
    albaPaint('BRONZE','#df9952'));
  bell.position.set(bellX,base+5.34,bellZ);group.add(bell);
  place('crystal',bellX,base+4.14,bellZ,.68,1.25,.68,'#ffc760');

  const material=albaPaint('LEAVES'),wood=albaPaint('TIMBER'),ink=albaPaint('INK');
  traceInk(bell,ink);
  for(const [kind,items] of Object.entries(batches)){
    const mesh=new THREE.InstancedMesh(shapes[kind],kind==='timber'?wood:material,items.length);
    items.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    if(kind!=='needle')traceInk(mesh,ink);
    group.add(mesh);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(motes,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(hues,3));
  const fireflies=new THREE.Points(geometry,createSoftPointsMaterial({vertexColors:true,size:.32,blending:THREE.AdditiveBlending}));
  group.add(fireflies);
  const beacon=new THREE.Group();
  const glow=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(RITUAL_RADIUS-.16,RITUAL_RADIUS,72),glow);
  ring.rotation.x=-Math.PI/2;
  const shard=new THREE.Mesh(shapes.crystal,glow);
  shard.scale.set(.85,1.65,.85);
  beacon.add(ring,shard);group.add(beacon);
  let lastSite=-1;
  return (time,story)=>{
    const stage=ALBA[story?.chapter],ending=ALBA_ENDINGS[story?.ending];
    const position=geometry.attributes.position;
    for(let j=0;j<position.count;j++)position.setY(j,motes[3*j+1]+.36*Math.sin(j*3.21+time*(.7+j%5*.17)));
    position.needsUpdate=true;
    fireflies.material.opacity=.78+.21*Math.sin(time*2);
    fireflies.material.color.set(ending?.color??'#ffffff');
    bell.material.uniforms.base.value.set(ending?.color??'#df9952');
    bell.rotation.z=story?.ending==='bell'?.17*Math.sin(2*time):0;
    signs.forEach((sign,i)=>{sign.material.opacity=i===story?.chapter?1:.63;});
    beacon.visible=!!stage&&story.kills>=stage.quota;
    if(!beacon.visible)return;
    if(lastSite!==story.chapter){
      const site=VESTIGES[story.chapter],y=terrainHeight(site.x,site.z);
      beacon.position.set(site.x,y+.13,site.z);
      glow.color.set(stage.light);
      const vertices=ring.geometry.attributes.position;
      for(let j=0;j<vertices.count;j++){
        vertices.setZ(j,terrainHeight(site.x+vertices.getX(j),site.z-vertices.getY(j))-y);
      }
      vertices.needsUpdate=true;
      lastSite=story.chapter;
    }
    glow.opacity=.77+.21*Math.sin(3*time);
    shard.position.y=2+.25*Math.sin(time*2);shard.rotation.y=time;
  };
}
