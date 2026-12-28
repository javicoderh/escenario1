import * as T from 'three';
import {crearModelo as crabModel} from '../Fabrica de modelos/modelos/bronce/modelo.mjs';
import {craft} from './forest-craft.js';
import {forestGround,PALM,SIRA_STONES} from './forest.js';
import {siraBadge} from './forest-rewards.js';

const last=SIRA_STONES.length-1;
const high=p=>new T.Vector3(p.x,p.y??forestGround(p.x,p.z),p.z);
const nearby=(a,b,r)=>(a.x-b.x)**2+(a.z-b.z)**2<r*r;

// Los cantos siguen la pendiente real de la playa. La lámina de agua queda
// paralela a la cara superior, también en el encuentro con el banco de arena.
function pebbles(root,points){
  const k=craft(root,'Piedras de marea'),up=new T.Vector3(0,1,0);
  // Ocho incisiones a un lado del cabo, orientadas hacia la primera piedra.
  for(let i=0;i<8;i++){
    const t=i/7,side=i%2?1:-1;
    const x=PALM.x-.56+1.87*t+side*.082,z=PALM.z-1.06+2.16*t-side*.071;
    const rot=[0,.71+side*.28,0];
    k.oval('#3b3445',x,PALM.y+.004,z,.089,.013,.217,rot);
    k.oval('#61bcb5',x+.01,PALM.y+.011,z+.018,.047,.008,.14,rot);
  }
  const wet=craft(root,'Agua entre las vetas');
  wet.oval('#58f4e5',0,.17,0,1.12,.03,.83,null,'LIGHT');
  wet.oval('#fff4bc',-.13,.19,0,.74,.036,.29,null,'LIGHT');
  const pool=wet.finish();
  const slopes=points.slice(0,last).map(({x,y,z},i)=>{
    const normal=new T.Vector3(forestGround(x-.5,z)-forestGround(x+.5,z),1,
      forestGround(x,z-.5)-forestGround(x,z+.5)).normalize();
    const q=new T.Quaternion().setFromUnitVectors(up,normal);
    q.multiply(new T.Quaternion().setFromAxisAngle(up,.46*Math.sin(i*3.6)));
    k.oval(i%2?'#43586d':'#364c65',x,y-.06,z,1.94,.46,1.52,q);
    const v=new T.Vector3(0,.14,0).applyQuaternion(q);
    k.oval('#82c2bb',x+v.x,y+v.y,z+v.z,1.18,.04,.88,q);
    return q;
  });
  k.finish();
  return i=>{
    pool.visible=i<last;
    if(pool.visible){pool.position.copy(points[i]);pool.quaternion.copy(slopes[i]);}
  };
}

// Un reflejo de cuatro puntas y una estela muy breve que avanza hacia él.
function shimmer(root){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const c=canvas.getContext('2d'),halo=c.createRadialGradient(64,64,1,64,64,64);
  halo.addColorStop(0,'#ffffe9');halo.addColorStop(.27,'#92fff1b0');halo.addColorStop(1,'#42d9e600');
  c.fillStyle=halo;c.fillRect(0,0,128,128);
  c.translate(64,64);c.fillStyle='#fffbcc';c.beginPath();c.moveTo(0,-58);
  for(let i=0;i<4;i++){c.quadraticCurveTo(4,-4,58,0);c.rotate(Math.PI/2);}
  c.fill();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const mat=new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false});
  const lights=Array.from({length:6},()=>{
    const o=new T.Sprite(mat);root.add(o);return o;
  });
  function update(a,b,time,final,lifted){
    for(const o of lights)o.visible=!lifted;
    if(lifted)return;
    const pulse=.5+.5*Math.sin(time*3);
    const star=lights[0];
    star.visible=!final;
    star.position.copy(b);star.position.y+=.67+.29*pulse;
    star.scale.setScalar(1.18+1.2*pulse**3);
    for(let i=1;i<lights.length;i++){
      const p=lights[i],t=(time*.38+1-i*.035)%1;
      p.position.lerpVectors(a,b,t);
      p.position.y+=.44+Math.sin(t*Math.PI)*1.4;
      p.position.z+=.18*Math.sin(9*t);
      p.scale.setScalar((.66-i*.08)*Math.sin(t*Math.PI));
    }
  }
  return {update,dispose:()=>map.dispose()};
}

