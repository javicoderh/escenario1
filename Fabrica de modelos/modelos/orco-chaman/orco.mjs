import * as THREE from 'three';
import {articulacion as pivot} from '../../lib/construccion.mjs';
import {P} from './piezas.mjs';
import {cintura,piernas} from './vestuario.mjs';
import {cabeza} from './rostro.mjs';
import {crearTorso} from './torso.mjs';
import {crearBrazoOrco} from './brazos.mjs';

function coleta(pelo,pieza){
  // Secciones perpendiculares a la curva para que el cabello pueda subir
  // desde la presilla antes de caer sobre la espalda.
  for(let i=-3;i<=3;i++) {
    const x=i*.026;
    const eje=new THREE.CatmullRomCurve3([
      [0,0,0],[x*.61,.056,.06],[x,.036,.168],[x*1.10,-.065,.248],
      [x,-.21,.278],[x*.76,-.339,.23],[x*.45,-.461+Math.abs(x),.145],
    ].map(a=>new THREE.Vector3(...a)));
    const g=new THREE.TubeGeometry(eje,22,1,9,false), pos=g.attributes.position;
    for(let k=0;k<pos.count;k++){
      const u=Math.floor(k/10)/22;
      const c=eje.getPointAt(u),r=(.28+.72*Math.sin(Math.PI*u)**.58)*(1-u**5);
      const w=.038*r+.001;
      pos.setXYZ(k,c.x+(pos.getX(k)-c.x)*w,c.y+(pos.getY(k)-c.y)*w*1.65,c.z+(pos.getZ(k)-c.z)*w*1.65);
    }
    g.computeVertexNormals();
    pieza(pelo,g,[0xdadbea,0xf7f5f6,0xe1e1ee,0xfaf8f8][Math.abs(i)]);
  }
}

export function crearCuerpo(grupo,t) {
  const rig={};
  function joint(parent,name,x,y,z=0){return rig[name]=pivot(parent,name,x,y,z);}
  const hips=joint(grupo,'Hips',0,1), spine=joint(hips,'Spine',0,47/P), chest=joint(spine,'Chest',0,77/P);
  joint(chest,'Head',0,63/P,-.03);
  crearTorso(t,chest);
  coleta(cabeza(rig,t),t.pieza);
  const seda=cintura(t,hips);
  for(const [id,s] of [['L',-1],['R',1]]){
    crearBrazoOrco(rig,t,id,s);
    piernas(rig,t,id,s,seda);
  }
  return rig;
}
