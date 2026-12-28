import * as T from 'three';
import {craft} from './forest-craft.js';
import {lastBoat} from './forest-stories.js';

const indigo='#252868',gold='#ffc369',glass='#71fff0',copper='#bf6346';

// Adornos sobre el equipo existente. Los emisores, agarres y volúmenes de contacto
// permanecen en el modelo original, incluso al guardar el arma o cambiarla.
export function lastBoatAppearance(character,id){
  const ornaments=[];
  function attach(name,draw){
    const pivot=character.group.getObjectByName(name);
    if(!pivot)return;
    const k=craft(pivot,lastBoat[id]);
    draw(k);
    const group=k.finish();
    group.traverse(o=>{o.userData.noContact=true;});
    ornaments.push(group);
  }
  if(id==='archer')attach('Bow',k=>{
    const arc=[[0,.09],[.022,.17],[.031,.262],[-.009,.423],[-.087,.552],[-.203,.711],[-.218,.786]];
    for(const s of [-1,1]){
      for(let i=1;i<arc.length;i++){
        const [x,a]=arc[i-1],[u,b]=arc[i];
        k.limb(indigo,[x,s*a,0],[u,s*b,0],.059-i*.006);
        k.limb(gold,[x+.061-i*.006,s*a,0],[u+.055-i*.006,s*b,0],.007);
        if(i<=4)k.oval(glass,u+.046-i*.004,s*b,0,.046,.057,.056,null,'LIGHT');
      }
      for(let n=1;n<6;n++)k.oval(gold,0,s*n*.013,0,.058,.009,.058);
    }
  });
  if(id==='necromancer')attach('Varita de ánimas',k=>{
    k.limb(indigo,[0,.103,0],[0,.582,0],.017);
    for(const side of [-1,1]){
      k.limb(copper,[0,.46,0],[side*.092,.643,0],.016,true);
      const p=t=>[side*(.07*Math.sin(t)+.012),.637+.092*Math.cos(t),.058];
      for(let j=1;j<=12;j++)k.limb('#7affbf',p(.22+(j-1)*.223),p(.22+j*.223),.004,false,'LIGHT');
    }
    k.oval(gold,0,.637,.057,.052,.084,.038);
    k.oval(indigo,0,.637,.075,.027,.05,.014);
  });
  if(id==='shaman')attach('Bastón de jade',k=>{
    for(let i=0;i<3;i++){
      const p=a=>[.142*Math.cos(a),1.12+.142*Math.sin(a),.03];
      const a=i*2*Math.PI/3;
      for(let j=0;j<9;j++)k.limb(copper,p(a+j*.212),p(a+(j+1)*.212),.016);
      k.oval(glass,...p(a),.053,.053,.053,null,'LIGHT');
    }
    k.limb(indigo,[0,.63,0],[0,.92,0],.031);
    for(const x of [-.018,0,.018])k.limb(glass,[x,.64,.027],[x,.89,.027],.004,false,'LIGHT');
  });
  if(id==='dragon')for(const side of ['L','R'])attach('Forearm'+side,k=>{
    for(let j=0;j<4;j++){
      const y=-.086-j*.049,r=.106-.009*j;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+j*.12;
        k.oval(indigo,r*Math.sin(a),y,r*Math.cos(a),r*.94,.076,.035,[0,a,.11]);
        k.oval(j%2?gold:glass,(r+.018)*Math.sin(a),y-.012,(r+.018)*Math.cos(a),.019,.041,.009,[0,a,.11],'LIGHT');
      }
    }
  });
  return visible=>{for(const group of ornaments)group.visible=visible;};
}

// El bordado comparte la geometría deformable y las UV de la vela.
function embroidery(heron,ending){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=768;
  const c=canvas.getContext('2d');
  c.lineJoin=c.lineCap='round';
  const ink='#192651',white='#fff9de';
  function shape(d,tone){
    const p=new Path2D(d);
    c.fillStyle=tone;c.strokeStyle=ink;c.lineWidth=6;c.fill(p);c.stroke(p);
  }
  if(heron){
    c.beginPath();c.ellipse(250,421,202,118,0,0,Math.PI*2);
    c.fillStyle=indigo;c.fill();c.lineWidth=8;c.strokeStyle=gold;c.stroke();
    shape('M105 480 Q165 395 281 436 Q340 445 286 377 C218 292 295 237 387 281 Q404 306 363 310 C254 302 408 385 364 460 Q327 528 105 480Z',white);
    for(let i=0;i<6;i++)shape('M272 439 Q'+(98+i*21)+' '+(439-i*21)+' '+(46+i*22)+' '+(343-i*29)+' Q256 345 288 437Z',i%2?'#bccfe5':white);
    shape('M383 281 L492 302 L377 303Z',gold);
    c.fillStyle=ink;c.beginPath();c.arc(352,284,7,0,Math.PI*2);c.fill();
    c.fillStyle='#c43733';c.fillRect(321,263,41,7);
  }
  if(ending){
    const p=new Path2D('M90 40 C476 220 11 568 442 768');
    c.strokeStyle=ink;c.lineWidth=10;c.stroke(p);
    c.strokeStyle=gold;c.lineWidth=6;c.setLineDash([14,6]);c.stroke(p);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// El mismo loto esmaltado en la pinza del cangrejo y en el remate del mástil.
export function siraBadge(parent,size){
  const k=craft(parent,'Insignia de Sira');
  k.oval(gold,0,0,0,1,1,.21);
  k.oval(indigo,0,0,0,.88,.88,.26);
  for(const face of [-1,1]){
    for(let i=-2;i<=2;i++){
      const a=i*.57;
      k.oval(i===0?'#fff6d7':Math.abs(i)===1?'#ffad73':'#eb535b',
        .19*Math.sin(a),.24*Math.cos(a)-.12,face*(.139-.012*Math.abs(i)),.155,.4,.068,[0,0,-a]);
    }
    k.oval(glass,0,-.103,face*.157,.129,.126,.054,null,'LIGHT');
    k.oval(gold,0,-.24,face*.123,.39,.041,.042);
  }
  const group=k.finish();
  group.scale.setScalar(size);
  return group;
}

export function sailRewards(rig,geometry,crest){
  let current='',cloth,thread,badge;
  function set(heron,ending,sira){
    if(sira&&!badge){
      badge=siraBadge(rig,.61);
      badge.position.y=5.08;
    }
    if(badge)badge.visible=sira;
    const key=heron||ending?String(heron)+ending:'';
    if(current===key)return;
    current=key;
    if(!cloth&&key){
      const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
        polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});
      cloth=new T.Mesh(geometry,mat);
      cloth.frustumCulled=false;cloth.name='Bordado de la Mesa';rig.add(cloth);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(25*3),3).setUsage(T.DynamicDrawUsage));
      thread=new T.Line(g,new T.LineBasicMaterial({color:gold}));
      thread.frustumCulled=false;thread.name='Hilo hacia el Jardín de Bruma';rig.add(thread);
    }
    crest.visible=!heron;
    cloth.visible=!!key;thread.visible=ending;
    cloth.material.map?.dispose();
    cloth.material.map=key?embroidery(heron,ending):null;
    cloth.material.needsUpdate=true;
  }
  function update(time){
    if(!thread?.visible)return;
    const attr=thread.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      const t=i/(attr.count-1);
      attr.setXYZ(i,2.43+t*.78+t*.16*Math.sin(time+t*5),1.12-1.94*t*t,t*(1.8+.17*Math.cos(time+t*9)));
    }
    attr.needsUpdate=true;
  }
  return {set,update,dispose(){cloth?.material.map?.dispose();}};
}
