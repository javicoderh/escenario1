import * as THREE from 'three';

const criticalStyles={
  ancestral:{label:'ANCESTRAL ×3,5',color:'#7cffe1',glow:'#03baaa',blur:6,scale:1.29},
  critical:{label:'CRÍTICO',color:'#ffba3b',glow:'#ec8b28',blur:3,scale:1.17},
  exceptional:{label:'EXCEPCIONAL',color:'#ff66d5',glow:'#ff279d',blur:8,scale:1.40},
};

export function createHealthBar(player=false) {
  const width=64,height=8, pixels=new Uint8Array(width*height*4);
  const map=new THREE.DataTexture(pixels,width,height);
  map.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
  const sprite=new THREE.Sprite(material);
  sprite.name=player?'Vida de Náyade':'Vida del slime';
  sprite.scale.set(player?1.05:1.22,.15,1);
  sprite.raycast=()=>{};
  const fill=player?[109,232,174]:[244,104,103];
  let last=-1;
  function update(hp,maxHp) {
    const amount=Math.round(60*THREE.MathUtils.clamp(hp/maxHp,0,1));
    if(amount===last)return;
    last=amount;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const edge=x===0||x===63||y===0||y===7;
      const color=edge?[35,24,36]:x===1||x===62||y===1||y===6?[182,143,108]:
        x-2<amount?fill:[65,42,54];
      const i=(y*width+x)*4;
      pixels[i]=color[0]; pixels[i+1]=color[1]; pixels[i+2]=color[2]; pixels[i+3]=255;
    }
    map.needsUpdate=true;
  }
  update(1,1);
  return {sprite,update,dispose(){sprite.removeFromParent();map.dispose();material.dispose();}};
}

export function createDamageNumbers(){
  const group=new THREE.Group(), pool=[];
  let impactMap=null;
  let sequence=0;
  function createImpact(){
    if(!impactMap){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
      const ctx=canvas.getContext('2d');
      ctx.translate(48,48);ctx.beginPath();
      const tips=[42,26,39,31,43,28,36];
      for(let i=0;i<tips.length*2;i++){
        const angle=i*Math.PI/tips.length, radius=i%2?10:tips[i/2];
        const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=6;ctx.strokeStyle='#59162f';ctx.stroke();
      ctx.fillStyle='#ff625b';ctx.fill();ctx.fillStyle='#fff2d2';
      ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();
      impactMap=new THREE.CanvasTexture(canvas);impactMap.colorSpace=THREE.SRGBColorSpace;
    }
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:impactMap,transparent:true,
      depthTest:false,depthWrite:false,toneMapped:false}));
    sprite.name='Impacto en Náyade';sprite.renderOrder=9;sprite.raycast=()=>{};group.add(sprite);
    return sprite;
  }
  function allocate(){
    const canvas=document.createElement('canvas'); canvas.width=192;canvas.height=80;
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.SpriteMaterial({map,depthWrite:false,transparent:true,toneMapped:false});
    const sprite=new THREE.Sprite(material);
    sprite.name='Daño recibido';sprite.raycast=()=>{};group.add(sprite);
    const entry={sprite,ctx:canvas.getContext('2d'),map,age:0,baseY:0,follow:null,lane:0,
      impact:null,contact:new THREE.Vector3(),offset:new THREE.Vector3()};
    pool.push(entry);return entry;
  }
  return {group,show(object,damage,type,camera,{incoming=false,source=null,contact=null,critical=null,point=null,aura=false,evaded=false}={}){
    const entry=pool.find(e=>!e.sprite.visible)??allocate();
    const {ctx,sprite,map}=entry;
    ctx.clearRect(0,0,192,80);ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineJoin='round';ctx.font='bold 48px system-ui';ctx.lineWidth=7;ctx.strokeStyle='#291c30';
    const label=damage<.05?'<0,1':String(Math.round(damage*10)/10).replace('.',',');
    const text=evaded?'Esquiva':incoming?'−'+label:label;
    const style=criticalStyles[critical];
    ctx.save();
    ctx.fillStyle=style?.color??(incoming && !evaded?'#ff8b86':aura || evaded?'#baffcb':type==='magic'?'#acebff':'#ffe6a8');
    if(style){
      ctx.font='bold 19px system-ui';ctx.lineWidth=4;
      ctx.strokeText(style.label,96,13);ctx.fillText(style.label,96,13);
      ctx.font='bold 47px system-ui';ctx.lineWidth=7;
      ctx.shadowColor=style.glow;ctx.shadowBlur=style.blur;
    }
    const baseline=style?51:40;
    ctx.strokeText(text,96,baseline,180);ctx.fillText(text,96,baseline,180);
    ctx.restore();
    map.needsUpdate=true;
    if(point)sprite.position.copy(point);else object.getWorldPosition(sprite.position);
    entry.follow=incoming?object:null;
    entry.evaded=evaded;
    let offset=0, height=point?.isVector3 ? .42 : 2.03;
    if(incoming){
      let lane=0;
      while(pool.some(e=>e!==entry && e.sprite.visible && e.follow===object && e.lane===lane))lane++;
      entry.lane=lane;
      offset=[0,-.65,.65][lane%3];height=2.58+Math.floor(lane/3)*.39;
      if(!evaded) {
        entry.impact??=createImpact();
        if(contact)entry.contact.copy(contact).sub(sprite.position);
        else{
          entry.contact.set(source?source.x-sprite.position.x:0,0,source?source.z-sprite.position.z:0).normalize().multiplyScalar(.32);
          entry.contact.y=.98;
        }
        entry.impact.position.copy(sprite.position).add(entry.contact);
        entry.impact.material.rotation=lane*.7;entry.impact.material.opacity=1;
        entry.impact.scale.setScalar(.62);entry.impact.visible=true;
      } else if(entry.impact) entry.impact.visible=false;
    } else offset=((sequence++%3)-1)*.36;
    entry.offset.set(camera.matrixWorld.elements[0]*offset,height,camera.matrixWorld.elements[2]*offset);
    sprite.position.add(entry.offset);entry.baseY=sprite.position.y;
    sprite.name=incoming?'Daño a Náyade':'Daño al enemigo';
    sprite.renderOrder=incoming?10:0;sprite.material.depthTest=!incoming;
    entry.age=0;sprite.visible=true;sprite.material.opacity=1;sprite.scale.set(1.75,.73,1).multiplyScalar(style?.scale??1);
  },update(dt){
    for(const entry of pool){
      const sprite=entry.sprite;
      if(!sprite.visible)continue;
      entry.age+=dt;
      const u=Math.min(1,entry.age/1.05);
      if(entry.follow){
        entry.follow.getWorldPosition(sprite.position);
        if(!entry.evaded) {
          const impact=entry.impact, flash=Math.min(1,entry.age/.24);
          impact.position.copy(sprite.position).add(entry.contact);
          impact.scale.setScalar(.62+.58*flash);impact.material.opacity=1-flash*flash;impact.visible=flash<1;
        }
        sprite.position.add(entry.offset);entry.baseY=sprite.position.y;
      }
      sprite.position.y=entry.baseY+.92*(1-(1-u)**2);
      sprite.material.opacity=1-THREE.MathUtils.smoothstep(u,.55,1);
      sprite.visible=u<1;
    }
  },dispose(){for(const {sprite,map,impact} of pool){sprite.material.dispose();map.dispose();impact?.material.dispose();}
    impactMap?.dispose();group.removeFromParent();}};
}