function ninthStone(parent,p){
  const root=new T.Group();
  parent.add(root);root.position.copy(p);
  // El frente local -Z mira hacia el último reflejo.
  const from=SIRA_STONES[last-1];
  root.rotation.y=Math.atan2(p.x-from.x,p.z-from.z);
  const k=craft(root,'La novena piedra');
  k.oval('#49445b',0,.24,0,2.35,1.04,2.04);
  k.oval('#687089',0,.4,0,2.11,.78,1.88);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    k.oval('#fff0bf',.68*Math.sin(a),.69,.58*Math.cos(a),.14,.095,.21,[0,a,0]);
  }
  const lid=k.finish();
  const bed=craft(root,'Arena de nácar');
  bed.oval('#ca946c',0,.018,0,2.28,.09,1.97);
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    bed.oval(i%3?'#ffdb83':'#6de1d3',1.02*Math.sin(a),.09,.89*Math.cos(a),.18,.09,.24,[0,a,0],'LIGHT');
  }
  const rim=bed.finish();
  const badge=siraBadge(root,.34);
  badge.position.set(.32,.19,-.59);badge.rotation.set(.88,Math.PI,0);
  const shellKit=craft(root,'Una concha a cambio');
  for(let i=-3;i<=3;i++){
    const a=i*.28;
    shellKit.oval(i%2?'#ffbdaa':'#ffebbe',.32+Math.sin(a)*.117,.087,-.48-.13*Math.cos(a),
      .066,.086,.234,[0,-a,0]);
  }
  const shell=shellKit.finish();
  // Al recargar una piedra ya levantada, mostrarla directamente en su sitio final.
  let crab,closedAt=-Infinity;
  function update(h,time,viewer){
    root.visible=nearby(viewer,p,55);
    if(!root.visible)return;
    const ready=h.count===last;
    if(ready&&!crab){
      crab=crabModel({partida:true});
      crab.grupo.name='Cangrejo dormido del Bajío';
      crab.grupo.scale.setScalar(.23);crab.grupo.position.y=.058;
      root.add(crab.grupo);
      crab.listo.catch(error=>console.error('Cangrejo del Bajío',error));
    }
    if(!h.lifted)closedAt=time;
    const t=T.MathUtils.smoothstep(time-closedAt,0,.8);
    lid.position.set(0,.37*Math.sin(t*Math.PI),t*1.55);
    lid.rotation.x=-t*.68;
    rim.visible=ready;
    badge.visible=t>.15&&!h.badge;
    shell.visible=h.badge;
    if(crab){
      crab.grupo.visible=t>.15&&nearby(viewer,p,28);
      if(crab.grupo.visible&&crab.rig){
        crab.posar('reposo',time%6/6,{tiempo:time,delta:0});
        crab.rig.Campana.visible=false;
        crab.rig.IrisD.scale.y=crab.rig.IrisI.scale.y=.12;
      }
    }
  }
  return {update,dispose(){
    if(crab){crab.grupo.removeFromParent();crab.liberar();}
  }};
}

export function createFootprintTrail(parent){
  const root=new T.Group();
  root.name='Huellas pequeñas';parent.add(root);
  let points,light,pool,ninth;
  const palm=high(PALM);
  palm.x+=1.31;palm.z+=1.1;
  function update(s,time,viewer){
    root.visible=!!s.h1&&s.lowTide&&nearby(viewer,SIRA_STONES[Math.floor(last/2)],165);
    if(!root.visible)return;
    // Esperar a la bajamar antes de consultar el suelo de los pasos.
    if(!points){
      points=SIRA_STONES.map(high);
      pool=pebbles(root,points);
      light=shimmer(root);
      ninth=ninthStone(root,points[last]);
    }
    const i=s.h1.count;
    pool(i);
    light.update(i?points[i-1]:palm,points[i],time,i===last,s.h1.lifted);
    ninth.update(s.h1,time,viewer);
  }
  return {update,dispose(){light?.dispose();ninth?.dispose();}};
}
