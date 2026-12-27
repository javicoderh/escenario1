import * as T from 'three';
import {sites} from './forest-plan.js';
import {craft} from './forest-craft.js';
import {forestHeight} from './forest-terrain.js';
import {crearModelo} from '../Fabrica de modelos/modelos/eira/modelo.mjs';

const {x,y,z}=sites.J2;
const channels=[-7,0,7];
export function createChannels(root){
  const kit=craft(root,'Patio de los tres cauces');
  for(const dx of channels){
    for(let j=0;j<27;j++){
      const b=z-11+j,a=x+dx+.56*Math.sin(j*.32);
      const h=forestHeight(a,b);
      kit.box(dx?'#44848b':'#407899',a,h-.046,b,1.56,.134,1.02);
      for(const s of [-1,1])kit.box('#93b9a6',a+s*.82,h-.04,b,.126,.199,1.03);
    }
  }
  for(const s of [-1,1])for(let i=0;i<5;i++)
    kit.box('#b4a37e',x+s*3.5,y-.045,z+2+i*.89,4.28,.19,.87);
  kit.finish();
}

// La copia usa el rig de Eira, sin cinta, blanco, sombras ni colisiones.
// El desfase se mide en el mismo reloj del ataque para respetar una pausa.
export function riverMirage(parent){
  const echo=crearModelo({original:true}),copy=echo.grupo;
  const tint=new T.MeshBasicMaterial({color:0x8fdce3,transparent:true,opacity:.28,depthWrite:false});
  const thread=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffcb68}),19);
  const stamp=new T.Object3D();
  let ready=false,closed=false;
  parent.add(copy,thread);copy.visible=thread.visible=false;
  echo.listo.then(()=>{
    if(closed)return;
    copy.traverse(o=>{if(o.isMesh)o.material=tint;});
    ready=true;
  }).catch(error=>console.error('Reflejo de Eira',error));
  function hide(){copy.visible=thread.visible=false;}
  function update(m,weak){
    const {t,landing,origin,a}=m;
    const show=t<a.times[0];
    thread.visible=show;
    if(show){
      for(let j=0;j<thread.count;j++){
        const u=(j+.5)/thread.count;
        const p=stamp.position.copy(origin).lerp(landing,u);
        p.y=(forestHeight(p.x,p.z)??origin.y)+.18+.33*Math.sin(3.14*u)+.07*Math.sin(t*10-j);
        stamp.rotation.set(.23,j,.48);
        stamp.scale.setScalar(.071+.043*Math.cos(13*t-j*.81));
        stamp.updateMatrix();thread.setMatrixAt(j,stamp.matrix);
      }
      thread.instanceMatrix.needsUpdate=true;thread.boundingSphere=null;
    }
    const time=t-.6;
    copy.visible=weak&&ready&&time>=0&&t<a.duration;
    if(!copy.visible)return;
    const u=T.MathUtils.clamp((time-a.takeoff)/(a.times[0]-a.takeoff),0,1);
    copy.position.copy(origin).lerp(landing,u);
    copy.position.x+=origin.x<x?6:-6;
    copy.position.y=(forestHeight(copy.position.x,copy.position.z)??y)+9*(a.times[0]-a.takeoff)**2*u*(1-u);
    copy.rotation.y=m.yaw;
    echo.posar('afluente',time/a.duration,{tiempo:time,estado:{reflejo:true}});
    tint.opacity=.32*Math.min(1,(a.duration-t)*4);
  }
  return {update,hide,dispose(){closed=true;copy.removeFromParent();echo.liberar();tint.dispose();}};
}
