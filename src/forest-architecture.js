import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {craft} from './forest-craft.js';
import {sites,SHRINES,BRIDGE} from './forest-plan.js';
import {albaPaint} from './alba-ink.js';

const gold='#dda950',ink='#221d31',lacquer='#98353b',timber='#593137';
const amber='#ffab51',stone='#636179';
export function lantern(kit,x,y,z,size=1){
  kit.limb(ink,[x,y+.26*size,z],[x,y+.95*size,z],.027*size);
  kit.oval(amber,x,y,z,.56*size,.81*size,.56*size,null,'LIGHT');
  for(const s of [-1,1])kit.box(gold,x,y+s*.39*size,z,.4*size,.075*size,.4*size);
  kit.limb(lacquer,[x,y-.4*size,z],[x,y-.83*size,z],.065*size,true);
}

// Cuatro faldones de teja. Cada hilada sigue la misma curva que el ribete
// de cobre; las esquinas se alzan y el caballete se estrecha hacia el cielo.
export function roof(kit,x,y,z,w,d,h,tone,trim=gold){
  const xyz=[],rgb=[],uv=[],faces=[];
  const pigment=new T.Color(tone);
  for(let side=0;side<4;side++){
    const sign=side<2?1:-1,wide=side%2===0;
    const nx=wide?w:d,nz=wide?d:w,columns=Math.ceil(nx*2.6);
    function tile(s,t){
      const lift=Math.abs(s)**4*(1-t)**2*.36;
      const a=s*nx*.5*(1-.73*t),b=sign*nz*.5*(1-.73*t);
      return [x+(wide?a:b),y+h*(.61*t*t+.39*t+lift),z+(wide?b:a)];
    }
    for(let j=0;j<=8;j++){
      for(let i=0;i<=columns*2;i++){
        const k=xyz.length/3,s=i/columns-1,t=j/8;
        const p=tile(s,t),r=i%2?.91:1.15;
        p[1]+=i%2?0:.064;
        xyz.push(...p);uv.push(s,t);
        rgb.push(pigment.r*r,pigment.g*r,pigment.b*r);
        if(i&&j){
          const a=k-columns*2-2;
          if((sign>0)===wide)faces.push(a,a+1,k,a,k,k-1);
          else faces.push(a,k,a+1,a,k-1,k);
        }
      }
    }
    for(let j=0;j<14;j++){
      const a=tile(j/7-1,0),b=tile((j+1)/7-1,0);
      kit.limb(ink,a,b,.15);a[1]+=.109;b[1]+=.109;kit.limb(trim,a,b,.067);
    }
    for(let n=0;n<8;n++)kit.limb(trim,tile(1,n/8),tile(1,(n+1)/8),.093);
    const a=tile(1,0);
    kit.limb(trim,a,[x+1.033*(a[0]-x),a[1]+h*.49,z+1.033*(a[2]-z)],.152,true);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();
  const mat=albaPaint('EARTH');mat.side=T.DoubleSide;
  kit.group.add(new T.Mesh(g,mat));
  kit.box(ink,x,y+h-.08,z,w*.28,.24,d*.28);
}

export function pavilion(kit,solid,center,w,d,levels,tone,ceremonial=false){
  const {x,z}=center,y=center.y+.36;
  const post=ceremonial?'#aa2334':lacquer;
  const tall=ceremonial?5.6:4;
  kit.box(stone,x,y-.39,z,w,.78,d);
  for(let i=0;i<3;i++)kit.box(i%2?stone:'#908693',x,y-.11-i*.12,z+d/2+i*.46,5.9,.22,.95);
  for(const s of [-1,1]){
    for(const dz of [-.39,0,.39])for(const dx of [.39,.17]){
      if(dx===.17&&dz===0)continue;
      const a=x+s*w*dx,b=z+dz*d;
      kit.limb(post,[a,y,b],[a,y+tall+.25,b],.26,false,'TIMBER');
      solid(a,y-.4,b,.52,tall+.7);
      for(const [rise,r,h] of [[.34,.49,.68],[.76,.34,.12],[tall-.3,.37,.21],[tall-.06,.56,.25]]){
        kit.box(rise===.34?ink:gold,a,y+rise,b,r*2,h,r*2);
      }
      kit.limb(post,[a,y+tall-1,b],[a+s*1.38,y+tall,b],.15);
      if(dz>0)lantern(kit,a,y+tall-1.01,b+.49,dx>.2?1:.73);
    }
    // Panel lateral de laca y celosía. El paso central y el balcón quedan abiertos.
    const wall=x+s*w*.39;
    kit.box(timber,wall,y+1.3,z,.22,2.6,d*.74,null,'TIMBER');
    solid(wall,y,z,.25,2.65,d*.74);
    for(let j=-7;j<=7;j++)kit.box(post,wall+s*.16,y+tall*.48,z+d*.046*j,.11,tall*.85,.097);
    for(const q of [.28,.62,.88])kit.box(gold,wall+s*.19,y+tall*q,z,.083,.059,d*.74);
    kit.box(timber,x,y+tall-.2,z+s*d*.39,w*.96,.49,.42,null,'TIMBER');
  }
  let top=y+tall;
  for(let n=0;n<levels;n++){
    const ratio=1-n*.15,a=w*ratio,b=d*ratio;
    const rise=ceremonial?3.2:1.84;
    kit.box(post,x,top-.09,z,a,.28,b);
    roof(kit,x,top,z,a+2.3,b+2.6,rise,tone);
    top+=rise;
    if(n<levels-1){
      kit.box(post,x,top-.32,z,a*.63,2,b*.63);
      for(let j=-6;j<=6;j++){
        kit.box(ink,x+j*a*.045,top+.18,z+b*.32,a*.028,.81,.11);
        if(j%3===0)kit.box(amber,x+j*a*.045,top+.18,z+b*.33,.062,.55,.08,null,'LIGHT');
      }
      kit.box(gold,x,top+.61,z,a*.65,.12,b*.66);top+=.95;
    }
  }
  kit.oval(gold,x,top+.74,z,1.16,1.83,1.16);
  kit.cone(gold,x,top+1.89,z,.66,1.66,.66);
  solid.ceiling(x,z,w+3,d+3,top+2.72);
}

function village(root,solid){
  const kit=craft(root,'Casa de los Ocho y taller de la Hebra Roja');
  for(const [p,w,d,h] of [[sites.E2,13,9,.58],[sites.E4,9,6,.33]]){
    const {x,z}=p,y=p.y+h;
    for(let i=0;i<w*2;i++)kit.box('#896452',x-w/2+.25+i/2,y-.12,z,.49,.24,d,null,'TIMBER');
    for(const s of [-1,1])for(const q of [-.4,0,.4]){
      const a=x+s*w*.42,b=z+d*q;
      kit.limb(timber,[a,y-1.4,b],[a,y+3.2,b],.16,false,'TIMBER');
      solid(a,y-.7,b,.32,4);
      if(q>0)lantern(kit,a,y+2.23,b);
    }
    roof(kit,x,y+3.1,z,w+1.6,d+1.6,2.2,p===sites.E2?'#706642':'#af4939');
    solid.ceiling(x,z,w+2,d+2,y+5.5);
    kit.box('#684444',x,y+1.38,z-d*.41,w*.84,2.76,.22,null,'TIMBER');
    solid(x,y,z-d*.41,w*.84,2.76,.22);
    if(p===sites.E2){
      kit.box(timber,x,y+.48,z,6.66,.19,1.2,null,'TIMBER');
      for(const side of [-1,1])for(const edge of [-1,1])
        kit.box(ink,x+side*2.75,y+.22,z+edge*.44,.25,.5,.24);
    }
    for(let i=0;i<8;i++){
      const a=x+(i-3.5)*w*.096,b=z-d*.37;
      if(p===sites.E2){
        kit.limb(gold,[a,y+.33,b],[a+.14,y+2.63,b],.054);
        kit.oval(i%2?'#9c3d37':'#bd8955',a,y+.79,b,.44,1.1,.14);
        const seat=x+(i-3.5)*.74;
        kit.oval('#ece2ca',seat,y+.64,z,.52,.23,.52);
        kit.oval('#d99346',seat,y+.743,z,.4,.04,.4);
      }else kit.box(i%2?'#bd2546':'#c34e5a',a,y+1.55,b,.59,2.5-.12*(i%3),.11);
    }
    for(let i=0;i<3;i++)kit.box('#95654b',x,y-.1-i*.18,z+d*.5+i*.39,3,.2,.68);
  }
  kit.finish();
  const bridge=craft(root,'Puente de la Costura'),{x,z}=BRIDGE;
  const deck=a=>10.4+1.4*(1-(a/13)**2);
  for(let i=0;i<52;i++){
    const a=i*.5-12.75,y=deck(a);
    bridge.box(i%2?timber:'#80523d',x+a,y-.126,z,.493,.25,5,[0,0,-a*.0165],'TIMBER');
    if(i%4)continue;
    for(const s of [-1,1]){
      const b=z+2.33*s;
      bridge.box(timber,x+a,y+.39,b,.24,1.68,.24);
      bridge.limb(gold,[x+a,y+1.04,b],[x+a+2,deck(a+2)+1.04,b],.065);
      bridge.limb(timber,[x+a,y-.42,b],[x+a+2,deck(a+2)-.42,b],.24);
      solid(x+a+.9,y-.39,b,2.05,1.56,.18);
    }
  }
  bridge.finish();
}

export function createShrines(root,solid){
  village(root,solid);
  const landmarks=SHRINES.map(([name,w,d,levels,tone],i)=>{
    const kit=craft(root,name),p=sites['T'+(i+1)],{x,y,z}=p;
    pavilion(kit,solid,p,w,d,levels,tone);
    if(i===0)for(const n of [-1,0,1]){
      kit.box('#266771',x+n*2,y+.38,z-.8,.7,.062,d*.79);
      kit.box(n===1?gold:timber,x+n*2,y+1.2,z-3,1.64,1.65,.29);
    }
    if(i===1)for(let j=0;j<8;j++){
      const a=x+(j-3.5)*1.07;
      kit.box(j%2?'#5d99a3':'#7b2852',a,y+2,z-5,1.035,3.4,.25);
      kit.oval(gold,a,y+2.48,z-4.82,.37,.42,.1);
      kit.cone(amber,a,y+1.72,z-4.82,.56,1.24,.064);
    }
    if(i===2)for(let n=0;n<3;n++){
      const b=z+9.5+n*4.7;
      for(const s of [-1,1]){
        kit.box(lacquer,x+s*3.1,y+2.21,b,.45,5,.48);
        solid(x+s*3.1,y,b,.45,4.74);
        kit.limb(gold,[x+s*3,y+4.5,b],[x+s*4.2,y+5.93,b],.17,true);
      }
      kit.box(ink,x,y+4.52,b,8.3,.46,.6);
    }
    if(i===3){
      kit.box(timber,x,y+1.44,z-4,5.5,.24,.82);
      for(let n=-4;n<=4;n++){
        kit.box(gold,x+n*.49,y+.54,z-3.6,.32,.12,1.75,[.19,0,0]);
        kit.limb('#d14451',[x+n*.49,y+.57,z-3],[x+n*.49,y+3.95,z-4],.022);
      }
      for(let n=0;n<8;n++){
        const angle=n*Math.PI/4;
        kit.limb('#382735',[x+8,y+11,z],[x+8+Math.cos(angle)*5,y-.21,z+Math.sin(angle)*6],.91);
      }
    }
    return kit.finish();
  });
  // El estanque tiene su propia cota. Nunca se vuelve a reflejar desde el mar.
  const pool=new Reflector(new T.PlaneGeometry(13,6),{color:0x738e95,textureWidth:256,textureHeight:256,multisample:0,clipBias:.002});
  pool.rotation.x=-Math.PI/2;pool.position.set(sites.T2.x,sites.T2.y+.14,sites.T2.z+11.35);
  pool.camera.userData.inlandMirror=true;
  const basin=craft(root,'Orilla de piedra y lámina de jade');
  const {x,y,z}=pool.position;
  basin.box('#326378',x,y-.11,z,13,.11,6);
  for(const sign of [-1,1]){
    basin.box(stone,x+sign*6.58,y,z,.27,.28,6.4);
    basin.box(stone,x,y,z+sign*3.08,13.4,.28,.25);
  }
  basin.finish();
  const reflect=pool.onBeforeRender;
  let eye,last=-Infinity,hz=12;
  pool.onBeforeRender=function(renderer,scene,camera){
    const now=performance.now();
    if(eye!==camera||now-last<1000/hz)return;
    reflect.call(this,renderer,scene,camera);last=now;
  };
  root.add(pool);
  return {
    update(camera,settings){
      eye=camera;
      const active=settings?.active!==false;
      pool.visible=camera.position.distanceToSquared(pool.position)<145**2&&
        (!active||settings?.enabled?.reflection!==false&&settings?.values?.reflection!==0);
      const quality=settings?.quality??'medium';
      hz=quality==='high'?22:quality==='low'?8:14;
      const size=quality==='high'?512:quality==='low'?160:256;
      if(pool.getRenderTarget().width!==size){pool.getRenderTarget().setSize(size,size);last=-Infinity;}
      landmarks.forEach((g,i)=>{
        const p=sites['T'+(i+1)];
        g.visible=Math.hypot(camera.position.x-p.x,camera.position.z-p.z)<980;
      });
    },
    dispose(){pool.getRenderTarget().dispose();},
  };
}
